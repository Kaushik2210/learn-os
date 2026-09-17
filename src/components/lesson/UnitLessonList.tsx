"use client";

import Link from "next/link";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useLocalProgress } from "@/lib/hooks/useLocalProgress";
import type { Unit } from "@/content/schema";

export function UnitLessonList({ unit }: { unit: Unit }) {
  const { progress } = useLocalProgress();
  const completedSlugs = progress?.completedByUnit[unit.slug] ?? [];

  return (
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
  );
}
