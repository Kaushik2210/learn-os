"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { runFCFS, runSJF, runRoundRobin, type ProcessInput, type ScheduleResult } from "@/simulations/cpuScheduling";

const EXAMPLE_PROCESSES: ProcessInput[] = [
  { id: "P1", arrivalTime: 0, burstTime: 5 },
  { id: "P2", arrivalTime: 1, burstTime: 3 },
  { id: "P3", arrivalTime: 2, burstTime: 8 },
  { id: "P4", arrivalTime: 3, burstTime: 6 },
];

const QUANTUM = 4;

type AlgorithmKey = "fcfs" | "sjf" | "rr";

const ALGORITHMS: { key: AlgorithmKey; label: string; description: string }[] = [
  { key: "fcfs", label: "FCFS", description: "First-Come, First-Served — run in strict arrival order." },
  { key: "sjf", label: "SJF", description: "Non-preemptive Shortest Job First — shortest burst next." },
  { key: "rr", label: "Round Robin", description: `Round Robin — quantum = ${QUANTUM}.` },
];

const PROCESS_COLORS: Record<string, string> = {
  P1: "#22d3ee",
  P2: "#8b5cf6",
  P3: "#34d399",
  P4: "#fbbf24",
};

function computeSchedule(algorithm: AlgorithmKey): ScheduleResult {
  switch (algorithm) {
    case "fcfs":
      return runFCFS(EXAMPLE_PROCESSES);
    case "sjf":
      return runSJF(EXAMPLE_PROCESSES);
    case "rr":
      return runRoundRobin(EXAMPLE_PROCESSES, QUANTUM);
  }
}

export function CpuScheduler() {
  const [algorithm, setAlgorithm] = useState<AlgorithmKey>("fcfs");
  const [result, setResult] = useState<ScheduleResult | null>(null);

  const totalTime = useMemo(() => {
    if (!result || result.slices.length === 0) return 1;
    return Math.max(...result.slices.map((s) => s.end));
  }, [result]);

  function run() {
    setResult(computeSchedule(algorithm));
  }

  function selectAlgorithm(key: AlgorithmKey) {
    setAlgorithm(key);
    setResult(null);
  }

  return (
    <Card className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2">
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
        <Button size="sm" onClick={run}>
          <Play size={14} /> Run
        </Button>
      </div>

      <p className="text-sm text-text-secondary">{ALGORITHMS.find((a) => a.key === algorithm)?.description}</p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm font-mono">
          <thead>
            <tr className="text-text-muted text-xs">
              <th className="text-left py-1.5 pr-3">Process</th>
              <th className="text-left py-1.5 pr-3">Arrival</th>
              <th className="text-left py-1.5 pr-3">Burst</th>
            </tr>
          </thead>
          <tbody>
            {EXAMPLE_PROCESSES.map((p) => (
              <tr key={p.id} className="border-t border-border-subtle">
                <td className="py-2 pr-3 font-semibold" style={{ color: PROCESS_COLORS[p.id] }}>
                  {p.id}
                </td>
                <td className="py-2 pr-3 text-text-secondary">{p.arrivalTime}</td>
                <td className="py-2 pr-3 text-text-secondary">{p.burstTime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="glass-panel-solid rounded-xl p-4 space-y-3">
        <p className="text-xs font-mono text-text-muted">GANTT CHART</p>
        {!result ? (
          <p className="text-xs text-text-muted">Click &ldquo;Run&rdquo; to compute the schedule.</p>
        ) : (
          <div className="space-y-2">
            <div className="relative h-12 w-full rounded-lg bg-white/[0.03] overflow-hidden flex">
              {result.slices.map((slice, i) => {
                const widthPct = ((slice.end - slice.start) / totalTime) * 100;
                return (
                  <motion.div
                    key={`${slice.processId}-${slice.start}-${i}`}
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    transition={{ delay: i * 0.15, duration: 0.35, ease: "easeOut" }}
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: `${PROCESS_COLORS[slice.processId]}33`,
                      borderColor: PROCESS_COLORS[slice.processId],
                      transformOrigin: "left",
                    }}
                    className="h-full flex items-center justify-center border-r border-l first:border-l-0 text-xs font-bold"
                  >
                    <span style={{ color: PROCESS_COLORS[slice.processId] }}>{slice.processId}</span>
                  </motion.div>
                );
              })}
            </div>
            <div className="flex justify-between text-[10px] text-text-muted font-mono">
              <span>0</span>
              <span>{totalTime}</span>
            </div>
          </div>
        )}
      </div>

      {result && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-mono">
            <thead>
              <tr className="text-text-muted text-xs">
                <th className="text-left py-1.5 pr-3">Process</th>
                <th className="text-left py-1.5 pr-3">Completion</th>
                <th className="text-left py-1.5 pr-3">Waiting</th>
                <th className="text-left py-1.5 pr-3">Turnaround</th>
              </tr>
            </thead>
            <tbody>
              {result.metrics.map((m) => (
                <tr key={m.processId} className="border-t border-border-subtle">
                  <td className="py-2 pr-3 font-semibold" style={{ color: PROCESS_COLORS[m.processId] }}>
                    {m.processId}
                  </td>
                  <td className="py-2 pr-3 text-text-secondary">{m.completionTime}</td>
                  <td className="py-2 pr-3 text-text-secondary">{m.waitingTime}</td>
                  <td className="py-2 pr-3 text-text-secondary">{m.turnaroundTime}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className={cn("border-t border-border-strong text-emerald font-semibold")}>
                <td className="py-2 pr-3">Average</td>
                <td className="py-2 pr-3" />
                <td className="py-2 pr-3">{result.averageWaitingTime.toFixed(2)}</td>
                <td className="py-2 pr-3">{result.averageTurnaroundTime.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </Card>
  );
}
