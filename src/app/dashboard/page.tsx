"use client";

import { RotateCcw } from "lucide-react";
import { UNITS } from "@/content/units";
import { SkillTreeNode } from "@/components/gamification/SkillTreeNode";
import { XPBar } from "@/components/gamification/XPBar";
import { LevelBadge } from "@/components/gamification/LevelBadge";
import { StreakFlame } from "@/components/gamification/StreakFlame";
import { getLevelProgress } from "@/lib/gamification/levelCurve";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useLocalProgress } from "@/lib/hooks/useLocalProgress";
import { resetProgress } from "@/lib/localProgress";

export default function DashboardPage() {
  const { progress, refresh } = useLocalProgress();
  const levelProgress = getLevelProgress(progress?.totalXp ?? 0);
  const totalLessons = UNITS.reduce((sum, u) => sum + u.lessons.length, 0);

  function handleReset() {
    if (window.confirm("Reset all progress on this device? This can't be undone.")) {
      resetProgress();
      refresh();
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <Card className="flex flex-wrap items-center gap-6">
        <LevelBadge level={levelProgress.level} size="lg" />
        <div className="flex-1 min-w-[200px]">
          <XPBar totalXp={progress?.totalXp ?? 0} />
        </div>
        <StreakFlame streakDays={progress?.currentStreak ?? 0} />
      </Card>

      <div>
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-xl font-bold text-text-primary">Your skill tree</h1>
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw size={14} /> Reset progress
          </Button>
        </div>
        <p className="text-sm text-text-secondary mb-6">
          {progress?.completedLessonSlugs.length ?? 0} / {totalLessons} lessons completed across all units.
          Progress is saved only in this browser — no account needed.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          {UNITS.map((unit, i) => (
            <SkillTreeNode
              key={unit.slug}
              unit={unit}
              completedLessons={progress?.completedByUnit[unit.slug]?.length ?? 0}
              index={i}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
