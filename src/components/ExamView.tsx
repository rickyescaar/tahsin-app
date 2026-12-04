import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  Play,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { IQRO_LEVELS, getLevelByNumber } from '../data/iqroCurriculum';
import type { ExamQuestion, ExamState, LearnerProfile } from '../types/iqro';
import {
  canAccessLevel,
  createInitialExamState,
  evaluateExamAnswer,
  formatSecondsMMSS,
  tickExamTimer,
} from '../utils/iqroLogic';
import {
  playArabicPronunciation,
  playGameSfx,
  stopPronunciationAudio,
} from '../utils/audioPlayer';

interface ExamViewProps {
  profile: LearnerProfile;
  examLevel: number;
  weakItemsCount?: number;
  onSelectExamLevel: (level: number) => void;
  onFinishExam: (result: {
    level: number;
    passed: boolean;
    totalQuestions: number;
    correctAnswers: number;
    wrongAttempts: number;
    timeSpentSeconds: number;
    timeLimitSeconds: number;
    status: 'passed' | 'timeout';
  }) => void;
  onRecordExamMistake?: (question: ExamQuestion, level: number) => void;
  onGoToLearnLevel: (level: number) => void;
  onOpenWeakDrill?: () => void;
}

const CERTIFICATE_CREST_SRC = '/src/assets/images/certificate_crest_1796270370711.jpg';

