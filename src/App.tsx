import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { Award, X } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { auth, googleProvider } from './firebase';
import { ACHIEVEMENTS } from './data/iqroCurriculum';
import {
  createNewLocalLearnerBundle,
  ensureCloudUserProfile,
  loadLocalBundles,
  loadOnboardingFlags,
  loadWeakItems,
  recordCloudExamAttempt,
  saveLocalBundles,
  saveOnboardingFlags,
  saveWeakItems,
  subscribeCloudDailyLogs,
  subscribeCloudExamAttempts,
  subscribeCloudProfile,
  updateCloudExamProgression,
  updateCloudProfilePreferences,
  updateCloudStudyProgress,
  upsertCloudDailyLog,
} from './services/firestoreService';
import type {
  ActiveTab,
  CoachmarkStep,
  DailyLogRecord,
  ExamAttemptRecord,
  ExamQuestion,
  IqroTile,
  LearnerProfile,
  OnboardingPhase,
  WeakPracticeItem,
} from './types/iqro';
import {
  advanceCoachmarkStep,
  applyExamResultToProfile,
  applyPageCompletionToProfile,
  evaluateAchievements,
  getLocalDateKey,
  removeWeakItem,
  shouldSkipQuickSetupForCloudProfile,
  upsertWeakItem,
} from './utils/iqroLogic';
import { TopNav } from './components/TopNav';
import { OnboardingFlow } from './components/OnboardingFlow';
import { BookshelfCarouselView } from './components/BookshelfCarouselView';
import { IqroReaderView } from './components/IqroReaderView';
import { WeakLetterDrillView } from './components/WeakLetterDrillView';
import { ExamView } from './components/ExamView';
import { DailyProgressView } from './components/DailyProgressView';
import { ProfileAchievementsView } from './components/ProfileAchievementsView';
import { AudioStudioView } from './components/AudioStudioView';
import { SplashScreen } from './components/SplashScreen';
import { OfflineIndicator } from './components/OfflineIndicator';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [localState, setLocalState] = useState(() => loadLocalBundles());
  const [onboardingPhase, setOnboardingPhase] = useState<OnboardingPhase>(() =>
    loadOnboardingFlags().hasCompletedOnboarding ? 'app' : 'welcome'
  );
  const [coachmarkStep, setCoachmarkStep] = useState<CoachmarkStep>(() => {
    const flags = loadOnboardingFlags();
    return flags.hasCompletedOnboarding && !flags.hasCompletedTour ? 1 : null;
  });
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudProfile, setCloudProfile] = useState<LearnerProfile | null>(null);
  const [cloudLogs, setCloudLogs] = useState<DailyLogRecord[]>([]);
  const [cloudAttempts, setCloudAttempts] = useState<ExamAttemptRecord[]>([]);
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>('learn');
  const [learnViewMode, setLearnViewMode] = useState<'shelf' | 'book' | 'drill'>('shelf');
  const [showAudioStudio, setShowAudioStudio] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [examLevel, setExamLevel] = useState(1);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const isAuthenticated = Boolean(firebaseUser && cloudProfile);
  const activeLocalBundle = localState.bundles[localState.activeId];
  const activeProfile: LearnerProfile = isAuthenticated
    ? cloudProfile!
    : activeLocalBundle.profile;
  const activeDailyLogs: DailyLogRecord[] = isAuthenticated
    ? cloudLogs
    : activeLocalBundle.dailyLogs;
  const activeExamAttempts: ExamAttemptRecord[] = isAuthenticated
    ? cloudAttempts
    : activeLocalBundle.examAttempts;

  const [weakItems, setWeakItems] = useState<WeakPracticeItem[]>(() =>
    loadWeakItems(activeProfile.uid)
  );

  useEffect(() => {
    setWeakItems(loadWeakItems(activeProfile.uid));
  }, [activeProfile.uid]);

  // Listen to Firebase Auth state & attach Firestore real-time listeners only when signed in
  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let unsubLogs: (() => void) | null = null;
    let unsubAttempts: (() => void) | null = null;

    const clearSubs = () => {
      unsubProfile?.();
      unsubLogs?.();
      unsubAttempts?.();
      unsubProfile = null;
      unsubLogs = null;
      unsubAttempts = null;
    };

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      clearSubs();
      setFirebaseUser(user);
      if (!user) {
        setCloudProfile(null);
        setCloudLogs([]);
        setCloudAttempts([]);
        return;
      }

      try {
        const ensured = await ensureCloudUserProfile(user);
        setCloudProfile(ensured);
        setExamLevel((prev) => Math.min(prev, ensured.unlockedLevel));

        setOnboardingPhase((currentPhase) => {
          if (currentPhase === 'app') return 'app';
          if (shouldSkipQuickSetupForCloudProfile(ensured)) {
            saveOnboardingFlags({ hasCompletedOnboarding: true, hasCompletedTour: true });
            setCoachmarkStep(null);
            return 'app';
          }
          return 'setup';
        });

        unsubProfile = subscribeCloudProfile(user.uid, (nextProfile) => {
          setCloudProfile(nextProfile);
        });
        unsubLogs = subscribeCloudDailyLogs(user.uid, (nextLogs) => {
          setCloudLogs(nextLogs);
        });
        unsubAttempts = subscribeCloudExamAttempts(user.uid, (nextAttempts) => {
          setCloudAttempts(nextAttempts);
        });
      } catch (err) {
        setAuthNotice(
          err instanceof Error ? err.message : 'Gagal memuat profil cloud Anda.'
        );
      }
    });

    return () => {
      clearSubs();
      unsubAuth();
    };
  }, []);

  const persistLocalUpdate = useCallback(
    (
      updater: (bundle: typeof activeLocalBundle) => typeof activeLocalBundle
    ) => {
      setLocalState((prev) => {
        const current = prev.bundles[prev.activeId];
        const nextBundle = updater(current);
        const nextBundles = { ...prev.bundles, [prev.activeId]: nextBundle };
        saveLocalBundles(nextBundles, prev.activeId);
        return { ...prev, bundles: nextBundles };
      });
    },
    []
  );

  const announceAchievements = (ids: string[]) => {
    if (ids.length === 0) return;
    const titles = ids
      .map((id) => ACHIEVEMENTS.find((a) => a.id === id)?.title)
      .filter(Boolean);
    if (titles.length > 0) {
      setBannerMessage(`Medali baru: ${titles.join(', ')}`);
    }
  };

  const handleSignInGoogle = async () => {
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setBannerMessage('Masuk Google berhasil. Sinkronisasi cloud aktif.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login dibatalkan.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthNotice('Login Google belum tersedia. Mode lokal tetap aktif.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOutGoogle = async () => {
    await signOut(auth);
    setSelectedLevel(1);
    setExamLevel(1);
    setBannerMessage('Keluar dari akun Google.');
  };

  const upsertDailyLogInArray = (
    logs: DailyLogRecord[],
    today: string,
    delta: Partial<DailyLogRecord> & { lastLevel: number }
  ): { nextLogs: DailyLogRecord[]; todayLog: DailyLogRecord } => {
    const existing = logs.find((l) => l.date === today);
    const updated: DailyLogRecord = existing
      ? {
          ...existing,
          pagesCompleted: existing.pagesCompleted + (delta.pagesCompleted ?? 0),
          audioListened: existing.audioListened + (delta.audioListened ?? 0),
          examsAttempted: existing.examsAttempted + (delta.examsAttempted ?? 0),
          examsPassed: existing.examsPassed + (delta.examsPassed ?? 0),
          studyMinutes: existing.studyMinutes + (delta.studyMinutes ?? 0),
          lastLevel: delta.lastLevel,
        }
      : {
          date: today,
          pagesCompleted: delta.pagesCompleted ?? 0,
          audioListened: delta.audioListened ?? 0,
          examsAttempted: delta.examsAttempted ?? 0,
          examsPassed: delta.examsPassed ?? 0,
          studyMinutes: delta.studyMinutes ?? 0,
          lastLevel: delta.lastLevel,
        };
    const nextLogs = existing
      ? logs.map((l) => (l.date === today ? updated : l))
      : [...logs, updated];
    return { nextLogs, todayLog: updated };
  };

  const handleCompletePage = useCallback(
    (level: number, pageNumber: number) => {
      const today = getLocalDateKey();
      const existingToday = activeDailyLogs.find((l) => l.date === today);
      const { profile: updatedProfile, newlyUnlockedAchievements, alreadyCompleted } =
        applyPageCompletionToProfile(activeProfile, level, pageNumber, today, existingToday);

      const { todayLog } = upsertDailyLogInArray(activeDailyLogs, today, {
        pagesCompleted: alreadyCompleted ? 0 : 1,
        studyMinutes: alreadyCompleted ? 1 : 3,
        lastLevel: level,
      });

      if (isAuthenticated && firebaseUser) {
        void updateCloudStudyProgress(firebaseUser.uid, updatedProfile);
        void upsertCloudDailyLog(firebaseUser.uid, todayLog);
      } else {
        persistLocalUpdate((b) => ({
          ...b,
          profile: updatedProfile,
          dailyLogs: upsertDailyLogInArray(b.dailyLogs, today, {
            pagesCompleted: alreadyCompleted ? 0 : 1,
            studyMinutes: alreadyCompleted ? 1 : 3,
            lastLevel: level,
          }).nextLogs,
        }));
      }

      if (newlyUnlockedAchievements.length > 0) {
        announceAchievements(newlyUnlockedAchievements);
      } else if (!alreadyCompleted) {
        setBannerMessage(`Jilid ${level} Hal. ${pageNumber} selesai!`);
      }
    },
    [activeDailyLogs, activeProfile, firebaseUser, isAuthenticated, persistLocalUpdate]
  );

  const handleAudioPlayed = useCallback(
    (level: number) => {
      const today = getLocalDateKey();
      const existingToday = activeDailyLogs.find((l) => l.date === today);
      const baseUpdated: LearnerProfile = {
        ...activeProfile,
        totalAudioPlays: activeProfile.totalAudioPlays + 1,
        lastActiveDate: today,
      };
      const nextAchievements = evaluateAchievements(baseUpdated, existingToday);
      const newlyUnlocked = nextAchievements.filter(
        (id) => !activeProfile.achievements.includes(id)
      );
      const updatedProfile: LearnerProfile = {
        ...baseUpdated,
        achievements: nextAchievements,
      };

      const { todayLog } = upsertDailyLogInArray(activeDailyLogs, today, {
        audioListened: 1,
        lastLevel: level,
      });

      if (isAuthenticated && firebaseUser) {
        void updateCloudStudyProgress(firebaseUser.uid, updatedProfile);
        void upsertCloudDailyLog(firebaseUser.uid, todayLog);
      } else {
        persistLocalUpdate((b) => ({
          ...b,
          profile: updatedProfile,
          dailyLogs: upsertDailyLogInArray(b.dailyLogs, today, {
            audioListened: 1,
            lastLevel: level,
          }).nextLogs,
        }));
      }

      if (newlyUnlocked.length > 0) {
        announceAchievements(newlyUnlocked);
      }
    },
    [activeDailyLogs, activeProfile, firebaseUser, isAuthenticated, persistLocalUpdate]
  );

  const handleFinishExam = useCallback(
    (result: {
      level: number;
      passed: boolean;
      totalQuestions: number;
      correctAnswers: number;
      wrongAttempts: number;
      timeSpentSeconds: number;
      timeLimitSeconds: number;
      status: 'passed' | 'timeout';
    }) => {
      const today = getLocalDateKey();
      const existingToday = activeDailyLogs.find((l) => l.date === today);
      const { profile: updatedProfile, newlyUnlockedAchievements } =
        applyExamResultToProfile(activeProfile, result, today, existingToday);

      const attemptId = `exam-lvl${result.level}-${Date.now()}`;
      const attemptRecord: ExamAttemptRecord = {
        id: attemptId,
        ...result,
        createdAtIso: new Date().toISOString(),
      };

      const studyMins = Math.max(1, Math.ceil(result.timeSpentSeconds / 60));
      const { todayLog } = upsertDailyLogInArray(activeDailyLogs, today, {
        examsAttempted: 1,
        examsPassed: result.passed ? 1 : 0,
        studyMinutes: studyMins,
        lastLevel: result.level,
      });

      if (isAuthenticated && firebaseUser) {
        void updateCloudExamProgression(firebaseUser.uid, updatedProfile);
        void upsertCloudDailyLog(firebaseUser.uid, todayLog);
        void recordCloudExamAttempt(firebaseUser.uid, attemptRecord);
      } else {
        persistLocalUpdate((b) => ({
          ...b,
          profile: updatedProfile,
          dailyLogs: upsertDailyLogInArray(b.dailyLogs, today, {
            examsAttempted: 1,
            examsPassed: result.passed ? 1 : 0,
            studyMinutes: studyMins,
            lastLevel: result.level,
          }).nextLogs,
          examAttempts: [attemptRecord, ...b.examAttempts].slice(0, 50),
        }));
      }

      if (newlyUnlockedAchievements.length > 0) {
        announceAchievements(newlyUnlockedAchievements);
      }
    },
    [activeDailyLogs, activeProfile, firebaseUser, isAuthenticated, persistLocalUpdate]
  );

  const handleSaveProfile = async (prefs: {
    displayName: string;
    bio: string;
    dailyGoalPages: number;
  }) => {
    if (isAuthenticated && firebaseUser) {
      await updateCloudProfilePreferences(firebaseUser.uid, prefs);
    } else {
      persistLocalUpdate((b) => ({
        ...b,
        profile: {
          ...b.profile,
          displayName: prefs.displayName,
          bio: prefs.bio,
          dailyGoalPages: prefs.dailyGoalPages,
        },
      }));
    }
  };

  const handleRegisterLocalProfile = (prefs: {
    displayName: string;
    bio: string;
    dailyGoalPages: number;
  }) => {
    const newBundle = createNewLocalLearnerBundle(
      prefs.displayName,
      prefs.bio,
      prefs.dailyGoalPages
    );
    setLocalState((prev) => {
      const nextBundles = { ...prev.bundles, [newBundle.profile.uid]: newBundle };
      saveLocalBundles(nextBundles, newBundle.profile.uid);
      return { bundles: nextBundles, activeId: newBundle.profile.uid };
    });
    setSelectedLevel(1);
    setExamLevel(1);
    setBannerMessage(`Profil "${newBundle.profile.displayName}" aktif.`);
  };

  const handleSwitchLocalProfile = (uid: string) => {
    setLocalState((prev) => {
      if (!prev.bundles[uid]) return prev;
      saveLocalBundles(prev.bundles, uid);
      return { ...prev, activeId: uid };
    });
    const nextUnlocked = localState.bundles[uid]?.profile.unlockedLevel ?? 1;
    setExamLevel(Math.min(examLevel, nextUnlocked));
  };

  const handleSelectTab = (tab: ActiveTab) => {
    setShowAudioStudio(false);
    if (tab === 'learn' && activeTab === 'learn' && learnViewMode !== 'shelf') {
      setLearnViewMode('shelf');
      return;
    }
    setActiveTab(tab);
  };

  const handleToggleWeakTile = useCallback(
    (tile: IqroTile, level: number) => {
      setWeakItems((prev) => {
        const exists = prev.some((item) => item.id === tile.id);
        const next = exists
          ? removeWeakItem(prev, tile.id)
          : upsertWeakItem(prev, {
              id: tile.id,
              arabic: tile.arabic,
              transliteration: tile.transliteration,
              letterName: tile.letterName,
              makhrajLabel: tile.makhrajLabel,
              hint: tile.pronunciationTip,
              level,
              ttsText: tile.ttsText,
            });
        saveWeakItems(activeProfile.uid, next);
        return next;
      });
    },
    [activeProfile.uid]
  );

  const handleCaptureExamMistake = useCallback(
    (question: ExamQuestion, level: number) => {
      const correctOpt = question.options.find((o) => o.id === question.correctOptionId);
      const arabic = (question.arabicDisplay || correctOpt?.arabic || question.ttsText).trim();
      const translit = correctOpt?.label || `Ujian Jilid ${level}`;
      setWeakItems((prev) => {
        const next = upsertWeakItem(prev, {
          id: `exam-${question.id}`,
          arabic,
          transliteration: translit,
          letterName: `Ujian Jilid ${level}`,
          makhrajLabel: 'Keliru saat ujian',
          hint: question.correctionHint,
          level,
          ttsText: question.ttsText,
        });
        saveWeakItems(activeProfile.uid, next);
        return next;
      });
    },
    [activeProfile.uid]
  );

  const handleMarkWeakMastered = useCallback(
    (id: string) => {
      setWeakItems((prev) => {
        const next = removeWeakItem(prev, id);
        saveWeakItems(activeProfile.uid, next);
        return next;
      });
    },
    [activeProfile.uid]
  );

  const handleOpenWeakDrill = () => {
    setShowAudioStudio(false);
    setActiveTab('learn');
    setLearnViewMode('drill');
  };

  const handleStartLevelExam = (level: number) => {
    setExamLevel(level);
    setActiveTab('exam');
  };

  const handleGoToLearnLevel = (level: number) => {
    setSelectedLevel(level);
    setLearnViewMode('book');
    setActiveTab('learn');
  };

  const handleOpenBookFromShelf = (level: number) => {
    setSelectedLevel(level);
    setLearnViewMode('book');
  };

  const handleCompleteOnboardingSetup = async (prefs: {
    displayName: string;
    dailyGoalPages: number;
  }) => {
    await handleSaveProfile({
      displayName: prefs.displayName,
      bio: activeProfile.bio ?? '',
      dailyGoalPages: prefs.dailyGoalPages,
    });
    saveOnboardingFlags({ hasCompletedOnboarding: true, hasCompletedTour: false });
    setOnboardingPhase('app');
    setActiveTab('learn');
    setSelectedLevel(1);
    setLearnViewMode('book');
    setCoachmarkStep(1);
  };

  const handleAdvanceCoachmark = () => {
    setCoachmarkStep((prev) => {
      const next = advanceCoachmarkStep(prev);
      if (next === null) {
        saveOnboardingFlags({ hasCompletedOnboarding: true, hasCompletedTour: true });
      }
      return next;
    });
  };

  const handleDismissCoachmark = () => {
    setCoachmarkStep(null);
    saveOnboardingFlags({ hasCompletedOnboarding: true, hasCompletedTour: true });
  };

  const handleReplayOnboarding = () => {
    saveOnboardingFlags({ hasCompletedOnboarding: false, hasCompletedTour: false });
    setCoachmarkStep(null);
    setActiveTab('learn');
    setLearnViewMode('shelf');
    setOnboardingPhase('welcome');
  };

  const localProfilesList = Object.values(localState.bundles).map((b) => b.profile);

  const handleDismissSplash = useCallback(() => {
    setShowSplash(false);
  }, []);

  const splashOverlay = (
    <>
      <AnimatePresence>
        {showSplash && <SplashScreen key="tahsin-splash" onDone={handleDismissSplash} />}
      </AnimatePresence>
      <OfflineIndicator />
    </>
  );

  if (onboardingPhase !== 'app') {
    return (
      <>
        {splashOverlay}
        <OnboardingFlow
          phase={onboardingPhase}
          initialName={activeProfile.displayName}
          initialGoal={activeProfile.dailyGoalPages}
          isAuthenticated={isAuthenticated}
          authEmail={activeProfile.email}
          authBusy={authBusy}
          authNotice={authNotice}
          onStartGuestSetup={() => setOnboardingPhase('setup')}
          onBackToWelcome={() => setOnboardingPhase('welcome')}
          onSignInGoogle={() => void handleSignInGoogle()}
          onCompleteSetup={handleCompleteOnboardingSetup}
        />
      </>
    );
  }

  return (
    <>
      {splashOverlay}
      <div className="min-h-screen flex flex-col bg-[#F7F9F7] text-[#13221C]">
      <TopNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        profile={activeProfile}
        isAuthenticated={isAuthenticated}
        authBusy={authBusy}
        onSignInGoogle={() => void handleSignInGoogle()}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 pt-5 pb-24 md:py-8">
        {bannerMessage && (
          <div
            role="status"
            className="mb-6 px-4 py-3 rounded-xl bg-[#ECF6F2] border border-[#0D6E52]/30 text-[#0D6E52] text-sm font-medium flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5">
              <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{bannerMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerMessage(null)}
              aria-label="Tutup pemberitahuan"
              className="p-1 rounded hover:bg-[#0D6E52]/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {authNotice && (
          <div
            role="alert"
            className="mb-6 px-4 py-3 rounded-xl bg-[#FEF9EC] border border-[#EAB308]/40 text-[#92400E] text-sm flex items-center justify-between gap-3"
          >
            <span>{authNotice}</span>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              aria-label="Tutup pesan akun"
              className="p-1 rounded hover:bg-[#92400E]/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeTab === 'learn' && learnViewMode === 'shelf' && (
          <BookshelfCarouselView
            profile={activeProfile}
            initialLevel={selectedLevel}
            weakItemsCount={weakItems.length}
            onOpenBook={handleOpenBookFromShelf}
            onOpenWeakDrill={handleOpenWeakDrill}
          />
        )}

        {activeTab === 'learn' && learnViewMode === 'book' && (
          <IqroReaderView
            profile={activeProfile}
            selectedLevel={selectedLevel}
            weakItemIds={weakItems.map((w) => w.id)}
            onSelectLevel={setSelectedLevel}
            onBackToBookshelf={() => setLearnViewMode('shelf')}
            onCompletePage={handleCompletePage}
            onAudioPlayed={handleAudioPlayed}
            onStartLevelExam={handleStartLevelExam}
            onToggleWeakTile={handleToggleWeakTile}
            coachmarkStep={coachmarkStep}
            onAdvanceCoachmark={handleAdvanceCoachmark}
            onDismissCoachmark={handleDismissCoachmark}
          />
        )}

        {activeTab === 'learn' && learnViewMode === 'drill' && (
          <WeakLetterDrillView
            items={weakItems}
            onMarkMastered={handleMarkWeakMastered}
            onAudioPlayed={handleAudioPlayed}
            onBackToBookshelf={() => setLearnViewMode('shelf')}
          />
        )}

        {activeTab === 'exam' && (
          <ExamView
            profile={activeProfile}
            examLevel={examLevel}
            weakItemsCount={weakItems.length}
            onSelectExamLevel={setExamLevel}
            onFinishExam={handleFinishExam}
            onRecordExamMistake={handleCaptureExamMistake}
            onGoToLearnLevel={handleGoToLearnLevel}
            onOpenWeakDrill={handleOpenWeakDrill}
          />
        )}

        {activeTab === 'progress' && (
          <DailyProgressView
            profile={activeProfile}
            dailyLogs={activeDailyLogs}
            examAttempts={activeExamAttempts}
          />
        )}

        {activeTab === 'profile' && !showAudioStudio && (
          <ProfileAchievementsView
            profile={activeProfile}
            isAuthenticated={isAuthenticated}
            authBusy={authBusy}
            localProfiles={localProfilesList}
            onSignInGoogle={() => void handleSignInGoogle()}
            onSignOutGoogle={() => void handleSignOutGoogle()}
            onSaveProfile={handleSaveProfile}
            onRegisterLocalProfile={handleRegisterLocalProfile}
            onSwitchLocalProfile={handleSwitchLocalProfile}
            onReplayOnboarding={handleReplayOnboarding}
            onOpenAudioStudio={() => setShowAudioStudio(true)}
          />
        )}

        {activeTab === 'profile' && showAudioStudio && (
          <AudioStudioView
            firebaseUser={firebaseUser}
            authBusy={authBusy}
            onSignInGoogle={() => void handleSignInGoogle()}
            onBack={() => setShowAudioStudio(false)}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-[#E4EBE6] bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between text-xs text-[#5B7067]">
          <span className="font-semibold text-[#13221C]">Tahsin: Belajar Iqra Mandiri</span>
          <span>Kurikulum Mandiri Jilid 1–6</span>
        </div>
      </footer>
    </div>
    </>
  );
}
