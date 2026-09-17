/**
 * XP -> Level curve. Level N requires cumulative XP of `50 * N^1.6`,
 * rounded to the nearest 10 — gives a satisfying "fast early levels,
 * slower later" progression typical of RPG-style gamification.
 */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.round((50 * Math.pow(level - 1, 1.6)) / 10) * 10;
}

export function xpToLevel(totalXp: number): number {
  let level = 1;
  while (xpForLevel(level + 1) <= totalXp) {
    level++;
  }
  return level;
}

export interface LevelProgress {
  level: number;
  currentLevelXp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPercent: number;
}

export function getLevelProgress(totalXp: number): LevelProgress {
  const level = xpToLevel(totalXp);
  const currentLevelXp = xpForLevel(level);
  const nextLevelXp = xpForLevel(level + 1);
  const xpIntoLevel = totalXp - currentLevelXp;
  const xpForNextLevel = nextLevelXp - currentLevelXp;
  const progressPercent =
    xpForNextLevel === 0 ? 100 : Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100));

  return { level, currentLevelXp, xpIntoLevel, xpForNextLevel, progressPercent };
}
