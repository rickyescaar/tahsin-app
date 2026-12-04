import type {
  DailyLogRecord,
  ExamQuestion,
  ExamState,
  IqroLevel,
  LearnerProfile,
  LevelMissionStatus,
  WeakPracticeItem,
} from '../types/iqro';

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function canAccessLevel(level: number, unlockedLevel: number): boolean {
  if (level < 1 || level > 6) return false;
  return level <= Math.max(1, Math.min(6, unlockedLevel));
}

export function createInitialExamState(
  level: number,
  questions: ExamQuestion[],
  timeLimitSeconds: number
): ExamState {
  return {
    level,
    status: 'running',
    currentIndex: 0,
    totalQuestions: questions.length,
    correctAnswers: 0,
    wrongAttempts: 0,
    remainingSeconds: timeLimitSeconds,
    timeLimitSeconds,
    lockedWrongOptionIds: [],
    lastFeedback: null,
  };
}

/**
 * Strict must-be-correct exam transition:
 * - If status is not 'running' or time is 0, no further progression allowed.
 * - If selectedOptionId !== correctOptionId, learner STAYS on currentIndex,
 *   wrongAttempts increments, and correction hint is shown.
 * - Only when selectedOptionId === correctOptionId does the exam advance.
 */
export function evaluateExamAnswer(
  state: ExamState,
  question: ExamQuestion,
  selectedOptionId: string
): ExamState {
  if (state.status !== 'running' || state.remainingSeconds <= 0) {
    return state;
  }

  if (selectedOptionId !== question.correctOptionId) {
    const alreadyTried = state.lockedWrongOptionIds.includes(selectedOptionId);
    return {
      ...state,
      wrongAttempts: state.wrongAttempts + 1,
      lockedWrongOptionIds: alreadyTried
        ? state.lockedWrongOptionIds
        : [...state.lockedWrongOptionIds, selectedOptionId],
      lastFeedback: {
        type: 'wrong',
        message: `Belum tepat — harus benar untuk lanjut. ${question.correctionHint}`,
      },
    };
  }

  const nextCorrect = state.correctAnswers + 1;
  const nextIndex = state.currentIndex + 1;
  const isFinished = nextIndex >= state.totalQuestions;

  return {
    ...state,
    status: isFinished ? 'passed' : 'running',
    currentIndex: isFinished ? state.currentIndex : nextIndex,
    correctAnswers: nextCorrect,
    lockedWrongOptionIds: [],
    lastFeedback: {
      type: 'correct',
      message: isFinished
        ? 'Alhamdulillah! Semua soal dijawab benar dalam batas waktu.'
        : 'Tepat! Lanjut ke soal berikutnya.',
    },
  };
}

export function tickExamTimer(state: ExamState): ExamState {
  if (state.status !== 'running') {
    return state;
  }
  const nextSeconds = Math.max(0, state.remainingSeconds - 1);
  if (nextSeconds === 0) {
    return {
      ...state,
      remainingSeconds: 0,
      status: 'timeout',
      lastFeedback: {
        type: 'wrong',
        message: 'Waktu ujian habis. Anda belum dapat naik level — silakan ulangi ujian.',
      },
    };
  }
  return {
    ...state,
    remainingSeconds: nextSeconds,
  };
}

export function calculateStreak(
  lastActiveDate: string,
  currentStreak: number,
  today: string
): number {
  if (!lastActiveDate) return 1;
  if (lastActiveDate === today) return Math.max(1, currentStreak);

  const prev = new Date(`${lastActiveDate}T00:00:00Z`);
  const curr = new Date(`${today}T00:00:00Z`);
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    return Math.max(1, currentStreak) + 1;
  }
  if (diffDays < 0) {
    return Math.max(1, currentStreak);
  }
  return 1;
}

