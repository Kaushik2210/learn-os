"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Zap } from "lucide-react";
import { ConceptPanel } from "./ConceptPanel";
import { QuizRunner } from "./QuizRunner";
import { VISUALIZATION_REGISTRY } from "@/components/viz/registry";
import { BadgeUnlockOverlay } from "@/components/gamification/BadgeUnlockOverlay";
import type { BadgeDefinition } from "@/lib/gamification/badgeRules";
import { completeLesson } from "@/lib/localProgress";
import { useLocalProgress } from "@/lib/hooks/useLocalProgress";
import { UNITS } from "@/content/units";
import type { Lesson, Unit } from "@/content/schema";

interface LessonShellProps {
  unit: Unit;
  lesson: Lesson;
}

const UNIT_LESSON_SLUGS = Object.fromEntries(UNITS.map((u) => [u.slug, u.lessons.map((l) => l.slug)]));

export function LessonShell({ unit, lesson }: LessonShellProps) {
  const { progress, refresh } = useLocalProgress();
  const [xpToast, setXpToast] = useState<number | null>(null);
  const [badgeQueue, setBadgeQueue] = useState<BadgeDefinition[]>([]);

  const VizComponent = lesson.visualization
    ? VISUALIZATION_REGISTRY[lesson.visualization.component]
    : null;
  const alreadyCompleted = progress?.completedByUnit[unit.slug]?.includes(lesson.slug) ?? false;

  function handleQuizComplete(result: { correctCount: number; total: number; usedRetry: boolean }) {
    const { alreadyCompleted, newlyUnlockedBadges } = completeLesson({
      unitSlug: unit.slug,
      lessonSlug: lesson.slug,
      xpReward: lesson.xpReward,
      unitLessonSlugs: UNIT_LESSON_SLUGS,
      quizResult: result,
    });

    refresh();

    if (!alreadyCompleted) {
      setXpToast(lesson.xpReward);
      if (newlyUnlockedBadges.length > 0) setBadgeQueue(newlyUnlockedBadges);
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
        <div className="flex items-start gap-3">
          <h1 className="text-2xl md:text-3xl font-bold text-text-primary mb-2">{lesson.title}</h1>
          {alreadyCompleted && <CheckCircle2 size={22} className="text-emerald shrink-0 mt-1" />}
        </div>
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
