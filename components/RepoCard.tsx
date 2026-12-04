import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Code2,
  Eye,
  GitBranch,
  GitFork,
  Scale,
  Star,
} from "lucide-react";
import { RepoInfo } from "@/lib/types";

function timeAgo(dateString: string) {
  if (!dateString) return "Unknown";
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  return `${Math.floor(diffMonths / 12)}y ago`;
}

export function RepoCard({ info }: { info: RepoInfo }) {
  const stats = [
    { label: "Stars", value: info.stars.toLocaleString(), icon: Star },
    { label: "Forks", value: info.forks.toLocaleString(), icon: GitFork },
    {
      label: "Watchers",
      value: (info.watchers ?? 0).toLocaleString(),
      icon: Eye,
    },
    {
      label: "Open Issues",
      value: (info.openIssues ?? 0).toLocaleString(),
      icon: AlertCircle,
    },
  ];

  return (
    <div className="border border-border bg-card overflow-hidden">
      <div className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-muted-foreground mb-2">
              <span>Repository Metadata</span>
              {info.language && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 text-[#4e397e] dark:text-[#c2b0dc]">
                    <Code2 className="w-3 h-3" />
                    {info.language}
                  </span>
                </>
              )}
              {info.license && (
                <>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 text-[#246847] dark:text-[#b4d58a]">
                    <Scale className="w-3 h-3" />
                    {info.license}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground font-mono break-all">
                {info.owner}/{info.repo}
              </h2>
              {info.url && (
                <Link
                  href={info.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 border border-border bg-background hover:bg-[#f3efe4] dark:hover:bg-muted text-[11px] font-mono text-muted-foreground hover:text-foreground transition-colors"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              )}
            </div>

            <p className="mt-2.5 text-sm text-muted-foreground leading-relaxed max-w-3xl">
              {info.description || "No repository description provided."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-muted-foreground shrink-0">
            {info.defaultBranch && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border bg-background">
                <GitBranch className="w-3.5 h-3.5" />
                {info.defaultBranch}
              </span>
            )}
            {info.updatedAt && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border bg-background">
                <Calendar className="w-3.5 h-3.5" />
                Updated {timeAgo(info.updatedAt)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-border divide-y sm:divide-y-0 sm:divide-x divide-border bg-background/55">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="px-5 py-3.5 flex items-center justify-between gap-2"
            >
              <span className="text-xs font-mono text-muted-foreground flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
                {stat.label}
              </span>
              <span className="text-sm font-semibold font-mono tabular-nums text-foreground">
                {stat.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
