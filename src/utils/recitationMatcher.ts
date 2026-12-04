export interface RecitationTargetTile {
  id: string;
  arabic: string;
  transliteration: string;
  letterName: string;
}

export interface RecitationMatchOutcome {
  matchedIndices: number[];
  nextCursorIndex: number;
  isMismatch: boolean;
  normalizedHeard: string;
  similarityScore: number;
}

const ARABIC_DIACRITICS_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const NON_ARABIC_OR_SPACE_RE = /[^\u0621-\u064A\s]/g;

/**
 * Common ASR outputs produced by Web Speech API (ar-SA) and Whisper Quran
 * when a learner recites an isolated Hijaiyah letter or short syllable.
 */
const SINGLE_LETTER_ALIASES: Record<string, string[]> = {
  ا: ['ا', 'اه', 'اء', 'الف', 'الالف', 'ان', 'ام', 'ايه', 'اي', 'ها'],
  ب: ['ب', 'با', 'باء', 'به', 'بي', 'بو', 'بابا'],
  ت: ['ت', 'تا', 'تاء', 'ته', 'تي', 'تو'],
  ث: ['ث', 'ثا', 'ثاء', 'ثه', 'ثي', 'ثو', 'سا'],
  ج: ['ج', 'جا', 'جاء', 'جيم', 'جه', 'جي', 'جو'],
  ح: ['ح', 'حا', 'حاء', 'حه', 'حي', 'حو'],
  خ: ['خ', 'خا', 'خاء', 'خه', 'خي', 'خو'],
  د: ['د', 'دا', 'دال', 'ده', 'دي', 'دو'],
  ذ: ['ذ', 'ذا', 'ذال', 'ذه', 'ذي', 'ذو', 'زا'],
  ر: ['ر', 'را', 'راء', 'ره', 'ري', 'رو'],
  ز: ['ز', 'زا', 'زاي', 'زين', 'زه', 'زي', 'زو'],
  س: ['س', 'سا', 'سين', 'سه', 'سي', 'سو'],
  ش: ['ش', 'شا', 'شين', 'شه', 'شي', 'شو'],
  ص: ['ص', 'صا', 'صاد', 'صه', 'صي', 'صو'],
  ض: ['ض', 'ضا', 'ضاد', 'ضه', 'ضي', 'ضو'],
  ط: ['ط', 'طا', 'طاء', 'طه', 'طي', 'طو'],
  ظ: ['ظ', 'ظا', 'ظاء', 'ظه', 'ظي', 'ظو'],
  ع: ['ع', 'عا', 'عين', 'عه', 'عي', 'عو'],
  غ: ['غ', 'غا', 'غين', 'غه', 'غي', 'غو'],
  ف: ['ف', 'فا', 'فاء', 'فه', 'في', 'فو'],
  ق: ['ق', 'قا', 'قاف', 'قه', 'قي', 'قو'],
  ك: ['ك', 'كا', 'كاف', 'كه', 'كي', 'كو'],
  ل: ['ل', 'لا', 'لام', 'له', 'لي', 'لو'],
  م: ['م', 'ما', 'ميم', 'مه', 'مي', 'مو'],
  ن: ['ن', 'نا', 'نون', 'نه', 'ني', 'نو'],
  و: ['و', 'وا', 'واو', 'وه', 'وي', 'وو'],
  ه: ['ه', 'ها', 'هاء', 'هي', 'هو'],
  ي: ['ي', 'يا', 'ياء', 'يه', 'يو'],
};

/**
 * Normalizes Arabic text for robust recitation matching across both
 * browser speech recognition and Whisper Quran transcriptions.
 */
export function normalizeArabicForRecitation(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/\u0640/g, '') // strip tatweel
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ء/g, '')
    .replace(NON_ARABIC_OR_SPACE_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function compactArabic(raw: string): string {
  return normalizeArabicForRecitation(raw).replace(/\s+/g, '');
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j++) {
    prev[j] = j;
  }

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) {
      prev[j] = curr[j];
    }
  }

  return prev[b.length];
}

function stripElongatedVowels(compact: string): string {
  // Collapse trailing/internal lone Alif/Ya/Waw when comparing short Iqro syllable drills
  return compact.replace(/(.)\1+/g, '$1');
}

