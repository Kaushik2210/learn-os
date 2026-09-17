"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, LockOpen, RotateCcw, Play } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type StepId =
  | "idle"
  | "readA"
  | "readB"
  | "incA"
  | "incB"
  | "writeA"
  | "writeB"
  | "done";

interface Step {
  id: StepId;
  thread: "A" | "B" | null;
  label: string;
}

// Unsynchronized: interleaved reads BEFORE either write -> lost update.
const unsafeSchedule: Step[] = [
  { id: "readA", thread: "A", label: "Thread A reads counter (0) into local register" },
  { id: "readB", thread: "B", label: "Thread B reads counter (0) into local register" },
  { id: "incA", thread: "A", label: "Thread A increments its local register to 1" },
  { id: "incB", thread: "B", label: "Thread B increments its local register to 1" },
  { id: "writeA", thread: "A", label: "Thread A writes 1 back to counter" },
  { id: "writeB", thread: "B", label: "Thread B writes 1 back to counter — overwrites A's update!" },
];

// With mutex: fully serialized, no interleaving possible.
const safeSchedule: Step[] = [
  { id: "readA", thread: "A", label: "Thread A acquires lock, reads counter (0)" },
  { id: "incA", thread: "A", label: "Thread A increments its local register to 1" },
  { id: "writeA", thread: "A", label: "Thread A writes 1 back to counter, releases lock" },
  { id: "readB", thread: "B", label: "Thread B acquires lock, reads counter (1)" },
  { id: "incB", thread: "B", label: "Thread B increments its local register to 2" },
  { id: "writeB", thread: "B", label: "Thread B writes 2 back to counter, releases lock" },
];

export function RaceCondition() {
  const [useLock, setUseLock] = useState(false);
  const [stepIndex, setStepIndex] = useState(-1);
  const [counter, setCounter] = useState(0);
  const [regA, setRegA] = useState<number | null>(null);
  const [regB, setRegB] = useState<number | null>(null);

  const schedule = useLock ? safeSchedule : unsafeSchedule;
  const lastIndex = schedule.length - 1;
  // "Finished" once the last step in the schedule has been applied.
  const isFinished = stepIndex >= lastIndex;
  const finalIsWrong = isFinished && counter !== 2;

  function reset(lock: boolean) {
    setUseLock(lock);
    setStepIndex(-1);
    setCounter(0);
    setRegA(null);
    setRegB(null);
  }

  function step() {
    if (stepIndex >= lastIndex) return; // already applied the final step
    const nextIndex = stepIndex + 1;
    const s = schedule[nextIndex];

    if (s.id === "readA") setRegA(counter);
    if (s.id === "readB") setRegB(counter);
    if (s.id === "incA") setRegA((r) => (r ?? 0) + 1);
    if (s.id === "incB") setRegB((r) => (r ?? 0) + 1);
    if (s.id === "writeA") setCounter(regA ?? 0);
    if (s.id === "writeB") setCounter(regB ?? 0);

    setStepIndex(nextIndex);
  }

  const currentStep = stepIndex >= 0 && !isFinished ? schedule[stepIndex] : null;

  return (
    <Card className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          <Button
            variant={!useLock ? "primary" : "secondary"}
            size="sm"
            onClick={() => reset(false)}
          >
            <LockOpen size={14} /> Without lock
          </Button>
          <Button variant={useLock ? "primary" : "secondary"} size="sm" onClick={() => reset(true)}>
            <Lock size={14} /> With mutex
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => reset(useLock)}>
            <RotateCcw size={14} />
          </Button>
          <Button size="sm" onClick={step} disabled={isFinished}>
            <Play size={14} /> Step
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {(["A", "B"] as const).map((thread) => {
          const reg = thread === "A" ? regA : regB;
          const isActive = currentStep?.thread === thread;
          return (
            <div
              key={thread}
              className={cn(
                "rounded-xl border p-4 transition-colors",
                isActive ? "border-violet/60 bg-violet/5" : "border-border-subtle bg-white/[0.02]",
              )}
            >
              <p className="text-xs font-mono text-text-muted mb-2">THREAD {thread}</p>
              <div className="text-sm text-text-secondary mb-3">local register:</div>
              <div className="w-14 h-14 rounded-lg glass-panel-solid flex items-center justify-center font-mono text-xl">
                {reg ?? "—"}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center">
        <div className="text-center">
          <p className="text-xs font-mono text-text-muted mb-2">SHARED COUNTER</p>
          <motion.div
            key={counter}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className={cn(
              "w-20 h-20 rounded-2xl flex items-center justify-center font-mono text-3xl font-bold glass-panel-solid",
              isFinished && (finalIsWrong ? "border-rose/60 text-rose" : "border-emerald/60 text-emerald"),
            )}
          >
            {counter}
          </motion.div>
        </div>
      </div>

      <div className="min-h-[3rem]">
        <AnimatePresence mode="wait">
          {currentStep ? (
            <motion.p
              key={`step-${stepIndex}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm text-text-secondary text-center"
            >
              {currentStep.label}
            </motion.p>
          ) : isFinished ? (
            <motion.p
              key="finished"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={cn("text-sm text-center font-medium", finalIsWrong ? "text-rose" : "text-emerald")}
            >
              {finalIsWrong
                ? `Final value is ${counter}, but two increments should give 2 — this is the lost update problem.`
                : "Final value is correctly 2 — mutual exclusion preserved both increments."}
            </motion.p>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-sm text-text-muted text-center"
            >
              Press &ldquo;Step&rdquo; to advance the interleaving one operation at a time.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}
