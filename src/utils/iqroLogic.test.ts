import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyExamResultToProfile,
  applyPageCompletionToProfile,
  buildWeeklyReportSeries,
  calculateStreak,
  canAccessLevel,
  createInitialExamState,
  evaluateExamAnswer,
  formatSecondsMMSS,
  tickExamTimer,
  validateProfileForm,
} from './iqroLogic';
import { IQRO_LEVELS } from '../data/iqroCurriculum';
import type { LearnerProfile } from '../types/iqro';

function makeProfile(overrides: Partial<LearnerProfile> = {}): LearnerProfile {
  return {
    uid: 'user-1',
    displayName: 'Aisyah Rahma',
    email: 'aisyah@example.com',
    bio: 'Belajar Iqro setiap pagi',
    dailyGoalPages: 2,
    unlockedLevel: 1,
    passedLevels: [],
    completedPages: [],
    achievements: [],
    totalAudioPlays: 0,
    totalStudyMinutes: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: '2026-12-01',
    ...overrides,
  };
}

test('canAccessLevel strictly blocks locked levels until prior exam passed', () => {
  assert.equal(canAccessLevel(1, 1), true);
  assert.equal(canAccessLevel(2, 1), false);
  assert.equal(canAccessLevel(6, 1), false);
  assert.equal(canAccessLevel(2, 2), true);
  assert.equal(canAccessLevel(3, 2), false);
  assert.equal(canAccessLevel(0, 6), false);
  assert.equal(canAccessLevel(7, 6), false);
});

test('evaluateExamAnswer enforces must-be-correct rule before advancing', () => {
  const questions = IQRO_LEVELS[0].examQuestions.slice(0, 2);
  let state = createInitialExamState(1, questions, 90);

  const wrongOption = questions[0].options.find((o) => o.id !== questions[0].correctOptionId)!;
  state = evaluateExamAnswer(state, questions[0], wrongOption.id);

  assert.equal(state.currentIndex, 0, 'Must stay on question 0 after wrong answer');
  assert.equal(state.wrongAttempts, 1);
  assert.equal(state.correctAnswers, 0);
  assert.equal(state.status, 'running');
  assert.equal(state.lastFeedback?.type, 'wrong');

  // Now answer question 0 correctly -> advances to question 1
  state = evaluateExamAnswer(state, questions[0], questions[0].correctOptionId);
  assert.equal(state.currentIndex, 1);
  assert.equal(state.correctAnswers, 1);
  assert.equal(state.status, 'running');

  // Answer final question correctly -> status becomes passed
  state = evaluateExamAnswer(state, questions[1], questions[1].correctOptionId);
  assert.equal(state.status, 'passed');
  assert.equal(state.correctAnswers, 2);
});

test('tickExamTimer ends exam in timeout at 0 seconds and prevents passing', () => {
  const questions = IQRO_LEVELS[0].examQuestions.slice(0, 2);
  let state = createInitialExamState(1, questions, 2);

  state = tickExamTimer(state);
  assert.equal(state.remainingSeconds, 1);
  assert.equal(state.status, 'running');

  state = tickExamTimer(state);
  assert.equal(state.remainingSeconds, 0);
  assert.equal(state.status, 'timeout');

  // Answering after timeout does not allow passing
  const afterAttempt = evaluateExamAnswer(state, questions[0], questions[0].correctOptionId);
  assert.equal(afterAttempt.status, 'timeout');
  assert.equal(afterAttempt.correctAnswers, 0);
});

test('applyExamResultToProfile unlocks next level only when passed and awards achievements', () => {
  const base = makeProfile({ unlockedLevel: 1, passedLevels: [] });

  // Failed exam must NOT unlock level 2
  const failed = applyExamResultToProfile(
    base,
    { level: 1, passed: false, wrongAttempts: 2, timeSpentSeconds: 120 },
    '2026-12-02'
  );
  assert.equal(failed.profile.unlockedLevel, 1);
  assert.equal(failed.unlockedNextLevel, false);
  assert.deepEqual(failed.profile.passedLevels, []);

  // Passed exam with 0 wrong attempts unlocks level 2, iqro_1_master, and perfect_exam
  const passed = applyExamResultToProfile(
    base,
    { level: 1, passed: true, wrongAttempts: 0, timeSpentSeconds: 45 },
    '2026-12-02'
  );
  assert.equal(passed.profile.unlockedLevel, 2);
  assert.equal(passed.unlockedNextLevel, true);
  assert.deepEqual(passed.profile.passedLevels, [1]);
  assert.ok(passed.newlyUnlockedAchievements.includes('iqro_1_master'));
  assert.ok(passed.newlyUnlockedAchievements.includes('perfect_exam'));
});

