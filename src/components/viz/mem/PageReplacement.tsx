"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { StepForward, RotateCcw, XCircle, CheckCircle2, Info } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  runFIFO,
  runLRU,
  runOptimal,
  runSecondChance,
  type PageReplacementAlgorithm,
  type PageReplacementResult,
} from "@/simulations/pageReplacement";

// The classic Silberschatz reference string used throughout the lesson set —
// FIFO/LRU/Optimal/Second Chance are all compared against it at 3 or 4 frames.
const REFERENCE_STRING = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];

// Dedicated string that demonstrates Belady's anomaly for FIFO specifically.
const BELADY_STRING = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];

const ALGORITHMS: { key: PageReplacementAlgorithm; label: string; description: string }[] = [
  { key: "FIFO", label: "FIFO", description: "Evicts whichever resident page was loaded longest ago." },
  { key: "LRU", label: "LRU", description: "Evicts whichever resident page was referenced longest ago." },
  { key: "Optimal", label: "Optimal", description: "Evicts the page whose next use is farthest in the future (or never)." },
  { key: "Second Chance", label: "Second Chance", description: "FIFO with a reference bit — a recently-used page gets a second chance instead of eviction." },
];

const FRAME_COUNTS = [3, 4] as const;

function computeResult(algorithm: PageReplacementAlgorithm, frameCount: number): PageReplacementResult {
  switch (algorithm) {
    case "FIFO":
      return runFIFO(frameCount, REFERENCE_STRING);
    case "LRU":
      return runLRU(frameCount, REFERENCE_STRING);
    case "Optimal":
      return runOptimal(frameCount, REFERENCE_STRING);
    case "Second Chance":
      return runSecondChance(frameCount, REFERENCE_STRING);
  }
}

