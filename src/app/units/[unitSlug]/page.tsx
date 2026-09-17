import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getUserProgressSummary } from "@/lib/progress";
import { getUnitBySlug } from "@/content/units";
import { Card } from "@/components/ui/Card";

export default async function UnitPage({
  params,
}: {
  params: Promise<{ unitSlug: string }>;
}) {
  const { unitSlug } = await params;
  const unit = getUnitBySlug(unitSlug);
  if (!unit) notFound();

  let completedSlugs: string[] = [];
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      completedSlugs = (await getUserProgressSummary(supabase, user.id)).completedByUnit[unit.slug] ?? [];
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <div>
        <p className="text-xs font-mono text-text-muted mb-2">UNIT {unit.order}</p>
        <h1 className="text-2xl md:text-3xl font-bold text-text-primary mb-2">{unit.title}</h1>
        <p className="text-text-secondary">{unit.description}</p>
      </div>

      {unit.status === "coming-soon" ? (
        <Card className="text-center py-12">
          <p className="text-text-secondary">This unit is being built next — check back soon.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {unit.lessons.map((lesson, i) => {
            const isCompleted = completedSlugs.includes(lesson.slug);
            return (
              <Link key={lesson.slug} href={`/units/${unit.slug}/${lesson.slug}`}>
                <Card interactive className="flex items-center gap-4">
                  {isCompleted ? (
                    <CheckCircle2 size={20} className="text-emerald shrink-0" />
                  ) : (
                    <Circle size={20} className="text-text-muted shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-text-primary">
                      {i + 1}. {lesson.title}
                    </p>
                    <p className="text-sm text-text-secondary truncate">{lesson.summary}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-text-muted shrink-0">
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> {lesson.estimatedMinutes}m
                    </span>
                    <span className="font-mono text-cyan">+{lesson.xpReward} XP</span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
