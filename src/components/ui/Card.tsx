"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLMotionProps<"div"> {
  glow?: "violet" | "cyan" | "amber" | "none";
  interactive?: boolean;
}

const glowShadow: Record<NonNullable<CardProps["glow"]>, string> = {
  violet: "var(--glow-violet)",
  cyan: "var(--glow-cyan)",
  amber: "var(--glow-amber)",
  none: "none",
};

export function Card({
  className,
  glow = "none",
  interactive = false,
  style,
  children,
  ...props
}: CardProps) {
  return (
    <motion.div
      className={cn(
        "glass-panel rounded-2xl p-5",
        interactive && "cursor-pointer transition-colors hover:bg-white/[0.06]",
        className,
      )}
      style={{ boxShadow: glow !== "none" ? glowShadow[glow] : undefined, ...style }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
