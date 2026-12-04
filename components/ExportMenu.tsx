"use client";

import { Download, FileJson, FileText, Link as LinkIcon } from "lucide-react";
import { RepoInfo, ReportContent } from "@/lib/types";
import { toast } from "sonner";

interface ExportMenuProps {
  data: { id?: string; report: ReportContent; info: RepoInfo };
}

export function ExportMenu({ data }: ExportMenuProps) {
  const handleDownloadMarkdown = () => {
    const blob = new Blob([data.report.rawMarkdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${data.info.repo}-report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${data.info.repo}-report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  const handleShare = async () => {
    const url = data.id
      ? `${window.location.origin}/report/${data.id}`
      : window.location.href;

    try {
      await navigator.clipboard.writeText(url);
      toast.success("Report URL copied to clipboard.");
    } catch {
      toast.error("Could not copy URL automatically.");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 print:hidden">
      <button
        type="button"
        onClick={handleShare}
        className="px-3.5 py-2 bg-foreground hover:bg-[#4e397e] dark:hover:bg-[#c2b0dc] text-background hover:text-white dark:hover:text-[#171412] transition-colors flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-medium cursor-pointer"
        title="Copy shareable link"
      >
        <LinkIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
        <span>Share</span>
      </button>
      <button
        type="button"
        onClick={handleDownloadMarkdown}
        className="px-3 py-2 bg-card hover:bg-[#f3efe4] dark:hover:bg-muted text-foreground transition-colors border border-border flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-medium cursor-pointer"
        title="Download Markdown"
      >
        <FileText className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
        <span>MD</span>
      </button>
      <button
        type="button"
        onClick={handleDownloadJSON}
        className="px-3 py-2 bg-card hover:bg-[#f3efe4] dark:hover:bg-muted text-foreground transition-colors border border-border flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-medium cursor-pointer"
        title="Download JSON"
      >
        <FileJson className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
        <span>JSON</span>
      </button>
      <button
        type="button"
        onClick={handleDownloadPDF}
        className="px-3 py-2 bg-card hover:bg-[#f3efe4] dark:hover:bg-muted text-foreground transition-colors border border-border flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-medium cursor-pointer"
        title="Print / Save PDF"
      >
        <Download className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.75} />
        <span>PDF</span>
      </button>
    </div>
  );
}
