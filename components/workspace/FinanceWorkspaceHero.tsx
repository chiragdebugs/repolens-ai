"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RepoInput } from "@/components/RepoInput";
import { RecentReportEntry } from "@/lib/recentReports";
import { RepoIntelligenceSpecimen } from "./RepoIntelligenceSpecimen";

interface FinanceWorkspaceHeroProps {
  recent: RecentReportEntry[];
}

function subscribeReducedMotion(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function FinanceWorkspaceHero({ recent }: FinanceWorkspaceHeroProps) {
  const pointerRef = React.useRef({ x: 0, y: 0 });
  const reducedMotion = React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    };
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  const latestReport = recent[0] ?? null;

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden border-b border-border bg-background"
    >
      {/* Subtle Drafting Blueprint Background Grid Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] dark:opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-10 sm:pb-12">
        {/* Main Asymmetric 12-Col Hero Grid */}
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Oversized Editorial Headline + Copy + Prominent Live RepoInput */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
              <span className="w-2 h-2 bg-[#4e397e] dark:bg-[#c2b0dc]" />
              <span>RepoLens // Workbench</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-[44px] sm:text-[58px] lg:text-[64px] font-semibold tracking-[-0.035em] leading-[0.98] text-foreground">
                See beyond
                <br />
                <span className="font-light italic text-[#8a857a] dark:text-[#a8a092]">
                  the code.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
                Understand unfamiliar repositories, uncover architecture
                relationships and turn complex codebases into clear, actionable
                intelligence.
              </p>
            </div>

            <div className="pt-1 max-w-xl">
              <RepoInput variant="hero" autoFocus />
            </div>
          </div>

          {/* Right Column: Dimensional Interactive Repository Specimen */}
          <div className="lg:col-span-6">
            <RepoIntelligenceSpecimen
              pointerRef={pointerRef}
              reducedMotion={reducedMotion}
            />
          </div>
        </div>
      </div>

      {/* Bottom Integrated Architectural Information Strip */}
      <div className="relative border-t border-border bg-card/75">
        <div className="mx-auto max-w-[1320px] grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
          {/* Panel 1: Product Intelligence Flow */}
          <div className="px-4 sm:px-6 lg:px-8 py-5 space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
              <span>01 // Synthesis Engine</span>
              <span>GitHub + AI</span>
            </div>
            <p className="text-xs sm:text-[13px] text-foreground font-medium leading-snug">
              Static repository structure converted into architecture graphs, hygiene scores, and reading order.
            </p>
            <p className="text-[11px] font-mono text-muted-foreground">
              Metadata → Tree Paths → Root Configs → Mermaid
            </p>
          </div>

          {/* Panel 2: Real Persisted Latest Report OR Explicit Illustrative Specimen */}
          {latestReport ? (
            <div className="px-4 sm:px-6 lg:px-8 py-5 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
                <span>02 // Latest Saved Report</span>
                <span>Health {latestReport.healthScore}/100</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono text-xs sm:text-[13px] font-semibold text-foreground truncate">
                    {latestReport.owner}/{latestReport.repo}
                  </div>
                  <div className="text-[11px] font-mono text-muted-foreground mt-0.5">
                    {latestReport.language || "Detected Stack"} ·{" "}
                    {latestReport.complexityLevel}
                  </div>
                </div>
                <Link
                  href={
                    latestReport.id
                      ? `/report/${latestReport.id}`
                      : `/report?url=${encodeURIComponent(latestReport.url)}`
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 border border-border bg-background hover:bg-muted text-[11px] font-mono text-foreground shrink-0 transition-colors"
                >
                  <span>Open</span>
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="px-4 sm:px-6 lg:px-8 py-5 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
                <span>02 // Output Dossier</span>
                <span className="px-1.5 py-0.5 border border-border bg-background text-[9px]">
                  Illustrative
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-foreground font-medium leading-snug">
                Every generated report packages a Mermaid topology diagram, dependency breakdown, and entry files.
              </p>
              <p className="text-[11px] font-mono text-muted-foreground">
                Exportable as Markdown, JSON, or Print PDF
              </p>
            </div>
          )}

          {/* Panel 3: Architecture Layer Index */}
          <div className="px-4 sm:px-6 lg:px-8 py-5 space-y-2.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
              <span>03 // Intelligence Layers</span>
              <span>4 Lenses</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 pt-0.5 text-center font-mono text-[10px]">
              <div className="border border-border bg-background py-1.5 text-foreground">
                Tree
              </div>
              <div className="border border-border bg-background py-1.5 text-foreground">
                Graph
              </div>
              <div className="border border-border bg-background py-1.5 text-foreground">
                Deps
              </div>
              <div className="border border-[#4e397e]/45 dark:border-[#c2b0dc]/45 bg-[#c2b0dc]/20 py-1.5 text-foreground">
                Guide
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
