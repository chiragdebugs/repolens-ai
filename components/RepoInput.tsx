"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CornerDownLeft, Loader2 } from "lucide-react";
import { GithubIcon } from "./icons";
import { cn } from "@/lib/utils";

const QUICK_REPOS = [
  { label: "facebook/react", url: "https://github.com/facebook/react" },
  { label: "vercel/next.js", url: "https://github.com/vercel/next.js" },
  {
    label: "chiragdebugs/repolens-ai",
    url: "https://github.com/chiragdebugs/repolens-ai",
  },
  {
    label: "tailwindlabs/tailwindcss",
    url: "https://github.com/tailwindlabs/tailwindcss",
  },
];

export function validateAndNormalizeRepoInput(raw: string): {
  url: string | null;
  error: string | null;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { url: null, error: "Enter a GitHub repository URL or owner/repo." };
  }

  if (/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(trimmed)) {
    const cleanRepo = trimmed.endsWith(".git")
      ? trimmed.slice(0, -4)
      : trimmed;
    return { url: `https://github.com/${cleanRepo}`, error: null };
  }

  const withProtocol =
    trimmed.startsWith("http://") || trimmed.startsWith("https://")
      ? trimmed
      : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    if (
      parsed.hostname !== "github.com" &&
      parsed.hostname !== "www.github.com"
    ) {
      return {
        url: null,
        error: "Only github.com repository URLs or owner/repo shorthands are supported.",
      };
    }

    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length === 0) {
      return {
        url: null,
        error: "Enter a repository path such as github.com/owner/repo.",
      };
    }
    if (parts.length === 1) {
      return {
        url: null,
        error: `\"${parts[0]}\" looks like a GitHub profile. Include the repository name (e.g. ${parts[0]}/repo).`,
      };
    }

    const repoName = parts[1].endsWith(".git")
      ? parts[1].slice(0, -4)
      : parts[1];

    return {
      url: `https://github.com/${parts[0]}/${repoName}`,
      error: null,
    };
  } catch {
    return {
      url: null,
      error: "Invalid URL format. Example: https://github.com/facebook/react",
    };
  }
}

export function normalizeRepoInput(raw: string): string | null {
  return validateAndNormalizeRepoInput(raw).url;
}

interface RepoInputProps {
  initialValue?: string;
  showPresets?: boolean;
  secondaryAction?: React.ReactNode;
  className?: string;
  autoFocus?: boolean;
  variant?: "hero" | "compact";
  onSubmitted?: (normalizedUrl: string) => void;
}

export function RepoInput({
  initialValue = "",
  showPresets = true,
  secondaryAction,
  className,
  autoFocus = false,
  variant = "hero",
  onSubmitted,
}: RepoInputProps) {
  const [url, setUrl] = React.useState(initialValue);
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const router = useRouter();

  const navigateToReport = (targetUrl: string) => {
    setError(null);
    setIsLoading(true);
    if (onSubmitted) {
      onSubmitted(targetUrl);
    }
    router.push(`/report?url=${encodeURIComponent(targetUrl)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { url: normalized, error: validationError } =
      validateAndNormalizeRepoInput(url);
    if (!normalized) {
      setError(
        validationError || "Enter a valid GitHub URL or owner/repository path."
      );
      return;
    }
    navigateToReport(normalized);
  };

  const isHero = variant === "hero";

  return (
    <div className={cn("w-full", className)}>
      <form onSubmit={handleSubmit} noValidate>
        <div
          className={cn(
            "flex flex-col sm:flex-row sm:items-center gap-1.5 bg-[#f3efe4] dark:bg-[#211d19] border transition-colors",
            isHero
              ? "p-1.5 shadow-[0_14px_30px_-18px_rgba(27,22,19,0.28)]"
              : "p-1",
            error
              ? "border-[#9e334d] dark:border-[#f2afc0] ring-2 ring-[#9e334d]/20"
              : "border-foreground/25 focus-within:border-[#4e397e] dark:focus-within:border-[#c2b0dc] focus-within:ring-2 focus-within:ring-[#4e397e]/15 dark:focus-within:ring-[#c2b0dc]/20"
          )}
        >
          <div
            className={cn(
              "flex items-center flex-1 min-w-0",
              isHero ? "px-3 py-2 sm:py-1" : "px-2.5 py-1.5 sm:py-0"
            )}
          >
            <GithubIcon className="w-4 h-4 text-muted-foreground shrink-0 mr-2.5" />
            <label htmlFor={`repo-url-input-${variant}`} className="sr-only">
              GitHub repository URL
            </label>
            <input
              id={`repo-url-input-${variant}`}
              type="text"
              autoFocus={autoFocus}
              placeholder="github.com/owner/repository or owner/repo"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              className={cn(
                "w-full bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground/75 font-mono tracking-tight min-w-0",
                isHero ? "text-sm" : "text-[13px]"
              )}
              aria-invalid={!!error}
              aria-describedby={
                error ? `repo-input-error-${variant}` : undefined
              }
            />
            {isHero && !url && (
              <span className="hidden lg:inline-flex items-center gap-1 px-1.5 py-0.5 border border-border bg-background text-[10px] font-mono text-muted-foreground shrink-0 ml-2">
                <CornerDownLeft className="w-2.5 h-2.5" />
                <span>Enter</span>
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={cn(
              "inline-flex items-center justify-center gap-2 bg-foreground hover:bg-[#4e397e] dark:hover:bg-[#c2b0dc] text-background hover:text-white dark:hover:text-[#171412] font-mono uppercase tracking-[0.1em] font-medium transition-colors disabled:opacity-60 shrink-0 cursor-pointer",
              isHero
                ? "px-5 py-3 text-[11px] sm:text-xs"
                : "px-4 py-2.5 text-[11px]"
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <span>Analyze Repository</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        {error && (
          <p
            id={`repo-input-error-${variant}`}
            role="alert"
            className="mt-2 flex items-center gap-1.5 text-xs font-mono text-[#9e334d] dark:text-[#f2afc0]"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </form>

      {(showPresets || secondaryAction) && (
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
          {showPresets && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.16em] mr-1">
                Examples
              </span>
              {QUICK_REPOS.map((repo) => (
                <button
                  key={repo.label}
                  type="button"
                  onClick={() => navigateToReport(repo.url)}
                  disabled={isLoading}
                  className="px-2.5 py-1 border border-border bg-card hover:bg-[#f3efe4] dark:hover:bg-muted hover:border-foreground/40 text-foreground/85 hover:text-foreground font-mono text-[11px] transition-colors cursor-pointer"
                >
                  {repo.label}
                </button>
              ))}
            </div>
          )}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
