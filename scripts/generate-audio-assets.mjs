import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createRequire } from 'node:module';
import { IQRO_LEVELS } from '../src/data/iqroCurriculum.ts';

const execFileAsync = promisify(execFile);
const require = createRequire(import.meta.url);

const ROOT = process.cwd();
const PUBLIC_AUDIO_DIR = path.join(ROOT, 'public', 'audio');
const MANIFEST_TS_PATH = path.join(ROOT, 'src', 'data', 'audioAssets.ts');
const CATALOG_MD_PATH = path.join(PUBLIC_AUDIO_DIR, 'DAFTAR_AUDIO.md');

// Masculine Saudi Arabian Neural Arabic voice (warm, clear, deep ustadz-style articulation)
const DEFAULT_VOICE = 'ar-SA-HamedNeural';
const DEFAULT_LANG = 'ar-SA';
const DEFAULT_RATE = '-8%';
const DEFAULT_PITCH = '-2%';

function loadEdgeTTSClass() {
  try {
    return require('node-edge-tts').EdgeTTS;
  } catch {
    // Fallback to npx cache if node-edge-tts was invoked via npx without adding to package.json
    const npxRoot = path.join(os.homedir(), '.npm', '_npx');
    if (fs.existsSync(npxRoot)) {
      for (const dir of fs.readdirSync(npxRoot)) {
        const candidate = path.join(npxRoot, dir, 'node_modules', 'node-edge-tts', 'dist', 'edge-tts.js');
        if (fs.existsSync(candidate)) {
          return require(candidate).EdgeTTS;
        }
      }
    }
    throw new Error('node-edge-tts not found. Run `npx --yes node-edge-tts --help` once first.');
  }
}

/**
 * Normalizes Qur'anic/Iqro display text into clean vocalized Arabic for TTS
 * without altering the displayed Uthmani/Iqro script in the UI.
 */
function normalizeForArabicTts(text) {
  let out = text.trim();

  // Special huruf muqatta'ah
  if (out === 'الٓمٓ' || out === 'الم') {
    return 'أَلِفْ، لَامْ، مِيمْ';
  }

  // Replace slash separators with a short Arabic pause
  out = out.replace(/\s*\/\s*/g, '، ');

  // Convert standalone Alif+Fathah (اَ) to Hamza-Alif+Fathah (أَ) so TTS reads "a" cleanly
  out = out.replace(/(^|\s)اَ(?=\s|$)/g, '$1أَ');

  // Convert Uthmani dagger-alif (ٰ) and mad shilah small-ya (ۦ) so TTS pronounces 2-harakat mad
  out = out.replace(/مٰلِكَ/g, 'مَالِكَ');
  out = out.replace(/كِتٰبَ/g, 'كِتَابَ');
  out = out.replace(/هٰذَا/g, 'هَذَا');
  out = out.replace(/الرَّحْمٰنِ/g, 'الرَّحْمَانِ');
  out = out.replace(/بِهِۦ/g, 'بِهِي');

  // Add slight comma pause between separated single-letter drills (e.g. "بَ بَ أَ" -> "بَ، بَ، أَ")
  const tokens = out.split(/\s+/);
  if (tokens.length >= 2 && tokens.every((tok) => tok.length <= 2)) {
    out = tokens.join('، ');
  }

  return out;
}

function slugifyLatin(input) {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, '')
    .replace(/\//g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
}

const EXAM_EXTRA_SLUGS = {
  'ex1-5': 'sha-dha-tha',
  'ex4-4': 'khaufun',
  'ex6-3': 'alif-lam-mim',
};