export function evaluateAchievements(
  profile: LearnerProfile,
  todayLog?: DailyLogRecord,
  latestExam?: { passed: boolean; wrongAttempts: number }
): string[] {
  const earned = new Set<string>(profile.achievements);

  if (profile.completedPages.length >= 1) {
    earned.add('first_page');
  }
  if (profile.totalAudioPlays >= 10) {
    earned.add('audio_explorer');
  }
  if (profile.passedLevels.includes(1)) earned.add('iqro_1_master');
  if (profile.passedLevels.includes(2)) earned.add('iqro_2_master');
  if (profile.passedLevels.includes(3)) earned.add('iqro_3_master');
  if (profile.passedLevels.includes(4)) earned.add('iqro_4_master');
  if (profile.passedLevels.includes(5)) earned.add('iqro_5_master');
  if (profile.passedLevels.includes(6)) earned.add('iqro_6_khatam');

  if (latestExam && latestExam.passed && latestExam.wrongAttempts === 0) {
    earned.add('perfect_exam');
  }
  if (profile.currentStreak >= 3 || profile.longestStreak >= 3) {
    earned.add('streak_3_days');
  }
  if (todayLog && todayLog.pagesCompleted >= profile.dailyGoalPages) {
    earned.add('daily_goal_met');
  }

  return Array.from(earned).slice(0, 30);
}

export function applyPageCompletionToProfile(
  profile: LearnerProfile,
  level: number,
  pageNumber: number,
  today: string,
  todayLog?: DailyLogRecord
): { profile: LearnerProfile; newlyUnlockedAchievements: string[]; alreadyCompleted: boolean } {
  const pageKey = `${level}-${pageNumber}`;
  const alreadyCompleted = profile.completedPages.includes(pageKey);

  const nextStreak = calculateStreak(profile.lastActiveDate, profile.currentStreak, today);
  const nextLongest = Math.max(profile.longestStreak, nextStreak);
  const nextCompleted = alreadyCompleted
    ? profile.completedPages
    : [...profile.completedPages, pageKey].slice(0, 120);

  const updatedBase: LearnerProfile = {
    ...profile,
    completedPages: nextCompleted,
    totalStudyMinutes: profile.totalStudyMinutes + (alreadyCompleted ? 1 : 3),
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    lastActiveDate: today,
  };

  const simulatedTodayLog: DailyLogRecord = todayLog
    ? { ...todayLog, pagesCompleted: todayLog.pagesCompleted + (alreadyCompleted ? 0 : 1) }
    : {
        date: today,
        pagesCompleted: alreadyCompleted ? 0 : 1,
        audioListened: 0,
        examsAttempted: 0,
        examsPassed: 0,
        studyMinutes: 3,
        lastLevel: level,
      };

  const nextAchievements = evaluateAchievements(updatedBase, simulatedTodayLog);
  const newlyUnlocked = nextAchievements.filter((id) => !profile.achievements.includes(id));

  return {
    profile: { ...updatedBase, achievements: nextAchievements },
    newlyUnlockedAchievements: newlyUnlocked,
    alreadyCompleted,
  };
}

export function applyExamResultToProfile(
  profile: LearnerProfile,
  result: {
    level: number;
    passed: boolean;
    wrongAttempts: number;
    timeSpentSeconds: number;
  },
  today: string,
  todayLog?: DailyLogRecord
): { profile: LearnerProfile; newlyUnlockedAchievements: string[]; unlockedNextLevel: boolean } {
  const nextStreak = calculateStreak(profile.lastActiveDate, profile.currentStreak, today);
  const nextLongest = Math.max(profile.longestStreak, nextStreak);
  const minutesAdded = Math.max(1, Math.ceil(result.timeSpentSeconds / 60));

  let nextUnlockedLevel = profile.unlockedLevel;
  let unlockedNextLevel = false;
  let nextPassedLevels = [...profile.passedLevels];

  if (result.passed) {
    if (!nextPassedLevels.includes(result.level)) {
      nextPassedLevels = [...nextPassedLevels, result.level].sort((a, b) => a - b).slice(0, 6);
    }
    if (result.level === profile.unlockedLevel && profile.unlockedLevel < 6) {
      nextUnlockedLevel = profile.unlockedLevel + 1;
      unlockedNextLevel = true;
    }
  }

  const updatedBase: LearnerProfile = {
    ...profile,
    unlockedLevel: nextUnlockedLevel,
    passedLevels: nextPassedLevels,
    totalStudyMinutes: profile.totalStudyMinutes + minutesAdded,
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    lastActiveDate: today,
  };

  const nextAchievements = evaluateAchievements(updatedBase, todayLog, {
    passed: result.passed,
    wrongAttempts: result.wrongAttempts,
  });
  const newlyUnlocked = nextAchievements.filter((id) => !profile.achievements.includes(id));

  return {
    profile: { ...updatedBase, achievements: nextAchievements },
    newlyUnlockedAchievements: newlyUnlocked,
    unlockedNextLevel,
  };
}

