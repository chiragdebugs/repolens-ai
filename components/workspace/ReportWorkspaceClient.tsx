"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  Clock,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  History,
  Layers,
  Loader2,
  Lock,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";
import { ReportDashboard } from "@/components/ReportDashboard";
import { RepoInput } from "@/components/RepoInput";
import { FinanceWorkspaceHero } from "@/components/workspace/FinanceWorkspaceHero";
import {
  clearRecentReports,
  getRecentReports,
  getRecentReportsServerSnapshot,
  subscribeRecentReports,
} from "@/lib/recentReports";
import { RepoInfo, ReportContent } from "@/lib/types";
import { cn } from "@/lib/utils";

type StageId = "validate" | "fetch" | "synthesize" | "persist";
type StageStatus = "pending" | "active" | "completed" | "error";

interface PipelineStageDef {
  id: StageId;
  step: string;
  label: string;
  detail: string;
}

const PIPELINE_STAGES: readonly PipelineStageDef[] = [
  {
    id: "validate",
    step: "01",
    label: "Validating GitHub repository reference",
    detail: "Resolving owner/repository slug and checking cached index",
  },
  {
    id: "fetch",
    step: "02",
    label: "Fetching metadata, file tree, and root configuration files",
    detail:
      "Reading Octokit repo info, languages, README, tree paths & manifests",
  },
  {
    id: "synthesize",
    step: "03",
    label: "Synthesizing architecture report with Gemini AI",
    detail:
      "Extracting tech stack, health score, Mermaid graph & learning path",
  },
  {
    id: "persist",
    step: "04",
    label: "Saving and verifying report route",
    detail: "Confirming shareable report availability before transition",
  },
];

interface LiveRepoMeta {
  owner?: string;
  repo?: string;
  language?: string | null;
  stars?: number;
  defaultBranch?: string;
  configCount?: number;
}