test('calculateStreak increments on consecutive days and resets on gap', () => {
  assert.equal(calculateStreak('2026-12-01', 2, '2026-12-02'), 3);
  assert.equal(calculateStreak('2026-12-02', 3, '2026-12-02'), 3);
  assert.equal(calculateStreak('2026-11-28', 5, '2026-12-02'), 1);
});

test('applyPageCompletionToProfile marks page complete and awards first_page + daily_goal_met', () => {
  const base = makeProfile({ dailyGoalPages: 1 });
  const res = applyPageCompletionToProfile(base, 1, 1, '2026-12-02');
  assert.equal(res.alreadyCompleted, false);
  assert.ok(res.profile.completedPages.includes('1-1'));
  assert.ok(res.newlyUnlockedAchievements.includes('first_page'));
  assert.ok(res.newlyUnlockedAchievements.includes('daily_goal_met'));
});

test('buildWeeklyReportSeries generates 7 ordered days ending on today', () => {
  const series = buildWeeklyReportSeries(
    [
      {
        date: '2026-12-02',
        pagesCompleted: 3,
        audioListened: 14,
        examsAttempted: 1,
        examsPassed: 1,
        studyMinutes: 18,
        lastLevel: 2,
      },
    ],
    '2026-12-02',
    7
  );
  assert.equal(series.length, 7);
  assert.equal(series[0].date, '2026-11-26');
  assert.equal(series[6].date, '2026-12-02');
  assert.equal(series[6].pagesCompleted, 3);
  assert.equal(series[6].studyMinutes, 18);
});

test('validateProfileForm rejects invalid empty name or out-of-bounds daily goal', () => {
  assert.equal(validateProfileForm({ displayName: '   ', bio: '', dailyGoalPages: 2 }).valid, false);
  assert.equal(validateProfileForm({ displayName: 'Budi', bio: '', dailyGoalPages: 0 }).valid, false);
  assert.equal(validateProfileForm({ displayName: 'Budi', bio: '', dailyGoalPages: 25 }).valid, false);
  const ok = validateProfileForm({ displayName: '  Budi Santoso  ', bio: 'Target khatam', dailyGoalPages: 3 });
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized?.displayName, 'Budi Santoso');
  assert.equal(formatSecondsMMSS(95), '01:35');
});

test('onboarding helpers handle returning cloud profiles, coachmark steps, and nickname fallback', async () => {
  const {
    advanceCoachmarkStep,
    normalizeQuickSetupName,
    shouldSkipQuickSetupForCloudProfile,
  } = await import('./iqroLogic');

  const brandNew = makeProfile({ completedPages: [], passedLevels: [], totalAudioPlays: 0 });
  const returning = makeProfile({ completedPages: ['1-1'] });
  assert.equal(shouldSkipQuickSetupForCloudProfile(brandNew), false);
  assert.equal(shouldSkipQuickSetupForCloudProfile(returning), true);

  assert.equal(advanceCoachmarkStep(1), 2);
  assert.equal(advanceCoachmarkStep(2), 3);
  assert.equal(advanceCoachmarkStep(3), null);
  assert.equal(advanceCoachmarkStep(null), null);

  assert.equal(normalizeQuickSetupName('  Rina  '), 'Rina');
  assert.equal(normalizeQuickSetupName('   ', 'Tamu Iqro'), 'Tamu Iqro');
});

