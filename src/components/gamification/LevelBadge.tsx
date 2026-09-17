"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LevelBadgeProps {
  level: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "w-8 h-8 text-xs",
  md: "w-12 h-12 text-sm",
  lg: "w-16 h-16 text-lg",
};

export function LevelBadge({ level, size = "md", className }: LevelBadgeProps) {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        "relative flex items-center justify-center rounded-full font-mono font-bold text-text-primary",
        sizeClasses[size],
        className,
      )}
      style={{
        background: "conic-gradient(from 180deg, var(--accent-cyan), var(--accent-violet), var(--accent-cyan))",
        padding: 2,
      }}
    >
      <div className="w-full h-full rounded-full bg-surface flex items-center justify-center">
        {level}
      </div>
    </motion.div>
  );
}
