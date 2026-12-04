import { BrainCircuit, Building2, Layers, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComplexityProps {
  level: "Beginner" | "Intermediate" | "Advanced" | "Enterprise" | string;
  explanation: string;
}

const TIERS = ["Beginner", "Intermediate", "Advanced", "Enterprise"] as const;

export function ComplexityBadge({ level, explanation }: ComplexityProps) {
  let badgeColor =
    "text-[#4e397e] dark:text-[#c2b0dc] bg-[#c2b0dc]/25 dark:bg-[#c2b0dc]/15 border-[#4e397e]/25 dark:border-[#c2b0dc]/30";
  let fillClass = "bg-[#4e397e] dark:bg-[#c2b0dc]";
  let Icon = Layers;
  let activeTierIndex = 1;

  switch (level) {
    case "Beginner":
      badgeColor =
        "text-[#246847] dark:text-[#b4d58a] bg-[#b4d58a]/30 dark:bg-[#b4d58a]/15 border-[#246847]/30 dark:border-[#b4d58a]/30";
      fillClass = "bg-[#246847] dark:bg-[#b4d58a]";
      Icon = Zap;
      activeTierIndex = 0;
      break;
    case "Intermediate":
      badgeColor =
        "text-[#4e397e] dark:text-[#c2b0dc] bg-[#c2b0dc]/25 dark:bg-[#c2b0dc]/15 border-[#4e397e]/25 dark:border-[#c2b0dc]/30";
      fillClass = "bg-[#4e397e] dark:bg-[#c2b0dc]";
      Icon = Layers;
      activeTierIndex = 1;
      break;
    case "Advanced":
      badgeColor =
        "text-[#8f6214] dark:text-[#f3da8a] bg-[#f3da8a]/40 dark:bg-[#f3da8a]/15 border-[#8f6214]/30 dark:border-[#f3da8a]/30";
      fillClass = "bg-[#8f6214] dark:bg-[#f3da8a]";
      Icon = BrainCircuit;
      activeTierIndex = 2;
      break;
    case "Enterprise":
      badgeColor =
        "text-[#9e334d] dark:text-[#f2afc0] bg-[#f2afc0]/35 dark:bg-[#f2afc0]/15 border-[#9e334d]/30 dark:border-[#f2afc0]/30";
      fillClass = "bg-[#9e334d] dark:bg-[#f2afc0]";
      Icon = Building2;
      activeTierIndex = 3;
      break;
  }

  return (
    <div className="p-6 h-full flex flex-col justify-between gap-4 bg-card">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-muted-foreground">
            Complexity Tier
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono border ${badgeColor}`}
          >
            <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
            {level || "Unknown"}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1" aria-hidden="true">
          {TIERS.map((tier, idx) => (
            <div
              key={tier}
              className={cn(
                "h-1.5 transition-colors",
                idx <= activeTierIndex ? fillClass : "bg-muted"
              )}
            />
          ))}
        </div>

        <div>
          <h3 className="text-base font-semibold text-foreground mb-1">
            {level || "Standard"} Architecture
          </h3>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {explanation || "No complexity explanation returned."}
          </p>
        </div>
      </div>
    </div>
  );
}
