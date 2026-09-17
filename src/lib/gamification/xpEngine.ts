export interface XpEvent {
  base: number;
  currentStreakDays: number;
  firstTryBonus?: boolean;
}

/** Streak multiplier: +5% per streak day, capped at +50% (10-day streak). */
export function streakMultiplier(streakDays: number): number {
  const capped = Math.min(streakDays, 10);
  return 1 + capped * 0.05;
}

export function computeXpAward(event: XpEvent): number {
  const { base, currentStreakDays, firstTryBonus } = event;
  const multiplier = streakMultiplier(currentStreakDays);
  const bonus = firstTryBonus ? 1.1 : 1;
  return Math.round(base * multiplier * bonus);
}

export const XP_REWARDS = {
  lessonConcept: 20,
  visualizationInteraction: 15,
  quizPerfect: 40,
  quizPass: 25,
  challengeComplete: 50,
} as const;
