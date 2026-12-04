import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { IQRO_LEVELS } from '../src/data/iqroCurriculum.ts';

const execFileAsync = promisify(execFile);

const ROOT = process.cwd();
const PUBLIC_AUDIO_DIR = path.join(ROOT, 'public', 'audio');
const MANIFEST_TS_PATH = path.join(ROOT, 'src', 'data', 'audioAssets.ts');
const CATALOG_MD_PATH = path.join(PUBLIC_AUDIO_DIR, 'DAFTAR_AUDIO.md');

const TTS_ENDPOINT = process.env.TAHSIN_TTS_ENDPOINT || 'http://localhost:3000/api/tts';
const VOICE_LABEL = 'Charon (Gemini TTS · Tajwid)';

/**
 * Strips Arabic diacritics to count base letters for duration & prompt classification.
 */
function stripHarakat(text) {
  return text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').trim();
}

/**
 * Normalizes Qur'anic/Iqro display text into crystal-clear vocalized Classical Arabic
 * for accurate TTS pronunciation without altering the displayed Mushaf script in the UI.
 */
function normalizeForArabicTts(text, context) {
  let out = text.trim();

  // Special Huruf Muqaththa'ah (Fawatihus Suwar)
  if (out === 'الٓمٓ' || out === 'الم') {
    return 'أَلِفْ، لَامْ، مِيمْ';
  }
  if (out === 'يٰسٓ') {
    return 'يَا، سِينْ';
  }
  if (out === 'حٰمٓ') {
    return 'حَا، مِيمْ';
  }

  // Jilid 5 Hal. 2 explicit Waqaf demonstration rules
  if (context?.id === '5-2-4' || (out === 'رَحْمَةً' && context?.level === 5)) {
    return 'رَحْمَهْ';
  }
  if (context?.id === '5-2-5' || (out === 'عَلِيمًا' && context?.level === 5)) {
    return 'عَلِيمَا';
  }

  // Replace slash separators with a short Arabic pause
  out = out.replace(/\s*\/\s*/g, '، ');

  // Convert standalone Alif+Fathah (اَ) to Hamza-Alif+Fathah (أَ) so TTS reads short "a" (not "alif")
  out = out.replace(/(^|\s)اَ(?=\s|$)/g, '$1أَ');

  // Normalize Uthmani dagger-alif (ٰ) and mad shilah small-ya/waw so 2-harakat mad is always clear
  out = out.replace(/مٰلِكَ/g, 'مَالِكَ');
  out = out.replace(/كِتٰبَ/g, 'كِتَابَ');
  out = out.replace(/هٰذَا/g, 'هَاذَا');
  out = out.replace(/ذٰلِكَ/g, 'ذَالِكَ');
  out = out.replace(/سَلٰمَ/g, 'سَلَامَ');
  out = out.replace(/صِرٰطَ/g, 'صِرَاطَ');
  out = out.replace(/الرَّحْمٰنِ/g, 'الرَّحْمَانِ');
  out = out.replace(/بِهِۦ/g, 'بِهِي');
  out = out.replace(/لَهُۥ/g, 'لَهُو');

  // Add subtle Arabic comma pause between separated single-letter drills (e.g. "بَ تَ ثَ" -> "بَ، تَ، ثَ")
  const tokens = out.split(/\s+/);
  if (tokens.length >= 2 && tokens.every((tok) => stripHarakat(tok).length <= 2)) {
    out = tokens.join('، ');
  }

  return out;
}

/**
 * Builds a precise, Tajwid-aware style instruction for Gemini TTS (Charon)
 * tailored to the exact Iqro lesson rule so every syllable, harakat, tanwin,
 * mad length, qalqalah, ghunnah, and waqaf is pronounced accurately.
 */
