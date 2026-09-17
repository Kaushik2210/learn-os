import { describe, expect, it } from "vitest";
import { getLevelProgress, xpForLevel, xpToLevel } from "./levelCurve";

describe("levelCurve", () => {
  it("level 1 requires 0 xp", () => {
    expect(xpForLevel(1)).toBe(0);
  });

  it("xp requirement increases monotonically with level", () => {
    for (let level = 1; level < 20; level++) {
      expect(xpForLevel(level + 1)).toBeGreaterThan(xpForLevel(level));
    }
  });

  it("xpToLevel is the inverse of xpForLevel at exact thresholds", () => {
    for (let level = 1; level < 15; level++) {
      const threshold = xpForLevel(level);
      expect(xpToLevel(threshold)).toBe(level);
    }
  });

  it("getLevelProgress reports 0% right at a level threshold", () => {
    const threshold = xpForLevel(5);
    const progress = getLevelProgress(threshold);
    expect(progress.level).toBe(5);
    expect(progress.xpIntoLevel).toBe(0);
  });

  it("getLevelProgress never exceeds 100%", () => {
    const progress = getLevelProgress(1_000_000);
    expect(progress.progressPercent).toBeLessThanOrEqual(100);
  });
});
