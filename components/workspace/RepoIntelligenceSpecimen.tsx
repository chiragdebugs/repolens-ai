"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface PointerVector {
  x: number;
  y: number;
}

interface RepoIntelligenceSpecimenProps {
  pointerRef: React.MutableRefObject<PointerVector>;
  reducedMotion: boolean;
}

const FLOATING_CHIPS: readonly {
  label: string;
  xClass: string;
  yClass: string;
  depth: number;
  accent?: boolean;
}[] = [
  {
    label: "README.md",
    xClass: "left-0 sm:left-2 top-4",
    yClass: "",
    depth: 1.45,
  },
  {
    label: "package.json",
    xClass: "right-1 sm:right-4 top-2",
    yClass: "",
    depth: 1.7,
    accent: true,
  },
  {
    label: "src/",
    xClass: "-left-1 sm:left-0 top-[44%]",
    yClass: "",
    depth: 1.25,
  },
  {
    label: "components",
    xClass: "right-0 sm:right-2 top-[48%]",
    yClass: "",
    depth: 1.6,
  },
  {
    label: "dependencies",
    xClass: "left-3 sm:left-8 bottom-3",
    yClass: "",
    depth: 1.85,
  },
  {
    label: "architecture",
    xClass: "right-2 sm:right-6 bottom-4",
    yClass: "",
    depth: 1.5,
    accent: true,
  },
];

