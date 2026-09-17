"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, MousePointerClick, RotateCcw, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

// A small, teaching-sized address space: 4-bit virtual page number (16 pages),
// 8-bit offset (256 bytes/page) -> 12-bit virtual address. Physical memory
// only has 6 frames, so most pages are deliberately left unmapped.
const OFFSET_BITS = 8;
const OFFSET_MASK = (1 << OFFSET_BITS) - 1;

interface PageTableEntry {
  page: number;
  frame: number | null; // null = invalid (not resident)
}

const PAGE_TABLE: PageTableEntry[] = [
  { page: 0, frame: 2 },
  { page: 1, frame: null },
  { page: 2, frame: 5 },
  { page: 3, frame: null },
  { page: 4, frame: 0 },
  { page: 5, frame: null },
  { page: 6, frame: 3 },
  { page: 7, frame: null },
];

const SAMPLE_ADDRESSES = [0x047, 0x1a3, 0x2cf, 0x407, 0x6de, 0x503];

function splitAddress(virtualAddress: number) {
  const page = virtualAddress >> OFFSET_BITS;
  const offset = virtualAddress & OFFSET_MASK;
  return { page, offset };
}

function toHex(n: number, digits = 3) {
  return "0x" + n.toString(16).toUpperCase().padStart(digits, "0");
}

export function AddressTranslation() {
  const [addressIndex, setAddressIndex] = useState(0);
  const [translated, setTranslated] = useState(false);

  const virtualAddress = SAMPLE_ADDRESSES[addressIndex];
  const { page, offset } = useMemo(() => splitAddress(virtualAddress), [virtualAddress]);
  const entry = PAGE_TABLE.find((e) => e.page === page);
  const physicalAddress = entry?.frame != null ? (entry.frame << OFFSET_BITS) | offset : null;

  function pickAddress(i: number) {
    setAddressIndex(i);
    setTranslated(false);
  }

  function translate() {
    setTranslated(true);
  }

  return (
    <Card className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-sm text-text-secondary">
          Pick a virtual address, then translate it through the page table.
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => pickAddress(addressIndex)}>
            <RotateCcw size={14} />
          </Button>
          <Button size="sm" onClick={translate} disabled={translated}>
            <MousePointerClick size={14} /> Translate
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {SAMPLE_ADDRESSES.map((addr, i) => (
          <Button
            key={addr}
            size="sm"
            variant={addressIndex === i ? "primary" : "secondary"}
            onClick={() => pickAddress(i)}
          >
            {toHex(addr)}
          </Button>
        ))}
      </div>

      {/* Virtual address split */}
      <div className="glass-panel-solid rounded-xl p-4 space-y-3">
        <p className="text-xs font-mono text-text-muted">VIRTUAL ADDRESS {toHex(virtualAddress)}</p>
        <div className="flex gap-1 font-mono text-sm">
          <div
            className={cn(
              "flex-1 rounded-lg border px-3 py-3 text-center transition-colors",
              translated ? "border-violet/60 bg-violet/10 text-violet-soft" : "border-border-subtle bg-white/[0.02] text-text-secondary",
            )}
          >
            <div className="text-[10px] text-text-muted mb-1">PAGE NUMBER</div>
            {page} <span className="text-text-muted">({toHex(page, 2)})</span>
          </div>
          <div
            className={cn(
              "flex-[2] rounded-lg border px-3 py-3 text-center transition-colors",
              translated ? "border-cyan/60 bg-cyan/10 text-cyan" : "border-border-subtle bg-white/[0.02] text-text-secondary",
            )}
          >
            <div className="text-[10px] text-text-muted mb-1">OFFSET</div>
            {offset} <span className="text-text-muted">({toHex(offset, 2)})</span>
          </div>
        </div>
      </div>

      {/* Page table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm font-mono">
          <thead>
            <tr className="text-text-muted text-xs">
              <th className="text-left py-1.5 pr-3">Page</th>
              <th className="text-left py-1.5 pr-3">Valid</th>
              <th className="text-left py-1.5 pr-3">Frame</th>
            </tr>
          </thead>
          <tbody>
            {PAGE_TABLE.map((row) => {
              const isMatch = translated && row.page === page;
              return (
                <motion.tr
                  key={row.page}
                  animate={isMatch ? { backgroundColor: row.frame != null ? "rgba(52,211,153,0.08)" : "rgba(251,113,133,0.08)" } : { backgroundColor: "rgba(0,0,0,0)" }}
                  className={cn(
                    "border-t border-border-subtle transition-colors",
                    isMatch && row.frame != null && "text-emerald",
                    isMatch && row.frame == null && "text-rose",
                  )}
                >
                  <td className="py-2 pr-3 font-semibold">{row.page}</td>
                  <td className="py-2 pr-3">
                    {row.frame != null ? (
                      <span className="text-emerald">1</span>
                    ) : (
                      <span className="text-text-muted">0</span>
                    )}
                  </td>
                  <td className="py-2 pr-3 text-text-secondary">{row.frame != null ? row.frame : "invalid"}</td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Result */}
      <div className="min-h-[4.5rem]">
        <AnimatePresence mode="wait">
          {!translated && (
            <p className="text-sm text-text-muted text-center">
              Press &ldquo;Translate&rdquo; to look up page {page} in the page table.
            </p>
          )}
          {translated && entry?.frame != null && (
            <motion.div
              key="hit"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-3 rounded-xl px-4 py-3 bg-emerald/10 border border-emerald/30 text-emerald text-sm font-medium flex-wrap"
            >
              <CheckCircle2 size={16} />
              <span>
                Page {page} → frame {entry.frame}
              </span>
              <ArrowRight size={14} className="text-text-muted" />
              <span className="font-mono">
                physical address = (frame {entry.frame} &lt;&lt; {OFFSET_BITS}) | offset {offset} ={" "}
                {physicalAddress != null ? toHex(physicalAddress) : ""}
              </span>
            </motion.div>
          )}
          {translated && entry?.frame == null && (
            <motion.div
              key="fault"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-1 rounded-xl px-4 py-3 bg-rose/10 border border-rose/30 text-rose text-sm font-medium text-center"
            >
              <span className="flex items-center gap-2">
                <AlertTriangle size={16} /> PAGE FAULT
              </span>
              <span className="text-xs font-normal text-text-secondary">
                Page {page}&rsquo;s valid bit is 0 — it isn&rsquo;t currently loaded into any frame. The MMU traps to
                the OS, which must locate the page on disk, load it into a free frame, update this row, and then
                restart the instruction.
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}
