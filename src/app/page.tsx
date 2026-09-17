"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Cpu, GitMerge, Layers, ShieldCheck, Trophy, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { UNITS } from "@/content/units";

const features = [
  {
    icon: Layers,
    title: "Interactive simulations",
    description:
      "Step through CPU schedulers, page replacement, deadlock graphs, and semaphores — not static diagrams, real runnable mechanics.",
    color: "cyan",
  },
  {
    icon: Trophy,
    title: "Gamified progress",
    description: "XP, levels, streaks, and unlockable badges turn a dense syllabus into a game you actually want to finish.",
    color: "amber",
  },
  {
    icon: GitMerge,
    title: "Built for interviews",
    description: "A dedicated Interview Prep track covers the OS questions that actually come up in SDE technical rounds.",
    color: "violet",
  },
];

const colorMap: Record<string, string> = {
  cyan: "var(--accent-cyan)",
  amber: "var(--accent-amber)",
  violet: "var(--accent-violet)",
};

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      <section className="max-w-5xl mx-auto px-4 pt-24 pb-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel text-xs font-mono text-text-secondary mb-8"
        >
          <Cpu size={12} className="text-cyan" />
          MCA501-2 · 5 units · fully gamified
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl md:text-6xl font-bold tracking-tight text-text-primary mb-6"
        >
          Learn Operating Systems
          <br />
          like it&apos;s <span className="text-gradient">a game worth beating</span>.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg text-text-secondary max-w-2xl mx-auto mb-10"
        >
          From process scheduling to deadlock avoidance to virtualization — every concept comes
          with a hands-on simulation, XP rewards, and a skill tree that tracks exactly how close
          you are to interview-ready mastery.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-3 px-2"
        >
          <Link href="/dashboard">
            <Button size="lg">
              Start learning <ArrowRight size={16} />
            </Button>
          </Link>
          <Link href="/units/unit-3-synchronization">
            <Button variant="secondary" size="lg">
              Try a live simulation
            </Button>
          </Link>
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-24">
        <div className="grid md:grid-cols-3 gap-5">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Card className="h-full">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${colorMap[feature.color]}22` }}
                >
                  <feature.icon size={20} style={{ color: colorMap[feature.color] }} />
                </div>
                <h3 className="font-semibold text-text-primary mb-2">{feature.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{feature.description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 pb-24">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="text-2xl font-bold text-text-primary mb-2">The full curriculum</h2>
          <p className="text-text-secondary">Five units, basics to advanced, mapped to a skill tree you unlock as you go.</p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-3">
          {UNITS.map((unit, i) => (
            <motion.div
              key={unit.slug}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <Card className="flex items-center gap-3">
                <span className="font-mono text-xs text-text-muted shrink-0">0{unit.order}</span>
                <div className="min-w-0">
                  <p className="font-medium text-text-primary truncate">{unit.title}</p>
                  <p className="text-xs text-text-secondary truncate">{unit.description}</p>
                </div>
                {unit.status === "available" && (
                  <ShieldCheck size={16} className="text-emerald shrink-0 ml-auto" />
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 pb-28 text-center">
        <Card glow="violet" className="py-12">
          <Zap size={28} className="mx-auto mb-4 text-violet-soft" />
          <h2 className="text-2xl font-bold text-text-primary mb-3">Ready to level up?</h2>
          <p className="text-text-secondary mb-8">
            No sign-up, no account — just open a unit and start. Your progress saves right in this browser.
          </p>
          <Link href="/dashboard">
            <Button size="lg">
              Jump into Unit 1 <ArrowRight size={16} />
            </Button>
          </Link>
        </Card>
      </section>
    </div>
  );
}
