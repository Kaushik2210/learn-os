"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";
import { getLevelProgress } from "@/lib/gamification/levelCurve";

interface XPBarProps {
  totalXp: number;
  className?: string;
}

export function XPBar({ totalXp, className }: XPBarProps) {
  const progress = getLevelProgress(totalXp);
  const width = useMotionValue(0);
  const spring = useSpring(width, { stiffness: 120, damping: 20 });
  const widthPercent = useTransform(spring, (v) => `${v}%`);

  useEffect(() => {
    width.set(progress.progressPercent);
  }, [progress.progressPercent, width]);

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-xs font-mono text-text-secondary">LEVEL {progress.level}</span>
        <span className="text-xs font-mono text-text-muted">
          {progress.xpIntoLevel} / {progress.xpForNextLevel} XP
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-white/5 border border-border-subtle overflow-hidden relative">
        <motion.div
          className="h-full rounded-full"
          style={{
            width: widthPercent,
            background: "linear-gradient(90deg, var(--accent-cyan), var(--accent-violet))",
          }}
        />
        <motion.div
          className="absolute inset-y-0 right-0 w-6 blur-sm"
          style={{
            left: widthPercent,
            background: "linear-gradient(90deg, transparent, rgba(139,92,246,0.6))",
          }}
        />
      </div>
    </div>
  );
}
