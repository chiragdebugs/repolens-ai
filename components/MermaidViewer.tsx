"use client";

import React, { useEffect, useState } from "react";
import mermaid from "mermaid";
import {
  Check,
  Copy,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

mermaid.initialize({
  startOnLoad: false,
  theme: "base",
  themeVariables: {
    fontFamily: "var(--font-mono), monospace",
    primaryColor: "#26201c",
    primaryTextColor: "#ebe7da",
    primaryBorderColor: "#c2b0dc",
    lineColor: "#c2b0dc",
    secondaryColor: "#1b1613",
    tertiaryColor: "#2c2520",
  },
  securityLevel: "strict",
});

export function MermaidViewer({ chart }: { chart: string }) {
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const cleanChart = React.useMemo(
    () => (chart || "").replace(/```mermaid/gi, "").replace(/```/g, "").trim(),
    [chart]
  );

  useEffect(() => {
    if (!cleanChart) return;
    let isMounted = true;

    async function renderChart() {
      try {
        setError(false);
        const id = `mermaid-chart-${Math.round(Math.random() * 1000000)}`;
        const { svg: generatedSvg } = await mermaid.render(id, cleanChart);
        if (isMounted) {
          setSvg(generatedSvg);
        }
      } catch (err) {
        console.error("Failed to render Mermaid chart:", err);
        if (isMounted) setError(true);
      }
    }

    renderChart();
    return () => {
      isMounted = false;
    };
  }, [cleanChart]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded]);

  const handleCopySource = async () => {
    try {
      await navigator.clipboard.writeText(cleanChart);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard failures
    }
  };

  return (
    <div
      className={
        expanded
          ? "fixed inset-4 sm:inset-6 z-50 border border-foreground bg-[#1b1613] text-[#ebe7da] shadow-2xl flex flex-col overflow-hidden"
          : "border border-foreground/25 bg-[#1b1613] text-[#ebe7da] overflow-hidden"
      }
    >
      {/* Diagram Toolbar */}
      <div className="px-4 py-2.5 border-b border-[#ebe7da]/15 bg-[#231d19] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#b4aea2]">
          Mermaid Topology · {Math.round(zoom * 100)}%
        </span>

        <div className="flex items-center gap-1 print:hidden">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
            className="p-1.5 border border-[#ebe7da]/15 bg-white/[0.04] hover:bg-white/[0.1] text-[#ebe7da] transition-colors cursor-pointer"
            aria-label="Zoom out diagram"
            title="Zoom out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="p-1.5 border border-[#ebe7da]/15 bg-white/[0.04] hover:bg-white/[0.1] text-[#ebe7da] transition-colors cursor-pointer"
            aria-label="Reset diagram zoom"
            title="Reset zoom"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.9, +(z + 0.15).toFixed(2)))}
            className="p-1.5 border border-[#ebe7da]/15 bg-white/[0.04] hover:bg-white/[0.1] text-[#ebe7da] transition-colors cursor-pointer"
            aria-label="Zoom in diagram"
            title="Zoom in"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="p-1.5 border border-[#ebe7da]/15 bg-white/[0.04] hover:bg-white/[0.1] text-[#ebe7da] transition-colors cursor-pointer"
            aria-label={expanded ? "Exit expanded view" : "Expand diagram"}
            title={expanded ? "Collapse view" : "Expand view"}
          >
            {expanded ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={handleCopySource}
            className="ml-1 inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#ebe7da]/15 bg-white/[0.04] hover:bg-white/[0.1] text-[#ebe7da] text-[11px] font-mono transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-[#b4d58a]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>Source</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Canvas */}
      {error ? (
        <div className="p-5 space-y-3">
          <p className="text-xs font-mono text-[#f2afc0]">
            Mermaid could not parse this diagram syntax automatically. Raw source is preserved below:
          </p>
          <pre className="p-4 bg-[#14110f] border border-[#ebe7da]/15 font-mono text-xs text-[#ebe7da] overflow-x-auto">
            {cleanChart}
          </pre>
        </div>
      ) : !svg ? (
        <div className="flex items-center justify-center h-60">
          <Loader2 className="w-5 h-5 animate-spin text-[#b4aea2]" />
        </div>
      ) : (
        <div
          className={
            expanded ? "flex-1 overflow-auto p-8" : "w-full overflow-x-auto p-6 sm:p-8"
          }
        >
          <div
            className="mx-auto flex justify-center transition-transform duration-150 origin-top"
            style={{ transform: `scale(${zoom})` }}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </div>
      )}
    </div>
  );
}
