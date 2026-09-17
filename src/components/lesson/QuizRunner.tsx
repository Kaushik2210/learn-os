"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, XCircle, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { Quiz } from "@/content/schema";

interface QuizRunnerProps {
  quiz: Quiz;
  onComplete: (result: { correctCount: number; total: number; usedRetry: boolean }) => void;
}

export function QuizRunner({ quiz, onComplete }: QuizRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [usedRetry, setUsedRetry] = useState(false);
  const [finished, setFinished] = useState(false);

  const question = quiz.questions[currentIndex];
  const isCorrect = selected === question.correctIndex;

  function handleSelect(optionIndex: number) {
    if (revealed) return;
    setSelected(optionIndex);
    setRevealed(true);
    if (optionIndex === question.correctIndex) {
      setCorrectCount((c) => c + 1);
    }
  }

  function handleNext() {
    if (currentIndex + 1 < quiz.questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelected(null);
      setRevealed(false);
    } else {
      setFinished(true);
      onComplete({ correctCount, total: quiz.questions.length, usedRetry });
    }
  }

  function handleRetry() {
    setUsedRetry(true);
    setSelected(null);
    setRevealed(false);
  }

  if (finished) {
    const allCorrect = correctCount === quiz.questions.length;
    return (
      <Card glow={allCorrect ? "cyan" : "none"} className="text-center py-8">
        <Sparkles size={32} className={cn("mx-auto mb-3", allCorrect ? "text-cyan" : "text-text-secondary")} />
        <h3 className="text-lg font-semibold mb-1">
          {correctCount} / {quiz.questions.length} correct
        </h3>
        <p className="text-sm text-text-secondary">
          {allCorrect ? "Perfect score — quiz mastered." : "Good effort — review the concept above anytime."}
        </p>
      </Card>
    );
  }

  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono text-text-muted">
          QUESTION {currentIndex + 1} / {quiz.questions.length}
        </span>
        <div className="flex gap-1">
          {quiz.questions.map((_, i) => (
            <div
              key={i}
              className={cn(
                "w-6 h-1 rounded-full",
                i < currentIndex ? "bg-cyan" : i === currentIndex ? "bg-violet" : "bg-white/10",
              )}
            />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.25 }}
          className="space-y-4"
        >
          <p className="font-medium text-text-primary">{question.question}</p>

          <div className="space-y-2">
            {question.options.map((option, i) => {
              const isSelected = selected === i;
              const showCorrect = revealed && i === question.correctIndex;
              const showWrong = revealed && isSelected && i !== question.correctIndex;

              return (
                <button
                  key={i}
                  onClick={() => handleSelect(i)}
                  disabled={revealed}
                  className={cn(
                    "w-full text-left px-4 py-3 rounded-xl border text-sm transition-all flex items-center justify-between gap-3",
                    "border-border-subtle bg-white/[0.02] hover:bg-white/[0.05]",
                    showCorrect && "border-emerald/60 bg-emerald/10 text-emerald",
                    showWrong && "border-rose/60 bg-rose/10 text-rose",
                    !revealed && "cursor-pointer",
                  )}
                >
                  <span>{option}</span>
                  {showCorrect && <CheckCircle2 size={16} />}
                  {showWrong && <XCircle size={16} />}
                </button>
              );
            })}
          </div>

          {revealed && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="rounded-xl bg-white/[0.03] border border-border-subtle p-3 text-sm text-text-secondary"
            >
              {question.explanation}
            </motion.div>
          )}

          <div className="flex justify-end gap-2">
            {revealed && !isCorrect && (
              <Button variant="secondary" size="sm" onClick={handleRetry}>
                Try again
              </Button>
            )}
            {revealed && (
              <Button size="sm" onClick={handleNext}>
                {currentIndex + 1 < quiz.questions.length ? "Next question" : "Finish quiz"}
              </Button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </Card>
  );
}
