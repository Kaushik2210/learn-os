import { getNewlyUnlockedBadges, type BadgeDefinition } from "@/lib/gamification/badgeRules";

export interface LocalProgress {
  completedLessonSlugs: string[];
  completedByUnit: Record<string, string[]>;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  unlockedBadgeSlugs: string[];
  perfectQuizCount: number;
  quizzesTakenWithoutRetry: number;
}

const STORAGE_KEY = "learn-os:progress:v1";

function defaultProgress(): LocalProgress {
  return {
    completedLessonSlugs: [],
    completedByUnit: {},
    totalXp: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    unlockedBadgeSlugs: [],
    perfectQuizCount: 0,
    quizzesTakenWithoutRetry: 0,
  };
}

type Listener = () => void;
const listeners = new Set<Listener>();
let cache: LocalProgress = defaultProgress();
let hydrated = false;

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) cache = { ...defaultProgress(), ...JSON.parse(raw) };
  } catch {
    // localStorage unavailable (private mode) — keep defaults.
  }
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // localStorage unavailable or quota exceeded — progress just won't persist.
  }
}

function commit(next: LocalProgress) {
  cache = next;
  persist();
  listeners.forEach((listener) => listener());
}

/** For useSyncExternalStore: subscribe to progress changes from any source. */
export function subscribeToProgress(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** For useSyncExternalStore: current progress, hydrating from localStorage on first client read. */
export function getProgressSnapshot(): LocalProgress {
  hydrate();
  return cache;
}

/** For useSyncExternalStore: server-rendered snapshot (no localStorage access). */
export function getServerProgressSnapshot(): LocalProgress {
  return defaultProgress();
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayIso() {
  return new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
}

export interface CompleteLessonParams {
  unitSlug: string;
  lessonSlug: string;
  xpReward: number;
  unitLessonSlugs: Record<string, string[]>;
  quizResult?: { correctCount: number; total: number; usedRetry: boolean };
}

export interface CompleteLessonResult {
  progress: LocalProgress;
  alreadyCompleted: boolean;
  newlyUnlockedBadges: BadgeDefinition[];
}

export function completeLesson(params: CompleteLessonParams): CompleteLessonResult {
  hydrate();
  const current = cache;
  const alreadyCompleted = (current.completedByUnit[params.unitSlug] ?? []).includes(params.lessonSlug);

  if (alreadyCompleted) {
    return { progress: current, alreadyCompleted: true, newlyUnlockedBadges: [] };
  }

  const today = todayIso();
  const nextStreak =
    current.lastActiveDate === today
      ? current.currentStreak || 1
      : current.lastActiveDate === yesterdayIso()
        ? current.currentStreak + 1
        : 1;

  const isPerfectQuiz =
    params.quizResult != null &&
    params.quizResult.correctCount === params.quizResult.total &&
    !params.quizResult.usedRetry;

  const updated: LocalProgress = {
    completedLessonSlugs: [...current.completedLessonSlugs, params.lessonSlug],
    completedByUnit: {
      ...current.completedByUnit,
      [params.unitSlug]: [...(current.completedByUnit[params.unitSlug] ?? []), params.lessonSlug],
    },
    totalXp: current.totalXp + params.xpReward,
    currentStreak: nextStreak,
    longestStreak: Math.max(nextStreak, current.longestStreak),
    lastActiveDate: today,
    unlockedBadgeSlugs: current.unlockedBadgeSlugs,
    perfectQuizCount: current.perfectQuizCount + (isPerfectQuiz ? 1 : 0),
    quizzesTakenWithoutRetry:
      current.quizzesTakenWithoutRetry + (params.quizResult && !params.quizResult.usedRetry ? 1 : 0),
  };

  const newlyUnlockedBadges = getNewlyUnlockedBadges(current.unlockedBadgeSlugs, {
    completedLessonSlugs: updated.completedLessonSlugs,
    unitLessonSlugs: params.unitLessonSlugs,
    longestStreak: updated.longestStreak,
    perfectQuizCount: updated.perfectQuizCount,
    quizzesTakenWithoutRetry: updated.quizzesTakenWithoutRetry,
  });

  updated.unlockedBadgeSlugs = [...current.unlockedBadgeSlugs, ...newlyUnlockedBadges.map((b) => b.slug)];

  commit(updated);

  return { progress: updated, alreadyCompleted: false, newlyUnlockedBadges };
}

export function resetProgress(): void {
  commit(defaultProgress());
}
