"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  FileCode2,
  Folder,
  FolderOpen,
  FolderTree,
} from "lucide-react";
import { RepoInfo } from "@/lib/types";
import { cn } from "@/lib/utils";

interface StructureExplorerProps {
  folderStructure?: string;
  importantFiles?: { path: string; description: string }[];
  learningPaths?: { path: string; reason: string }[];
  info: RepoInfo;
}

interface TreeNode {
  name: string;
  path: string;
  isDir: boolean;
  children: TreeNode[];
}

function buildTreeFromPaths(paths: string[]): TreeNode[] {
  interface MutableNode {
    name: string;
    path: string;
    isDir: boolean;
    childMap: Record<string, MutableNode>;
  }

  const rootMap: Record<string, MutableNode> = {};

  for (const rawPath of paths) {
    const trimmed = rawPath.trim();
    const isExplicitDir = trimmed.endsWith("/");
    const clean = trimmed.replace(/^\/+|\/+$/g, "");
    if (!clean || clean.includes(" ")) continue;
    const parts = clean.split("/").filter(Boolean);
    if (parts.length === 0) continue;

    let map = rootMap;
    let acc = "";

    parts.forEach((part, idx) => {
      acc = acc ? `${acc}/${part}` : part;
      const isLast = idx === parts.length - 1;
      const isDir = !isLast || isExplicitDir || !part.includes(".");
      if (!map[part]) {
        map[part] = {
          name: part,
          path: acc,
          isDir,
          childMap: {},
        };
      } else if (!isLast) {
        map[part].isDir = true;
      }
      map = map[part].childMap;
    });
  }

  const convert = (map: Record<string, MutableNode>): TreeNode[] =>
    Object.values(map)
      .sort((a, b) => {
        if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
        return a.name.localeCompare(b.name);
      })
      .map((n) => ({
        name: n.name,
        path: n.path,
        isDir: n.isDir,
        children: convert(n.childMap),
      }));

  return convert(rootMap);
}

function collectAllDirPaths(nodes: TreeNode[]): string[] {
  const dirs: string[] = [];
  for (const node of nodes) {
    if (node.isDir && node.children.length > 0) {
      dirs.push(node.path, ...collectAllDirPaths(node.children));
    }
  }
  return dirs;
}