function buildTajwidStyleHint(rawText, spokenArabic, meta) {
  const trimmed = rawText.trim();
  const baseOnly = stripHarakat(trimmed);
  const tokens = trimmed.split(/\s+/);
  const rule = (meta.harakatRule || '').toLowerCase();
  const isSingleLetter = tokens.length === 1 && baseOnly.length === 1;
  const isSeparatedDrill =
    tokens.length >= 2 && tokens.every((tok) => stripHarakat(tok).length <= 2);

  // 1. Special Fawatihus Suwar
  if (trimmed === 'الٓمٓ' || trimmed === 'الم') {
    return 'Classical Arabic Quran Qari reciting Huruf Muqattaah Alif-Laaam-Miiim: crisp Alif (no mad), Laaam elongated 6 harakat merged with 2-harakat nasal ghunnah into Miiim elongated 6 harakat. Recite ONLY the Arabic.';
  }
  if (trimmed === 'يٰسٓ') {
    return 'Classical Arabic Quran Qari reciting Huruf Muqattaah Yaa-Siiin: Yaa elongated 2 harakat, Siiin elongated 6 harakat with clear final Nun. Recite ONLY the Arabic.';
  }
  if (trimmed === 'حٰمٓ') {
    return 'Classical Arabic Quran Qari reciting Huruf Muqattaah Haa-Miiim: clean pharyngeal Haa elongated 2 harakat, Miiim elongated 6 harakat. Recite ONLY the Arabic.';
  }

  // 2. Explicit Waqaf lessons (Jilid 5 Hal. 2)
  if (meta.id === '5-2-4' || (trimmed === 'رَحْمَةً' && meta.level === 5)) {
    return 'Classical Arabic Quran Tajwid teacher demonstrating Waqaf on Ta Marbuthah: stop cleanly with a soft breathy Ha sukun ("rohmah"), NOT "rohmatan". Recite ONLY the word.';
  }
  if (meta.id === '5-2-5' || (trimmed === 'عَلِيمًا' && meta.level === 5)) {
    return 'Classical Arabic Quran Tajwid teacher demonstrating Waqaf Mad Iwadh: stop cleanly with 2-harakat alif mad ("aliimaa"), NOT "aliiman". Recite ONLY the word.';
  }
  if (trimmed === 'الضَّالِّينَ') {
    return 'Classical Arabic Quran Qari demonstrating Mad Lazim Mutsaqqal Kalimi: heavy Dhod elongated full 6 harakat before firm geminated Lam tasydid, stopping cleanly on Nun sukun ("adh-dhooolliin"). Recite ONLY the Arabic.';
  }
  if (trimmed === 'جَاءَ') {
    return 'Classical Arabic Quran Qari demonstrating Mad Wajib Muttashil: elongate "jaaaa" 4 to 5 harakat before crisp final Hamzah Fathah "a". Recite ONLY the Arabic.';
  }
  if (trimmed === 'الْعَالَمِينَ' || trimmed === 'وَإِيَّاكَ نَسْتَعِينُ' || trimmed === 'اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ') {
    return 'Classical Arabic Quran Qari reciting in clear Murattal Tajwid with exact makharijul huruf, stopping cleanly at the end with 4-harakat Mad Aridh Lissukun. Recite ONLY the Arabic.';
  }

  // 3. Single isolated Hijaiyah syllable (Jilid 1 & 3)
  if (isSingleLetter) {
    return `Classical Arabic Quran Tajwid teacher. Pronounce ONLY this single short vocalized syllable (${meta.transliteration || 'short vowel'}) for exactly 1 short harakat. NEVER say the letter name (do NOT say Alif/Ba/Ta/Jim), NEVER elongate, exact makharijul huruf.`;
  }

  // 4. Short-vs-long contrast drills (e.g. بَ بَا, تَ تَا, نَ نَا)
  if (isSeparatedDrill && rule.includes('kontras 1 vs 2')) {
    return `Classical Arabic Quran Tajwid teacher. Recite ONLY these two syllables (${meta.transliteration}): first syllable crisp short 1 harakat, tiny pause, second syllable elongated 2 harakat Mad Thabii. Exact makharijul huruf.`;
  }

  // 5. Separated single-letter drills (Jilid 1 & Jilid 3 Hal. 1)
  if (isSeparatedDrill) {
    return `Classical Arabic Quran Tajwid teacher. Recite ONLY these exact separated short Arabic syllables (${meta.transliteration}) in sequence with a tiny crisp beat between each: every syllable strictly 1 short harakat, NEVER spell letter names, NEVER elongate the final syllable. Exact makharijul huruf.`;
  }

  // 6. Jilid 6 full Tajwid phrases & Surah Al-Ikhlas
  if (meta.level === 6) {
    return `Classical Arabic Quran Qari reciting in authentic Murattal Tajwid applying ${meta.harakatRule || 'full Quranic Tajwid'} with exact ghunnah, idgham, iqlab, ikhfa, qalqalah, and clean Waqaf at the end. Recite ONLY the Arabic.`;
  }

  // 7. Jilid 5 Hal. 1 (Alif Lam, Ghunnah, Tasydid)
  if (meta.level === 5) {
    return `Classical Arabic Quran Tajwid teacher reciting with exact ${meta.harakatRule || 'Tajwid'} (${meta.transliteration}): pronounce geminated tasydid clearly, hold 2-harakat nasal ghunnah ONLY on Nun/Mim tasydid, and pronounce the final short vowel clearly without dropping it. Recite ONLY the Arabic.`;
  }

  // 8. Jilid 4 (Tanwin, Qalqalah, Non-Qalqalah Sukun, Huruf Lin)
  if (meta.level === 4) {
    if (rule.includes('qalqalah')) {
      return `Classical Arabic Quran Tajwid teacher reciting (${meta.transliteration}) with crisp Qalqalah Sughra bounce on the sukun letter and full clear final harakat/tanwin without dropping it. Recite ONLY the Arabic.`;
    }
    if (rule.includes('sukun') || rule.includes('izhar')) {
      return `Classical Arabic Quran Tajwid teacher reciting (${meta.transliteration}) with smooth non-Qalqalah sukun (NEVER bounce the sukun letter) and clear full final harakat. Recite ONLY the Arabic.`;
    }
    if (rule.includes('lin')) {
      return `Classical Arabic Quran Tajwid teacher reciting Huruf Lin (${meta.transliteration}) smoothly and pronouncing the full final Tanwin ending clearly without dropping it. Recite ONLY the Arabic.`;
    }
    return `Classical Arabic Quran Tajwid teacher teaching Tanwin (${meta.transliteration}): pronounce the full final Tanwin ending (-an / -in / -un) clearly without pausing or dropping it, exact 2-harakat Mad where present. Recite ONLY the Arabic.`;
  }

  // 9. Jilid 2 & 3 (Connected words, Kasrah, Dhammah, Mad Thabi'i)
  const hasTanwin = /[\u064B\u064C\u064D]/.test(spokenArabic);
  if (hasTanwin) {
    return `Classical Arabic Quran Tajwid teacher reciting (${meta.transliteration}): pronounce exact 1-harakat short vowels, 2-harakat Mad Thabii, and the full final Tanwin clearly without dropping it. Recite ONLY the Arabic.`;
  }

  return `Classical Arabic Quran Tajwid teacher reciting (${meta.transliteration}): pronounce every harakat crisply including the final short vowel (never drop the final vowel), exact 2-harakat Mad Thabii where marked, exact makharijul huruf. Recite ONLY the Arabic.`;
}