function collectAudioEntries() {
  const byTtsText = new Map();
  const usedPaths = new Set();

  function registerEntry({ ttsText, folder, baseName, label, level, page, id }) {
    const key = ttsText.trim();
    if (!key || byTtsText.has(key)) return;

    let fileName = `${baseName}.mp3`;
    let relPath = `/audio/${folder}/${fileName}`;
    let suffix = 2;
    while (usedPaths.has(relPath)) {
      fileName = `${baseName}_${suffix}.mp3`;
      relPath = `/audio/${folder}/${fileName}`;
      suffix++;
    }
    usedPaths.add(relPath);

    byTtsText.set(key, {
      id,
      level,
      page,
      ttsText: key,
      spokenArabic: normalizeForArabicTts(key),
      label,
      folder,
      fileName,
      publicPath: relPath,
      diskPath: path.join(PUBLIC_AUDIO_DIR, folder, fileName),
    });
  }

  for (const lvl of IQRO_LEVELS) {
    const folder = `jilid-${lvl.level}`;
    for (const page of lvl.pages) {
      let tileIndex = 0;
      for (const row of page.rows) {
        for (const tile of row) {
          tileIndex++;
          const idxStr = String(tileIndex).padStart(2, '0');
          const slug = slugifyLatin(tile.transliteration || tile.letterName || tile.id);
          const baseName = `j${lvl.level}_p${page.pageNumber}_${idxStr}_${slug}`;
          registerEntry({
            ttsText: tile.ttsText || tile.arabic,
            folder,
            baseName,
            label: `${tile.transliteration} (${tile.letterName})`,
            level: lvl.level,
            page: page.pageNumber,
            id: tile.id,
          });
        }
      }
    }
  }

  for (const lvl of IQRO_LEVELS) {
    for (const q of lvl.examQuestions) {
      const key = (q.ttsText || '').trim();
      if (!key || byTtsText.has(key)) continue;
      const slug = EXAM_EXTRA_SLUGS[q.id] || slugifyLatin(q.id);
      registerEntry({
        ttsText: key,
        folder: 'ujian',
        baseName: `${q.id}_${slug}`,
        label: `Ujian Jilid ${lvl.level} (${q.id})`,
        level: lvl.level,
        page: 0,
        id: q.id,
      });
    }
  }

  return Array.from(byTtsText.values());
}

async function synthesizeMasculineArabicMp3(EdgeTTS, spokenArabic, targetPath, voice) {
  const tmpRaw = path.join(os.tmpdir(), `tahsin-raw-${crypto.randomUUID()}.mp3`);
  const tmpTrim = path.join(os.tmpdir(), `tahsin-trim-${crypto.randomUUID()}.mp3`);

  try {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const tts = new EdgeTTS({
          voice,
          lang: DEFAULT_LANG,
          outputFormat: 'audio-24khz-96kbitrate-mono-mp3',
          rate: DEFAULT_RATE,
          pitch: DEFAULT_PITCH,
          timeout: 15000,
        });
        await tts.ttsPromise(spokenArabic, tmpRaw);
        if (!fs.existsSync(tmpRaw) || fs.statSync(tmpRaw).size < 500) {
          throw new Error('Generated raw MP3 too small');
        }
        break;
      } catch (err) {
        if (attempt === 3) throw err;
        await new Promise((r) => setTimeout(r, 400 * attempt));
      }
    }

    // Trim leading/trailing dead air cleanly so clicks feel 0-ms responsive
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-i',
        tmpRaw,
        '-af',
        'silenceremove=start_periods=1:start_duration=0:start_threshold=-42dB:detection=peak,areverse,silenceremove=start_periods=1:start_duration=0:start_threshold=-42dB:detection=peak,areverse',
        '-ar',
        '24000',
        '-ac',
        '1',
        '-b:a',
        '96k',
        tmpTrim,
      ],
      { timeout: 15000 }
    );

    const finalSrc = fs.existsSync(tmpTrim) && fs.statSync(tmpTrim).size > 500 ? tmpTrim : tmpRaw;
    fs.copyFileSync(finalSrc, targetPath);
  } finally {
    fs.rmSync(tmpRaw, { force: true });
    fs.rmSync(tmpTrim, { force: true });
  }
}

