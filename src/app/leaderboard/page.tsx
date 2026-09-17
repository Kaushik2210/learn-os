import { Trophy, Flame, Medal } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { SupabaseSetupNotice } from "@/components/layout/SupabaseSetupNotice";

const rankColor = ["text-amber", "text-text-secondary", "text-[#cd7f32]"];

export default async function LeaderboardPage() {
  if (!isSupabaseConfigured()) {
    return <SupabaseSetupNotice />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: rows } = await supabase
    .from("leaderboard")
    .select("*")
    .order("total_xp", { ascending: false })
    .limit(50);

  const entries = rows ?? [];
  const yourRank = entries.find((r) => r.user_id === user?.id);

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      <div className="text-center">
        <Trophy size={28} className="mx-auto mb-3 text-amber" />
        <h1 className="text-2xl font-bold text-text-primary mb-1">Leaderboard</h1>
        <p className="text-text-secondary text-sm">Top learners, ranked by total XP.</p>
      </div>

      {user && (
        <Card glow="cyan" className="flex items-center gap-3">
          <span className="font-mono text-sm text-text-muted w-8">
            {yourRank ? `#${yourRank.rank}` : "—"}
          </span>
          <span className="font-medium text-text-primary">You</span>
          <span className="ml-auto font-mono text-cyan text-sm">{yourRank?.total_xp ?? 0} XP</span>
        </Card>
      )}

      <Card className="divide-y divide-border-subtle p-0 overflow-hidden">
        {entries.length === 0 ? (
          <p className="text-center text-text-secondary py-10 text-sm">
            No learners yet — be the first to earn XP.
          </p>
        ) : (
          entries.map((entry) => (
            <div key={entry.user_id} className="flex items-center gap-3 px-5 py-3.5">
              <span
                className={cn(
                  "font-mono text-sm w-8 font-semibold",
                  entry.rank <= 3 ? rankColor[entry.rank - 1] : "text-text-muted",
                )}
              >
                {entry.rank <= 3 ? <Medal size={16} /> : `#${entry.rank}`}
              </span>
              <span className="flex-1 font-medium text-text-primary truncate">{entry.username}</span>
              {entry.current_streak > 0 && (
                <span className="flex items-center gap-1 text-xs text-amber">
                  <Flame size={12} /> {entry.current_streak}
                </span>
              )}
              <span className="font-mono text-sm text-cyan shrink-0">{entry.total_xp} XP</span>
            </div>
          ))
        )}
      </Card>
    </div>
  );
}
