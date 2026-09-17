"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, RotateCcw, StepForward } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { runBankersAlgorithm } from "@/simulations/bankersAlgorithm";

const allocation = [
  [0, 1, 0],
  [2, 0, 0],
  [3, 0, 2],
  [2, 1, 1],
  [0, 0, 2],
];
const maxDemand = [
  [7, 5, 3],
  [3, 2, 2],
  [9, 0, 2],
  [2, 2, 2],
  [4, 3, 3],
];
const available = [3, 3, 2];

const need = allocation.map((row, i) => row.map((a, j) => maxDemand[i][j] - a));

export function BankersAlgorithm() {
  const result = useMemo(() => runBankersAlgorithm({ allocation, maxDemand, available }), []);
  const [stepCount, setStepCount] = useState(0);

  const finishedProcesses = result.safeSequence.slice(0, stepCount);
  const currentWork = stepCount === 0 ? available : result.steps[stepCount - 1].work;
  const isDone = stepCount >= result.steps.length;

  return (
    <Card className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-text-secondary">
          {result.isSafe
            ? "Step through the safety algorithm to find a safe sequence."
            : "This state has no safe sequence."}
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setStepCount(0)}>
            <RotateCcw size={14} />
          </Button>
          <Button
            size="sm"
            onClick={() => setStepCount((s) => Math.min(s + 1, result.steps.length))}
            disabled={isDone}
          >
            <StepForward size={14} /> Next step
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm font-mono">
          <thead>
            <tr className="text-text-muted text-xs">
              <th className="text-left py-1.5 pr-3">Process</th>
              <th className="text-left py-1.5 pr-3" colSpan={3}>
                Allocation
              </th>
              <th className="text-left py-1.5 pr-3" colSpan={3}>
                Need
              </th>
              <th className="text-left py-1.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {allocation.map((row, i) => {
              const isFinished = finishedProcesses.includes(i);
              const isActive = !isFinished && result.safeSequence[stepCount] === i;
              return (
                <tr
                  key={i}
                  className={cn(
                    "border-t border-border-subtle transition-colors",
                    isFinished && "text-emerald",
                    isActive && "bg-violet/10",
                  )}
                >
                  <td className="py-2 pr-3 font-semibold">P{i}</td>
                  {row.map((v, j) => (
                    <td key={j} className="py-2 pr-3 text-text-secondary">
                      {v}
                    </td>
                  ))}
                  {need[i].map((v, j) => (
                    <td key={j} className="py-2 pr-3 text-text-secondary">
                      {v}
                    </td>
                  ))}
                  <td className="py-2">
                    {isFinished ? (
                      <span className="inline-flex items-center gap-1 text-emerald text-xs">
                        <CheckCircle2 size={12} /> finished
                      </span>
                    ) : isActive ? (
                      <span className="text-xs text-violet-soft">checking…</span>
                    ) : (
                      <span className="text-xs text-text-muted">waiting</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass-panel-solid rounded-xl p-4">
          <p className="text-xs font-mono text-text-muted mb-2">WORK (AVAILABLE)</p>
          <div className="flex gap-2">
            {currentWork.map((w, i) => (
              <motion.div
                key={i}
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                className="w-10 h-10 rounded-lg bg-white/5 border border-border-subtle flex items-center justify-center font-mono text-sm"
              >
                {w}
              </motion.div>
            ))}
          </div>
        </div>
        <div className="glass-panel-solid rounded-xl p-4">
          <p className="text-xs font-mono text-text-muted mb-2">SAFE SEQUENCE</p>
          <div className="flex gap-2 flex-wrap">
            {finishedProcesses.length === 0 ? (
              <span className="text-xs text-text-muted">none yet</span>
            ) : (
              finishedProcesses.map((p, i) => (
                <span key={i} className="px-2 py-1 rounded-md bg-emerald/10 text-emerald text-xs font-mono">
                  P{p}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {isDone && (
        <div className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium bg-emerald/10 text-emerald border border-emerald/30">
          <CheckCircle2 size={16} />
          Safe sequence found: {result.safeSequence.map((p) => `P${p}`).join(" → ")}
        </div>
      )}
    </Card>
  );
}
