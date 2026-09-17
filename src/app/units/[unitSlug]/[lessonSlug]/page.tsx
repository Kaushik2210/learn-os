import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getUserProgressSummary } from "@/lib/progress";
import { getUnitBySlug, UNITS } from "@/content/units";
import { LessonShell } from "@/components/lesson/LessonShell";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ unitSlug: string; lessonSlug: string }>;
}) {
  const { unitSlug, lessonSlug } = await params;
  const unit = getUnitBySlug(unitSlug);
  const lesson = unit?.lessons.find((l) => l.slug === lessonSlug);
  if (!unit || !lesson) notFound();

  let progress = { completedLessonSlugs: [] as string[], completedByUnit: {}, totalXp: 0, currentStreak: 0, longestStreak: 0 };
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      progress = await getUserProgressSummary(supabase, user.id);
    }
  }

  const unitLessonSlugs = Object.fromEntries(UNITS.map((u) => [u.slug, u.lessons.map((l) => l.slug)]));

  return (
    <LessonShell
      unit={unit}
      lesson={lesson}
      completedLessonSlugs={progress.completedLessonSlugs}
      unitLessonSlugs={unitLessonSlugs}
      longestStreak={progress.longestStreak}
    />
  );
}