function matchesSingleLetter(targetChar: string, heardNormalized: string): boolean {
  const aliases = SINGLE_LETTER_ALIASES[targetChar];
  const heardTokens = heardNormalized.split(' ').filter(Boolean);
  const heardCompact = heardNormalized.replace(/\s+/g, '');

  if (heardCompact === targetChar) return true;
  if (aliases) {
    if (aliases.includes(heardCompact)) return true;
    for (const token of heardTokens) {
      if (aliases.includes(token)) return true;
    }
  }
  return false;
}

/**
 * Computes a 0..1 similarity score between an expected Arabic Iqro unit
 * and the transcribed speech string.
 */
export function computeArabicRecitationScore(expectedArabic: string, heardArabic: string): number {
  const expNorm = normalizeArabicForRecitation(expectedArabic);
  const heardNorm = normalizeArabicForRecitation(heardArabic);
  if (!expNorm || !heardNorm) return 0;

  const expCompact = expNorm.replace(/\s+/g, '');
  const heardCompact = heardNorm.replace(/\s+/g, '');

  if (expCompact === heardCompact) return 1;

  // Single Hijaiyah letter (Jilid 1)
  if (expCompact.length === 1) {
    return matchesSingleLetter(expCompact, heardNorm) ? 0.96 : 0;
  }

  // Short 2-3 letter syllable combos (e.g. اَ بَ, بَ اَ, اَ بَ اَ)
  if (expCompact.length <= 3) {
    // Check direct containment (e.g. ASR adds trailing alif/ha: ابا for اب)
    const expDedupe = stripElongatedVowels(expCompact);
    const heardDedupe = stripElongatedVowels(heardCompact);
    if (heardCompact === expCompact || heardDedupe === expDedupe) return 0.92;

    // Match letter-by-letter if user spoke separated letter names ("ba a")
    const heardWords = heardNorm.split(' ').filter(Boolean);
    if (heardWords.length === expCompact.length) {
      let letterHits = 0;
      for (let i = 0; i < expCompact.length; i++) {
        if (matchesSingleLetter(expCompact[i], heardWords[i])) {
          letterHits += 1;
        }
      }
      if (letterHits === expCompact.length) return 0.94;
    }

    // Check ordered subsequence match when ASR inserts vowel letters (ا / ه / و / ي)
    const vowelFlexibleExp = expCompact;
    const vowelStrippedHeard = heardCompact.replace(/[اهوي]/g, (ch, idx) =>
      idx === 0 || vowelFlexibleExp.includes(ch) ? ch : ''
    );
    if (vowelStrippedHeard === vowelFlexibleExp) return 0.88;

    const dist = levenshteinDistance(expCompact, heardCompact);
    const maxLen = Math.max(expCompact.length, heardCompact.length);
    return Math.max(0, 1 - dist / maxLen);
  }

  // Medium words & full Quranic phrases (Jilid 3–6)
  if (heardCompact.includes(expCompact) || expCompact.includes(heardCompact)) {
    const ratio = Math.min(expCompact.length, heardCompact.length) / Math.max(expCompact.length, heardCompact.length);
    if (ratio >= 0.65) return Math.min(1, ratio + 0.25);
  }

  // Compare full string distance AND word-level overlap
  const dist = levenshteinDistance(expCompact, heardCompact);
  const charSim = Math.max(0, 1 - dist / Math.max(expCompact.length, heardCompact.length));

  const expWords = expNorm.split(' ').filter(Boolean);
  const heardWords = heardNorm.split(' ').filter(Boolean);
  if (expWords.length >= 2 && heardWords.length >= 1) {
    let matchedWords = 0;
    for (const ew of expWords) {
      const best = heardWords.reduce((acc, hw) => {
        const d = levenshteinDistance(ew, hw);
        const s = Math.max(0, 1 - d / Math.max(ew.length, hw.length));
        return Math.max(acc, s);
      }, 0);
      if (best >= 0.68) matchedWords += 1;
    }
    const wordSim = matchedWords / expWords.length;
    return Math.max(charSim, wordSim * 0.95);
  }

  return charSim;
}

function getMatchThreshold(expectedArabic: string): number {
  const len = compactArabic(expectedArabic).length;
  if (len <= 1) return 0.85;
  if (len <= 3) return 0.66;
  if (len <= 8) return 0.62;
  return 0.56;
}

