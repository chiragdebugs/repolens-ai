"use client";

import * as React from "react";
import { Check, ChevronDown, Copy, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

export function InterviewQuestions({ questions }: { questions: string[] }) {
  const [copiedIndex, setCopiedIndex] = React.useState<number | null>(null);
  const [expanded, setExpanded] = React.useState<Record<number, boolean>>({
    0: true,
  });

  if (!questions || questions.length === 0) return null;

  const handleCopy = async (question: string, index: number) => {
    try {
      await navigator.clipboard.writeText(question);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const toggleItem = (idx: number) => {
    setExpanded((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const allExpanded = questions.every((_, idx) => Boolean(expanded[idx]));
  const toggleAll = () => {
    const nextState: Record<number, boolean> = {};
    questions.forEach((_, idx) => {
      nextState[idx] = !allExpanded;
    });
    setExpanded(nextState);
  };

  return (
    <div className="border border-border bg-card overflow-hidden h-full flex flex-col">
      <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquare
            className="w-4 h-4 text-[#4e397e] dark:text-[#c2b0dc]"
            strokeWidth={1.75}
          />
          <h3 className="text-base font-semibold text-foreground">
            Technical Interview Questions
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAll}
            className="text-[11px] font-mono text-muted-foreground hover:text-foreground transition-colors cursor-pointer print:hidden"
          >
            {allExpanded ? "Collapse all" : "Expand all"}
          </button>
          <span className="text-border print:hidden">·</span>
          <span className="font-mono text-[11px] text-muted-foreground">
            {questions.length} prompts
          </span>
        </div>
      </div>

      <div className="divide-y divide-border flex-1">
        {questions.map((q, i) => {
          const isOpen = Boolean(expanded[i]);
          return (
            <div key={i} className="transition-colors hover:bg-background/40">
              <button
                type="button"
                onClick={() => toggleItem(i)}
                aria-expanded={isOpen}
                className="w-full px-6 py-4 flex items-start justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="font-mono text-xs font-semibold text-[#4e397e] dark:text-[#c2b0dc] shrink-0 mt-0.5 tabular-nums">
                    Q{String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-foreground leading-relaxed">
                    {q}
                  </p>
                </div>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 text-muted-foreground shrink-0 mt-0.5 transition-transform duration-150 print:hidden",
                    isOpen && "rotate-180"
                  )}
                />
              </button>

              {isOpen && (
                <div className="px-6 pb-4 pl-14 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span className="font-mono text-[11px]">
                    Inspect supporting entry files &amp; module graph above before answering.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(q, i)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground text-[11px] font-mono shrink-0 transition-colors cursor-pointer print:hidden"
                    aria-label={`Copy question ${i + 1}`}
                  >
                    {copiedIndex === i ? (
                      <>
                        <Check className="w-3 h-3 text-[#246847] dark:text-[#b4d58a]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy prompt</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
