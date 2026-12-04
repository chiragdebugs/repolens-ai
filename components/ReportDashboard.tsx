"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Cpu, Layers, Lightbulb, Plus } from "lucide-react";
import { RepoInfo, ReportContent } from "@/lib/types";
import { saveRecentReport } from "@/lib/recentReports";
import { RepoCard } from "@/components/RepoCard";
import { HealthScore } from "@/components/HealthScore";
import { ComplexityBadge } from "@/components/ComplexityBadge";
import { MermaidViewer } from "@/components/MermaidViewer";
import { StructureExplorer } from "@/components/StructureExplorer";
import { DependencyGrid } from "@/components/DependencyGrid";
import { LearningPath } from "@/components/LearningPath";
import { InterviewQuestions } from "@/components/InterviewQuestions";
import { MarkdownViewer } from "@/components/MarkdownViewer";
import { ExportMenu } from "@/components/ExportMenu";
import { cn } from "@/lib/utils";

interface ReportDashboardProps {
  data: {
    id?: string;
    info: RepoInfo;
    report: ReportContent;
    createdAt?: string;
  };
}

function formatReportDate(iso?: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function ReportDashboard({ data }: ReportDashboardProps) {
  const { id, info, report, createdAt } = data;
  const [activeSection, setActiveSection] = React.useState<string>("overview");

  React.useEffect(() => {
    if (!info || !report) return;
    saveRecentReport({
      id,
      owner: info.owner,
      repo: info.repo,
      url: info.url,
      description: info.description,
      language: info.language,
      healthScore: report.healthScore,
      complexityLevel: report.complexity?.level || "Unknown",
      viewedAt: createdAt || new Date().toISOString(),
    });
  }, [id, info, report, createdAt]);

  const sections = React.useMemo(
    () =>
      [
        { id: "overview", label: "Overview", show: true },
        {
          id: "architecture",
          label: "Architecture",
          show: Boolean(report?.mermaidDiagram),
        },
        {
          id: "structure",
          label: "Structure & Files",
          show: Boolean(
            report?.folderStructure || report?.importantFiles?.length
          ),
        },
        {
          id: "dependencies",
          label: "Dependencies",
          show: Boolean(report?.dependencies?.length),
        },
        {
          id: "learning-path",
          label: "Learning Path",
          show: Boolean(report?.learningPath?.length),
        },
        {
          id: "review",
          label: "Improvements & Q&A",
          show: Boolean(
            report?.improvements?.length || report?.interviewQuestions?.length
          ),
        },
        { id: "spec", label: "Full Spec", show: Boolean(report?.rawMarkdown) },
      ].filter((s) => s.show),
    [report]
  );

  React.useEffect(() => {
    if (sections.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.05 }
    );

    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sections]);

  if (!data) return null;

  const formattedDate = formatReportDate(createdAt);

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Editorial Report Header */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 mb-8 border-b border-border"
      >
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.14em] text-muted-foreground">
            <Link
              href="/report"
              className="inline-flex items-center gap-1 hover:text-foreground transition-colors print:hidden"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Workspace</span>
            </Link>
            <span className="print:hidden">·</span>
            <span>Architecture Dossier</span>
            {id && (
              <>
                <span>·</span>
                <span className="px-1.5 py-0.5 border border-border bg-card text-foreground">
                  ID: {id}
                </span>
              </>
            )}
            {formattedDate && (
              <>
                <span>·</span>
                <span className="inline-flex items-center gap-1 normal-case">
                  <Calendar className="w-3 h-3" />
                  <span>{formattedDate}</span>
                </span>
              </>
            )}
          </div>

          <h1 className="text-3xl sm:text-[40px] font-semibold tracking-[-0.03em] leading-[1.06] text-foreground">
            {info.owner} / {info.repo}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Link
            href="/report"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-border bg-card hover:bg-[#f3efe4] dark:hover:bg-muted text-[11px] font-mono uppercase tracking-wider font-medium text-foreground transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Analyze Another</span>
          </Link>
          <ExportMenu data={data} />
        </div>
      </motion.div>

      {/* Mobile Section Jump Bar */}
      <div className="lg:hidden mb-6 -mx-4 px-4 overflow-x-auto print:hidden">
        <nav aria-label="Report sections" className="flex items-center gap-1.5 pb-2">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={cn(
                "px-3 py-1.5 border text-xs font-mono whitespace-nowrap transition-colors",
                activeSection === section.id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              {section.label}
            </a>
          ))}
        </nav>
      </div>

      {/* Main 2-Column Editorial Dossier */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Sticky Left Outline Rail */}
        <aside className="hidden lg:block w-56 shrink-0 sticky top-24 space-y-6 print:hidden">
          <nav aria-label="Report outline" className="space-y-0.5">
            <span className="px-3 text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground block mb-2">
              Sections
            </span>
            {sections.map((section) => {
              const isActive = activeSection === section.id;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className={cn(
                    "flex items-center justify-between px-3 py-2 text-[13px] font-medium border-l-2 transition-colors",
                    isActive
                      ? "border-[#4e397e] dark:border-[#c2b0dc] bg-card text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:bg-card/60"
                  )}
                >
                  <span>{section.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Factual Inventory */}
          <div className="border border-border bg-card p-4 space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground block">
              Report Inventory
            </span>
            <dl className="space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Stack items</dt>
                <dd className="text-foreground tabular-nums">
                  {report.techStack?.length || 0}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Dependencies</dt>
                <dd className="text-foreground tabular-nums">
                  {report.dependencies?.length || 0}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Key files</dt>
                <dd className="text-foreground tabular-nums">
                  {report.importantFiles?.length || 0}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Reading steps</dt>
                <dd className="text-foreground tabular-nums">
                  {report.learningPath?.length || 0}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Questions</dt>
                <dd className="text-foreground tabular-nums">
                  {report.interviewQuestions?.length || 0}
                </dd>
              </div>
            </dl>
          </div>
        </aside>

        {/* Report Content Flow */}
        <div className="flex-1 min-w-0 space-y-10 w-full">
          {/* 1. Overview & Telemetry Matrix */}
          <section id="overview" className="scroll-mt-24 space-y-6">
            <RepoCard info={info} />

            {/* Combined Executive Summary, Health, Complexity & Tech Stack Matrix */}
            <div className="border border-border bg-card divide-y divide-border">
              {report.summary && (
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Cpu
                      className="w-4 h-4 text-[#4e397e] dark:text-[#c2b0dc]"
                      strokeWidth={1.75}
                    />
                    <h3 className="text-base font-semibold text-foreground">
                      Executive Summary
                    </h3>
                  </div>
                  <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
                    {report.summary}
                  </p>
                </div>
              )}

              <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
                <HealthScore score={report.healthScore} />
                <ComplexityBadge
                  level={report.complexity?.level}
                  explanation={report.complexity?.explanation}
                />
              </div>

              {report.techStack && report.techStack.length > 0 && (
                <div className="p-6 bg-background/40">
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-muted-foreground block mb-3">
                    Detected Technology Stack
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {report.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 border border-border bg-card font-mono text-xs text-foreground"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 2. System Architecture Diagram */}
          {report.mermaidDiagram && (
            <section
              id="architecture"
              className="scroll-mt-24 space-y-3 print:break-inside-avoid"
            >
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <h2 className="text-lg font-semibold text-foreground">
                  System Architecture Diagram
                </h2>
                <span className="font-mono text-[11px] text-muted-foreground uppercase tracking-wider">
                  Interactive Graph
                </span>
              </div>
              <MermaidViewer chart={report.mermaidDiagram} />
            </section>
          )}

          {/* 3. Folder Structure & Important Files */}
          {(report.folderStructure ||
            (report.importantFiles && report.importantFiles.length > 0)) && (
            <section id="structure" className="scroll-mt-24">
              <StructureExplorer
                folderStructure={report.folderStructure}
                importantFiles={report.importantFiles}
                learningPaths={report.learningPath}
                info={info}
              />
            </section>
          )}

          {/* 4. Dependencies */}
          {report.dependencies && report.dependencies.length > 0 && (
            <section id="dependencies" className="scroll-mt-24">
              <DependencyGrid dependencies={report.dependencies} />
            </section>
          )}

          {/* 5. Onboarding Learning Path */}
          {report.learningPath && report.learningPath.length > 0 && (
            <section id="learning-path" className="scroll-mt-24">
              <LearningPath
                path={report.learningPath}
                repoSlug={`${info.owner}/${info.repo}`}
                repoUrl={info.url}
                defaultBranch={info.defaultBranch}
              />
            </section>
          )}

          {/* 6. Suggested Improvements & Interview Questions */}
          {(report.improvements?.length > 0 ||
            report.interviewQuestions?.length > 0) && (
            <section
              id="review"
              className="scroll-mt-24 grid xl:grid-cols-2 gap-6 items-start"
            >
              {report.improvements && report.improvements.length > 0 && (
                <div className="border border-border bg-card overflow-hidden h-full print:break-inside-avoid">
                  <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Lightbulb
                        className="w-4 h-4 text-[#8f6214] dark:text-[#f3da8a]"
                        strokeWidth={1.75}
                      />
                      <h3 className="text-base font-semibold text-foreground">
                        Suggested Improvements
                      </h3>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {report.improvements.length} items
                    </span>
                  </div>
                  <ul className="divide-y divide-border">
                    {report.improvements.map((imp: string, i: number) => (
                      <li
                        key={i}
                        className="px-6 py-4 flex items-start gap-3 text-xs sm:text-sm text-foreground leading-relaxed"
                      >
                        <span className="w-6 h-6 border border-[#8f6214]/30 bg-[#f3da8a]/35 dark:bg-[#f3da8a]/15 text-[#8f6214] dark:text-[#f3da8a] font-mono text-[11px] font-semibold flex items-center justify-center mt-0.5 shrink-0 tabular-nums">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {report.interviewQuestions &&
                report.interviewQuestions.length > 0 && (
                  <div className="print:break-inside-avoid h-full">
                    <InterviewQuestions questions={report.interviewQuestions} />
                  </div>
                )}
            </section>
          )}

          {/* 7. Full Architecture Document */}
          {report.rawMarkdown && (
            <section
              id="spec"
              className="scroll-mt-24 border border-border bg-card p-6 sm:p-8 print:break-before-page"
            >
              <div className="flex items-center justify-between gap-3 pb-4 mb-6 border-b border-border">
                <div className="flex items-center gap-2">
                  <Layers
                    className="w-4 h-4 text-[#4e397e] dark:text-[#c2b0dc]"
                    strokeWidth={1.75}
                  />
                  <h3 className="text-lg font-semibold text-foreground">
                    Full Architecture Specification
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider">
                  Markdown
                </span>
              </div>
              <MarkdownViewer content={report.rawMarkdown} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
