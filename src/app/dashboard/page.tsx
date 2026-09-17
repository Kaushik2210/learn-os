import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getUserProgressSummary } from "@/lib/progress";
import { UNITS } from "@/content/units";
import { SkillTreeNode } from "@/components/gamification/SkillTreeNode";
import { XPBar } from "@/components/gamification/XPBar";
import { LevelBadge } from "@/components/gamification/LevelBadge";
import { StreakFlame } from "@/components/gamification/StreakFlame";
import { getLevelProgress } from "@/lib/gamification/levelCurve";
import { Card } from "@/components/ui/Card";
import { SupabaseSetupNotice } from "@/components/layout/SupabaseSetupNotice";

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    return <SupabaseSetupNotice />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const progress = await getUserProgressSummary(supabase, user.id);
  const levelProgress = getLevelProgress(progress.totalXp);
  const totalLessons = UNITS.reduce((sum, u) => sum + u.lessons.length, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <Card className="flex flex-wrap items-center gap-6">
        <LevelBadge level={levelProgress.level} size="lg" />
        <div className="flex-1 min-w-[200px]">
          <XPBar totalXp={progress.totalXp} />
        </div>
        <StreakFlame streakDays={progress.currentStreak} />
      </Card>

      <div>
        <h1 className="text-xl font-bold text-text-primary mb-1">Your skill tree</h1>
        <p className="text-sm text-text-secondary mb-6">
          {progress.completedLessonSlugs.length} / {totalLessons} lessons completed across all units.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          {UNITS.map((unit, i) => (
            <SkillTreeNode
              key={unit.slug}
              unit={unit}
              completedLessons={progress.completedByUnit[unit.slug]?.length ?? 0}
              index={i}
            />
          ))}
        </div>
      </div>

      <Card className="flex items-center justify-between">
        <div>
          <p className="font-medium text-text-primary">See where you rank</p>
          <p className="text-sm text-text-secondary">Compare your XP against every other learner.</p>
        </div>
        <Link href="/leaderboard" className="text-sm text-cyan hover:underline shrink-0">
          View leaderboard →
        </Link>
      </Card>
    </div>
  );
}
