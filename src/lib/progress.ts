import type { SupabaseClient } from "@supabase/supabase-js";

export interface ProgressSummary {
  completedLessonSlugs: string[];
  /** unitSlug -> completed lesson slugs within that unit */
  completedByUnit: Record<string, string[]>;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
}

export async function getUserProgressSummary(
  supabase: SupabaseClient,
  userId: string,
): Promise<ProgressSummary> {
  const [{ data: progressRows }, { data: stats }] = await Promise.all([
    supabase.from("unit_progress").select("unit_slug, lesson_slug").eq("user_id", userId),
    supabase.from("user_stats").select("*").eq("user_id", userId).maybeSingle(),
  ]);

  const completedByUnit: Record<string, string[]> = {};
  for (const row of progressRows ?? []) {
    if (!completedByUnit[row.unit_slug]) completedByUnit[row.unit_slug] = [];
    completedByUnit[row.unit_slug].push(row.lesson_slug);
  }

  return {
    completedLessonSlugs: (progressRows ?? []).map((r) => r.lesson_slug),
    completedByUnit,
    totalXp: stats?.total_xp ?? 0,
    currentStreak: stats?.current_streak ?? 0,
    longestStreak: stats?.longest_streak ?? 0,
  };
}