function formatRelativeDate(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function getDisplaySlug(url: string): string {
  try {
    const u = new URL(url.startsWith("http") ? url : `https://${url}`);
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0]}/${parts[1].replace(/\.git$/, "")}`;
    }
    return url;
  } catch {
    return url;
  }
}

function getHealthDotClass(score: number): string {
  if (score >= 80) return "bg-[#246847] dark:bg-[#b4d58a]";
  if (score >= 50) return "bg-[#8f6214] dark:bg-[#f3da8a]";
  return "bg-[#9e334d] dark:bg-[#f2afc0]";
}

function WorkspaceLauncher() {
  const recent = useSyncExternalStore(
    subscribeRecentReports,
    getRecentReports,
    getRecentReportsServerSnapshot
  );

  return (
    <div className="flex-1">
      <FinanceWorkspaceHero recent={recent} />

      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div id="recent" className="scroll-mt-24 lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <History className="w-4 h-4 text-[#4e397e] dark:text-[#c2b0dc]" />
                <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-foreground">
                  Recent Reports on This Device
                </h2>
                <span className="font-mono text-[11px] px-2 py-0.5 border border-border bg-card text-muted-foreground tabular-nums">
                  {recent.length}
                </span>
              </div>

              {recent.length > 0 && (
                <button
                  type="button"
                  onClick={() => clearRecentReports()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-transparent hover:border-border text-[11px] font-mono text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear history</span>
                </button>
              )}
            </div>

            {recent.length === 0 ? (
              <div className="border border-border bg-card p-6 space-y-3">
                <p className="text-sm font-medium text-foreground">
                  No persisted reports in this browser yet.
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Analyze any repository in the workbench above to populate your history ledger with health scores, languages, and direct report links.
                </p>
              </div>
            ) : (
              <div className="border border-border bg-card divide-y divide-border overflow-hidden">
                {recent.map((item) => {
                  const targetHref = item.id
                    ? `/report/${item.id}`
                    : `/report?url=${encodeURIComponent(item.url)}`;
                  const relative = formatRelativeDate(item.viewedAt);
                  return (
                    <Link
                      key={`${item.owner}/${item.repo}`}
                      href={targetHref}
                      className="group px-5 py-4 flex items-start justify-between gap-4 hover:bg-[#f3efe4] dark:hover:bg-muted/40 transition-colors"
                    >
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "w-2 h-2 shrink-0",
                              getHealthDotClass(item.healthScore)
                            )}
                          />
                          <span className="font-mono text-xs sm:text-[13px] font-semibold text-foreground group-hover:text-[#4e397e] dark:group-hover:text-[#c2b0dc] transition-colors truncate">
                            {item.owner}/{item.repo}
                          </span>
                          {item.language && (
                            <span className="px-2 py-0.5 border border-border bg-background font-mono text-[10px] text-muted-foreground">
                              {item.language}
                            </span>
                          )}
                          <span className="px-2 py-0.5 border border-[#4e397e]/25 dark:border-[#c2b0dc]/25 bg-[#c2b0dc]/20 text-foreground font-mono text-[10px]">
                            {item.complexityLevel}
                          </span>
                        </div>

                        {item.description && (
                          <p className="text-xs text-muted-foreground line-clamp-1 pl-4">
                            {item.description}
                          </p>
                        )}

                        <div className="flex flex-wrap items-center gap-2.5 pl-4 text-[11px] font-mono text-muted-foreground">
                          <span className="tabular-nums">
                            Health {item.healthScore}/100
                          </span>
                          {relative && (
                            <>
                              <span>·</span>
                              <span>Analyzed {relative}</span>
                            </>
                          )}
                          <span>·</span>
                          <span>
                            {item.id ? "Saved report" : "Re-runs on open"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground group-hover:text-foreground shrink-0 pt-0.5">
                        <span className="hidden sm:inline">Open</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-muted-foreground" />
              <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-foreground">
                Inspection Scope
              </h2>
            </div>

            <div className="border border-border bg-card p-5 space-y-4">
              <ul className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <GitBranch className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#4e397e] dark:text-[#c2b0dc]" />
                  <span>
                    <strong className="text-foreground font-medium">
                      Repository tree &amp; metadata:
                    </strong>{" "}
                    Reads repo stats, languages, README (up to 15 KB), and up to 1,000 filtered paths excluding build output.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <FileCode2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#4e397e] dark:text-[#c2b0dc]" />
                  <span>
                    <strong className="text-foreground font-medium">
                      Root manifests:
                    </strong>{" "}
                    Inspects{" "}
                    <code className="font-mono text-[11px] text-foreground">
                      package.json
                    </code>
                    ,{" "}
                    <code className="font-mono text-[11px] text-foreground">
                      tsconfig.json
                    </code>
                    ,{" "}
                    <code className="font-mono text-[11px] text-foreground">
                      Cargo.toml
                    </code>
                    ,{" "}
                    <code className="font-mono text-[11px] text-foreground">
                      pyproject.toml
                    </code>
                    , and Dockerfiles.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#4e397e] dark:text-[#c2b0dc]" />
                  <span>
                    <strong className="text-foreground font-medium">
                      Caching &amp; access:
                    </strong>{" "}
                    Saved reports resolve from cache for 7 days; private repositories require{" "}
                    <code className="font-mono text-[11px] text-foreground">
                      GITHUB_TOKEN
                    </code>
                    .
                  </span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

function AnalysisProgress({
  url,
  statuses,
  meta,
  elapsed,
  onCancel,
}: {
  url: string;
  statuses: Record<StageId, StageStatus>;
  meta: LiveRepoMeta | null;
  elapsed: number;
  onCancel: () => void;
}) {
  const slug = getDisplaySlug(url);
  const completedCount = PIPELINE_STAGES.filter(
    (s) => statuses[s.id] === "completed"
  ).length;
  const mins = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const secs = String(elapsed % 60).padStart(2, "0");

  return (
    <div className="flex-1 mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-muted-foreground">
            <span className="inline-block w-2 h-2 bg-[#4e397e] dark:bg-[#c2b0dc] animate-pulse" />
            <span>Analysis Pipeline Running</span>
            <span>·</span>
            <span>POST /api/analyze</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground font-mono truncate">
            {meta?.owner && meta?.repo ? `${meta.owner}/${meta.repo}` : slug}
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="px-3 py-1.5 border border-border bg-card font-mono text-xs text-foreground tabular-nums">
            {mins}:{secs}
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-border bg-card hover:bg-muted text-xs font-mono uppercase tracking-wider text-foreground transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 border border-border bg-card overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/40 flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
              Execution Stages
            </span>
            <span className="text-xs font-mono text-muted-foreground tabular-nums">
              {completedCount} / {PIPELINE_STAGES.length} complete
            </span>
          </div>

          <div className="divide-y divide-border">
            {PIPELINE_STAGES.map((stage) => {
              const status = statuses[stage.id];
              const isCompleted = status === "completed";
              const isActive = status === "active";
              return (
                <div
                  key={stage.id}
                  className={cn(
                    "px-6 py-5 flex items-start gap-4 transition-colors",
                    isActive && "bg-[#f3efe4] dark:bg-muted/35"
                  )}
                >
                  <div
                    className={cn(
                      "w-7 h-7 border font-mono text-[11px] flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                      isCompleted
                        ? "bg-[#246847]/15 border-[#246847]/40 text-[#246847] dark:bg-[#b4d58a]/15 dark:border-[#b4d58a]/40 dark:text-[#b4d58a]"
                        : isActive
                          ? "bg-[#4e397e]/15 border-[#4e397e]/45 text-[#4e397e] dark:bg-[#c2b0dc]/15 dark:border-[#c2b0dc]/45 dark:text-[#c2b0dc]"
                          : "bg-background border-border text-muted-foreground"
                    )}
                  >
                    {isCompleted ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : isActive ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      stage.step
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "text-sm",
                          isActive
                            ? "font-semibold text-foreground"
                            : isCompleted
                              ? "font-medium text-foreground/85"
                              : "text-muted-foreground/75"
                        )}
                      >
                        {stage.label}
                      </span>
                      <span
                        className={cn(
                          "font-mono text-[10px] uppercase tracking-wider shrink-0",
                          isCompleted
                            ? "text-[#246847] dark:text-[#b4d58a]"
                            : isActive
                              ? "text-[#4e397e] dark:text-[#c2b0dc]"
                              : "text-muted-foreground/60"
                        )}
                      >
                        {status}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {stage.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="lg:col-span-5 border border-border bg-card p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
              Discovered Target Context
            </span>
            <Cpu className="w-4 h-4 text-[#4e397e] dark:text-[#c2b0dc]" />
          </div>

          {!meta ? (
            <p className="text-xs text-muted-foreground leading-relaxed py-2">
              Awaiting GitHub repository metadata and directory tree from{" "}
              <code className="font-mono text-foreground">{slug}</code>.
            </p>
          ) : (
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div className="border border-border bg-background p-3.5">
                <dt className="font-mono text-[10px] uppercase text-muted-foreground">
                  Repository
                </dt>
                <dd className="mt-1 font-mono font-semibold text-foreground truncate">
                  {meta.owner}/{meta.repo}
                </dd>
              </div>
              <div className="border border-border bg-background p-3.5">
                <dt className="font-mono text-[10px] uppercase text-muted-foreground">
                  Primary Language
                </dt>
                <dd className="mt-1 font-mono font-semibold text-foreground truncate">
                  {meta.language || "Detecting..."}
                </dd>
              </div>
              {typeof meta.stars === "number" && (
                <div className="border border-border bg-background p-3.5">
                  <dt className="font-mono text-[10px] uppercase text-muted-foreground flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    <span>Stars</span>
                  </dt>
                  <dd className="mt-1 font-mono font-semibold text-foreground tabular-nums">
                    {meta.stars.toLocaleString()}
                  </dd>
                </div>
              )}
              {meta.defaultBranch && (
                <div className="border border-border bg-background p-3.5">
                  <dt className="font-mono text-[10px] uppercase text-muted-foreground flex items-center gap-1">
                    <GitBranch className="w-3 h-3" />
                    <span>Branch</span>
                  </dt>
                  <dd className="mt-1 font-mono font-semibold text-foreground truncate">
                    {meta.defaultBranch}
                  </dd>
                </div>
              )}
              {typeof meta.configCount === "number" && (
                <div className="col-span-2 border border-border bg-background p-3.5 flex items-center justify-between">
                  <dt className="font-mono text-[11px] text-muted-foreground flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Root manifests parsed</span>
                  </dt>
                  <dd className="font-mono font-semibold text-foreground tabular-nums">
                    {meta.configCount}
                  </dd>
                </div>
              )}
            </dl>
          )}

          <div className="pt-3 border-t border-border flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
            <Database className="w-3.5 h-3.5 shrink-0" />
            <span>
              Live server stage events stream directly from the backend pipeline.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

const INITIAL_STAGE_STATUSES: Record<StageId, StageStatus> = {
  validate: "active",
  fetch: "pending",
  synthesize: "pending",
  persist: "pending",
};

export function ReportWorkspaceClient({ url }: { url: string | null }) {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(Boolean(url));
  const [error, setError] = useState<{
    message: string;
    stage: StageId | null;
    status?: number;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [stageStatuses, setStageStatuses] = useState<
    Record<StageId, StageStatus>
  >(INITIAL_STAGE_STATUSES);
  const [liveMeta, setLiveMeta] = useState<LiveRepoMeta | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [fallbackData, setFallbackData] = useState<{
    info: RepoInfo;
    report: ReportContent;
  } | null>(null);

  useEffect(() => {
    if (!isLoading) return;
    const timer = window.setInterval(() => setElapsed((prev) => prev + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isLoading]);

  useEffect(() => {
    if (!url) return;

    let isMounted = true;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    async function fetchAnalysis() {
      setIsLoading(true);
      setError(null);
      setFallbackData(null);
      setLiveMeta(null);
      setElapsed(0);
      setStageStatuses(INITIAL_STAGE_STATUSES);

      let activeStageTracker: StageId = "validate";

      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "text/event-stream",
          },
          body: JSON.stringify({ url }),
          signal: controller.signal,
        });

        const contentType = res.headers.get("content-type") || "";

        if (!contentType.includes("text/event-stream")) {
          const json = await res.json();
          if (!res.ok) {
            throw {
              message: json.error || "Failed to analyze repository.",
              stage: activeStageTracker,
              status: res.status,
            };
          }
          if (!isMounted) return;
          if (typeof json.id === "string" && json.id.length > 0) {
            router.replace(`/report/${json.id}`);
          } else if (json.report && json.info) {
            setFallbackData(json);
            setIsLoading(false);
          } else {
            throw {
              message: "Analysis completed without a valid report identifier.",
              stage: "persist",
              status: 500,
            };
          }
          return;
        }

        if (!res.body) {
          throw {
            message: "Streaming response body was empty.",
            stage: activeStageTracker,
            status: 500,
          };
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let finished = false;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split("\n\n");
          buffer = events.pop() || "";

          for (const rawEvent of events) {
            const line = rawEvent
              .split("\n")
              .find((l) => l.startsWith("data:"));
            if (!line) continue;

            const payload = JSON.parse(line.slice(5).trim());

            if (payload.type === "stage" && payload.stage) {
              const stage = payload.stage as StageId;
              const status = payload.status as StageStatus;
              if (status === "active") activeStageTracker = stage;
              if (isMounted) {
                setStageStatuses((prev) => ({
                  ...prev,
                  [stage]: status,
                }));
                if (payload.meta) {
                  setLiveMeta((prev) => ({ ...prev, ...payload.meta }));
                }
              }
            } else if (payload.type === "complete") {
              finished = true;
              if (!isMounted) return;
              if (typeof payload.id === "string" && payload.id.length > 0) {
                router.replace(`/report/${payload.id}`);
                return;
              }
              if (payload.report && payload.info) {
                setFallbackData({ info: payload.info, report: payload.report });
                setIsLoading(false);
                return;
              }
              throw {
                message: "Server completed without returning a report payload.",
                stage: "persist",
                status: 500,
              };
            } else if (payload.type === "error") {
              throw {
                message: payload.error || "Repository analysis failed.",
                stage: (payload.stage as StageId) || activeStageTracker,
                status: payload.status,
              };
            }
          }
        }

        if (!finished && isMounted) {
          throw {
            message:
              "Analysis stream ended before receiving the completed report.",
            stage: activeStageTracker,
            status: 500,
          };
        }
      } catch (err: unknown) {
        if (controller.signal.aborted) {
          return;
        }
        if (isMounted) {
          const customErr = err as {
            message?: string;
            stage?: StageId;
            status?: number;
          };
          const errStage = customErr?.stage || activeStageTracker;
          setStageStatuses((prev) => ({
            ...prev,
            [errStage]: "error",
          }));
          setError({
            message:
              err instanceof Error
                ? err.message
                : customErr?.message || "Something went wrong.",
            stage: errStage,
            status: customErr?.status,
          });
          setIsLoading(false);
        }
      }
    }

    fetchAnalysis();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [url, router, attempt]);

  const handleCancel = () => {
    abortControllerRef.current?.abort();
    router.push("/report");
  };

  if (!url) {
    return <WorkspaceLauncher />;
  }

  if (isLoading || (!error && !fallbackData)) {
    return (
      <AnalysisProgress
        url={url}
        statuses={stageStatuses}
        meta={liveMeta}
        elapsed={elapsed}
        onCancel={handleCancel}
      />
    );
  }

  if (error) {
    const failedStageInfo = PIPELINE_STAGES.find((s) => s.id === error.stage);
    return (
      <div className="flex-1 mx-auto w-full max-w-[780px] px-4 py-14 sm:py-20 space-y-6">
        <div className="border border-[#9e334d]/40 dark:border-[#f2afc0]/35 bg-card p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 border border-[#9e334d]/30 bg-[#f2afc0]/30 dark:bg-[#f2afc0]/15 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5 text-[#9e334d] dark:text-[#f2afc0]" />
            </div>
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                <span>Analysis Halted</span>
                {failedStageInfo && (
                  <>
                    <span>·</span>
                    <span>
                      Stage {failedStageInfo.step} ({failedStageInfo.id})
                    </span>
                  </>
                )}
                {error.status && (
                  <>
                    <span>·</span>
                    <span>HTTP {error.status}</span>
                  </>
                )}
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                Could not generate report for {getDisplaySlug(url)}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {error.message}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setAttempt((a) => a + 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-foreground hover:bg-[#4e397e] dark:hover:bg-[#c2b0dc] text-background hover:text-white dark:hover:text-[#171412] font-mono uppercase tracking-wider text-[11px] font-medium transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Analysis</span>
            </button>
            <Link
              href="/report"
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-border bg-background hover:bg-muted font-mono uppercase tracking-wider text-[11px] font-medium text-foreground transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Workspace</span>
            </Link>
          </div>
        </div>

        <div className="border border-border bg-card p-5 space-y-3">
          <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground block">
            Edit Repository Reference &amp; Retry
          </span>
          <RepoInput
            key={url}
            variant="compact"
            initialValue={url}
            showPresets={false}
          />
        </div>
      </div>
    );
  }

  if (fallbackData) {
    return <ReportDashboard data={fallbackData} />;
  }

  return null;
}
