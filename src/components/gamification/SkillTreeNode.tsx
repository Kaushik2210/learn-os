"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Lock, CheckCircle2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Unit } from "@/content/schema";
import { ProgressRing } from "@/components/ui/ProgressRing";

const accentColor: Record<Unit["colorAccent"], string> = {
  violet: "#8b5cf6",
  cyan: "#22d3ee",
  amber: "#fbbf24",
  emerald: "#34d399",
  rose: "#fb7185",
};

interface SkillTreeNodeProps {
  unit: Unit;
  completedLessons: number;
  index: number;
}

export function SkillTreeNode({ unit, completedLessons, index }: SkillTreeNodeProps) {
  const isLocked = unit.status === "coming-soon";
  const total = unit.lessons.length;
  const progressPercent = total > 0 ? Math.round((completedLessons / total) * 100) : 0;
  const isComplete = total > 0 && completedLessons === total;
  const color = accentColor[unit.colorAccent];

  const content = (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: "easeOut" }}
      whileHover={!isLocked ? { y: -4 } : undefined}
      className={cn(
        "glass-panel rounded-2xl p-5 flex items-center gap-4 transition-colors group relative overflow-hidden",
        isLocked ? "opacity-60" : "cursor-pointer hover:bg-white/[0.06]",
      )}
      style={{
        boxShadow: !isLocked ? `0 0 0 1px ${color}22` : undefined,
      }}
    >
      <div
        className="absolute -right-8 -top-8 w-32 h-32 rounded-full blur-3xl opacity-20 pointer-events-none"
        style={{ background: color }}
      />

      <div className="shrink-0">
        {total > 0 ? (
          <ProgressRing progress={progressPercent} size={56} strokeWidth={5} colorFrom={color} colorTo={color}>
            {isComplete ? (
              <CheckCircle2 size={20} style={{ color }} />
            ) : (
              <span className="text-xs font-mono text-text-secondary">{progressPercent}%</span>
            )}
          </ProgressRing>
        ) : (
          <div className="w-14 h-14 rounded-full border-2 border-dashed border-border-strong flex items-center justify-center">
            <Lock size={18} className="text-text-muted" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs font-mono text-text-muted mb-0.5">UNIT {unit.order}</p>
        <h3 className="font-semibold text-text-primary truncate">{unit.shortTitle}</h3>
        <p className="text-xs text-text-secondary line-clamp-1 mt-0.5">{unit.description}</p>
      </div>

      {!isLocked && (
        <ArrowRight
          size={18}
          className="shrink-0 text-text-muted group-hover:text-text-primary group-hover:translate-x-1 transition-all"
        />
      )}
    </motion.div>
  );

  if (isLocked) return content;

  return <Link href={`/units/${unit.slug}`}>{content}</Link>;
}
