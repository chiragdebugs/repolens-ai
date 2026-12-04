"use client";

import { motion } from "framer-motion";
import { Activity, AlertTriangle, ShieldCheck } from "lucide-react";

export function HealthScore({ score }: { score: number }) {
  const clampedScore = Math.max(
    0,
    Math.min(100, Number.isFinite(score) ? Math.round(score) : 0)
  );

  let badgeClass =
    "text-[#246847] bg-[#b4d58a]/30 border-[#246847]/30 dark:text-[#b4d58a] dark:bg-[#b4d58a]/15 dark:border-[#b4d58a]/30";
  let strokeColor = "#246847";
  let Icon = ShieldCheck;
  let status = "Strong Hygiene";

  if (clampedScore < 50) {
    badgeClass =
      "text-[#9e334d] bg-[#f2afc0]/35 border-[#9e334d]/30 dark:text-[#f2afc0] dark:bg-[#f2afc0]/15 dark:border-[#f2afc0]/30";
    strokeColor = "#9e334d";
    Icon = AlertTriangle;
    status = "Needs Attention";
  } else if (clampedScore < 80) {
    badgeClass =
      "text-[#8f6214] bg-[#f3da8a]/40 border-[#8f6214]/30 dark:text-[#f3da8a] dark:bg-[#f3da8a]/15 dark:border-[#f3da8a]/30";
    strokeColor = "#8f6214";
    Icon = Activity;
    status = "Healthy Baseline";
  }

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - clampedScore / 100);

  return (
    <div className="p-6 flex items-center justify-between gap-5 h-full bg-card">
      <div className="flex flex-col justify-between gap-3 min-w-0">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-muted-foreground block mb-1">
            Health Index
          </span>
          <h3 className="text-base font-semibold text-foreground">
            Repository Hygiene
          </h3>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
            Assessed from docs clarity, test signals, CI configs, and project structure.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono border w-fit ${badgeClass}`}
        >
          <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
          {status}
        </span>
      </div>

      <div className="relative w-22 h-22 flex items-center justify-center shrink-0">
        <svg
          className="w-full h-full -rotate-90"
          viewBox="0 0 80 80"
          aria-hidden="true"
        >
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            className="text-border"
          />
          <motion.circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="5"
            strokeLinecap="square"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 0.85, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-semibold tabular-nums font-mono text-foreground leading-none">
            {clampedScore}
          </span>
          <span className="text-[10px] font-mono text-muted-foreground mt-0.5">
            /100
          </span>
        </div>
      </div>
    </div>
  );
}
