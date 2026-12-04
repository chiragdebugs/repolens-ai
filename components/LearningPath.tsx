"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Map as MapIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface LearningPathProps {
  path: { path: string; reason: string }[];
  repoSlug?: string;
  repoUrl?: string;
  defaultBranch?: string;
}

const EMPTY_STEPS: string[] = [];
const stepListeners = new Set<() => void>();
const snapshotCache = new Map<string, { raw: string | null; parsed: string[] }>();

function subscribeSteps(cb: () => void) {
  stepListeners.add(cb);
  return () => {
    stepListeners.delete(cb);
  };
}

function readCompletedSteps(storageKey: string | null): string[] {
  if (typeof window === "undefined" || !storageKey) return EMPTY_STEPS;
  try {
    const raw = window.localStorage.getItem(storageKey);
    const cached = snapshotCache.get(storageKey);
    if (cached && cached.raw === raw) return cached.parsed;
    const parsed = raw ? JSON.parse(raw) : EMPTY_STEPS;
    const safeParsed = Array.isArray(parsed) ? parsed : EMPTY_STEPS;
    snapshotCache.set(storageKey, { raw, parsed: safeParsed });
    return safeParsed;
  } catch {
    return EMPTY_STEPS;
  }
}

export function LearningPath({
  path,
  repoSlug,
  repoUrl,
  defaultBranch = "main",
}: LearningPathProps) {
  const storageKey = repoSlug ? `repolens:reading:${repoSlug}` : null;

  const completed = React.useSyncExternalStore(
    subscribeSteps,
    () => readCompletedSteps(storageKey),
    () => EMPTY_STEPS
  );

  if (!path || path.length === 0) return null;

  const toggleStep = (stepPath: string) => {
    const current = readCompletedSteps(storageKey);
    const next = current.includes(stepPath)
      ? current.filter((item) => item !== stepPath)
      : [...current, stepPath];
    if (storageKey && typeof window !== "undefined") {
      try {
        const serialized = JSON.stringify(next);
        window.localStorage.setItem(storageKey, serialized);
        snapshotCache.set(storageKey, { raw: serialized, parsed: next });
        stepListeners.forEach((cb) => cb());
      } catch {
        // ignore storage restrictions
      }
    }
  };

  const completedCount = path.filter((s) => completed.includes(s.path)).length;
  const pct = Math.round((completedCount / path.length) * 100);

  return (
    <div className="border border-border bg-card overflow-hidden">
      <div className="px-6 py-4 border-b border-border space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MapIcon
              className="w-4 h-4 text-[#4e397e] dark:text-[#c2b0dc]"
              strokeWidth={1.75}
            />
            <h3 className="text-base font-semibold text-foreground">
              Onboarding Learning Path
            </h3>
          </div>
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {completedCount}/{path.length} reviewed
          </span>
        </div>

        <div className="h-1 w-full bg-muted overflow-hidden">
          <div
            className="h-full bg-[#246847] dark:bg-[#b4d58a] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="divide-y divide-border">
        {path.map((step, index) => {
          const stepNumber = String(index + 1).padStart(2, "0");
          const isDone = completed.includes(step.path);
          const cleanPath = step.path.replace(/^\/+/, "");
          const githubLink = repoUrl
            ? `${repoUrl}/blob/${defaultBranch}/${cleanPath}`
            : null;

          return (
            <div
              key={`${step.path}-${index}`}
              className={cn(
                "px-6 py-4.5 flex items-start justify-between gap-4 transition-colors",
                isDone ? "bg-background/55" : "hover:bg-background/40"
              )}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => toggleStep(step.path)}
                  aria-pressed={isDone}
                  aria-label={`Mark ${step.path} as ${isDone ? "unread" : "reviewed"}`}
                  className={cn(
                    "mt-0.5 w-6.5 h-6.5 border flex items-center justify-center shrink-0 transition-colors cursor-pointer font-mono text-[10px]",
                    isDone
                      ? "bg-[#246847] border-[#246847] dark:bg-[#b4d58a] dark:border-[#b4d58a] dark:text-[#171412] text-white"
                      : "border-border bg-background text-muted-foreground hover:border-[#4e397e] dark:hover:border-[#c2b0dc]"
                  )}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" /> : stepNumber}
                </button>

                <div className="min-w-0">
                  <h4
                    className={cn(
                      "font-mono text-xs sm:text-[13px] font-semibold tracking-tight break-all",
                      isDone
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    )}
                  >
                    {step.path}
                  </h4>
                  <p className="mt-1 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {step.reason}
                  </p>
                </div>
              </div>

              {githubLink && (
                <Link
                  href={githubLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 border border-border bg-background text-[11px] font-mono text-muted-foreground hover:text-foreground hover:bg-[#f3efe4] dark:hover:bg-muted shrink-0 transition-colors print:hidden"
                >
                  <span>Open</span>
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