/**
 * Evaluates a speech transcript against the page's tile sequence starting at `cursorIndex`.
 * Supports smooth karaoke multi-tile progression (up to 3 consecutive tiles in one utterance)
 * and holds cursor + signals mismatch only on final transcripts so interim speech never flashes false red.
 */
export function evaluateRecitationAgainstTiles(
  tiles: RecitationTargetTile[],
  cursorIndex: number,
  heardText: string,
  isFinal: boolean
): RecitationMatchOutcome {
  const normalizedHeard = normalizeArabicForRecitation(heardText);
  if (!normalizedHeard || cursorIndex < 0 || cursorIndex >= tiles.length) {
    return {
      matchedIndices: [],
      nextCursorIndex: cursorIndex,
      isMismatch: false,
      normalizedHeard,
      similarityScore: 0,
    };
  }

  // 1. Check consecutive multi-tile match (1..3 tiles from cursorIndex)
  // For span > 1, require sufficient utterance length coverage and real evidence of the final tile
  // so reciting 1 verse never greedily skips the next verse.
  const maxSpan = Math.min(3, tiles.length - cursorIndex);
  const heardCompactLen = compactArabic(normalizedHeard).length;
  const heardWordsAll = normalizedHeard.split(' ').filter(Boolean);
  let bestSpan = 0;
  let bestScore = 0;

  for (let span = maxSpan; span >= 1; span--) {
    const spanTiles = tiles.slice(cursorIndex, cursorIndex + span);
    const combinedArabic = spanTiles.map((t) => t.arabic).join(' ');
    const combinedCompactLen = compactArabic(combinedArabic).length;

    if (span > 1) {
      if (heardCompactLen < Math.ceil(combinedCompactLen * 0.75)) {
        continue;
      }
      const lastTile = spanTiles[spanTiles.length - 1];
      const lastTileWordCount = Math.max(
        1,
        normalizeArabicForRecitation(lastTile.arabic).split(' ').filter(Boolean).length
      );
      const tailHeard = heardWordsAll.slice(-lastTileWordCount).join(' ');
      const tailScore = computeArabicRecitationScore(lastTile.arabic, tailHeard);
      if (tailScore < getMatchThreshold(lastTile.arabic) * 0.9) {
        continue;
      }
    }

    const score = computeArabicRecitationScore(combinedArabic, normalizedHeard);
    const threshold = getMatchThreshold(combinedArabic);
    if (score >= threshold) {
      bestSpan = span;
      bestScore = score;
      break;
    }
  }

  if (bestSpan > 0) {
    const matchedIndices: number[] = [];
    for (let i = 0; i < bestSpan; i++) {
      matchedIndices.push(cursorIndex + i);
    }
    return {
      matchedIndices,
      nextCursorIndex: Math.min(tiles.length, cursorIndex + bestSpan),
      isMismatch: false,
      normalizedHeard,
      similarityScore: bestScore,
    };
  }

  // 2. Also check if the user recited the current tile inside a longer trailing buffer
  const currentTile = tiles[cursorIndex];
  const heardWords = normalizedHeard.split(' ').filter(Boolean);
  if (heardWords.length > 1) {
    const tailWindow = heardWords.slice(-Math.min(heardWords.length, 4)).join(' ');
    const tailScore = computeArabicRecitationScore(currentTile.arabic, tailWindow);
    if (tailScore >= getMatchThreshold(currentTile.arabic)) {
      return {
        matchedIndices: [cursorIndex],
        nextCursorIndex: Math.min(tiles.length, cursorIndex + 1),
        isMismatch: false,
        normalizedHeard,
        similarityScore: tailScore,
      };
    }
  }

  const singleScore = computeArabicRecitationScore(currentTile.arabic, normalizedHeard);

  return {
    matchedIndices: [],
    nextCursorIndex: cursorIndex,
    isMismatch: isFinal && normalizedHeard.length > 0,
    normalizedHeard,
    similarityScore: singleScore,
  };
}

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicIndicNumber(num: number): string {
  return String(Math.max(0, Math.floor(num)))
    .split('')
    .map((ch) => ARABIC_INDIC_DIGITS[Number(ch)] ?? ch)
    .join('');
}
