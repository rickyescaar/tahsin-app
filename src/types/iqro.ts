export type MakhrajZone =
  | 'al-halq'
  | 'al-lisan'
  | 'asy-syafatan'
  | 'al-jauf'
  | 'al-khaisyum';

export interface IqroTile {
  id: string;
  arabic: string;
  transliteration: string;
  letterName: string;
  makhrajZone: MakhrajZone;
  makhrajLabel: string;
  pronunciationTip: string;
  beginnerWarning: string;
  harakatRule: string;
  ttsText: string;
}

export interface IqroPage {
  pageNumber: number;
  topicArabic: string;
  topicTitle: string;
  instruction: string;
  rows: IqroTile[][];
}

export interface ExamOption {
  id: string;
  label: string;
  arabic?: string;
}

export interface ExamQuestion {
  id: string;
  type: 'audio-to-arabic' | 'arabic-to-latin' | 'makhraj-check';
  prompt: string;
  arabicDisplay?: string;
  ttsText: string;
  options: ExamOption[];
  correctOptionId: string;
  correctionHint: string;
}

export interface IqroLevel {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  subtitle: string;
  summary: string;
  examTimeLimitSeconds: number;
  pages: IqroPage[];
  examQuestions: ExamQuestion[];
}

export interface LearnerProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  bio?: string;
  dailyGoalPages: number;
  unlockedLevel: number;
  passedLevels: number[];
  completedPages: string[];
  achievements: string[];
  totalAudioPlays: number;
  totalStudyMinutes: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  isGuest?: boolean;
}

export interface DailyLogRecord {
  date: string; // YYYY-MM-DD
  pagesCompleted: number;
  audioListened: number;
  examsAttempted: number;
  examsPassed: number;
  studyMinutes: number;
  lastLevel: number;
}

export interface ExamAttemptRecord {
  id: string;
  level: number;
  passed: boolean;
  totalQuestions: number;
  correctAnswers: number;
  wrongAttempts: number;
  timeSpentSeconds: number;
  timeLimitSeconds: number;
  status: 'passed' | 'timeout' | 'abandoned';
  createdAtIso: string;
}

export interface ExamState {
  level: number;
  status: 'ready' | 'running' | 'passed' | 'timeout';
  currentIndex: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAttempts: number;
  remainingSeconds: number;
  timeLimitSeconds: number;
  lockedWrongOptionIds: string[];
  lastFeedback: {
    type: 'correct' | 'wrong';
    message: string;
  } | null;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  category: 'Pembelajaran' | 'Ujian' | 'Konsistensi';
  targetValue: number;
  unit: string;
}

export type ActiveTab = 'learn' | 'exam' | 'progress' | 'profile';

export type OnboardingPhase = 'welcome' | 'setup' | 'app';

export type CoachmarkStep = 1 | 2 | 3 | null;

export interface WeakPracticeItem {
  id: string;
  arabic: string;
  transliteration: string;
  letterName: string;
  makhrajLabel: string;
  hint: string;
  level: number;
  ttsText: string;
  wrongCount: number;
}

export interface LevelMissionStatus {
  level: number;
  completedPagesCount: number;
  totalPagesCount: number;
  examPassed: boolean;
  completionPercent: number;
  isComplete: boolean;
}


