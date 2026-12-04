import express from 'express';
import fs from 'fs/promises';
import crypto from 'crypto';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { STATIC_AUDIO_ASSETS } from './src/data/audioAssets.ts';

dotenv.config();

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';
const DISK_TTS_CACHE_DIR = path.resolve(__dirname, '.tts-cache');
const PUBLIC_AUDIO_DIR = path.resolve(__dirname, 'public', 'audio');
const DIST_AUDIO_DIR = path.resolve(__dirname, 'dist', 'audio');

const OWNER_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'mail.escaar@gmail.com')
  .trim()
  .toLowerCase();

const ALLOWED_AUDIO_PATHS = new Set<string>(Object.values(STATIC_AUDIO_ASSETS));
const ALLOWED_AUDIO_MIMES = new Set<string>([
  'audio/webm',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/ogg',
  'audio/aac',
  'audio/flac',
  'audio/opus',
]);

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB
const MIN_UPLOAD_BYTES = 500;

let cachedFirebaseApiKey: string | null = null;
async function getFirebaseApiKey(): Promise<string | null> {
  if (cachedFirebaseApiKey) return cachedFirebaseApiKey;
  try {
    const raw = await fs.readFile(path.resolve(__dirname, 'firebase-applet-config.json'), 'utf8');
    const parsed = JSON.parse(raw) as { apiKey?: string };
    if (typeof parsed.apiKey === 'string' && parsed.apiKey.trim()) {
      cachedFirebaseApiKey = parsed.apiKey.trim();
      return cachedFirebaseApiKey;
    }
  } catch {
    // Config missing
  }
  return null;
}

/**
 * Verifies a Firebase Auth ID token directly against Google Identity Toolkit
 * and confirms the caller is the verified owner/admin email.
 */
async function verifyAdminBearerToken(
  authHeader: string | undefined
): Promise<{ ok: true; email: string } | { ok: false; status: number; error: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      ok: false,
      status: 401,
      error: 'Masuk dengan akun Google pengelola terlebih dahulu untuk mengganti aset audio.',
    };
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 4096) {
    return { ok: false, status: 401, error: 'Token autentikasi tidak valid.' };
  }

  const apiKey = await getFirebaseApiKey();
  if (!apiKey) {
    return { ok: false, status: 503, error: 'Konfigurasi autentikasi server belum siap.' };
  }

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!lookupRes.ok) {
      return { ok: false, status: 401, error: 'Sesi masuk Google tidak valid atau kedaluwarsa.' };
    }
    const payload = (await lookupRes.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = payload.users?.[0];
    const email = (user?.email || '').trim().toLowerCase();
    if (!email || !user?.emailVerified) {
      return { ok: false, status: 403, error: 'Email akun Google belum terverifikasi.' };
    }
    if (email !== OWNER_ADMIN_EMAIL) {
      return {
        ok: false,
        status: 403,
        error: 'Hanya akun pengelola aplikasi yang dapat mengganti aset audio utama.',
      };
    }
    return { ok: true, email };
  } catch {
    return { ok: false, status: 502, error: 'Gagal memverifikasi sesi pengelola.' };
  }
}

function resolveConfinedAudioPath(baseDir: string, assetPath: string): string | null {
  if (!ALLOWED_AUDIO_PATHS.has(assetPath)) return null;
  if (!assetPath.startsWith('/audio/')) return null;
  const relativeFromAudio = assetPath.slice('/audio/'.length);
  const resolved = path.resolve(baseDir, relativeFromAudio);
  if (!resolved.startsWith(baseDir + path.sep)) return null;
  return resolved;
}

// Module-scope Gemini TTS client configured with v1beta (required for speechConfig/speechMetadata)
const ttsAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// In-memory LRU cache + persistent disk cache for dynamic fallback Arabic TTS clips
const ttsCache = new Map<string, string>();
const MAX_TTS_CACHE_ITEMS = 250;

function setCacheItem(key: string, value: string) {
  if (ttsCache.size >= MAX_TTS_CACHE_ITEMS) {
    const firstKey = ttsCache.keys().next().value;
    if (firstKey) ttsCache.delete(firstKey);
  }
  ttsCache.set(key, value);
}

