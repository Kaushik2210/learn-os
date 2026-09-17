"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { detectDeadlock, type GraphEdge } from "@/simulations/deadlockDetection";

const NODE_POS: Record<string, { x: number; y: number; label: string; type: "process" | "resource" }> = {
  P1: { x: 70, y: 60, label: "P1", type: "process" },
  R1: { x: 70, y: 230, label: "R1", type: "resource" },
  P2: { x: 260, y: 230, label: "P2", type: "process" },
  R2: { x: 260, y: 60, label: "R2", type: "resource" },
};

const baseEdges: GraphEdge[] = [
  { from: "R1", to: "P1" }, // R1 allocated to P1
  { from: "P1", to: "R2" }, // P1 requests R2
  { from: "R2", to: "P2" }, // R2 allocated to P2
];

const circularWaitEdge: GraphEdge = { from: "P2", to: "R1" }; // P2 requests R1 -> cycle

export function DeadlockDetection() {
  const [addCircularWait, setAddCircularWait] = useState(false);

  const edges = useMemo(
    () => (addCircularWait ? [...baseEdges, circularWaitEdge] : baseEdges),
    [addCircularWait],
  );
  const result = useMemo(() => detectDeadlock(edges), [edges]);

  function edgeKey(e: GraphEdge) {
    return `${e.from}->${e.to}`;
  }

  function isEdgeInCycle(e: GraphEdge) {
    if (!result.hasDeadlock) return false;
    const idxFrom = result.cycle.indexOf(e.from);
    const idxTo = result.cycle.indexOf(e.to);
    return idxFrom !== -1 && idxTo !== -1 && (idxTo - idxFrom + result.cycle.length) % result.cycle.length === 1;
  }

  return (
    <Card className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-sm text-text-secondary">
          P1 holds R1 and wants R2. R2 is held by P2.
          {addCircularWait ? " P2 now also wants R1 — circular wait." : " P2 wants nothing else yet."}
        </p>
        <Button variant={addCircularWait ? "danger" : "primary"} size="sm" onClick={() => setAddCircularWait((v) => !v)}>
          {addCircularWait ? "Remove P2 → R1 request" : "P2 requests R1"}
        </Button>
      </div>

      <div className="relative w-full aspect-[330/290] max-w-md mx-auto">
        <svg viewBox="0 0 330 290" className="w-full h-full overflow-visible">
          <defs>
            <marker id="arrow" markerWidth="10" markerHeight="10" refX="20" refY="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 Z" fill="rgba(255,255,255,0.35)" />
            </marker>
            <marker id="arrow-danger" markerWidth="10" markerHeight="10" refX="20" refY="5" orient="auto">
              <path d="M0,0 L10,5 L0,10 Z" fill="#fb7185" />
            </marker>
          </defs>
          {edges.map((e) => {
            const from = NODE_POS[e.from];
            const to = NODE_POS[e.to];
            const inCycle = isEdgeInCycle(e);
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            const shrink = 32;
            const x2 = from.x + (dx / len) * (len - shrink);
            const y2 = from.y + (dy / len) * (len - shrink);
            const x1 = from.x + (dx / len) * shrink;
            const y1 = from.y + (dy / len) * shrink;

            return (
              <motion.line
                key={edgeKey(e)}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={inCycle ? "#fb7185" : "rgba(255,255,255,0.35)"}
                strokeWidth={inCycle ? 2.5 : 1.5}
                markerEnd={inCycle ? "url(#arrow-danger)" : "url(#arrow)"}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.4 }}
              />
            );
          })}

          {Object.entries(NODE_POS).map(([key, node]) => {
            const partOfCycle = result.hasDeadlock && result.cycle.includes(key);
            return (
              <g key={key}>
                {node.type === "process" ? (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={26}
                    className={cn(partOfCycle ? "fill-rose/15" : "fill-white/[0.04]")}
                    stroke={partOfCycle ? "#fb7185" : "rgba(255,255,255,0.25)"}
                    strokeWidth={2}
                  />
                ) : (
                  <rect
                    x={node.x - 26}
                    y={node.y - 26}
                    width={52}
                    height={52}
                    rx={10}
                    className={cn(partOfCycle ? "fill-rose/15" : "fill-white/[0.04]")}
                    stroke={partOfCycle ? "#fb7185" : "rgba(255,255,255,0.25)"}
                    strokeWidth={2}
                  />
                )}
                <text
                  x={node.x}
                  y={node.y + 5}
                  textAnchor="middle"
                  className={cn("font-mono text-sm font-bold", partOfCycle ? "fill-rose" : "fill-current")}
                  style={{ fill: partOfCycle ? "#fb7185" : "#eef1f8" }}
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div
        className={cn(
          "flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium",
          result.hasDeadlock ? "bg-rose/10 text-rose border border-rose/30" : "bg-emerald/10 text-emerald border border-emerald/30",
        )}
      >
        {result.hasDeadlock ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
        {result.hasDeadlock
          ? `Deadlock detected — cycle: ${result.cycle.join(" → ")}`
          : "No cycle — system is not deadlocked."}
      </div>
    </Card>
  );
}
