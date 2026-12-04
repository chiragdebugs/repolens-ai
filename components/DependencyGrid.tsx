"use client";

import * as React from "react";
import { Check, Copy, Package2, Search } from "lucide-react";

export function DependencyGrid({
  dependencies,
}: {
  dependencies: { name: string; usage: string }[];
}) {
  const [query, setQuery] = React.useState("");
  const [copiedPkg, setCopiedPkg] = React.useState<string | null>(null);

  if (!dependencies || dependencies.length === 0) return null;

  const filtered = query.trim()
    ? dependencies.filter(
        (d) =>
          d.name.toLowerCase().includes(query.toLowerCase()) ||
          d.usage.toLowerCase().includes(query.toLowerCase())
      )
    : dependencies;

  const handleCopyName = async (name: string) => {
    try {
      await navigator.clipboard.writeText(name);
      setCopiedPkg(name);
      setTimeout(() => setCopiedPkg(null), 1500);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="border border-border bg-card overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Package2
            className="w-4 h-4 text-[#8f6214] dark:text-[#f3da8a]"
            strokeWidth={1.75}
          />
          <h3 className="text-base font-semibold text-foreground">
            Core Dependencies
          </h3>
          <span className="font-mono text-[11px] px-2 py-0.5 border border-border bg-background text-muted-foreground tabular-nums">
            {filtered.length}
            {filtered.length !== dependencies.length
              ? `/${dependencies.length}`
              : ""}
          </span>
        </div>

        {dependencies.length > 3 && (
          <div className="relative w-full sm:w-64 print:hidden">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="dependency-filter" className="sr-only">
              Filter dependencies
            </label>
            <input
              id="dependency-filter"
              type="text"
              placeholder="Filter packages or roles..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-8.5 pr-3 py-1.5 border border-border bg-background text-xs font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#4e397e] dark:focus:border-[#c2b0dc]"
            />
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="p-6 text-xs font-mono text-muted-foreground">
          No dependencies match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-border">
          {filtered.map((dep) => (
            <div
              key={dep.name}
              className="p-5 bg-card hover:bg-background/60 transition-colors flex flex-col justify-between gap-2 group"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-1.5 h-1.5 bg-[#8f6214] dark:bg-[#f3da8a] shrink-0" />
                  <h4 className="font-mono text-xs sm:text-[13px] font-semibold text-foreground truncate">
                    {dep.name}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyName(dep.name)}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 border border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground transition-opacity cursor-pointer print:hidden"
                  aria-label={`Copy package name ${dep.name}`}
                  title="Copy package name"
                >
                  {copiedPkg === dep.name ? (
                    <Check className="w-3 h-3 text-[#246847] dark:text-[#b4d58a]" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed pl-3.5">
                {dep.usage}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
