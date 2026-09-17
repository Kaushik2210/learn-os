"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

type Right = "read" | "write" | "execute";

const SUBJECTS = ["Alice", "Bob", "Admin"] as const;
const OBJECTS = ["File A", "File B", "Printer"] as const;

type Subject = (typeof SUBJECTS)[number];
type ObjectName = (typeof OBJECTS)[number];

const RIGHT_LABEL: Record<Right, string> = {
  read: "R",
  write: "W",
  execute: "X",
};

const RIGHT_COLOR: Record<Right, string> = {
  read: "bg-cyan/20 text-cyan border-cyan/40",
  write: "bg-rose/20 text-rose border-rose/40",
  execute: "bg-amber/20 text-amber border-amber/40",
};

type MatrixCell = Right[];
type Matrix = Record<Subject, Record<ObjectName, MatrixCell>>;

const INITIAL_MATRIX: Matrix = {
  Alice: {
    "File A": ["read", "write"],
    "File B": ["read"],
    Printer: [],
  },
  Bob: {
    "File A": ["read"],
    "File B": ["read", "write"],
    Printer: ["execute"],
  },
  Admin: {
    "File A": ["read", "write", "execute"],
    "File B": ["read", "write", "execute"],
    Printer: ["read", "write", "execute"],
  },
};

const ALL_RIGHTS: Right[] = ["read", "write", "execute"];

export function AccessControlMatrix() {
  const [matrix, setMatrix] = useState<Matrix>(INITIAL_MATRIX);
  const [selected, setSelected] = useState<{ subject: Subject; object: ObjectName } | null>({
    subject: "Alice",
    object: "File A",
  });

  const selectedRights = useMemo(
    () => (selected ? matrix[selected.subject][selected.object] : []),
    [matrix, selected],
  );

  function toggleRight(subject: Subject, object: ObjectName, right: Right) {
    setMatrix((prev) => {
      const current = prev[subject][object];
      const has = current.includes(right);
      const next = has ? current.filter((r) => r !== right) : [...current, right];
      return {
        ...prev,
        [subject]: {
          ...prev[subject],
          [object]: next,
        },
      };
    });
  }

  return (
    <Card className="space-y-6">
      <p className="text-sm text-text-secondary">
        In the access matrix model, each row is a <span className="text-text-primary">subject</span> (a user or
        process), each column is an <span className="text-text-primary">object</span> (a resource), and each cell
        lists the <span className="text-text-primary">rights</span> that subject holds over that object. Click a
        cell to select it, then click a badge to toggle a right.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] border-separate border-spacing-2">
          <thead>
            <tr>
              <th className="text-left text-xs font-medium text-text-muted">Subject \ Object</th>
              {OBJECTS.map((object) => (
                <th key={object} className="text-xs font-medium text-text-muted">
                  {object}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SUBJECTS.map((subject) => (
              <tr key={subject}>
                <td className="text-sm font-semibold text-text-primary whitespace-nowrap">{subject}</td>
                {OBJECTS.map((object) => {
                  const cell = matrix[subject][object];
                  const isSelected = selected?.subject === subject && selected?.object === object;
                  return (
                    <td key={object}>
                      <motion.button
                        type="button"
                        onClick={() => setSelected({ subject, object })}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        className={cn(
                          "flex h-16 w-full min-w-[100px] flex-wrap items-center justify-center gap-1 rounded-xl border p-1.5 transition-colors",
                          isSelected
                            ? "border-violet/60 bg-violet/10"
                            : "border-border-subtle bg-white/[0.03] hover:bg-white/[0.06]",
                        )}
                      >
                        {cell.length === 0 ? (
                          <span className="text-xs text-text-muted">— none —</span>
                        ) : (
                          cell.map((right) => (
                            <span
                              key={right}
                              className={cn(
                                "rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-bold",
                                RIGHT_COLOR[right],
                              )}
                            >
                              {RIGHT_LABEL[right]}
                            </span>
                          ))
                        )}
                      </motion.button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="space-y-3 rounded-xl border border-border-subtle bg-white/[0.03] px-4 py-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <p className="text-sm text-text-primary">
              <span className="font-semibold">{selected.subject}</span>
              {" → "}
              <span className="font-semibold">{selected.object}</span>
            </p>
            <div className="flex gap-1.5">
              {ALL_RIGHTS.map((right) => {
                const active = selectedRights.includes(right);
                return (
                  <button
                    key={right}
                    type="button"
                    onClick={() => toggleRight(selected.subject, selected.object, right)}
                    className={cn(
                      "rounded-md border px-2 py-1 font-mono text-xs font-bold transition-colors",
                      active ? RIGHT_COLOR[right] : "border-border-subtle text-text-muted hover:text-text-secondary",
                    )}
                  >
                    {RIGHT_LABEL[right]}
                  </button>
                );
              })}
            </div>
          </div>
          <p className="text-xs text-text-secondary">
            {selectedRights.length === 0
              ? `Cell (${selected.subject}, ${selected.object}) is empty: this entry of the access matrix grants no rights, so ${selected.subject} cannot access ${selected.object} at all.`
              : `Cell (${selected.subject}, ${selected.object}) = {${selectedRights.map((r) => RIGHT_LABEL[r]).join(", ")}}: the access matrix grants ${selected.subject} the right to ${selectedRights.join(", ")} on ${selected.object}. The OS's reference monitor checks this exact entry on every access attempt.`}
          </p>
        </div>
      )}
    </Card>
  );
}