test('level mission status and previous-level recommendation compute 100% completion accurately', async () => {
  const { getLevelMissionStatus, getPreviousLevelRecommendation, upsertWeakItem, removeWeakItem } =
    await import('./iqroLogic');

  const lvl1 = IQRO_LEVELS[0];
  const incompleteProfile = makeProfile({ completedPages: ['1-1', '1-2'], passedLevels: [] });

  const status1 = getLevelMissionStatus(lvl1, incompleteProfile);
  assert.equal(status1.completedPagesCount, 2);
  assert.equal(status1.totalPagesCount, lvl1.pages.length);
  assert.equal(status1.examPassed, false);
  assert.equal(status1.isComplete, false);

  const recForLvl2 = getPreviousLevelRecommendation(2, IQRO_LEVELS, incompleteProfile);
  assert.equal(recForLvl2.shouldRecommend, true);
  assert.equal(recForLvl2.previousLevel, 1);

  const allLvl1Pages = lvl1.pages.map((p) => `1-${p.pageNumber}`);
  const completeLvl1Profile = makeProfile({ completedPages: allLvl1Pages, passedLevels: [1] });
  const doneStatus = getLevelMissionStatus(lvl1, completeLvl1Profile);
  assert.equal(doneStatus.isComplete, true);
  assert.equal(doneStatus.completionPercent, 100);
  assert.equal(getPreviousLevelRecommendation(2, IQRO_LEVELS, completeLvl1Profile).shouldRecommend, false);

  // Weak letter upsert & removal
  let weak = upsertWeakItem([], {
    id: 'w-tsa',
    arabic: 'ثَ',
    transliteration: 'tsa',
    letterName: 'Tsa',
    makhrajLabel: 'Ujung lidah',
    hint: 'Titik tiga di atas',
    level: 1,
    ttsText: 'ثَ',
  });
  assert.equal(weak.length, 1);
  assert.equal(weak[0].wrongCount, 1);
  weak = upsertWeakItem(weak, {
    id: 'w-tsa',
    arabic: 'ثَ',
    transliteration: 'tsa',
    letterName: 'Tsa',
    makhrajLabel: 'Ujung lidah',
    hint: 'Titik tiga di atas',
    level: 1,
    ttsText: 'ثَ',
  });
  assert.equal(weak[0].wrongCount, 2);
  weak = removeWeakItem(weak, 'w-tsa');
  assert.equal(weak.length, 0);
});

test('shufflePageRows preserves all tiles, chunks into 3 columns, and changes order', async () => {
  const { chunkIntoRows, shufflePageRows } = await import('./iqroLogic');

  const page1Rows = IQRO_LEVELS[0].pages[0].rows;
  const originalFlat = page1Rows.flat();
  const originalOrder = originalFlat.map((t) => t.id).join('|');

  const shuffledRows = shufflePageRows(page1Rows, 3);
  assert.equal(shuffledRows.length, page1Rows.length);
  assert.deepEqual(
    shuffledRows.map((r) => r.length),
    page1Rows.map((r) => r.length)
  );

  const shuffledFlat = shuffledRows.flat();
  assert.equal(shuffledFlat.length, originalFlat.length);
  assert.deepEqual(
    [...shuffledFlat.map((t) => t.id)].sort(),
    [...originalFlat.map((t) => t.id)].sort()
  );
  assert.notEqual(shuffledFlat.map((t) => t.id).join('|'), originalOrder);

  // chunkIntoRows handles non-multiple lengths cleanly
  const chunks = chunkIntoRows([1, 2, 3, 4, 5], 3);
  assert.deepEqual(chunks, [
    [1, 2, 3],
    [4, 5],
  ]);
});

test('every Jilid 1-6 tile, exam question, and onboarding demo maps to an existing static MP3 asset', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { getStaticAudioAssetUrl } = await import('../data/audioAssets');

  const requiredTexts: string[] = ['أَ', 'بَ'];
  for (const lvl of IQRO_LEVELS) {
    for (const page of lvl.pages) {
      for (const row of page.rows) {
        for (const tile of row) {
          requiredTexts.push(tile.ttsText);
        }
      }
    }
    for (const q of lvl.examQuestions) {
      requiredTexts.push(q.ttsText);
    }
  }

  for (const text of requiredTexts) {
    const assetUrl = getStaticAudioAssetUrl(text);
    assert.ok(assetUrl, `Missing static audio asset mapping for "${text}"`);
    const diskPath = path.join(process.cwd(), 'public', assetUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing MP3 file on disk: ${diskPath}`);
    assert.ok(fs.statSync(diskPath).size > 500, `MP3 file unexpectedly small: ${diskPath}`);
  }
});

test('shouldUseFullWidthRows keeps Jilid 1-4 & 5 Hal. 1 as 3-col grids and switches Jilid 5 Hal. 2 + Jilid 6 to full-width Mushaf lines with 6-8 rows per page', async () => {
  const { shouldUseFullWidthRows } = await import('./iqroLogic');

  for (const lvl of IQRO_LEVELS) {
    for (const page of lvl.pages) {
      const isFullWidth = shouldUseFullWidthRows(page.rows);
      const expectedFullWidth =
        (lvl.level === 5 && page.pageNumber === 2) || lvl.level === 6;
      assert.equal(
        isFullWidth,
        expectedFullWidth,
        `Unexpected layout mode for Jilid ${lvl.level} Hal. ${page.pageNumber}`
      );

      const renderedRowCount = isFullWidth ? page.rows.flat().length : page.rows.length;
      assert.ok(
        renderedRowCount >= 6 && renderedRowCount <= 8,
        `Jilid ${lvl.level} Hal. ${page.pageNumber} has ${renderedRowCount} printed rows (expected 6-8)`
      );
    }
  }
});