/**
 * Estimates reasonable min/max audio durations (in seconds) after silence trimming
 * so corrupted or rambling TTS clips are automatically detected and retried.
 */
function getDurationBounds(rawText) {
  const trimmed = rawText.trim();
  const baseLen = stripHarakat(trimmed).length;
  const wordCount = trimmed.split(/\s+/).length;

  if (trimmed === 'الٓمٓ' || trimmed === 'الم' || trimmed === 'يٰسٓ' || trimmed === 'حٰمٓ') {
    return { minSec: 0.9, maxSec: 8.5 };
  }
  if (wordCount === 1 && baseLen <= 2) {
    return { minSec: 0.16, maxSec: 2.3 };
  }
  if (wordCount <= 3 && baseLen <= 9) {
    return { minSec: 0.3, maxSec: 4.0 };
  }
  return { minSec: 0.45, maxSec: 9.5 };
}

async function probeDurationSeconds(filePath) {
  try {
    const { stdout } = await execFileAsync(
      'ffprobe',
      [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'default=noprint_wrappers=1:nokey=1',
        filePath,
      ],
      { timeout: 10000 }
    );
    const val = parseFloat(stdout.trim());
    return Number.isFinite(val) ? val : null;
  } catch {
    return null;
  }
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

  function registerEntry({
    ttsText,
    folder,
    baseName,
    label,
    level,
    page,
    id,
    transliteration,
    harakatRule,
  }) {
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

    const meta = { id, level, page, transliteration, harakatRule };
    const spokenArabic = normalizeForArabicTts(key, meta);
    const styleHint = buildTajwidStyleHint(key, spokenArabic, meta);

    byTtsText.set(key, {
      id,
      level,
      page,
      ttsText: key,
      spokenArabic,
      styleHint,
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
            transliteration: tile.transliteration,
            harakatRule: tile.harakatRule,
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
      const correctOpt = q.options.find((o) => o.id === q.correctOptionId);
      registerEntry({
        ttsText: key,
        folder: 'ujian',
        baseName: `${q.id}_${slug}`,
        label: `Ujian Jilid ${lvl.level} (${q.id})`,
        level: lvl.level,
        page: 0,
        id: q.id,
        transliteration: correctOpt?.label || slug,
        harakatRule: 'Evaluasi Ujian',
      });
    }
  }

  return Array.from(byTtsText.values());
}

async function synthesizeCharonGeminiMp3(entry) {
  const { minSec, maxSec } = getDurationBounds(entry.ttsText);
  const tmpWav = path.join(os.tmpdir(), `tahsin-charon-${crypto.randomUUID()}.wav`);
  const tmpMp3 = path.join(os.tmpdir(), `tahsin-charon-${crypto.randomUUID()}.mp3`);

  try {
    let lastErr = null;
    for (let attempt = 1; attempt <= 5; attempt++) {
      try {
        const res = await fetch(TTS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            arabic: entry.spokenArabic,
            slow: false,
            styleHint: entry.styleHint,
            bypassCache: attempt > 1,
          }),
        });

        if (res.status === 429) {
          const waitMs = 2500 * attempt;
          await new Promise((r) => setTimeout(r, waitMs));
          throw new Error(`HTTP 429 rate limited on ${entry.id}`);
        }
        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          throw new Error(`HTTP ${res.status} on ${entry.id}: ${errText.slice(0, 120)}`);
        }

        const data = await res.json();
        if (!data?.audioBase64) {
          throw new Error(`Empty audioBase64 on ${entry.id}`);
        }

        const wavBuf = Buffer.from(data.audioBase64, 'base64');
        if (wavBuf.length < 1000) {
          throw new Error(`WAV too small (${wavBuf.length} bytes) on ${entry.id}`);
        }

        fs.writeFileSync(tmpWav, wavBuf);

        // Trim leading/trailing silence cleanly and encode crisp 24kHz 96kbps mono MP3
        await execFileAsync(
          'ffmpeg',
          [
            '-y',
            '-i',
            tmpWav,
            '-af',
            'silenceremove=start_periods=1:start_duration=0:start_threshold=-40dB:detection=peak,areverse,silenceremove=start_periods=1:start_duration=0:start_threshold=-40dB:detection=peak,areverse',
            '-ar',
            '24000',
            '-ac',
            '1',
            '-b:a',
            '96k',
            tmpMp3,
          ],
          { timeout: 15000 }
        );

        if (!fs.existsSync(tmpMp3) || fs.statSync(tmpMp3).size < 600) {
          throw new Error(`Trimmed MP3 too small on ${entry.id}`);
        }

        const duration = await probeDurationSeconds(tmpMp3);
        if (duration !== null && (duration < minSec || duration > maxSec)) {
          if (attempt < 4) {
            throw new Error(
              `Duration ${duration.toFixed(2)}s out of [${minSec}s..${maxSec}s] for ${entry.id} (${entry.ttsText})`
            );
          }
        }

        fs.copyFileSync(tmpMp3, entry.diskPath);
        return duration;
      } catch (err) {
        lastErr = err;
        if (attempt < 5) {
          await new Promise((r) => setTimeout(r, 800 * attempt));
        }
      }
    }
    throw lastErr || new Error(`Failed after retries on ${entry.id}`);
  } finally {
    fs.rmSync(tmpWav, { force: true });
    fs.rmSync(tmpMp3, { force: true });
  }
}

