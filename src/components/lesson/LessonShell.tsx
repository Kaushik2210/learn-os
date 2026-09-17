"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, Sparkles, Zap } from "lucide-react";
import { ConceptPanel } from "./ConceptPanel";
import { QuizRunner } from "./QuizRunner";
import { VISUALIZATION_REGISTRY } from "@/components/viz/registry";
import { Card } from "@/components/ui/Card";
import { BadgeUnlockOverlay } from "@/components/gamification/BadgeUnlockOverlay";
import { getNewlyUnlockedBadges, type BadgeDefinition } from "@/lib/gamification/badgeRules";
import { useUser } from "@/lib/hooks/useUser";
import type { Lesson, Unit } from "@/content/schema";

interface LessonShellProps {
  unit: Unit;
  lesson: Lesson;
  completedLessonSlugs: string[];
  unitLessonSlugs: Record<string, string[]>;
  longestStreak: number;
}

export function LessonShell({
  unit,
  lesson,
  completedLessonSlugs,
  unitLessonSlugs,
  longestStreak,
}: LessonShellProps) {
  const { user } = useUser();
  const [xpToast, setXpToast] = useState<number | null>(null);
  const [badgeQueue, setBadgeQueue] = useState<BadgeDefinition[]>([]);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "guest">("idle");

  const VizComponent = lesson.visualization
    ? VISUALIZATION_REGISTRY[lesson.visualization.component]
    : null;

  async function handleQuizComplete(result: { correctCount: number; total: number; usedRetry: boolean }) {
    if (!user) {
      setStatus("guest");
      return;
    }

    setStatus("saving");
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unitSlug: unit.slug,
          lessonSlug: lesson.slug,
          xpEarned: lesson.xpReward,
        }),
      });
      const data = await res.json();

      if (!data.alreadyCompleted) {
        setXpToast(lesson.xpReward);

        const newlyCompleted = [...completedLessonSlugs, lesson.slug];
        const newBadges = getNewlyUnlockedBadges([], {
          completedLessonSlugs: newlyCompleted,
          unitLessonSlugs,
          longestStreak,
          perfectQuizCount: result.correctCount === result.total && !result.usedRetry ? 1 : 0,
          quizzesTakenWithoutRetry: result.usedRetry ? 0 : 1,
        });
        if (newBadges.length > 0) setBadgeQueue(newBadges);
      }
      setStatus("saved");
    } catch {
      setStatus("idle");
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <Link
        href={`/units/${unit.slug}`}
        className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary transition-colors"
      >
        <ArrowLeft size={14} /> Back to {unit.shortTitle}
      </Link>

      <div>
        <p className="text-xs font-mono text-text-muted mb-2">
          UNIT {unit.order} · {lesson.estimatedMinutes} MIN
        </p>
        <h1 className="text-2xl md:text-3xl font-bold text-text-primary mb-2">{lesson.title}</h1>
        <p className="text-text-secondary">{lesson.summary}</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wide">Concept</h2>
        <ConceptPanel concept={lesson.concept} />
      </section>

      {VizComponent && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wide">Interactive Simulation</h2>
          <VizComponent />
        </section>
      )}

      {lesson.quiz && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wide">Check your understanding</h2>
          <QuizRunner quiz={lesson.quiz} onComplete={handleQuizComplete} />
        </section>
      )}

      {status === "guest" && (
        <Card className="flex items-center gap-3 text-sm text-text-secondary">
          <Sparkles size={16} className="text-amber shrink-0" />
          <span>
            <Link href="/login" className="text-cyan hover:underline">
              Sign in
            </Link>{" "}
            to save your XP and appear on the leaderboard.
          </span>
        </Card>
      )}

      {xpToast !== null && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 right-6 glass-panel-solid rounded-xl px-4 py-3 flex items-center gap-2 shadow-[var(--glow-cyan)]"
        >
          <Zap size={16} className="text-cyan" />
          <span className="font-mono text-sm font-semibold text-cyan">+{xpToast} XP</span>
        </motion.div>
      )}

      <BadgeUnlockOverlay
        badge={badgeQueue[0] ?? null}
        onDismiss={() => setBadgeQueue((q) => q.slice(1))}
      />
    </div>
  );
}
