"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Briefcase, ChevronDown, Search } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { INTERVIEW_QUESTIONS } from "@/content/interviewPrep";
import { cn } from "@/lib/utils";

export default function InterviewPrepPage() {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(INTERVIEW_QUESTIONS.map((q) => q.category))),
    [],
  );

  const filtered = INTERVIEW_QUESTIONS.filter(
    (q) =>
      q.question.toLowerCase().includes(query.toLowerCase()) ||
      q.category.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      <div className="text-center">
        <Briefcase size={28} className="mx-auto mb-3 text-violet-soft" />
        <h1 className="text-2xl font-bold text-text-primary mb-1">Interview Prep</h1>
        <p className="text-text-secondary text-sm">
          {INTERVIEW_QUESTIONS.length} OS questions that actually come up in SDE technical rounds.
        </p>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions or topics…"
          className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white/[0.02] border border-border-subtle text-sm focus:outline-none focus:border-violet/60 transition-colors"
        />
      </div>

      {categories.map((category) => {
        const items = filtered.filter((q) => q.category === category);
        if (items.length === 0) return null;
        return (
          <div key={category} className="space-y-2.5">
            <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wide">{category}</h2>
            {items.map((q) => {
              const isOpen = openId === q.id;
              return (
                <Card key={q.id} className="!p-0 overflow-hidden">
                  <button
                    onClick={() => setOpenId(isOpen ? null : q.id)}
                    className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left"
                  >
                    <span className="font-medium text-text-primary text-sm">{q.question}</span>
                    <ChevronDown
                      size={16}
                      className={cn("shrink-0 text-text-muted transition-transform", isOpen && "rotate-180")}
                    />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-4 text-sm text-text-secondary leading-relaxed">{q.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
