"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy } from "lucide-react";

export function MarkdownViewer({ content }: { content: string }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end print:hidden">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-border bg-background hover:bg-[#f3efe4] dark:hover:bg-muted text-xs font-mono text-foreground transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#246847] dark:text-[#b4d58a]" />
              <span>Copied Markdown</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-muted-foreground" />
              <span>Copy Raw Markdown</span>
            </>
          )}
        </button>
      </div>
      <div className="prose prose-stone dark:prose-invert max-w-none text-sm leading-relaxed text-foreground prose-headings:font-semibold prose-headings:tracking-tight prose-h2:text-lg prose-h2:mt-7 prose-h2:mb-3 prose-h3:text-base prose-h3:mt-5 prose-p:leading-relaxed prose-li:my-1 prose-a:text-[#4e397e] dark:prose-a:text-[#c2b0dc] prose-blockquote:border-l-[#4e397e] dark:prose-blockquote:border-l-[#c2b0dc] prose-pre:bg-[#1b1613] prose-pre:text-[#ebe7da] prose-pre:border prose-pre:border-border prose-pre:rounded-none prose-code:font-mono prose-code:text-[13px] prose-table:border prose-table:border-border prose-th:bg-background prose-th:px-3 prose-th:py-2 prose-td:px-3 prose-td:py-2">
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    </div>
  );
}