async function main() {
  const forceRegenerate = process.argv.includes('--force');
  const voiceArg = process.argv.find((a) => a.startsWith('--voice='));
  const voice = voiceArg ? voiceArg.slice('--voice='.length) : DEFAULT_VOICE;
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlyFilter = onlyArg ? onlyArg.slice('--only='.length).toLowerCase() : null;

  const EdgeTTS = loadEdgeTTSClass();
  const entries = collectAudioEntries();
  console.log(`Found ${entries.length} unique Arabic audio entries. Using masculine voice: ${voice}`);

  let generated = 0;
  let skipped = 0;

  const BATCH_SIZE = 5;
  for (let i = 0; i < entries.length; i += BATCH_SIZE) {
    const batch = entries.slice(i, i + BATCH_SIZE);
    await Promise.all(
      batch.map(async (entry) => {
        fs.mkdirSync(path.dirname(entry.diskPath), { recursive: true });
        const matchesFilter =
          !onlyFilter ||
          entry.fileName.toLowerCase().includes(onlyFilter) ||
          entry.id.toLowerCase().includes(onlyFilter);

        if (!matchesFilter) {
          skipped++;
          return;
        }

        if (!forceRegenerate && fs.existsSync(entry.diskPath) && fs.statSync(entry.diskPath).size > 500) {
          skipped++;
          return;
        }

        await synthesizeMasculineArabicMp3(EdgeTTS, entry.spokenArabic, entry.diskPath, voice);
        generated++;
      })
    );
    if (generated > 0 && ((i + BATCH_SIZE) % 20 === 0 || i + BATCH_SIZE >= entries.length)) {
      console.log(`Progress: ${Math.min(i + BATCH_SIZE, entries.length)}/${entries.length}`);
    }
    await new Promise((r) => setTimeout(r, 80));
  }

  // Write TypeScript lookup manifest + metadata catalog for Studio Audio
  const mapEntries = entries.map(
    (e) => `  ${JSON.stringify(e.ttsText)}: ${JSON.stringify(e.publicPath)},`
  );

  const alifEntry = entries.find((e) => e.ttsText === 'اَ');
  if (alifEntry && !entries.some((e) => e.ttsText === 'أَ')) {
    mapEntries.unshift(`  ${JSON.stringify('أَ')}: ${JSON.stringify(alifEntry.publicPath)},`);
  }

  const catalogItems = entries.map((e) => ({
    id: e.id,
    level: e.level,
    page: e.page,
    arabic: e.ttsText,
    label: e.label,
    fileName: e.fileName,
    publicPath: e.publicPath,
  }));

  const tsContent = `// Auto-generated by scripts/generate-audio-assets.mjs (Voice: ${voice})
// To replace any single pronunciation, use Studio Audio in the app or overwrite its .mp3 file under public/audio/.

export interface AudioAssetCatalogItem {
  id: string;
  level: number;
  page: number;
  arabic: string;
  label: string;
  fileName: string;
  publicPath: string;
}

export const STATIC_AUDIO_ASSETS: Record<string, string> = {
${mapEntries.join('\n')}
};

export const AUDIO_ASSET_CATALOG: AudioAssetCatalogItem[] = ${JSON.stringify(catalogItems, null, 2)};

export function getStaticAudioAssetUrl(arabicText: string): string | null {
  const key = arabicText.trim();
  return STATIC_AUDIO_ASSETS[key] ?? null;
}
`;
  fs.writeFileSync(MANIFEST_TS_PATH, tsContent, 'utf8');

  const lines = [
    '# Daftar Asset Audio Pelafalan — Tahsin: Belajar Iqra Mandiri',
    '',
    `Suara bawaan: **${voice}** (suara pria / maskulin Bahasa Arab Saudi).`,
    'Setiap bacaan huruf/kata disimpan sebagai 1 file `.mp3` dengan nama yang mudah dikenali.',
    'Anda dapat mengganti pelafalan per 1 huruf langsung melalui **Studio Audio** (Rekam mikrofon atau Unggah file) di tab Profil, atau dengan mengganti file `.mp3` di bawah ini.',
    '',
    '| File Asset | Teks Arab | Bacaan / Keterangan |',
    '| --- | --- | --- |',
    ...entries.map((e) => `| \`public${e.publicPath}\` | ${e.ttsText} | ${e.label} |`),
    '',
  ];
  fs.writeFileSync(CATALOG_MD_PATH, lines.join('\n'), 'utf8');

  console.log(`Done! Generated: ${generated}, Skipped: ${skipped}, Total: ${entries.length}`);
}

main().catch((err) => {
  console.error('Failed to generate audio assets:', err);
  process.exit(1);
});