export function StructureExplorer({
  folderStructure,
  importantFiles,
  learningPaths,
  info,
}: StructureExplorerProps) {
  const hasFiles = Boolean(importantFiles && importantFiles.length > 0);

  const treeNodes = React.useMemo(() => {
    const collected: string[] = [];
    importantFiles?.forEach((f) => collected.push(f.path));
    learningPaths?.forEach((s) => collected.push(s.path));
    if (folderStructure) {
      const backtickMatches = folderStructure.match(/`([^`\n]+)`/g) || [];
      for (const m of backtickMatches) {
        const inner = m.slice(1, -1).trim();
        if (
          inner.length > 1 &&
          inner.length < 100 &&
          (inner.includes("/") || inner.includes("."))
        ) {
          collected.push(inner);
        }
      }
    }
    return buildTreeFromPaths(collected);
  }, [importantFiles, learningPaths, folderStructure]);

  const allDirs = React.useMemo(
    () => collectAllDirPaths(treeNodes),
    [treeNodes]
  );

  const [expandedDirs, setExpandedDirs] = React.useState<
    Record<string, boolean>
  >(() => {
    const initial: Record<string, boolean> = {};
    allDirs.forEach((d) => {
      initial[d] = true;
    });
    return initial;
  });

  if (!folderStructure && !hasFiles) return null;

  const branch = info.defaultBranch || "main";

  const toggleDir = (dirPath: string) => {
    setExpandedDirs((prev) => ({
      ...prev,
      [dirPath]: !(prev[dirPath] ?? true),
    }));
  };

  const setAllExpanded = (open: boolean) => {
    const next: Record<string, boolean> = {};
    allDirs.forEach((d) => {
      next[d] = open;
    });
    setExpandedDirs(next);
  };

  const renderNodes = (nodes: TreeNode[], depth = 0): React.ReactNode =>
    nodes.map((node) => {
      const isExpanded = expandedDirs[node.path] ?? true;
      const hasChildren = node.children.length > 0;
      const githubHref = node.isDir
        ? `https://github.com/${info.owner}/${info.repo}/tree/${branch}/${node.path}`
        : `https://github.com/${info.owner}/${info.repo}/blob/${branch}/${node.path}`;

      return (
        <div key={node.path}>
          <div
            className="flex items-center justify-between gap-2 py-1.5 px-2 hover:bg-muted/70 transition-colors group"
            style={{ paddingLeft: `${depth * 16 + 8}px` }}
          >
            <div className="flex items-center gap-1.5 min-w-0">
              {node.isDir && hasChildren ? (
                <button
                  type="button"
                  onClick={() => toggleDir(node.path)}
                  className="p-0.5 hover:bg-background text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                  aria-expanded={isExpanded}
                  aria-label={`${isExpanded ? "Collapse" : "Expand"} ${node.name}`}
                >
                  {isExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>
              ) : (
                <span className="w-4.5 shrink-0" />
              )}

              {node.isDir ? (
                isExpanded && hasChildren ? (
                  <FolderOpen className="w-3.5 h-3.5 text-[#4e397e] dark:text-[#c2b0dc] shrink-0" />
                ) : (
                  <Folder className="w-3.5 h-3.5 text-[#4e397e] dark:text-[#c2b0dc] shrink-0" />
                )
              ) : (
                <FileCode2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              )}

              <span
                className={cn(
                  "font-mono text-xs truncate",
                  node.isDir
                    ? "font-medium text-foreground"
                    : "text-foreground/85"
                )}
              >
                {node.name}
                {node.isDir ? "/" : ""}
              </span>
            </div>

            <Link
              href={githubHref}
              target="_blank"
              rel="noreferrer"
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 inline-flex items-center gap-0.5 text-[10px] font-mono text-muted-foreground hover:text-foreground transition-opacity shrink-0 print:hidden"
              aria-label={`Open ${node.path} on GitHub`}
            >
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          {node.isDir && hasChildren && isExpanded && (
            <div>{renderNodes(node.children, depth + 1)}</div>
          )}
        </div>
      );
    });

  return (
    <div className="border border-border bg-card grid lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border">
      {/* Left: Folder Organization + Interactive Referenced Tree */}
      <div className="lg:col-span-5 flex flex-col">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FolderTree
              className="w-4 h-4 text-[#4e397e] dark:text-[#c2b0dc]"
              strokeWidth={1.75}
            />
            <h3 className="text-base font-semibold text-foreground">
              Folder Organization
            </h3>
          </div>
          {allDirs.length > 0 && (
            <div className="flex items-center gap-1 text-[10px] font-mono print:hidden">
              <button
                type="button"
                onClick={() => setAllExpanded(true)}
                className="px-2 py-1 hover:bg-background text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
              >
                Expand
              </button>
              <button
                type="button"
                onClick={() => setAllExpanded(false)}
                className="px-2 py-1 hover:bg-background text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
              >
                Collapse
              </button>
            </div>
          )}
        </div>

        <div className="p-6 space-y-5 flex-1">
          {treeNodes.length > 0 && (
            <div className="border border-border bg-background p-2.5">
              <div className="px-2 pb-1.5 mb-1 border-b border-border flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                <span>Key Inspected Tree</span>
                <span>{info.repo}/</span>
              </div>
              <div role="tree" aria-label="Inspected repository structure">
                {renderNodes(treeNodes)}
              </div>
            </div>
          )}

          {folderStructure && (
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
              {folderStructure}
            </p>
          )}
        </div>
      </div>

      {/* Right: Key Entry Files */}
      <div className="lg:col-span-7 flex flex-col">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileCode2
              className="w-4 h-4 text-[#4e397e] dark:text-[#c2b0dc]"
              strokeWidth={1.75}
            />
            <h3 className="text-base font-semibold text-foreground">
              Important Files to Inspect First
            </h3>
          </div>
          <span className="font-mono text-[11px] text-muted-foreground uppercase">
            {importantFiles?.length || 0} Files
          </span>
        </div>

        {hasFiles ? (
          <div className="divide-y divide-border flex-1">
            {importantFiles!.map((file, idx) => {
              const cleanPath = file.path.replace(/^\/+/, "");
              const githubFileUrl = `https://github.com/${info.owner}/${info.repo}/blob/${branch}/${cleanPath}`;
              return (
                <div
                  key={`${file.path}-${idx}`}
                  className="p-5 sm:p-6 hover:bg-background/50 transition-colors flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 border border-[#4e397e]/30 bg-[#c2b0dc]/20 text-foreground font-mono text-[11px] font-semibold flex items-center justify-center shrink-0">
                        0{idx + 1}
                      </span>
                      <code className="font-mono text-xs sm:text-[13px] font-semibold text-foreground break-all">
                        {file.path}
                      </code>
                    </div>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pl-8.5">
                      {file.description}
                    </p>
                  </div>

                  <Link
                    href={githubFileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-border bg-background hover:bg-[#f3efe4] dark:hover:bg-muted text-[11px] font-mono text-foreground shrink-0 self-start transition-colors print:hidden"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-6 text-sm text-muted-foreground">
            No priority entry files highlighted for this repository.
          </div>
        )}
      </div>
    </div>
  );
}