export function RepoIntelligenceSpecimen({
  pointerRef,
  reducedMotion,
}: RepoIntelligenceSpecimenProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const coreRef = React.useRef<HTMLDivElement>(null);
  const docLeftRef = React.useRef<HTMLDivElement>(null);
  const docRightRef = React.useRef<HTMLDivElement>(null);
  const chipRefs = React.useRef<(HTMLDivElement | null)[]>([]);

  React.useEffect(() => {
    if (reducedMotion) {
      if (coreRef.current) coreRef.current.style.transform = "";
      if (docLeftRef.current) docLeftRef.current.style.transform = "";
      if (docRightRef.current) docRightRef.current.style.transform = "";
      chipRefs.current.forEach((el) => {
        if (el) el.style.transform = "";
      });
      return;
    }

    let rafId = 0;
    const smooth = { x: 0, y: 0 };
    const startTime = performance.now();

    const tick = (now: number) => {
      const target = pointerRef.current;
      // Exponential damping
      smooth.x += (target.x - smooth.x) * 0.085;
      smooth.y += (target.y - smooth.y) * 0.085;

      const t = (now - startTime) * 0.001;
      const idleX = Math.sin(t * 0.75) * 2.2;
      const idleY = Math.cos(t * 0.65) * 2.6;

      if (coreRef.current) {
        const rx = (-smooth.y * 4.2 + Math.sin(t * 0.5) * 0.8).toFixed(2);
        const ry = (smooth.x * 4.8 + Math.cos(t * 0.45) * 0.8).toFixed(2);
        const tx = (smooth.x * 10 + idleX * 0.5).toFixed(2);
        const ty = (smooth.y * 8 + idleY * 0.6).toFixed(2);
        coreRef.current.style.transform = `perspective(1100px) translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg)`;
      }

      if (docLeftRef.current) {
        const tx = (smooth.x * 16 - idleX * 0.8).toFixed(2);
        const ty = (smooth.y * 12 + Math.sin(t * 0.9 + 1.1) * 3.5).toFixed(2);
        docLeftRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(-3deg)`;
      }

      if (docRightRef.current) {
        const tx = (smooth.x * 19 + idleX * 0.9).toFixed(2);
        const ty = (smooth.y * 14 + Math.cos(t * 0.85 + 2.0) * 3.5).toFixed(2);
        docRightRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(2.5deg)`;
      }

      chipRefs.current.forEach((chip, idx) => {
        if (!chip) return;
        const cfg = FLOATING_CHIPS[idx];
        if (!cfg) return;
        const floatY = Math.sin(t * 1.05 + idx * 1.15) * 3.2;
        const tx = (smooth.x * 14 * cfg.depth).toFixed(2);
        const ty = (smooth.y * 11 * cfg.depth + floatY).toFixed(2);
        chip.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [pointerRef, reducedMotion]);

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[380px] sm:h-[430px] lg:h-[460px] flex items-center justify-center select-none"
      aria-label="Illustrative dimensional repository intelligence diagram"
    >
      {/* Fine Orthogonal Architectural Circuit Lines */}
      <svg
        viewBox="0 0 560 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full text-foreground pointer-events-none"
        aria-hidden="true"
      >
        <g stroke="currentColor" strokeOpacity="0.18" strokeWidth="1">
          {/* Upper left trace */}
          <path d="M52 54 H158 L182 78 V136" />
          {/* Upper right trace */}
          <path d="M498 48 H402 L378 72 V128" />
          {/* Mid left bridge */}
          <path d="M24 198 H118 L138 218 H172" />
          {/* Mid right bridge */}
          <path d="M532 214 H442 L422 194 H386" />
          {/* Lower traces */}
          <path d="M78 384 H186 L212 358 V318" />
          <path d="M482 376 H376 L350 350 V314" />
          {/* Subtle framing ticks */}
          <path d="M280 14 V52" strokeDasharray="3 4" />
          <path d="M280 388 V426" strokeDasharray="3 4" />
        </g>

        {/* Terminal circuit nodes */}
        <g fill="currentColor" fillOpacity="0.32">
          <rect x="49" y="51" width="6" height="6" />
          <rect x="495" y="45" width="6" height="6" />
          <rect x="21" y="195" width="6" height="6" />
          <rect x="529" y="211" width="6" height="6" />
          <rect x="75" y="381" width="6" height="6" />
          <rect x="479" y="373" width="6" height="6" />
        </g>
        <g stroke="currentColor" strokeOpacity="0.32" strokeWidth="1" fill="var(--background)">
          <circle cx="182" cy="136" r="3" />
          <circle cx="378" cy="128" r="3" />
          <circle cx="172" cy="218" r="3" />
          <circle cx="386" cy="194" r="3" />
        </g>
      </svg>

      {/* Soft Contact Ground Shadow */}
      <div
        aria-hidden="true"
        className="absolute bottom-9 w-64 sm:w-72 h-7 bg-[#1b1613]/14 dark:bg-black/45 blur-xl rounded-full pointer-events-none"
      />

      {/* Mid-Back Floating Code Document Sheet (Left) */}
      <div
        ref={docLeftRef}
        aria-hidden="true"
        className="hidden sm:flex absolute left-4 lg:left-7 top-16 w-44 border border-border bg-[#f4f0e4] dark:bg-[#231e1a] p-3 shadow-[0_12px_28px_-14px_rgba(27,22,19,0.22)] flex-col gap-2 pointer-events-none z-10"
        style={{ transform: "rotate(-3deg)" }}
      >
        <div className="flex items-center justify-between border-b border-border pb-1.5">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            INDEX · TREE
          </span>
          <span className="w-1.5 h-1.5 bg-[#4e397e] dark:bg-[#c2b0dc]" />
        </div>
        <div className="space-y-1 font-mono text-[9px] text-foreground/80">
          <div>├─ app/api/analyze</div>
          <div className="pl-2 text-muted-foreground">├─ parser.ts</div>
          <div className="pl-2 text-muted-foreground">└─ graph.mmd</div>
          <div>└─ package.json</div>
        </div>
      </div>

      {/* Mid-Back Floating Topology Sheet (Right) */}
      <div
        ref={docRightRef}
        aria-hidden="true"
        className="hidden sm:flex absolute right-4 lg:right-7 bottom-14 w-44 border border-border bg-[#ebe7da] dark:bg-[#211c18] p-3 shadow-[0_14px_30px_-14px_rgba(27,22,19,0.24)] flex-col gap-2 pointer-events-none z-10"
        style={{ transform: "rotate(2.5deg)" }}
      >
        <div className="flex items-center justify-between border-b border-border pb-1.5">
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            GRAPH · NODES
          </span>
          <span className="font-mono text-[9px] text-muted-foreground">MMD</span>
        </div>
        <div className="flex items-center justify-between gap-1.5 pt-0.5 font-mono text-[8px]">
          <span className="px-1.5 py-0.5 border border-border bg-background text-foreground">
            Router
          </span>
          <span className="flex-1 h-px bg-foreground/30" />
          <span className="px-1.5 py-0.5 border border-[#4e397e]/40 dark:border-[#c2b0dc]/40 bg-[#c2b0dc]/20 text-foreground">
            Core
          </span>
          <span className="flex-1 h-px bg-foreground/30" />
          <span className="px-1.5 py-0.5 border border-border bg-background text-foreground">
            Store
          </span>
        </div>
      </div>

      {/* Central Dimensional Codebase Intelligence Core */}
      <div
        ref={coreRef}
        className="relative z-20 w-[238px] sm:w-[272px] will-change-transform pointer-events-none"
      >
        {/* Layered Folio Offset Backing */}
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-x-2.5 translate-y-2.5 border border-foreground/25 bg-[#dad4c2] dark:bg-[#29241f]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-x-1.25 translate-y-1.25 border border-foreground/35 bg-[#f2eee2] dark:bg-[#221d19]"
        />

        {/* Primary Matte Chassis */}
        <div className="relative border border-foreground bg-[#1b1613] dark:bg-[#231f1b] text-[#ebe7da] p-5 shadow-[0_24px_50px_-18px_rgba(27,22,19,0.42)]">
          {/* Top Index Notch Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#ebe7da]/15">
            <div className="flex items-center gap-2">
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className="w-4 h-4 text-[#ebe7da]"
                aria-hidden="true"
              >
                <rect
                  x="1.5"
                  y="1.5"
                  width="17"
                  height="17"
                  rx="1"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <circle
                  cx="10"
                  cy="10"
                  r="4"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <rect x="8.8" y="8.8" width="2.4" height="2.4" fill="#c2b0dc" />
              </svg>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#ebe7da]">
                REPOLENS // 01
              </span>
            </div>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#9a9386]">
              SPECIMEN
            </span>
          </div>

          {/* Dimensional Structural Topology Diagram */}
          <div className="py-4">
            <svg
              viewBox="0 0 220 112"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto"
              aria-hidden="true"
            >
              {/* Subtle drafting grid */}
              <path
                d="M0 28 H220 M0 56 H220 M0 84 H220 M55 0 V112 M110 0 V112 M165 0 V112"
                stroke="#ebe7da"
                strokeOpacity="0.07"
                strokeWidth="1"
              />
              {/* Edges */}
              <path
                d="M42 28 H94 L110 56 M110 56 L128 28 H178 M110 56 V88 M110 88 H58 M110 88 H168"
                stroke="#c2b0dc"
                strokeOpacity="0.72"
                strokeWidth="1.3"
              />
              {/* Nodes */}
              <rect
                x="22"
                y="18"
                width="34"
                height="20"
                fill="#29231f"
                stroke="#ebe7da"
                strokeOpacity="0.45"
              />
              <rect
                x="164"
                y="18"
                width="34"
                height="20"
                fill="#29231f"
                stroke="#ebe7da"
                strokeOpacity="0.45"
              />
              <rect
                x="88"
                y="44"
                width="44"
                height="24"
                fill="#4e397e"
                stroke="#c2b0dc"
                strokeWidth="1.2"
              />
              <rect
                x="38"
                y="78"
                width="36"
                height="20"
                fill="#29231f"
                stroke="#b4d58a"
                strokeOpacity="0.65"
              />
              <rect
                x="150"
                y="78"
                width="36"
                height="20"
                fill="#29231f"
                stroke="#f3da8a"
                strokeOpacity="0.65"
              />

              {/* Crisp Node Markers */}
              <rect x="33" y="26" width="12" height="3" fill="#ebe7da" fillOpacity="0.55" />
              <rect x="175" y="26" width="12" height="3" fill="#ebe7da" fillOpacity="0.55" />
              <rect x="98" y="54" width="24" height="3.5" fill="#ebe7da" />
              <rect x="49" y="86" width="14" height="3" fill="#b4d58a" fillOpacity="0.8" />
              <rect x="161" y="86" width="14" height="3" fill="#f3da8a" fillOpacity="0.8" />
            </svg>
          </div>

          {/* Bottom Spec Plate */}
          <div className="pt-3 border-t border-[#ebe7da]/15 flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#b4aea2]">
            <span>AST · TREE · DEPS</span>
            <span className="text-[#c2b0dc]">TOPOLOGY</span>
          </div>
        </div>
      </div>

      {/* Six Floating Meaningful Codebase Interface Chips */}
      {FLOATING_CHIPS.map((chip, idx) => (
        <div
          key={chip.label}
          ref={(el) => {
            chipRefs.current[idx] = el;
          }}
          className={cn(
            "absolute z-30 px-2.5 py-1 border bg-card/95 backdrop-blur-[2px] shadow-[0_6px_16px_-8px_rgba(27,22,19,0.22)] font-mono text-[10.5px] tracking-tight text-foreground flex items-center gap-1.5 pointer-events-none will-change-transform",
            chip.accent
              ? "border-[#4e397e]/45 dark:border-[#c2b0dc]/45"
              : "border-border",
            chip.xClass,
            chip.yClass
          )}
        >
          <span
            className={cn(
              "w-1.5 h-1.5 shrink-0",
              chip.accent
                ? "bg-[#4e397e] dark:bg-[#c2b0dc]"
                : "bg-foreground/45"
            )}
          />
          <span>{chip.label}</span>
        </div>
      ))}
    </div>
  );
}

