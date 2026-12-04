import { getStaticAudioAssetUrl } from '../data/audioAssets';

export type AudioPlaybackStatus = 'idle' | 'loading' | 'playing' | 'fallback' | 'error';

// v4 forces fresh browser cache hydration for the Gemini TTS (Charon) Quranic teacher voice set
const AUDIO_CACHE_NAME = 'tahsin-audio-assets-v4';
const clientAudioCache = new Map<string, string>();
const inFlightRequests = new Map<string, Promise<string | null>>();
const assetVersionMap = new Map<string, number>();
let activeAudioEl: HTMLAudioElement | null = null;
let serverTtsCooldownUntil = 0;

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
}

function getVersionedAssetPath(assetPath: string): string {
  const version = assetVersionMap.get(assetPath);
  return version ? `${assetPath}?v=${version}` : assetPath;
}

function buildStaticCacheUrl(assetPath: string): string {
  if (typeof window === 'undefined') return assetPath;
  return new URL(assetPath, window.location.origin).toString();
}

function buildDynamicCacheKey(arabicText: string, slow: boolean): string {
  return `tts:${slow ? 'slow' : 'normal'}:${arabicText.trim()}`;
}

async function readPersistentBlobUrl(cacheUrl: string): Promise<string | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const cache = await window.caches.open(AUDIO_CACHE_NAME);
    const match = await cache.match(cacheUrl);
    if (!match) return null;
    const blob = await match.blob();
    if (!blob || blob.size === 0) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

async function writePersistentBlob(cacheUrl: string, blob: Blob, contentType: string): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const cache = await window.caches.open(AUDIO_CACHE_NAME);
    const response = new Response(blob, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
    await cache.put(cacheUrl, response);
  } catch {
    // Ignore Cache API quota or sandbox restrictions
  }
}

/**
 * Invalidates RAM & persistent browser Cache API for a single replaced asset path
 * so the newly recorded or uploaded pronunciation plays immediately across the app.
 */
export async function invalidateAudioAssetCache(assetPath: string): Promise<void> {
  const existingBlobUrl = clientAudioCache.get(assetPath);
  if (existingBlobUrl) {
    URL.revokeObjectURL(existingBlobUrl);
    clientAudioCache.delete(assetPath);
  }
  inFlightRequests.delete(assetPath);
  assetVersionMap.set(assetPath, Date.now());

  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await window.caches.open(AUDIO_CACHE_NAME);
      await cache.delete(buildStaticCacheUrl(assetPath));
    } catch {
      // Ignore cache deletion failures
    }
  }
}

/**
 * Fetches & caches a static MP3 asset (from /audio/...) into both persistent Cache API
 * and in-memory ObjectURL map so subsequent replays are 0 ms and work offline.
 */
async function warmStaticAsset(assetPath: string): Promise<string | null> {
  const memHit = clientAudioCache.get(assetPath);
  if (memHit) return memHit;

  const existing = inFlightRequests.get(assetPath);
  if (existing) return existing;

  const promise = (async (): Promise<string | null> => {
    const cacheUrl = buildStaticCacheUrl(assetPath);
    if (!assetVersionMap.has(assetPath)) {
      const cachedBlobUrl = await readPersistentBlobUrl(cacheUrl);
      if (cachedBlobUrl) {
        clientAudioCache.set(assetPath, cachedBlobUrl);
        return cachedBlobUrl;
      }
    }

    try {
      const fetchPath = getVersionedAssetPath(assetPath);
      const response = await fetch(fetchPath, { cache: 'no-cache' });
      if (!response.ok) return null;
      const blob = await response.blob();
      if (!blob || blob.size === 0) return null;
      const objectUrl = URL.createObjectURL(blob);
      clientAudioCache.set(assetPath, objectUrl);
      void writePersistentBlob(cacheUrl, blob, blob.type || 'audio/mpeg');
      return objectUrl;
    } catch {
      return null;
    } finally {
      inFlightRequests.delete(assetPath);
    }
  })();

  inFlightRequests.set(assetPath, promise);
  return promise;
}

function decodeBase64ToBlob(base64: string, mimeType: string): Blob {
  const byteChars = atob(base64);
  const byteNums = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNums[i] = byteChars.charCodeAt(i);
  }
  return new Blob([byteNums], { type: mimeType || 'audio/wav' });
}

async function resolveDynamicTtsUrl(arabicText: string, slow: boolean): Promise<string | null> {
  const normalized = arabicText.trim();
  if (!normalized) return null;

  const cacheKey = buildDynamicCacheKey(normalized, slow);
  const memHit = clientAudioCache.get(cacheKey);
  if (memHit) return memHit;

  if (Date.now() < serverTtsCooldownUntil) return null;

  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ arabic: normalized, slow }),
    });
    if (response.status === 429 || response.status === 503) {
      serverTtsCooldownUntil = Date.now() + 60_000;
      return null;
    }
    if (!response.ok) return null;

    const data = (await response.json()) as { audioBase64?: string; mimeType?: string };
    if (!data.audioBase64) return null;

    const blob = decodeBase64ToBlob(data.audioBase64, data.mimeType || 'audio/wav');
    const objectUrl = URL.createObjectURL(blob);
    clientAudioCache.set(cacheKey, objectUrl);
    return objectUrl;
  } catch {
    return null;
  }
}

export async function preloadPagePronunciations(
  arabicTexts: string[],
  options: { slow?: boolean; signal?: AbortSignal } = {}
): Promise<void> {
  const signal = options.signal;
  const uniqueAssetPaths = Array.from(
    new Set(
      arabicTexts
        .map((t) => getStaticAudioAssetUrl(t))
        .filter((p): p is string => Boolean(p))
    )
  );

  for (const assetPath of uniqueAssetPaths) {
    if (signal?.aborted) return;
    if (clientAudioCache.has(assetPath)) continue;
    await warmStaticAsset(assetPath);
  }
}

