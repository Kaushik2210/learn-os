"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Server, Monitor } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type HypervisorType = "type1" | "type2";

interface LayerSpec {
  key: string;
  label: string;
  sublabel: string;
  accent: "rose" | "violet" | "cyan" | "emerald" | "amber";
}

const TYPE1_LAYERS: LayerSpec[] = [
  { key: "guests", label: "Guest OS 1  |  Guest OS 2  |  Guest OS 3", sublabel: "Isolated virtual machines", accent: "cyan" },
  { key: "hypervisor", label: "Hypervisor", sublabel: "Runs directly on hardware (e.g. VMware ESXi, Xen, Hyper-V)", accent: "rose" },
  { key: "hardware", label: "Physical Hardware", sublabel: "CPU, memory, disk, NIC", accent: "violet" },
];

const TYPE2_LAYERS: LayerSpec[] = [
  { key: "guests", label: "Guest OS 1  |  Guest OS 2  |  Guest OS 3", sublabel: "Isolated virtual machines", accent: "cyan" },
  { key: "hypervisor", label: "Hypervisor", sublabel: "Runs as an application (e.g. VirtualBox, VMware Workstation)", accent: "rose" },
  { key: "hostos", label: "Host Operating System", sublabel: "Manages hardware access on the hypervisor's behalf", accent: "amber" },
  { key: "hardware", label: "Physical Hardware", sublabel: "CPU, memory, disk, NIC", accent: "violet" },
];

const accentClasses: Record<LayerSpec["accent"], string> = {
  rose: "border-rose/40 bg-rose/10 text-rose",
  violet: "border-violet/40 bg-violet/10 text-violet-soft",
  cyan: "border-cyan/40 bg-cyan/10 text-cyan",
  emerald: "border-emerald/40 bg-emerald/10 text-emerald",
  amber: "border-amber/40 bg-amber/10 text-amber",
};

const TRADEOFFS: Record<HypervisorType, string> = {
  type1:
    "Type 1 (bare-metal) hypervisors talk to hardware directly, so they achieve near-native performance and strong isolation between guests — the standard choice for production servers and data centers.",
  type2:
    "Type 2 (hosted) hypervisors run as a regular process on top of a host OS, trading some performance and isolation for the convenience of installing like any other desktop application — common for developer sandboxes and personal VMs.",
};

export function HypervisorTypes() {
  const [type, setType] = useState<HypervisorType>("type1");
  const layers = type === "type1" ? TYPE1_LAYERS : TYPE2_LAYERS;

  return (
    <Card className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-sm text-text-secondary">
          Toggle between the two hypervisor architectures to see where the extra layer goes.
        </p>
        <div className="flex gap-2">
          <Button
            variant={type === "type1" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setType("type1")}
          >
            <Server size={14} />
            Type 1 (bare-metal)
          </Button>
          <Button
            variant={type === "type2" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setType("type2")}
          >
            <Monitor size={14} />
            Type 2 (hosted)
          </Button>
        </div>
      </div>

      <div className="mx-auto flex max-w-md flex-col-reverse gap-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {layers.map((layer) => (
            <motion.div
              key={`${type}-${layer.key}`}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.97 }}
              transition={{ duration: 0.3 }}
              className={cn(
                "rounded-xl border px-4 py-3 text-center",
                accentClasses[layer.accent],
              )}
            >
              <div className="font-mono text-sm font-semibold">{layer.label}</div>
              <div className="mt-0.5 text-xs text-text-secondary">{layer.sublabel}</div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <motion.div
        key={type}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="rounded-xl border border-border-subtle bg-white/[0.03] px-4 py-3 text-sm text-text-secondary"
      >
        {TRADEOFFS[type]}
      </motion.div>
    </Card>
  );
}