async function main() {
  const forceRegenerate = process.argv.includes('--force');
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlyFilter = onlyArg ? onlyArg.slice('--only='.length).toLowerCase() : null;
  const startArg = process.argv.find((a) => a.startsWith('--start='));
  const startIndex = startArg ? Math.max(0, parseInt(startArg.slice('--start='.length), 10) || 0) : 0;

  const entries = collectAudioEntries();
  console.log(
    `Found ${entries.length} unique Arabic audio entries. Voice: ${VOICE_LABEL} | force=${forceRegenerate}`
  );

  let generated = 0;
  let skipped = 0;
  let failed = 0;
  const failedItems = [];

  const BATCH_SIZE = 3;
  for (let i = startIndex; i < entries.length; i += BATCH_SIZE) {
    const batch = entries.slice(i, i + BATCH_SIZE);
    let batchGenerated = 0;

    await Promise.all(
      batch.map(async (entry) => {
        fs.mkdirSync(path.dirname(entry.diskPath), { recursive: true });
        const matchesFilter =
          !onlyFilter ||
          entry.fileName.toLowerCase().includes(onlyFilter) ||
          entry.id.toLowerCase().includes(onlyFilter) ||
          entry.folder.toLowerCase().includes(onlyFilter);

        if (!matchesFilter) {
          skipped++;
          return;
        }

        if (!forceRegenerate && fs.existsSync(entry.diskPath) && fs.statSync(entry.diskPath).size > 500) {
          skipped++;
          return;
        }

        try {
          await synthesizeCharonGeminiMp3(entry);
          generated++;
          batchGenerated++;
        } catch (err) {
          failed++;
          failedItems.push({ id: entry.id, text: entry.ttsText, error: err?.message || String(err) });
          console.error(`ERROR [${entry.id}] ${entry.ttsText}: ${err?.message || err}`);
        }
      })
    );

    if (batchGenerated > 0) {
      if (generated % 15 === 0 || i + BATCH_SIZE >= entries.length) {
        console.log(
          `Progress: ${Math.min(i + BATCH_SIZE, entries.length)}/${entries.length} (generated ${generated}, failed ${failed})`
        );
      }
      await new Promise((r) => setTimeout(r, 150));
    }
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

  const tsContent = `// Auto-generated by scripts/generate-audio-assets.mjs (Voice: ${VOICE_LABEL})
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
    `Suara bawaan: **${VOICE_LABEL}** (guru Tahsin/Tajwid Bahasa Arab Klasik).`,
    'Setiap bacaan huruf/kata disimpan sebagai 1 file `.mp3` dengan nama yang mudah dikenali.',
    'Anda dapat mengganti pelafalan per 1 huruf langsung melalui **Studio Audio** (Rekam mikrofon atau Unggah file) di tab Profil, atau dengan mengganti file `.mp3` di bawah ini.',
    '',
    '| File Asset | Teks Arab | Bacaan / Keterangan |',
    '| --- | --- | --- |',
    ...entries.map((e) => `| \`public${e.publicPath}\` | ${e.ttsText} | ${e.label} |`),
    '',
  ];
  fs.writeFileSync(CATALOG_MD_PATH, lines.join('\n'), 'utf8');

  console.log(
    `Done! Generated: ${generated}, Skipped: ${skipped}, Failed: ${failed}, Total: ${entries.length}`
  );
  if (failedItems.length > 0) {
    console.error('Failed items:', JSON.stringify(failedItems, null, 2));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Failed to generate audio assets:', err);
  process.exit(1);
});
