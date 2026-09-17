"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type ArchitectureId = "monolithic" | "layered" | "microkernel";

interface Layer {
  id: string;
  label: string;
  mode: "user" | "kernel" | "hardware";
}

interface Architecture {
  id: ArchitectureId;
  label: string;
  layers: Layer[];
  /** Ordered list of layer ids the syscall dot travels through. */
  path: string[];
  tradeoff: string;
}

const ARCHITECTURES: Record<ArchitectureId, Architecture> = {
  monolithic: {
    id: "monolithic",
    label: "Monolithic",
    layers: [
      { id: "user", label: "User Application", mode: "user" },
      { id: "kernel", label: "Kernel (all services: FS, scheduler, drivers, IPC in one address space)", mode: "kernel" },
      { id: "hardware", label: "Hardware", mode: "hardware" },
    ],
    path: ["user", "kernel", "hardware"],
    tradeoff:
      "Fast — every service is a direct function call in one address space — but a bug in any driver or subsystem can crash the entire kernel.",
  },
  layered: {
    id: "layered",
    label: "Layered",
    layers: [
      { id: "user", label: "User Application", mode: "user" },
      { id: "l4", label: "Layer N: User interface", mode: "kernel" },
      { id: "l3", label: "Layer 2: I/O & file systems", mode: "kernel" },
      { id: "l2", label: "Layer 1: Memory & process management", mode: "kernel" },
      { id: "l1", label: "Layer 0: Hardware abstraction", mode: "kernel" },
      { id: "hardware", label: "Hardware", mode: "hardware" },
    ],
    path: ["user", "l4", "l3", "l2", "l1", "hardware"],
    tradeoff:
      "Each layer only calls the layer directly below it, which makes the system easier to design, verify, and debug — at the cost of extra call overhead per layer crossed.",
  },
  microkernel: {
    id: "microkernel",
    label: "Microkernel",
    layers: [
      { id: "user", label: "User Application", mode: "user" },
      { id: "server", label: "User-space servers (FS, drivers, network) ", mode: "user" },
      { id: "kernel", label: "Minimal kernel (IPC, scheduling, basic memory only)", mode: "kernel" },
      { id: "hardware", label: "Hardware", mode: "hardware" },
    ],
    path: ["user", "kernel", "server", "kernel", "hardware"],
    tradeoff:
      "Most services run as isolated user-space processes reached via message passing, so a crashed driver doesn't take down the kernel — but message passing costs more than a direct function call.",
  },
};

const ORDER: ArchitectureId[] = ["monolithic", "layered", "microkernel"];

export function OsStructures() {
  const [archId, setArchId] = useState<ArchitectureId>("monolithic");
  const [stepIndex, setStepIndex] = useState(-1);

  const arch = ARCHITECTURES[archId];
  const lastIndex = arch.path.length - 1;
  const isFinished = stepIndex >= lastIndex;
  const currentLayerId = stepIndex >= 0 ? arch.path[Math.min(stepIndex, lastIndex)] : null;

  const visited = useMemo(() => new Set(arch.path.slice(0, Math.max(stepIndex, 0) + 1)), [arch.path, stepIndex]);

  function selectArch(id: ArchitectureId) {
    setArchId(id);
    setStepIndex(-1);
  }

  function step() {
    if (isFinished) return;
    setStepIndex((i) => i + 1);
  }

  function reset() {
    setStepIndex(-1);
  }

  return (
    <Card className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          {ORDER.map((id) => (
            <Button
              key={id}
              variant={archId === id ? "primary" : "secondary"}
              size="sm"
              onClick={() => selectArch(id)}
            >
              {ARCHITECTURES[id].label}
            </Button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={reset}>
            Reset
          </Button>
          <Button size="sm" onClick={step} disabled={isFinished}>
            Step syscall
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {arch.layers.map((layer) => {
          const isActive = currentLayerId === layer.id;
          const wasVisited = visited.has(layer.id) && !isActive;
          return (
            <motion.div
              key={layer.id}
              className={cn(
                "relative rounded-xl border px-4 py-3 text-sm transition-colors",
                layer.mode === "user" && "bg-cyan/5",
                layer.mode === "kernel" && "bg-violet/5",
                layer.mode === "hardware" && "bg-white/[0.02]",
                isActive ? "border-cyan/70 shadow-[0_0_0_1px_rgba(34,211,238,0.3)]" : "border-border-subtle",
                wasVisited && "border-emerald/40",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-text-secondary">{layer.label}</span>
                <span className="text-[10px] font-mono uppercase tracking-wide text-text-muted">
                  {layer.mode === "user" ? "user mode" : layer.mode === "kernel" ? "kernel mode" : "hardware"}
                </span>
              </div>
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    layoutId="syscall-dot"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-cyan animate-pulse-glow"
                  />
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <div className="min-h-[3rem]">
        <AnimatePresence mode="wait">
          {!currentLayerId && (
            <p className="text-sm text-text-muted text-center">
              Press &ldquo;Step syscall&rdquo; to trace a system call through the {arch.label.toLowerCase()} architecture.
            </p>
          )}
          {currentLayerId && !isFinished && (
            <motion.p
              key={stepIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm text-text-secondary text-center"
            >
              Call is now in: {arch.layers.find((l) => l.id === currentLayerId)?.label}
            </motion.p>
          )}
          {isFinished && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-center font-medium text-emerald"
            >
              {arch.tradeoff}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}
