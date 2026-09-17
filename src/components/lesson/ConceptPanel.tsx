"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { Lesson } from "@/content/schema";

interface ConceptPanelProps {
  concept: Lesson["concept"];
}

export function ConceptPanel({ concept }: ConceptPanelProps) {
  return (
    <Card className="space-y-5">
      <p className="text-text-secondary leading-relaxed">{concept.body}</p>
      <div className="space-y-2.5">
        {concept.keyPoints.map((point, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.06 }}
            className="flex items-start gap-2.5"
          >
            <CheckCircle2 size={16} className="text-cyan shrink-0 mt-0.5" />
            <p className="text-sm text-text-secondary">{point}</p>
          </motion.div>
        ))}
      </div>
    </Card>
  );
}
