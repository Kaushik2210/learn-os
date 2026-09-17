"use client";

import { AnimatePresence, motion } from "framer-motion";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BadgeDefinition } from "@/lib/gamification/badgeRules";
import { Button } from "@/components/ui/Button";

interface BadgeUnlockOverlayProps {
  badge: BadgeDefinition | null;
  onDismiss: () => void;
}

const glowVar: Record<BadgeDefinition["glow"], string> = {
  violet: "var(--glow-violet)",
  cyan: "var(--glow-cyan)",
  amber: "var(--glow-amber)",
};

const glowColor: Record<BadgeDefinition["glow"], string> = {
  violet: "var(--accent-violet)",
  cyan: "var(--accent-cyan)",
  amber: "var(--accent-amber)",
};

export function BadgeUnlockOverlay({ badge, onDismiss }: BadgeUnlockOverlayProps) {
  const Icon = badge ? ((Icons as unknown as Record<string, LucideIcon>)[badge.icon] ?? Icons.Award) : Icons.Award;

  return (
    <AnimatePresence>
      {badge && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onDismiss}
        >
          <motion.div
            className="glass-panel-solid rounded-3xl px-10 py-12 flex flex-col items-center text-center max-w-sm mx-4"
            initial={{ scale: 0.7, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            style={{ boxShadow: glowVar[badge.glow] }}
            onClick={(e) => e.stopPropagation()}
          >
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="uppercase tracking-[0.2em] text-xs text-text-muted mb-6"
            >
              Achievement Unlocked
            </motion.p>

            <motion.div
              className="relative w-28 h-28 rounded-full flex items-center justify-center mb-6"
              style={{
                background: `radial-gradient(circle, ${glowColor[badge.glow]}33, transparent 70%)`,
              }}
              initial={{ rotate: -30, scale: 0.5 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.1 }}
            >
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center"
                style={{ background: glowColor[badge.glow], boxShadow: glowVar[badge.glow] }}
              >
                <Icon size={36} className="text-[#05060a]" strokeWidth={2.25} />
              </div>
              <motion.div
                className="absolute inset-0 rounded-full animate-pulse-glow"
                style={{ boxShadow: glowVar[badge.glow] }}
              />
            </motion.div>

            <motion.h3
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="text-xl font-bold text-text-primary mb-2"
            >
              {badge.name}
            </motion.h3>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="text-sm text-text-secondary mb-8"
            >
              {badge.description}
            </motion.p>

            <Button onClick={onDismiss} size="md">
              Nice!
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