const INDONESIAN_SHORT_DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export interface WeeklyReportPoint {
  date: string;
  dayLabel: string;
  pagesCompleted: number;
  studyMinutes: number;
  audioListened: number;
  examsPassed: number;
}

export function buildWeeklyReportSeries(
  logs: DailyLogRecord[],
  today: string,
  days: number = 7
): WeeklyReportPoint[] {
  const byDate = new Map(logs.map((l) => [l.date, l]));
  const baseDate = new Date(`${today}T00:00:00Z`);
  const series: WeeklyReportPoint[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(baseDate.getTime() - i * 24 * 60 * 60 * 1000);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const key = `${yyyy}-${mm}-${dd}`;
    const entry = byDate.get(key);
    series.push({
      date: key,
      dayLabel: `${INDONESIAN_SHORT_DAYS[d.getUTCDay()]} ${dd}`,
      pagesCompleted: entry?.pagesCompleted ?? 0,
      studyMinutes: entry?.studyMinutes ?? 0,
      audioListened: entry?.audioListened ?? 0,
      examsPassed: entry?.examsPassed ?? 0,
    });
  }

  return series;
}

export interface ProfileValidationResult {
  valid: boolean;
  error?: string;
  sanitized?: {
    displayName: string;
    bio: string;
    dailyGoalPages: number;
  };
}

/**
 * Synchronizes frontend validation directly with firebase-blueprint.json limits:
 * displayName: 1..80 chars, bio: 0..240 chars, dailyGoalPages: 1..20 integer.
 */
export function validateProfileForm(input: {
  displayName: string;
  bio: string;
  dailyGoalPages: number;
}): ProfileValidationResult {
  const displayName = input.displayName.trim();
  const bio = input.bio.trim();
  const goal = Math.round(Number(input.dailyGoalPages));

  if (displayName.length < 1) {
    return { valid: false, error: 'Nama lengkap wajib diisi.' };
  }
  if (displayName.length > 80) {
    return { valid: false, error: 'Nama lengkap maksimal 80 karakter.' };
  }
  if (bio.length > 240) {
    return { valid: false, error: 'Catatan belajar maksimal 240 karakter.' };
  }
  if (!Number.isFinite(goal) || goal < 1 || goal > 20) {
    return { valid: false, error: 'Target halaman harian harus antara 1 hingga 20 halaman.' };
  }

  return {
    valid: true,
    sanitized: {
      displayName,
      bio,
      dailyGoalPages: goal,
    },
  };
}

export function formatSecondsMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function shouldSkipQuickSetupForCloudProfile(profile: LearnerProfile): boolean {
  return (
    profile.completedPages.length > 0 ||
    profile.passedLevels.length > 0 ||
    profile.totalAudioPlays > 0
  );
}

export function advanceCoachmarkStep(current: 1 | 2 | 3 | null): 1 | 2 | 3 | null {
  if (current === 1) return 2;
  if (current === 2) return 3;
  return null;
}

