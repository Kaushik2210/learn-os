import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

interface CompleteLessonBody {
  unitSlug: string;
  lessonSlug: string;
  xpEarned: number;
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = (await request.json()) as CompleteLessonBody;
  const { unitSlug, lessonSlug, xpEarned } = body;

  if (!unitSlug || !lessonSlug || typeof xpEarned !== "number") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { data: existingProgress } = await supabase
    .from("unit_progress")
    .select("id")
    .eq("user_id", user.id)
    .eq("unit_slug", unitSlug)
    .eq("lesson_slug", lessonSlug)
    .maybeSingle();

  const { data: existingStats } = await supabase
    .from("user_stats")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  // Already completed: acknowledge without re-awarding XP (idempotent replay).
  if (existingProgress) {
    return NextResponse.json({
      totalXp: existingStats?.total_xp ?? 0,
      currentStreak: existingStats?.current_streak ?? 0,
      longestStreak: existingStats?.longest_streak ?? 0,
      alreadyCompleted: true,
    });
  }

  const { error: progressError } = await supabase.from("unit_progress").insert({
    user_id: user.id,
    unit_slug: unitSlug,
    lesson_slug: lessonSlug,
    xp_earned: xpEarned,
  });

  if (progressError) {
    return NextResponse.json({ error: progressError.message }, { status: 500 });
  }

  const today = new Date().toISOString().slice(0, 10);

  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const wasActiveYesterday = existingStats?.last_active_date === yesterday;
  const wasActiveToday = existingStats?.last_active_date === today;

  const nextStreak = wasActiveToday
    ? (existingStats?.current_streak ?? 1)
    : wasActiveYesterday
      ? (existingStats?.current_streak ?? 0) + 1
      : 1;

  const nextTotalXp = (existingStats?.total_xp ?? 0) + xpEarned;
  const nextLongestStreak = Math.max(nextStreak, existingStats?.longest_streak ?? 0);

  const { error: statsError } = await supabase.from("user_stats").upsert({
    user_id: user.id,
    total_xp: nextTotalXp,
    current_streak: nextStreak,
    longest_streak: nextLongestStreak,
    last_active_date: today,
    updated_at: new Date().toISOString(),
  });

  if (statsError) {
    return NextResponse.json({ error: statsError.message }, { status: 500 });
  }

  return NextResponse.json({
    totalXp: nextTotalXp,
    currentStreak: nextStreak,
    longestStreak: nextLongestStreak,
  });
}
