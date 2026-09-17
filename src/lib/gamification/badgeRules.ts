export interface BadgeContext {
  completedLessonSlugs: string[];
  unitLessonSlugs: Record<string, string[]>; // unitSlug -> all lesson slugs in that unit
  longestStreak: number;
  quizzesTakenWithoutRetry: number;
  perfectQuizCount: number;
}

export interface BadgeDefinition {
  slug: string;
  name: string;
  description: string;
  icon: string; // lucide icon name
  glow: "violet" | "cyan" | "amber";
  isUnlocked: (ctx: BadgeContext) => boolean;
}

export const BADGES: BadgeDefinition[] = [
  {
    slug: "first-steps",
    name: "First Steps",
    description: "Complete your first lesson.",
    icon: "Footprints",
    glow: "cyan",
    isUnlocked: (ctx) => ctx.completedLessonSlugs.length >= 1,
  },
  {
    slug: "sync-master",
    name: "Sync Master",
    description: "Complete every lesson in Unit 3 — Synchronization & Deadlocks.",
    icon: "GitMerge",
    glow: "violet",
    isUnlocked: (ctx) => {
      const unitLessons = ctx.unitLessonSlugs["unit-3-synchronization"] ?? [];
      if (unitLessons.length === 0) return false;
      return unitLessons.every((slug) => ctx.completedLessonSlugs.includes(slug));
    },
  },
  {
    slug: "week-streak",
    name: "On a Roll",
    description: "Maintain a 7-day learning streak.",
    icon: "Flame",
    glow: "amber",
    isUnlocked: (ctx) => ctx.longestStreak >= 7,
  },
  {
    slug: "sharp-shooter",
    name: "Sharp Shooter",
    description: "Score 100% on a quiz without retrying a question.",
    icon: "Target",
    glow: "cyan",
    isUnlocked: (ctx) => ctx.perfectQuizCount >= 1 && ctx.quizzesTakenWithoutRetry >= 1,
  },
];

export function getUnlockedBadges(ctx: BadgeContext): BadgeDefinition[] {
  return BADGES.filter((badge) => badge.isUnlocked(ctx));
}

export function getNewlyUnlockedBadges(
  previousUnlockedSlugs: string[],
  ctx: BadgeContext,
): BadgeDefinition[] {
  return getUnlockedBadges(ctx).filter((badge) => !previousUnlockedSlugs.includes(badge.slug));
}