export function normalizeQuickSetupName(raw: string, fallback: string = 'Santri Baru'): string {
  const cleaned = raw.trim().slice(0, 80);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function getLevelMissionStatus(
  levelData: IqroLevel,
  profile: LearnerProfile
): LevelMissionStatus {
  const totalPagesCount = levelData.pages.length;
  const completedPagesCount = levelData.pages.filter((p) =>
    profile.completedPages.includes(`${levelData.level}-${p.pageNumber}`)
  ).length;
  const examPassed = profile.passedLevels.includes(levelData.level);

  // Total mission units = all pages in this volume + passing the volume exam
  const totalUnits = totalPagesCount + 1;
  const doneUnits = completedPagesCount + (examPassed ? 1 : 0);
  const completionPercent = Math.round((doneUnits / Math.max(1, totalUnits)) * 100);

  return {
    level: levelData.level,
    completedPagesCount,
    totalPagesCount,
    examPassed,
    completionPercent,
    isComplete: completedPagesCount === totalPagesCount && examPassed,
  };
}

export function getPreviousLevelRecommendation(
  targetLevel: number,
  levels: IqroLevel[],
  profile: LearnerProfile
): { shouldRecommend: boolean; previousLevel: number; previousPercent: number } {
  if (targetLevel <= 1) {
    return { shouldRecommend: false, previousLevel: 1, previousPercent: 100 };
  }
  const prevLevelData = levels.find((l) => l.level === targetLevel - 1);
  if (!prevLevelData) {
    return { shouldRecommend: false, previousLevel: targetLevel - 1, previousPercent: 100 };
  }
  const status = getLevelMissionStatus(prevLevelData, profile);
  return {
    shouldRecommend: !status.isComplete,
    previousLevel: prevLevelData.level,
    previousPercent: status.completionPercent,
  };
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function chunkIntoRows<T>(items: T[], columns: number = 3): T[][] {
  const safeCols = Math.max(1, Math.floor(columns));
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += safeCols) {
    rows.push(items.slice(i, i + safeCols));
  }
  return rows;
}

export function shouldUseFullWidthRows<T extends { arabic: string }>(
  rows: T[][],
  charThreshold: number = 15
): boolean {
  const flat = rows.flat();
  if (flat.length === 0) return false;
  const maxLen = flat.reduce((max, item) => Math.max(max, item.arabic.trim().length), 0);
  return maxLen >= charThreshold;
}

export function shufflePageRows<T extends { id: string }>(
  rows: T[][],
  columns: number = 3
): T[][] {
  const flat = rows.flat();
  if (flat.length <= 1) return chunkIntoRows(flat, columns);

  const originalIds = flat.map((item) => item.id).join('|');
  let shuffled = shuffleArray(flat);

  // Guarantee a visibly different order when there are at least 2 distinct items
  let attempts = 0;
  while (
    attempts < 6 &&
    shuffled.map((item) => item.id).join('|') === originalIds
  ) {
    shuffled = shuffleArray(flat);
    attempts += 1;
  }
  if (shuffled.map((item) => item.id).join('|') === originalIds) {
    shuffled = [...flat.slice(1), flat[0]];
  }

  return chunkIntoRows(shuffled, columns);
}

export function upsertWeakItem(
  items: WeakPracticeItem[],
  incoming: Omit<WeakPracticeItem, 'wrongCount'>
): WeakPracticeItem[] {
  const existing = items.find((i) => i.id === incoming.id);
  if (existing) {
    return items
      .map((i) =>
        i.id === incoming.id
          ? { ...i, ...incoming, wrongCount: i.wrongCount + 1 }
          : i
      )
      .sort((a, b) => b.wrongCount - a.wrongCount);
  }
  return [{ ...incoming, wrongCount: 1 }, ...items].slice(0, 30);
}

export function removeWeakItem(items: WeakPracticeItem[], id: string): WeakPracticeItem[] {
  return items.filter((i) => i.id !== id);
}


