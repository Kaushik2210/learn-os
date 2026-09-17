"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Play } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type StageId = "user" | "trap" | "handler" | "return";

interface Stage {
  id: StageId;
  label: string;
  detail: string;
}

const STAGES: Stage[] = [
  {
    id: "user",
    label: "User mode",
    detail: "The process runs in user mode and calls a wrapper function in the C library, e.g. read(fd, buf, n).",
  },
  {
    id: "trap",
    label: "Trap / software interrupt",
    detail:
      "The library wrapper loads a syscall number into a register and executes a trap instruction, switching the CPU into kernel mode.",
  },
  {
    id: "handler",
    label: "Kernel-mode handler",
    detail:
      "The kernel's syscall dispatch table looks up the handler by number, validates arguments, and performs the requested operation.",
  },
  {
    id: "return",
    label: "Return to user mode",
    detail:
      "The handler places a result (or error code in errno) in a register, and a return-from-trap instruction switches back to user mode.",
  },
];

interface SyscallDef {
  id: string;
  label: string;
  signature: string;
  description: string;
}

const SYSCALLS: SyscallDef[] = [
  {
    id: "fork",
    label: "fork()",
    signature: "pid_t fork(void)",
    description: "Creates a near-identical copy of the calling process as a new child process.",
  },
  {
    id: "read",
    label: "read()",
    signature: "ssize_t read(int fd, void *buf, size_t count)",
    description: "Reads up to count bytes from the file descriptor fd into buf.",
  },
  {
    id: "open",
    label: "open()",
    signature: "int open(const char *path, int flags)",
    description: "Opens (or creates) the file at path and returns a new file descriptor.",
  },
];

export function SyscallTrace() {
  const [syscallId, setSyscallId] = useState<string>(SYSCALLS[0].id);
  const [stageIndex, setStageIndex] = useState(-1);

  const syscall = SYSCALLS.find((s) => s.id === syscallId) ?? SYSCALLS[0];
  const lastIndex = STAGES.length - 1;
  const isFinished = stageIndex >= lastIndex;
  const currentStage = stageIndex >= 0 ? STAGES[Math.min(stageIndex, lastIndex)] : null;

  function selectSyscall(id: string) {
    setSyscallId(id);
    setStageIndex(-1);
  }

  function step() {
    if (isFinished) return;
    setStageIndex((i) => i + 1);
  }

  function reset() {
    setStageIndex(-1);
  }

  return (
    <Card className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 flex-wrap">
          {SYSCALLS.map((s) => (
            <Button
              key={s.id}
              variant={syscallId === s.id ? "primary" : "secondary"}
              size="sm"
              onClick={() => selectSyscall(s.id)}
            >
              {s.label}
            </Button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={reset}>
            <RotateCcw size={14} />
          </Button>
          <Button size="sm" onClick={step} disabled={isFinished}>
            <Play size={14} /> Step
          </Button>
        </div>
      </div>

      <div className="text-center">
        <p className="font-mono text-sm text-text-secondary">{syscall.signature}</p>
        <p className="text-xs text-text-muted mt-1">{syscall.description}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STAGES.map((stage, idx) => {
          const isActive = stageIndex === idx;
          const wasVisited = stageIndex > idx;
          return (
            <div
              key={stage.id}
              className={cn(
                "rounded-xl border p-3 text-center transition-colors",
                isActive ? "border-cyan/70 bg-cyan/5 shadow-[0_0_0_1px_rgba(34,211,238,0.3)]" : "border-border-subtle",
                wasVisited && !isActive && "border-emerald/40 bg-emerald/5",
                !isActive && !wasVisited && "bg-white/[0.02]",
              )}
            >
              <p className="text-[10px] font-mono text-text-muted mb-1">STAGE {idx + 1}</p>
              <p
                className={cn(
                  "text-xs font-medium",
                  isActive ? "text-cyan" : wasVisited ? "text-emerald" : "text-text-secondary",
                )}
              >
                {stage.label}
              </p>
            </div>
          );
        })}
      </div>

      <div className="min-h-[4rem]">
        <AnimatePresence mode="wait">
          {!currentStage && (
            <p className="text-sm text-text-muted text-center">
              Press &ldquo;Step&rdquo; to trace {syscall.label} from user mode through the kernel and back.
            </p>
          )}
          {currentStage && (
            <motion.p
              key={stageIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm text-text-secondary text-center"
            >
              {currentStage.detail}
            </motion.p>
          )}
          {isFinished && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-sm text-center font-medium text-emerald mt-2"
            >
              Control has returned to user mode — the syscall wrapper now returns its result to the calling code.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}
