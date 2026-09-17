"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { transition, validEvents, type ProcessState, type TransitionEvent } from "@/simulations/processStateMachine";

const NODE_POS: Record<ProcessState, { x: number; y: number; label: string }> = {
  new: { x: 60, y: 150, label: "New" },
  ready: { x: 220, y: 60, label: "Ready" },
  running: { x: 400, y: 150, label: "Running" },
  waiting: { x: 220, y: 260, label: "Waiting" },
  terminated: { x: 560, y: 150, label: "Terminated" },
};

const EDGES: { from: ProcessState; event: TransitionEvent; to: ProcessState }[] = [
  { from: "new", event: "admit", to: "ready" },
  { from: "ready", event: "dispatch", to: "running" },
  { from: "running", event: "preempt", to: "ready" },
  { from: "running", event: "ioRequest", to: "waiting" },
  { from: "waiting", event: "ioComplete", to: "ready" },
  { from: "running", event: "exit", to: "terminated" },
];

const EVENT_LABELS: Record<TransitionEvent, string> = {
  admit: "Admit",
  dispatch: "Dispatch",
  preempt: "Timeout / Preempt",
  ioRequest: "I/O Request",
  ioComplete: "I/O Complete",
  exit: "Exit",
};

function edgePath(from: { x: number; y: number }, to: { x: number; y: number }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const shrink = 40;
  const x1 = from.x + (dx / len) * shrink;
  const y1 = from.y + (dy / len) * shrink;
  const x2 = to.x - (dx / len) * shrink;
  const y2 = to.y - (dy / len) * shrink;
  return { x1, y1, x2, y2 };
}

export function ProcessStates() {
  const [state, setState] = useState<ProcessState>("new");
  const [history, setHistory] = useState<string[]>([]);
  const [lastRejected, setLastRejected] = useState<string | null>(null);

  function fire(event: TransitionEvent) {
    const result = transition(state, event);
    if (!result.success) {
      setLastRejected(result.reason ?? null);
      return;
    }
    setLastRejected(null);
    setState(result.toState);
    setHistory((h) => [...h, `${EVENT_LABELS[event]} → ${NODE_POS[result.toState].label}`]);
  }

  function reset() {
    setState("new");
    setHistory([]);
    setLastRejected(null);
  }

  const events = validEvents(state);

  return (
    <Card className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-sm text-text-secondary">
          Current state: <span className="font-mono font-semibold text-emerald">{NODE_POS[state].label}</span>
        </p>
        <Button variant="ghost" size="sm" onClick={reset}>
          <RotateCcw size={14} /> Reset
        </Button>
      </div>

      <div className="relative w-full aspect-[620/320] max-w-2xl mx-auto">
        <svg viewBox="0 0 620 320" className="w-full h-full overflow-visible">
          <defs>
            <marker id="proc-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 Z" fill="rgba(255,255,255,0.35)" />
            </marker>
            <marker id="proc-arrow-active" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 Z" fill="#34d399" />
            </marker>
          </defs>

          {EDGES.map((e) => {
            const from = NODE_POS[e.from];
            const to = NODE_POS[e.to];
            const { x1, y1, x2, y2 } = edgePath(from, to);
            const isAvailable = e.from === state;
            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2 + (e.from === "running" && e.to === "ready" ? -18 : 0);
            return (
              <g key={`${e.from}-${e.event}-${e.to}`}>
                <motion.line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isAvailable ? "#34d399" : "rgba(255,255,255,0.25)"}
                  strokeWidth={isAvailable ? 2.5 : 1.5}
                  markerEnd={isAvailable ? "url(#proc-arrow-active)" : "url(#proc-arrow)"}
                  initial={false}
                  animate={{ opacity: 1 }}
                />
                <text
                  x={midX}
                  y={midY}
                  textAnchor="middle"
                  className="font-mono text-[9px]"
                  style={{ fill: isAvailable ? "#34d399" : "#5c6479" }}
                >
                  {EVENT_LABELS[e.event]}
                </text>
              </g>
            );
          })}

          {Object.entries(NODE_POS).map(([key, node]) => {
            const isCurrent = key === state;
            return (
              <g key={key}>
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={34}
                  className={cn(isCurrent ? "fill-emerald/15" : "fill-white/[0.04]")}
                  stroke={isCurrent ? "#34d399" : "rgba(255,255,255,0.25)"}
                  strokeWidth={isCurrent ? 2.5 : 1.5}
                  animate={{ scale: isCurrent ? 1.08 : 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                />
                <text
                  x={node.x}
                  y={node.y + 5}
                  textAnchor="middle"
                  className="font-mono text-xs font-bold"
                  style={{ fill: isCurrent ? "#34d399" : "#eef1f8" }}
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap gap-2">
        {events.map((event) => (
          <Button key={event} size="sm" variant="secondary" onClick={() => fire(event)}>
            {EVENT_LABELS[event]}
          </Button>
        ))}
        {events.length === 0 && <p className="text-xs text-text-muted">Terminated — no further transitions.</p>}
      </div>

      {lastRejected && (
        <div className="rounded-xl px-4 py-3 text-sm font-medium bg-rose/10 text-rose border border-rose/30">
          {lastRejected}
        </div>
      )}

      <div className="glass-panel-solid rounded-xl p-4">
        <p className="text-xs font-mono text-text-muted mb-2">TRANSITION HISTORY</p>
        {history.length === 0 ? (
          <span className="text-xs text-text-muted">No transitions fired yet.</span>
        ) : (
          <ol className="space-y-1 text-xs font-mono text-text-secondary list-decimal list-inside">
            {history.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ol>
        )}
      </div>
    </Card>
  );
}
