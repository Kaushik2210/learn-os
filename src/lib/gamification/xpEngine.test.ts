import { describe, expect, it } from "vitest";
import { computeXpAward, streakMultiplier } from "./xpEngine";

describe("streakMultiplier", () => {
  it("is 1x with no streak", () => {
    expect(streakMultiplier(0)).toBe(1);
  });

  it("caps at +50% for streaks of 10+ days", () => {
    expect(streakMultiplier(10)).toBeCloseTo(1.5);
    expect(streakMultiplier(30)).toBeCloseTo(1.5);
  });
});

describe("computeXpAward", () => {
  it("applies streak multiplier and first-try bonus multiplicatively", () => {
    const xp = computeXpAward({ base: 100, currentStreakDays: 10, firstTryBonus: true });
    expect(xp).toBe(Math.round(100 * 1.5 * 1.1));
  });

  it("with no bonuses returns the base amount", () => {
    expect(computeXpAward({ base: 40, currentStreakDays: 0 })).toBe(40);
  });
});
