"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Package, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { consume, createInitialState, produce } from "@/simulations/producerConsumer";

export function ProducerConsumer() {
  const [state, setState] = useState(() => createInitialState(5));

  return (
    <Card className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2">
          <Button size="sm" onClick={() => setState(produce)}>
            Produce
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setState(consume)}>
            Consume
          </Button>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setState(createInitialState(5))}>
          <RotateCcw size={14} /> Reset
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="glass-panel-solid rounded-xl py-3">
          <p className="text-xs font-mono text-text-muted mb-1">empty</p>
          <p className="text-2xl font-mono font-bold text-cyan">{state.empty}</p>
        </div>
        <div className="glass-panel-solid rounded-xl py-3">
          <p className="text-xs font-mono text-text-muted mb-1">full</p>
          <p className="text-2xl font-mono font-bold text-violet-soft">{state.full}</p>
        </div>
        <div className="glass-panel-solid rounded-xl py-3">
          <p className="text-xs font-mono text-text-muted mb-1">produced / consumed</p>
          <p className="text-lg font-mono font-bold text-text-primary">
            {state.producedCount} / {state.consumedCount}
          </p>
        </div>
      </div>

      <div>
        <p className="text-xs font-mono text-text-muted mb-2">BOUNDED BUFFER</p>
        <div className="flex gap-2">
          {state.buffer.map((value, i) => (
            <div
              key={i}
              className={cn(
                "flex-1 aspect-square rounded-lg border flex items-center justify-center font-mono text-sm relative overflow-hidden",
                value !== null ? "border-cyan/50 bg-cyan/10" : "border-border-subtle bg-white/[0.02]",
              )}
            >
              <AnimatePresence mode="wait">
                {value !== null ? (
                  <motion.div
                    key={value}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="flex flex-col items-center gap-1 text-cyan"
                  >
                    <Package size={16} />
                    {value}
                  </motion.div>
                ) : (
                  <span className="text-text-muted text-xs">slot {i}</span>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white/[0.03] border border-border-subtle p-3 max-h-32 overflow-y-auto">
        <p className="text-xs font-mono text-text-muted mb-1.5">EVENT LOG</p>
        {state.log.length === 0 ? (
          <p className="text-xs text-text-muted">No events yet — try Produce or Consume.</p>
        ) : (
          <div className="space-y-1">
            {[...state.log]
              .slice(-6)
              .reverse()
              .map((entry, i) => (
                <p key={i} className="text-xs text-text-secondary font-mono">
                  {entry}
                </p>
              ))}
          </div>
        )}
      </div>
    </Card>
  );
}
