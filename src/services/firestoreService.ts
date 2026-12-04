import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  DailyLogRecord,
  ExamAttemptRecord,
  LearnerProfile,
  WeakPracticeItem,
} from '../types/iqro';
import { getLocalDateKey } from '../utils/iqroLogic';

const LOCAL_PROFILES_KEY = 'iqro_nurani_local_profiles_v1';
const LOCAL_ACTIVE_ID_KEY = 'iqro_nurani_active_local_id_v1';
const ONBOARDING_FLAGS_KEY = 'iqro_nurani_onboarding_v1';
const WEAK_ITEMS_PREFIX = 'iqro_nurani_weak_items_v1_';

export function loadWeakItems(uid: string): WeakPracticeItem[] {
  try {
    const raw = localStorage.getItem(`${WEAK_ITEMS_PREFIX}${uid}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as WeakPracticeItem[];
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export function saveWeakItems(uid: string, items: WeakPracticeItem[]): void {
  try {
    localStorage.setItem(`${WEAK_ITEMS_PREFIX}${uid}`, JSON.stringify(items.slice(0, 30)));
  } catch {
    // Ignore storage quota errors
  }
}

export interface OnboardingFlags {
  hasCompletedOnboarding: boolean;
  hasCompletedTour: boolean;
}

export function loadOnboardingFlags(): OnboardingFlags {
  try {
    const raw = localStorage.getItem(ONBOARDING_FLAGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<OnboardingFlags>;
      return {
        hasCompletedOnboarding: Boolean(parsed.hasCompletedOnboarding),
        hasCompletedTour: Boolean(parsed.hasCompletedTour),
      };
    }
  } catch {
    // Ignore storage read issues
  }
  return {
    hasCompletedOnboarding: false,
    hasCompletedTour: false,
  };
}

export function saveOnboardingFlags(flags: OnboardingFlags): void {
  try {
    localStorage.setItem(ONBOARDING_FLAGS_KEY, JSON.stringify(flags));
  } catch {
    // Ignore storage quota errors
  }
}

interface LocalUserBundle {
  profile: LearnerProfile;
  dailyLogs: DailyLogRecord[];
  examAttempts: ExamAttemptRecord[];
}

export function createDefaultGuestBundle(): LocalUserBundle {
  const today = getLocalDateKey();
  return {
    profile: {
      uid: 'guest-santri',
      displayName: 'Santri Baru',
      email: 'mode-tamu@tahsin.local',
      bio: '',
      dailyGoalPages: 2,
      unlockedLevel: 1,
      passedLevels: [],
      completedPages: [],
      achievements: [],
      totalAudioPlays: 0,
      totalStudyMinutes: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: today,
      isGuest: true,
    },
    dailyLogs: [],
    examAttempts: [],
  };
}

export function loadLocalBundles(): {
  bundles: Record<string, LocalUserBundle>;
  activeId: string;
} {
  try {
    const raw = localStorage.getItem(LOCAL_PROFILES_KEY);
    const savedActive = localStorage.getItem(LOCAL_ACTIVE_ID_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, LocalUserBundle>;
      const keys = Object.keys(parsed);
      if (keys.length > 0) {
        const activeId = savedActive && parsed[savedActive] ? savedActive : keys[0];
        return { bundles: parsed, activeId };
      }
    }
  } catch {
    // Fallback to clean fresh-start bundle
  }
  const initial = createDefaultGuestBundle();
  const bundles = { [initial.profile.uid]: initial };
  saveLocalBundles(bundles, initial.profile.uid);
  return { bundles, activeId: initial.profile.uid };
}

export function saveLocalBundles(
  bundles: Record<string, LocalUserBundle>,
  activeId: string
): void {
  try {
    localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(bundles));
    localStorage.setItem(LOCAL_ACTIVE_ID_KEY, activeId);
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function createNewLocalLearnerBundle(
  displayName: string,
  bio: string,
  dailyGoalPages: number
): LocalUserBundle {
  const today = getLocalDateKey();
  const uid = `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    profile: {
      uid,
      displayName: displayName.trim().slice(0, 80),
      email: `${uid}@tahsin.local`,
      bio: bio.trim().slice(0, 240),
      dailyGoalPages: Math.max(1, Math.min(20, Math.round(dailyGoalPages))),
      unlockedLevel: 1,
      passedLevels: [],
      completedPages: [],
      achievements: [],
      totalAudioPlays: 0,
      totalStudyMinutes: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: today,
      isGuest: true,
    },
    dailyLogs: [],
    examAttempts: [],
  };
}

// ==========================================
// FIRESTORE CLOUD SYNC OPERATIONS
// ==========================================

export async function ensureCloudUserProfile(user: User): Promise<LearnerProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: String(data.uid ?? user.uid),
        displayName: String(data.displayName ?? user.displayName ?? 'Santri'),
        email: String(data.email ?? user.email ?? ''),
        photoURL: typeof data.photoURL === 'string' ? data.photoURL : user.photoURL ?? '',
        bio: typeof data.bio === 'string' ? data.bio : '',
        dailyGoalPages: Number(data.dailyGoalPages ?? 2),
        unlockedLevel: Number(data.unlockedLevel ?? 1),
        passedLevels: Array.isArray(data.passedLevels) ? data.passedLevels.map(Number) : [],
        completedPages: Array.isArray(data.completedPages) ? data.completedPages.map(String) : [],
        achievements: Array.isArray(data.achievements) ? data.achievements.map(String) : [],
        totalAudioPlays: Number(data.totalAudioPlays ?? 0),
        totalStudyMinutes: Number(data.totalStudyMinutes ?? 0),
        currentStreak: Number(data.currentStreak ?? 0),
        longestStreak: Number(data.longestStreak ?? 0),
        lastActiveDate: String(data.lastActiveDate ?? getLocalDateKey()),
        isGuest: false,
      };
    }

    const today = getLocalDateKey();
    const displayName = (user.displayName || 'Santri Tahsin').trim().slice(0, 80);
    const email = (user.email || `${user.uid}@users.tahsin.app`).slice(0, 160);
    const photoURL = (user.photoURL || '').slice(0, 500);
    const bio = 'Belajar Iqra mandiri bersama Tahsin.';

    const payload = {
      uid: user.uid,
      displayName,
      email,
      photoURL,
      bio,
      dailyGoalPages: 2,
      unlockedLevel: 1,
      passedLevels: [],
      completedPages: [],
      achievements: [],
      totalAudioPlays: 0,
      totalStudyMinutes: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: today,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, payload);
    return {
      uid: user.uid,
      displayName,
      email,
      photoURL,
      bio,
      dailyGoalPages: 2,
      unlockedLevel: 1,
      passedLevels: [],
      completedPages: [],
      achievements: [],
      totalAudioPlays: 0,
      totalStudyMinutes: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: today,
      isGuest: false,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeCloudProfile(
  uid: string,
  onData: (profile: LearnerProfile) => void
): Unsubscribe {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      onData({
        uid: String(data.uid ?? uid),
        displayName: String(data.displayName ?? 'Santri'),
        email: String(data.email ?? ''),
        photoURL: typeof data.photoURL === 'string' ? data.photoURL : '',
        bio: typeof data.bio === 'string' ? data.bio : '',
        dailyGoalPages: Number(data.dailyGoalPages ?? 2),
        unlockedLevel: Number(data.unlockedLevel ?? 1),
        passedLevels: Array.isArray(data.passedLevels) ? data.passedLevels.map(Number) : [],
        completedPages: Array.isArray(data.completedPages) ? data.completedPages.map(String) : [],
        achievements: Array.isArray(data.achievements) ? data.achievements.map(String) : [],
        totalAudioPlays: Number(data.totalAudioPlays ?? 0),
        totalStudyMinutes: Number(data.totalStudyMinutes ?? 0),
        currentStreak: Number(data.currentStreak ?? 0),
        longestStreak: Number(data.longestStreak ?? 0),
        lastActiveDate: String(data.lastActiveDate ?? getLocalDateKey()),
        isGuest: false,
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribeCloudDailyLogs(
  uid: string,
  onData: (logs: DailyLogRecord[]) => void
): Unsubscribe {
  const path = `users/${uid}/dailyLogs`;
  const q = query(collection(db, 'users', uid, 'dailyLogs'), where('uid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const logs: DailyLogRecord[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            date: String(data.date ?? d.id),
            pagesCompleted: Number(data.pagesCompleted ?? 0),
            audioListened: Number(data.audioListened ?? 0),
            examsAttempted: Number(data.examsAttempted ?? 0),
            examsPassed: Number(data.examsPassed ?? 0),
            studyMinutes: Number(data.studyMinutes ?? 0),
            lastLevel: Number(data.lastLevel ?? 1),
          };
        })
        .sort((a, b) => a.date.localeCompare(b.date));
      onData(logs);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeCloudExamAttempts(
  uid: string,
  onData: (attempts: ExamAttemptRecord[]) => void
): Unsubscribe {
  const path = `users/${uid}/examAttempts`;
  const q = query(collection(db, 'users', uid, 'examAttempts'), where('uid', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const attempts: ExamAttemptRecord[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          const created = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
          return {
            id: d.id,
            level: Number(data.level ?? 1),
            passed: Boolean(data.passed),
            totalQuestions: Number(data.totalQuestions ?? 1),
            correctAnswers: Number(data.correctAnswers ?? 0),
            wrongAttempts: Number(data.wrongAttempts ?? 0),
            timeSpentSeconds: Number(data.timeSpentSeconds ?? 0),
            timeLimitSeconds: Number(data.timeLimitSeconds ?? 120),
            status: (data.status === 'passed' || data.status === 'timeout' ? data.status : 'abandoned') as
              | 'passed'
              | 'timeout'
              | 'abandoned',
            createdAtIso: created,
          };
        })
        .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
      onData(attempts);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function updateCloudProfilePreferences(
  uid: string,
  prefs: { displayName: string; bio: string; dailyGoalPages: number; photoURL?: string }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: prefs.displayName.slice(0, 80),
      bio: prefs.bio.slice(0, 240),
      dailyGoalPages: Math.max(1, Math.min(20, Math.round(prefs.dailyGoalPages))),
      ...(prefs.photoURL !== undefined ? { photoURL: prefs.photoURL.slice(0, 500) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCloudStudyProgress(
  uid: string,
  profile: LearnerProfile
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      completedPages: profile.completedPages.slice(0, 120),
      totalAudioPlays: Math.min(100000, Math.max(0, Math.round(profile.totalAudioPlays))),
      totalStudyMinutes: Math.min(100000, Math.max(0, Math.round(profile.totalStudyMinutes))),
      currentStreak: Math.min(3650, Math.max(0, Math.round(profile.currentStreak))),
      longestStreak: Math.min(3650, Math.max(0, Math.round(profile.longestStreak))),
      lastActiveDate: profile.lastActiveDate,
      achievements: profile.achievements.slice(0, 30),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCloudExamProgression(
  uid: string,
  profile: LearnerProfile
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      unlockedLevel: Math.min(6, Math.max(1, Math.round(profile.unlockedLevel))),
      passedLevels: profile.passedLevels.slice(0, 6),
      achievements: profile.achievements.slice(0, 30),
      totalAudioPlays: Math.min(100000, Math.max(0, Math.round(profile.totalAudioPlays))),
      totalStudyMinutes: Math.min(100000, Math.max(0, Math.round(profile.totalStudyMinutes))),
      currentStreak: Math.min(3650, Math.max(0, Math.round(profile.currentStreak))),
      longestStreak: Math.min(3650, Math.max(0, Math.round(profile.longestStreak))),
      lastActiveDate: profile.lastActiveDate,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function upsertCloudDailyLog(
  uid: string,
  log: DailyLogRecord
): Promise<void> {
  const path = `users/${uid}/dailyLogs/${log.date}`;
  const ref = doc(db, 'users', uid, 'dailyLogs', log.date);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        pagesCompleted: Math.min(50, Math.max(0, Math.round(log.pagesCompleted))),
        audioListened: Math.min(1000, Math.max(0, Math.round(log.audioListened))),
        examsAttempted: Math.min(50, Math.max(0, Math.round(log.examsAttempted))),
        examsPassed: Math.min(20, Math.max(0, Math.round(log.examsPassed))),
        studyMinutes: Math.min(1440, Math.max(0, Math.round(log.studyMinutes))),
        lastLevel: Math.min(6, Math.max(1, Math.round(log.lastLevel))),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        date: log.date,
        pagesCompleted: Math.min(50, Math.max(0, Math.round(log.pagesCompleted))),
        audioListened: Math.min(1000, Math.max(0, Math.round(log.audioListened))),
        examsAttempted: Math.min(50, Math.max(0, Math.round(log.examsAttempted))),
        examsPassed: Math.min(20, Math.max(0, Math.round(log.examsPassed))),
        studyMinutes: Math.min(1440, Math.max(0, Math.round(log.studyMinutes))),
        lastLevel: Math.min(6, Math.max(1, Math.round(log.lastLevel))),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function recordCloudExamAttempt(
  uid: string,
  attempt: Omit<ExamAttemptRecord, 'createdAtIso'>
): Promise<void> {
  const safeId = attempt.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || `att-${Date.now()}`;
  const path = `users/${uid}/examAttempts/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'examAttempts', safeId), {
      uid,
      level: Math.min(6, Math.max(1, Math.round(attempt.level))),
      passed: Boolean(attempt.passed),
      totalQuestions: Math.min(30, Math.max(1, Math.round(attempt.totalQuestions))),
      correctAnswers: Math.min(30, Math.max(0, Math.round(attempt.correctAnswers))),
      wrongAttempts: Math.min(200, Math.max(0, Math.round(attempt.wrongAttempts))),
      timeSpentSeconds: Math.min(3600, Math.max(0, Math.round(attempt.timeSpentSeconds))),
      timeLimitSeconds: Math.min(3600, Math.max(30, Math.round(attempt.timeLimitSeconds))),
      status: attempt.status,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
