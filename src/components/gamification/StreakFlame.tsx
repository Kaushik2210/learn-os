"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakFlameProps {
  streakDays: number;
  className?: string;
}

export function StreakFlame({ streakDays, className }: StreakFlameProps) {
  const isActive = streakDays > 0;

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <motion.div
        animate={isActive ? { scale: [1, 1.15, 1] } : {}}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <Flame
          size={18}
          className={isActive ? "text-amber fill-amber/30" : "text-text-muted"}
          strokeWidth={2}
        />
      </motion.div>
      <span className={cn("font-mono text-sm font-semibold", isActive ? "text-amber" : "text-text-muted")}>
        {streakDays}
      </span>
    </div>
  );
}