export function PageReplacement() {
  const [algorithm, setAlgorithm] = useState<PageReplacementAlgorithm>("FIFO");
  const [frameCount, setFrameCount] = useState<(typeof FRAME_COUNTS)[number]>(3);
  const [stepIndex, setStepIndex] = useState(-1); // -1 = not started

  const result = useMemo(() => computeResult(algorithm, frameCount), [algorithm, frameCount]);

  const beladyThree = useMemo(() => runFIFO(3, BELADY_STRING), []);
  const beladyFour = useMemo(() => runFIFO(4, BELADY_STRING), []);

  const isDone = stepIndex >= result.steps.length - 1;
  const currentStep = stepIndex >= 0 ? result.steps[stepIndex] : null;
  const faultsSoFar = stepIndex >= 0 ? result.steps.slice(0, stepIndex + 1).filter((s) => s.fault).length : 0;

  function reset() {
    setStepIndex(-1);
  }

  function selectAlgorithm(key: PageReplacementAlgorithm) {
    setAlgorithm(key);
    setStepIndex(-1);
  }

  function selectFrameCount(n: (typeof FRAME_COUNTS)[number]) {
    setFrameCount(n);
    setStepIndex(-1);
  }

  function nextStep() {
    setStepIndex((s) => Math.min(s + 1, result.steps.length - 1));
  }

  return (
    <Card className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">
          {ALGORITHMS.map((a) => (
            <Button
              key={a.key}
              size="sm"
              variant={algorithm === a.key ? "primary" : "secondary"}
              onClick={() => selectAlgorithm(a.key)}
            >
              {a.label}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted font-mono">FRAMES</span>
          {FRAME_COUNTS.map((n) => (
            <Button
              key={n}
              size="sm"
              variant={frameCount === n ? "primary" : "secondary"}
              onClick={() => selectFrameCount(n)}
            >
              {n}
            </Button>
          ))}
        </div>
      </div>

      <p className="text-sm text-text-secondary">{ALGORITHMS.find((a) => a.key === algorithm)?.description}</p>

      <div className="glass-panel-solid rounded-xl p-3">
        <p className="text-xs font-mono text-text-muted mb-2">REFERENCE STRING</p>
        <div className="flex flex-wrap gap-1.5 font-mono text-sm">
          {result.referenceString.map((ref, i) => {
            const isPast = i <= stepIndex;
            const isCurrent = i === stepIndex;
            const stepAtI = result.steps[i];
            return (
              <span
                key={i}
                className={cn(
                  "w-8 h-8 rounded-md flex items-center justify-center border transition-colors",
                  isCurrent && (stepAtI.fault ? "border-rose bg-rose/15 text-rose" : "border-emerald bg-emerald/15 text-emerald"),
                  !isCurrent && isPast && "border-border-subtle text-text-secondary",
                  !isPast && "border-border-subtle/50 text-text-muted",
                )}
              >
                {ref}
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-text-secondary">
            Faults so far: <span className="font-mono text-rose font-semibold">{faultsSoFar}</span>
          </span>
          {isDone && (
            <span className="text-text-secondary">
              Total: <span className="font-mono text-text-primary font-semibold">{result.faultCount}</span> /{" "}
              {result.steps.length}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={reset}>
            <RotateCcw size={14} />
          </Button>
          <Button size="sm" onClick={nextStep} disabled={isDone}>
            <StepForward size={14} /> Next step
          </Button>
        </div>
      </div>

      {/* Frames */}
      <div className="glass-panel-solid rounded-xl p-4">
        <p className="text-xs font-mono text-text-muted mb-3">FRAMES</p>
        <div className="flex gap-3 flex-wrap">
          {(currentStep?.frames ?? new Array(frameCount).fill(null)).map((page, i) => {
            const isVictimSlot =
              currentStep?.fault &&
              currentStep.victim !== null &&
              ((algorithm === "Second Chance" && page === currentStep.victim) ||
                (algorithm !== "Second Chance" && false));
            const bit = currentStep?.referenceBits?.[i];
            return (
              <motion.div
                key={i}
                animate={{ scale: isVictimSlot ? [1, 1.1, 1] : 1 }}
                className={cn(
                  "w-16 h-16 rounded-xl border flex flex-col items-center justify-center font-mono text-lg glass-panel-solid",
                  page === null && "border-border-subtle text-text-muted",
                  page !== null && "border-border-strong text-text-primary",
                  isVictimSlot && "border-amber/70 bg-amber/10",
                )}
              >
                <span>{page ?? "—"}</span>
                {algorithm === "Second Chance" && page !== null && (
                  <span className={cn("text-[10px] mt-0.5", bit === 1 ? "text-cyan" : "text-text-muted")}>
                    bit={bit ?? 0}
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Status readout */}
      <div className="min-h-[3.5rem]">
        <AnimatePresence mode="wait">
          {!currentStep && (
            <p className="text-sm text-text-muted text-center">
              Press &ldquo;Next step&rdquo; to reference the first page.
            </p>
          )}
          {currentStep && (
            <motion.div
              key={stepIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium border",
                currentStep.fault
                  ? "bg-rose/10 border-rose/30 text-rose"
                  : "bg-emerald/10 border-emerald/30 text-emerald",
              )}
            >
              {currentStep.fault ? <XCircle size={16} /> : <CheckCircle2 size={16} />}
              <span>
                Reference {currentStep.reference}: {currentStep.fault ? "PAGE FAULT" : "hit"}
                {currentStep.fault && currentStep.victim !== null && ` — evicted page ${currentStep.victim}`}
                {currentStep.fault && currentStep.victim === null && " — loaded into a free frame"}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Belady's anomaly note */}
      <div className="rounded-xl border border-amber/30 bg-amber/5 p-4 space-y-2">
        <p className="text-xs font-mono text-amber flex items-center gap-1.5">
          <Info size={13} /> BELADY&apos;S ANOMALY (FIFO ONLY)
        </p>
        <p className="text-xs text-text-secondary">
          For reference string <span className="font-mono">1,2,3,4,1,2,5,1,2,3,4,5</span>, giving FIFO{" "}
          <em>more</em> frames actually causes <em>more</em> faults — the opposite of what intuition suggests:
        </p>
        <div className="flex gap-4 font-mono text-sm">
          <span className="text-text-secondary">
            3 frames: <span className="text-emerald font-semibold">{beladyThree.faultCount} faults</span>
          </span>
          <span className="text-text-secondary">
            4 frames: <span className="text-rose font-semibold">{beladyFour.faultCount} faults</span>
          </span>
        </div>
        <p className="text-xs text-text-muted">
          FIFO&apos;s eviction order isn&apos;t tied to how a page is actually used, so adding frames doesn&apos;t
          guarantee a monotonic improvement. Stack algorithms like LRU and Optimal never exhibit this anomaly.
        </p>
      </div>
    </Card>
  );
}
