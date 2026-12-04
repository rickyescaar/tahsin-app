import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeArabicRecitationScore,
  evaluateRecitationAgainstTiles,
  normalizeArabicForRecitation,
  toArabicIndicNumber,
  type RecitationTargetTile,
} from './recitationMatcher.ts';

const SAMPLE_JILID_1: RecitationTargetTile[] = [
  { id: '1-1-1', arabic: 'اَ', transliteration: 'a', letterName: 'Alif' },
  { id: '1-1-2', arabic: 'بَ', transliteration: 'ba', letterName: 'Ba' },
  { id: '1-1-3', arabic: 'اَ بَ', transliteration: 'a - ba', letterName: 'Alif + Ba' },
  { id: '1-1-4', arabic: 'تَ', transliteration: 'ta', letterName: 'Ta' },
];

const SAMPLE_JILID_6: RecitationTargetTile[] = [
  {
    id: '6-1-1',
    arabic: 'قُلْ هُوَ اللّٰهُ أَحَدٌ',
    transliteration: 'qul huwallahu ahad',
    letterName: 'Al-Ikhlas 1',
  },
  {
    id: '6-1-2',
    arabic: 'اللّٰهُ الصَّمَدُ',
    transliteration: 'allahush shamad',
    letterName: 'Al-Ikhlas 2',
  },
];

test('normalizeArabicForRecitation strips harakat and unifies alif/ta-marbutah/alif-maqsurah', () => {
  assert.equal(normalizeArabicForRecitation('إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ'), 'انا اعطيناك الكوثر');
  assert.equal(normalizeArabicForRecitation('رَحْمَةً عَلَىٰ'), 'رحمه علي');
});

test('single-letter phonetic aliases match valid letter names and reject wrong letters', () => {
  assert.ok(computeArabicRecitationScore('بَ', 'باء') >= 0.9);
  assert.ok(computeArabicRecitationScore('اَ', 'ألف') >= 0.9);
  assert.equal(computeArabicRecitationScore('بَ', 'جيم'), 0);
  assert.equal(computeArabicRecitationScore('تَ', 'سين'), 0);
});

test('evaluateRecitationAgainstTiles advances smoothly on valid utterance and supports multi-tile span', () => {
  const singleRes = evaluateRecitationAgainstTiles(SAMPLE_JILID_1, 0, 'ألف', true);
  assert.deepEqual(singleRes.matchedIndices, [0]);
  assert.equal(singleRes.nextCursorIndex, 1);
  assert.equal(singleRes.isMismatch, false);

  const multiRes = evaluateRecitationAgainstTiles(SAMPLE_JILID_1, 0, 'ألف باء', true);
  assert.deepEqual(multiRes.matchedIndices, [0, 1]);
  assert.equal(multiRes.nextCursorIndex, 2);
  assert.equal(multiRes.isMismatch, false);
});

test('evaluateRecitationAgainstTiles flags mismatch only on final transcript and holds cursor', () => {
  const interimWrong = evaluateRecitationAgainstTiles(SAMPLE_JILID_1, 1, 'سين', false);
  assert.equal(interimWrong.isMismatch, false);
  assert.equal(interimWrong.nextCursorIndex, 1);

  const finalWrong = evaluateRecitationAgainstTiles(SAMPLE_JILID_1, 1, 'سين', true);
  assert.equal(finalWrong.isMismatch, true);
  assert.equal(finalWrong.nextCursorIndex, 1);
});

test('Jilid 6 verses match accurately with minor ASR normalization differences and flag wrong verse', () => {
  const rightVerse = evaluateRecitationAgainstTiles(SAMPLE_JILID_6, 0, 'قل هو الله احد', true);
  assert.deepEqual(rightVerse.matchedIndices, [0]);
  assert.equal(rightVerse.nextCursorIndex, 1);
  assert.equal(rightVerse.isMismatch, false);

  const wrongVerse = evaluateRecitationAgainstTiles(
    SAMPLE_JILID_6,
    0,
    'بسم الله الرحمن الرحيم',
    true
  );
  assert.equal(wrongVerse.isMismatch, true);
  assert.equal(wrongVerse.nextCursorIndex, 0);
});

test('toArabicIndicNumber converts Western digits cleanly', () => {
  assert.equal(toArabicIndicNumber(1), '١');
  assert.equal(toArabicIndicNumber(24), '٢٤');
});