function getDiskCachePath(cacheKey: string): string {
  const hash = crypto.createHash('sha256').update(cacheKey).digest('hex').slice(0, 32);
  return path.join(DISK_TTS_CACHE_DIR, `${hash}.wav`);
}

async function readDiskTtsCache(cacheKey: string): Promise<string | null> {
  try {
    const buf = await fs.readFile(getDiskCachePath(cacheKey));
    return buf.toString('base64');
  } catch {
    return null;
  }
}

async function writeDiskTtsCache(cacheKey: string, base64Audio: string): Promise<void> {
  try {
    await fs.mkdir(DISK_TTS_CACHE_DIR, { recursive: true });
    await fs.writeFile(getDiskCachePath(cacheKey), Buffer.from(base64Audio, 'base64'));
  } catch {
    // Non-fatal if filesystem is read-only
  }
}

async function createServer() {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, ttsConfigured: Boolean(ttsAi) });
  });

  // Check whether the currently authenticated Google user is the authorized Audio Studio admin
  app.get('/api/audio-assets/admin-status', async (req, res) => {
    const authCheck = await verifyAdminBearerToken(req.headers.authorization);
    if (!authCheck.ok) {
      res.json({ isAdmin: false });
      return;
    }
    res.json({ isAdmin: true, email: authCheck.email });
  });

  // Protected endpoint: replace a single allowlisted MP3 asset from mic recording or audio file upload
  app.post(
    '/api/audio-assets/replace',
    express.json({ limit: '6mb' }),
    async (req, res) => {
      const authCheck = await verifyAdminBearerToken(req.headers.authorization);
      if (!authCheck.ok) {
        res.status(authCheck.status).json({ error: authCheck.error });
        return;
      }

      const assetPath = typeof req.body?.assetPath === 'string' ? req.body.assetPath.trim() : '';
      const audioBase64 =
        typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
      const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : '';
      const baseMime = rawMime.split(';')[0].trim().toLowerCase();
      const trimSilence = req.body?.trimSilence !== false;

      const targetPublicPath = resolveConfinedAudioPath(PUBLIC_AUDIO_DIR, assetPath);
      if (!targetPublicPath) {
        res.status(400).json({ error: 'Target aset audio tidak valid atau tidak terdaftar.' });
        return;
      }

      if (baseMime && !ALLOWED_AUDIO_MIMES.has(baseMime)) {
        res.status(400).json({ error: 'Format file audio tidak didukung. Gunakan MP3, WAV, M4A, OGG, atau WebM.' });
        return;
      }

      if (!audioBase64) {
        res.status(400).json({ error: 'Data audio kosong.' });
        return;
      }

      const rawBuffer = Buffer.from(audioBase64, 'base64');
      if (rawBuffer.length < MIN_UPLOAD_BYTES || rawBuffer.length > MAX_UPLOAD_BYTES) {
        res.status(400).json({
          error: 'Ukuran file audio harus antara 0,5 KB dan 4 MB.',
        });
        return;
      }

      const tokenId = crypto.randomUUID();
      const tmpInPath = path.join(os.tmpdir(), `tahsin-upload-in-${tokenId}`);
      const tmpOutPath = path.join(os.tmpdir(), `tahsin-upload-out-${tokenId}.mp3`);

      try {
        await fs.writeFile(tmpInPath, rawBuffer);

        const ffmpegArgs = ['-y', '-i', tmpInPath];
        if (trimSilence) {
          ffmpegArgs.push(
            '-af',
            'silenceremove=start_periods=1:start_duration=0:start_threshold=-42dB:detection=peak,areverse,silenceremove=start_periods=1:start_duration=0:start_threshold=-42dB:detection=peak,areverse'
          );
        }
        ffmpegArgs.push('-ar', '24000', '-ac', '1', '-b:a', '96k', '-f', 'mp3', tmpOutPath);

        await execFileAsync('ffmpeg', ffmpegArgs, { timeout: 15000 });

        const convertedBuf = await fs.readFile(tmpOutPath);
        if (convertedBuf.length < MIN_UPLOAD_BYTES) {
          res.status(400).json({
            error: 'Rekaman terdengar terlalu pelan atau hening. Coba rekam ulang sedikit lebih jelas.',
          });
          return;
        }

        await fs.mkdir(path.dirname(targetPublicPath), { recursive: true });
        await fs.writeFile(targetPublicPath, convertedBuf);

        // Also update production dist/audio copy if dist exists
        const targetDistPath = resolveConfinedAudioPath(DIST_AUDIO_DIR, assetPath);
        if (targetDistPath) {
          try {
            await fs.access(DIST_AUDIO_DIR);
            await fs.mkdir(path.dirname(targetDistPath), { recursive: true });
            await fs.writeFile(targetDistPath, convertedBuf);
          } catch {
            // dist/ does not exist in dev mode
          }
        }

        res.json({
          ok: true,
          assetPath,
          bytes: convertedBuf.length,
          updatedAt: Date.now(),
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal memproses file audio.';
        res.status(400).json({
          error: msg.includes('Invalid data')
            ? 'File tidak dapat dibaca sebagai audio yang valid.'
            : 'Gagal mengonversi audio ke MP3. Pastikan file audio valid dan tidak kosong.',
        });
      } finally {
        await fs.rm(tmpInPath, { force: true }).catch(() => {});
        await fs.rm(tmpOutPath, { force: true }).catch(() => {});
      }
    }
  );

  app.use(express.json({ limit: '100kb' }));

  app.post('/api/tts', async (req, res) => {
    const arabicRaw = typeof req.body?.arabic === 'string' ? req.body.arabic.trim() : '';
    const slow = Boolean(req.body?.slow);
    const styleHintRaw = typeof req.body?.styleHint === 'string' ? req.body.styleHint.trim() : '';
    const styleHint = styleHintRaw.slice(0, 360);
    const bypassCache = Boolean(req.body?.bypassCache);

    if (!arabicRaw || arabicRaw.length > 140) {
      res.status(400).json({ error: 'Teks Arab tidak valid atau terlalu panjang.' });
      return;
    }

    const cacheKey = `${slow ? 'slow' : 'normal'}:${styleHint ? styleHint + ':' : ''}${arabicRaw}`;
    if (!bypassCache) {
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
        return;
      }

      const diskCached = await readDiskTtsCache(cacheKey);
      if (diskCached) {
        setCacheItem(cacheKey, diskCached);
        res.json({ audioBase64: diskCached, mimeType: 'audio/wav', cached: true });
        return;
      }
    }

    if (!ttsAi) {
      res.status(503).json({ error: 'Layanan suara server belum terkonfigurasi.' });
      return;
    }

    try {
      const styleInstruction =
        styleHint ||
        (slow
          ? 'Clear, slow, deliberate Classical Arabic Quran teacher reciting single Hijaiyah syllables with exact makharijul huruf and precise vowel length'
          : 'Clear, natural Classical Arabic Quran teacher reciting Arabic reading syllables with exact makharijul huruf and crisp harakat articulation');

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: arabicRaw,
                speechMetadata: {
                  style: styleInstruction,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Charon' },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: 'Audio tidak tersedia dari layanan suara.' });
        return;
      }

      setCacheItem(cacheKey, base64Audio);
      void writeDiskTtsCache(cacheKey, base64Audio);
      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menghasilkan audio.';
      const isQuota =
        message.includes('429') ||
        message.includes('RESOURCE_EXHAUSTED') ||
        message.toLowerCase().includes('quota');
      res.status(isQuota ? 429 : 502).json({
        error: isQuota ? 'Kuota layanan TTS harian sementara penuh.' : message,
        code: isQuota ? 'QUOTA_EXCEEDED' : 'TTS_ERROR',
      });
    }
  });

  // Always serve /audio with no-cache revalidation so replaced MP3 assets reflect immediately
  app.use(
    '/audio',
    express.static(PUBLIC_AUDIO_DIR, {
      etag: true,
      lastModified: true,
      setHeaders: (res) => {
        res.setHeader('Cache-Control', 'no-cache');
      },
    })
  );

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tahsin server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