function stopActiveAudio() {
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function getAudioContext(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    return AudioCtx ? new AudioCtx() : null;
  } catch {
    return null;
  }
}

function playGentleFeedbackTone(freq = 528) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch {
    // Ignore autoplay restrictions
  }
}

export function playGameSfx(type: 'tap' | 'correct' | 'wrong' | 'win') {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const notes: { f: number; t: number; d: number; wave: OscillatorType }[] =
      type === 'tap'
        ? [{ f: 420, t: 0, d: 0.06, wave: 'triangle' }]
        : type === 'correct'
        ? [
            { f: 523.25, t: 0, d: 0.09, wave: 'sine' },
            { f: 659.25, t: 0.08, d: 0.14, wave: 'sine' },
          ]
        : type === 'wrong'
        ? [
            { f: 220, t: 0, d: 0.11, wave: 'sawtooth' },
            { f: 185, t: 0.09, d: 0.14, wave: 'sawtooth' },
          ]
        : [
            { f: 523.25, t: 0, d: 0.1, wave: 'triangle' },
            { f: 659.25, t: 0.09, d: 0.1, wave: 'triangle' },
            { f: 783.99, t: 0.18, d: 0.18, wave: 'triangle' },
          ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = n.wave;
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(type === 'wrong' ? 0.035 : 0.055, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.02);
    }
  } catch {
    // Ignore audio context errors
  }
}

function playSpeechSynthesisFallback(
  arabicText: string,
  slow: boolean,
  onStatus: (status: AudioPlaybackStatus, detail?: string) => void
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      playGentleFeedbackTone(440);
      onStatus('fallback', 'Audio perangkat tidak tersedia; ikuti panduan makhraj.');
      setTimeout(() => {
        onStatus('idle');
        resolve();
      }, 900);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(arabicText);
    utterance.lang = 'ar-SA';
    utterance.rate = slow ? 0.65 : 0.85;

    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (arabicVoice) {
      utterance.voice = arabicVoice;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      onStatus('idle');
      resolve();
    };

    utterance.onstart = () => onStatus('playing', 'Diputar melalui suara perangkat');
    utterance.onend = finish;
    utterance.onerror = () => {
      playGentleFeedbackTone(480);
      onStatus('fallback', 'Gunakan panduan makhraj & transliterasi untuk berlatih.');
      setTimeout(finish, 700);
    };

    window.speechSynthesis.speak(utterance);
    setTimeout(finish, 3000);
  });
}

function playHtmlAudioElement(
  src: string,
  slow: boolean,
  onStatus: (status: AudioPlaybackStatus, detail?: string) => void
): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.playbackRate = slow ? 0.72 : 1.0;

    const pitchAudio = audio as HTMLAudioElement & {
      preservesPitch?: boolean;
      mozPreservesPitch?: boolean;
      webkitPreservesPitch?: boolean;
    };
    if ('preservesPitch' in pitchAudio) pitchAudio.preservesPitch = true;
    if ('mozPreservesPitch' in pitchAudio) pitchAudio.mozPreservesPitch = true;
    if ('webkitPreservesPitch' in pitchAudio) pitchAudio.webkitPreservesPitch = true;

    activeAudioEl = audio;
    audio.onplay = () => onStatus('playing', 'Audio pelafalan makhraj aktif');
    audio.onended = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      onStatus('idle');
      resolve();
    };
    audio.onerror = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      reject(new Error('Audio element error'));
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err) => {
        if (activeAudioEl === audio) activeAudioEl = null;
        reject(err);
      });
    }
  });
}

export async function playAudioAssetPreview(
  assetPath: string,
  options: {
    slow?: boolean;
    onStatus?: (status: AudioPlaybackStatus, detail?: string) => void;
  } = {}
): Promise<void> {
  const slow = Boolean(options.slow);
  const onStatus = options.onStatus ?? (() => {});
  stopActiveAudio();
  await playHtmlAudioElement(getVersionedAssetPath(assetPath), slow, onStatus);
}

export async function playArabicPronunciation(
  arabicText: string,
  options: {
    slow?: boolean;
    onStatus?: (status: AudioPlaybackStatus, detail?: string) => void;
  } = {}
): Promise<void> {
  const slow = Boolean(options.slow);
  const onStatus = options.onStatus ?? (() => {});

  stopActiveAudio();

  const staticAssetPath = getStaticAudioAssetUrl(arabicText);
  if (staticAssetPath) {
    const hotBlobUrl = clientAudioCache.get(staticAssetPath);
    const immediateSrc = hotBlobUrl ?? getVersionedAssetPath(staticAssetPath);

    if (!hotBlobUrl) {
      void warmStaticAsset(staticAssetPath);
    }

    try {
      await playHtmlAudioElement(immediateSrc, slow, onStatus);
      return;
    } catch {
      if (hotBlobUrl) {
        clientAudioCache.delete(staticAssetPath);
        try {
          await playHtmlAudioElement(getVersionedAssetPath(staticAssetPath), slow, onStatus);
          return;
        } catch {
          // Fall through
        }
      }
    }
  }

  onStatus('loading', 'Memuat audio pengucapan...');
  try {
    const dynamicUrl = await resolveDynamicTtsUrl(arabicText, slow);
    if (dynamicUrl) {
      await playHtmlAudioElement(dynamicUrl, false, onStatus);
      return;
    }
    await playSpeechSynthesisFallback(arabicText, slow, onStatus);
  } catch {
    await playSpeechSynthesisFallback(arabicText, slow, onStatus);
  }
}

export function stopPronunciationAudio() {
  stopActiveAudio();
}