export function ExamView({
  profile,
  examLevel,
  weakItemsCount = 0,
  onSelectExamLevel,
  onFinishExam,
  onRecordExamMistake,
  onGoToLearnLevel,
  onOpenWeakDrill,
}: ExamViewProps) {
  const levelData = getLevelByNumber(examLevel);
  const [examState, setExamState] = useState<ExamState>({
    level: examLevel,
    status: 'ready',
    currentIndex: 0,
    totalQuestions: levelData.examQuestions.length,
    correctAnswers: 0,
    wrongAttempts: 0,
    remainingSeconds: levelData.examTimeLimitSeconds,
    timeLimitSeconds: levelData.examTimeLimitSeconds,
    lockedWrongOptionIds: [],
    lastFeedback: null,
  });
  const [shakingOptionId, setShakingOptionId] = useState<string | null>(null);
  const [audioBusy, setAudioBusy] = useState(false);
  const [crestError, setCrestError] = useState(false);
  const reportedRef = useRef(false);

  useEffect(() => {
    stopPronunciationAudio();
    reportedRef.current = false;
    setExamState({
      level: examLevel,
      status: 'ready',
      currentIndex: 0,
      totalQuestions: levelData.examQuestions.length,
      correctAnswers: 0,
      wrongAttempts: 0,
      remainingSeconds: levelData.examTimeLimitSeconds,
      timeLimitSeconds: levelData.examTimeLimitSeconds,
      lockedWrongOptionIds: [],
      lastFeedback: null,
    });
  }, [examLevel, levelData]);

  useEffect(() => {
    if (examState.status !== 'running') return;
    const timer = window.setInterval(() => {
      setExamState((prev) => tickExamTimer(prev));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [examState.status]);

  useEffect(() => {
    if (
      (examState.status === 'passed' || examState.status === 'timeout') &&
      !reportedRef.current
    ) {
      reportedRef.current = true;
      stopPronunciationAudio();
      playGameSfx(examState.status === 'passed' ? 'win' : 'wrong');
      const timeSpent = Math.max(1, examState.timeLimitSeconds - examState.remainingSeconds);
      onFinishExam({
        level: examState.level,
        passed: examState.status === 'passed',
        totalQuestions: examState.totalQuestions,
        correctAnswers: examState.correctAnswers,
        wrongAttempts: examState.wrongAttempts,
        timeSpentSeconds: timeSpent,
        timeLimitSeconds: examState.timeLimitSeconds,
        status: examState.status,
      });
    }
  }, [examState, onFinishExam]);

  const currentQuestion = levelData.examQuestions[examState.currentIndex];
  const isUrgentTime = examState.status === 'running' && examState.remainingSeconds <= 20;

  const handleStartExam = () => {
    playGameSfx('tap');
    reportedRef.current = false;
    setExamState(
      createInitialExamState(
        levelData.level,
        levelData.examQuestions,
        levelData.examTimeLimitSeconds
      )
    );
  };

  const handleSelectOption = (optionId: string) => {
    if (!currentQuestion || examState.status !== 'running') return;
    const isCorrect = optionId === currentQuestion.correctOptionId;
    if (isCorrect) {
      playGameSfx('correct');
    } else {
      playGameSfx('wrong');
      onRecordExamMistake?.(currentQuestion, levelData.level);
      setShakingOptionId(optionId);
      window.setTimeout(() => setShakingOptionId(null), 320);
    }
    setExamState((prev) => evaluateExamAnswer(prev, currentQuestion, optionId));
  };

  const handlePlayQuestionAudio = () => {
    if (!currentQuestion) return;
    setAudioBusy(true);
    void playArabicPronunciation(currentQuestion.ttsText, {
      slow: false,
      onStatus: (status) => {
        if (status === 'idle' || status === 'error' || status === 'fallback') {
          setAudioBusy(false);
        }
      },
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Compact Level Tile Selector */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {IQRO_LEVELS.map((lvl) => {
          const unlocked = canAccessLevel(lvl.level, profile.unlockedLevel);
          const passed = profile.passedLevels.includes(lvl.level);
          const selected = lvl.level === examLevel;
          return (
            <button
              key={lvl.level}
              type="button"
              disabled={!unlocked || examState.status === 'running'}
              onClick={() => onSelectExamLevel(lvl.level)}
              aria-label={`Pilih Ujian ${lvl.title}`}
              className={`game-tile px-2.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 whitespace-nowrap ${
                selected
                  ? 'bg-[#0D6E52] border-[#094D39] border-b-[#073B2B] text-white'
                  : passed
                  ? 'bg-[#FEF6E0] border-[#D99B26] border-b-[#B47B17] text-[#784F08] cursor-pointer'
                  : unlocked
                  ? 'bg-white border-[#CBD7CF] border-b-[#B5C6BC] text-[#13221C] cursor-pointer'
                  : 'bg-[#E9EFEA] border-[#D5DFD9] border-b-[#C4D0C8] text-[#84968E] cursor-not-allowed'
              }`}
            >
              {!unlocked ? (
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : passed ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : null}
              <span>{lvl.title}</span>
            </button>
          );
        })}
      </div>

      {/* Compact Exam Progress & Timer HUD */}
      <div className="bg-white border-2 border-[#DDE5DF] rounded-2xl px-4 py-3 flex items-center justify-between gap-3 overflow-hidden">
        <div
          className="flex items-center gap-2.5 min-w-0"
          aria-label="Progres soal ujian"
        >
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono-tabular text-xs font-bold whitespace-nowrap ${
              examState.status === 'passed'
                ? 'bg-[#0D6E52] border-[#094D39] text-white'
                : examState.status === 'running'
                ? 'bg-[#ECF6F2] border-[#0D6E52]/40 text-[#0D6E52]'
                : 'bg-[#F4F7F5] border-[#DCE4DF] text-[#4B5E56]'
            }`}
          >
            {examState.status === 'passed' && (
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              Soal{' '}
              {examState.status === 'passed'
                ? examState.totalQuestions
                : Math.min(examState.totalQuestions, examState.currentIndex + 1)}
              /{examState.totalQuestions}
            </span>
          </span>

          <div
            aria-hidden="true"
            className="hidden sm:block w-24 h-1.5 rounded-full bg-[#E6EEE9] overflow-hidden shrink-0"
          >
            <div
              className="h-full rounded-full bg-[#0D6E52] transition-all duration-300"
              style={{
                width: `${Math.round(
                  (examState.correctAnswers / Math.max(1, examState.totalQuestions)) * 100
                )}%`,
              }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {examState.status === 'running' && (
            <span className="font-mono-tabular text-xs font-bold text-[#5B7067] whitespace-nowrap">
              Salah: {examState.wrongAttempts}
            </span>
          )}
          <div
            role="timer"
            aria-live="polite"
            className={`px-2.5 py-1.5 rounded-xl border-2 flex items-center gap-1.5 font-mono-tabular text-xs sm:text-sm font-bold whitespace-nowrap ${
              isUrgentTime
                ? 'bg-[#FEE2E2] border-[#DC2626] text-[#B91C1C]'
                : 'bg-[#F4F7F5] border-[#CBD7CF] text-[#13221C]'
            }`}
          >
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
            <span>{formatSecondsMMSS(examState.remainingSeconds)}</span>
          </div>
        </div>
      </div>

      {/* READY STATE: Compact Game Launch Card */}
      {examState.status === 'ready' && (
        <section className="bg-white border-2 border-[#DDE5DF] rounded-2xl p-6 sm:p-8 text-center space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[#13221C]">Ujian {levelData.title}</h1>
            <p className="mt-1 text-sm text-[#5B7067]">{levelData.subtitle}</p>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
            <div className="rounded-xl bg-[#F4F7F5] border border-[#E2EAE5] py-3 px-2">
              <p className="font-mono-tabular text-lg font-bold text-[#13221C]">
                {levelData.examQuestions.length}
              </p>
              <p className="text-xs text-[#5B7067]">Soal</p>
            </div>
            <div className="rounded-xl bg-[#F4F7F5] border border-[#E2EAE5] py-3 px-2">
              <p className="font-mono-tabular text-lg font-bold text-[#13221C]">
                {formatSecondsMMSS(levelData.examTimeLimitSeconds)}
              </p>
              <p className="text-xs text-[#5B7067]">Waktu</p>
            </div>
            <div className="rounded-xl bg-[#ECF6F2] border border-[#0D6E52]/25 py-3 px-2">
              <p className="text-lg font-bold text-[#0D6E52]">100%</p>
              <p className="text-xs text-[#0D6E52]">Wajib Benar</p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleStartExam}
              className="game-tile px-7 py-3 rounded-xl bg-[#0D6E52] border-[#094D39] border-b-[#073B2B] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Mulai Ujian {levelData.title}</span>
            </button>
            <button
              type="button"
              onClick={() => onGoToLearnLevel(levelData.level)}
              className="game-tile px-4 py-3 rounded-xl bg-white border-[#CBD7CF] border-b-[#B5C6BC] text-[#394D45] text-sm font-bold cursor-pointer"
            >
              Latihan Dulu
            </button>
          </div>
        </section>
      )}

      {/* RUNNING STATE: Tactile Word-Game Arena */}
      {examState.status === 'running' && currentQuestion && (
        <section
          aria-label="Soal Ujian Berlangsung"
          className="bg-white border-2 border-[#DDE5DF] rounded-2xl p-6 sm:p-7 space-y-6"
        >
          {/* Centered Prompt & Arabic Showcase Tile */}
          <div className="text-center space-y-4">
            <p className="text-base font-bold text-[#13221C]">{currentQuestion.prompt}</p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {currentQuestion.arabicDisplay && (
                <div
                  dir="rtl"
                  lang="ar"
                  className="max-w-full px-6 py-3.5 rounded-2xl bg-[#ECF6F2] border-2 border-[#0D6E52]/25 font-mushaf text-3xl sm:text-5xl text-[#13221C]"
                >
                  {currentQuestion.arabicDisplay}
                </div>
              )}

              <button
                type="button"
                onClick={handlePlayQuestionAudio}
                className="game-tile px-5 py-3.5 rounded-2xl bg-[#FEF6E0] border-[#D99B26] border-b-[#B47B17] text-[#784F08] text-sm font-bold flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-5 h-5" aria-hidden="true" />
                <span>{audioBusy ? 'Memutar...' : 'Putar Suara'}</span>
              </button>
            </div>
          </div>

          {/* Concise Must-Be-Correct Feedback Gate */}
          {examState.lastFeedback && (
            <div
              role="alert"
              className={`px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-medium flex items-start gap-2.5 ${
                examState.lastFeedback.type === 'wrong'
                  ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]'
                  : 'bg-[#ECFDF5] border-[#6EE7B7] text-[#065F46]'
              }`}
            >
              {examState.lastFeedback.type === 'wrong' ? (
                <XCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <span>{examState.lastFeedback.message}</span>
            </div>
          )}

          {/* 2x2 Tactile Word-Game Answer Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQuestion.options.map((opt, idx) => {
              const alreadyWrong = examState.lockedWrongOptionIds.includes(opt.id);
              const isAudioOnly = currentQuestion.type === 'audio-to-arabic' && Boolean(opt.arabic);
              const letterKey = String.fromCharCode(65 + idx);
              const isShaking = shakingOptionId === opt.id;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={alreadyWrong}
                  aria-label={opt.label}
                  onClick={() => handleSelectOption(opt.id)}
                  className={`game-tile rounded-2xl p-4 flex items-center justify-between gap-3 text-left ${
                    isShaking ? 'animate-tile-shake' : ''
                  } ${
                    alreadyWrong
                      ? 'bg-[#FEE2E2] border-[#DC2626] border-b-[#B91C1C] text-[#991B1B] opacity-70 cursor-not-allowed'
                      : 'bg-white border-[#CBD7CF] border-b-[#B5C6BC] hover:border-[#0D6E52] hover:bg-[#F7FBF9] text-[#13221C] cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 ${
                        alreadyWrong
                          ? 'bg-[#DC2626] text-white'
                          : 'bg-[#F0F4F1] text-[#394D45]'
                      }`}
                    >
                      {letterKey}
                    </span>
                    {!isAudioOnly && (
                      <span className="text-sm font-bold leading-snug">{opt.label}</span>
                    )}
                    {isAudioOnly && alreadyWrong && (
                      <span className="text-xs font-semibold text-[#B91C1C]">Coba lagi</span>
                    )}
                  </div>
                  {opt.arabic && (
                    <span
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-4xl font-bold text-[#13221C] shrink-0"
                    >
                      {opt.arabic}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* PASSED STATE */}
      {examState.status === 'passed' && (
        <section className="bg-white border-2 border-[#0D6E52] rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <div className="w-24 h-24 mx-auto rounded-2xl bg-[#F4F9F6] border border-[#DDE5DF] p-2 flex items-center justify-center">
            {!crestError ? (
              <img
                src={CERTIFICATE_CREST_SRC}
                alt="Medali kelulusan ujian Tahsin"
                referrerPolicy="no-referrer"
                onError={() => setCrestError(true)}
                className="w-full h-full object-contain"
              />
            ) : (
              <CheckCircle2 className="w-12 h-12 text-[#0D6E52]" />
            )}
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#13221C]">Lulus {levelData.title}!</h2>
            <p className="mt-1 text-sm text-[#4B5E56] font-mono-tabular">
              {examState.totalQuestions}/{examState.totalQuestions} Benar · Waktu{' '}
              {formatSecondsMMSS(examState.timeLimitSeconds - examState.remainingSeconds)} · Salah{' '}
              {examState.wrongAttempts}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {levelData.level < 6 ? (
              <button
                type="button"
                onClick={() => onGoToLearnLevel(levelData.level + 1)}
                className="game-tile px-6 py-3 rounded-xl bg-[#0D6E52] border-[#094D39] border-b-[#073B2B] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
              >
                <span>Buka Jilid {levelData.level + 1}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onGoToLearnLevel(6)}
                className="game-tile px-6 py-3 rounded-xl bg-[#0D6E52] border-[#094D39] border-b-[#073B2B] text-white text-sm font-bold cursor-pointer"
              >
                Khatam Jilid 6
              </button>
            )}
            <button
              type="button"
              onClick={handleStartExam}
              className="game-tile px-4 py-3 rounded-xl bg-white border-[#CBD7CF] border-b-[#B5C6BC] text-[#394D45] text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Main Lagi</span>
            </button>
            {weakItemsCount > 0 && onOpenWeakDrill && (
              <button
                type="button"
                onClick={onOpenWeakDrill}
                className="game-tile px-4 py-3 rounded-xl bg-[#FEF6E0] border-[#D99B26] border-b-[#B47B17] text-[#784F08] text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Bookmark className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Latih Huruf Sulit ({weakItemsCount})</span>
              </button>
            )}
          </div>
        </section>
      )}

      {/* TIMEOUT STATE */}
      {examState.status === 'timeout' && (
        <section className="bg-white border-2 border-[#DC2626] rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <AlertTriangle className="w-12 h-12 text-[#DC2626] mx-auto" aria-hidden="true" />
          <div>
            <h2 className="text-2xl font-bold text-[#13221C]">Waktu Habis</h2>
            <p className="mt-1 text-sm text-[#4B5E56] font-mono-tabular">
              Selesai {examState.correctAnswers}/{examState.totalQuestions} soal · Belum naik level
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleStartExam}
              className="game-tile px-6 py-3 rounded-xl bg-[#0D6E52] border-[#094D39] border-b-[#073B2B] text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Coba Lagi</span>
            </button>
            <button
              type="button"
              onClick={() => onGoToLearnLevel(levelData.level)}
              className="game-tile px-4 py-3 rounded-xl bg-white border-[#CBD7CF] border-b-[#B5C6BC] text-[#394D45] text-sm font-bold cursor-pointer"
            >
              Latihan {levelData.title}
            </button>
            {weakItemsCount > 0 && onOpenWeakDrill && (
              <button
                type="button"
                onClick={onOpenWeakDrill}
                className="game-tile px-4 py-3 rounded-xl bg-[#FEF6E0] border-[#D99B26] border-b-[#B47B17] text-[#784F08] text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Bookmark className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Latih Huruf Sulit ({weakItemsCount})</span>
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
