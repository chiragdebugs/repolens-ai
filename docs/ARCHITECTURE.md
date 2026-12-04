# Architecture Documentation

This document describes the verified runtime architecture, data contracts, and persistence behavior of **RepoLens AI**.

## System Overview

RepoLens AI is a Next.js 16 App Router application combining a static showcase landing page (`/`), a server-rendered repository analysis workbench (`/report`), an orchestration API route (`POST /api/analyze`), and dynamic report dossier pages (`/report/[id]`).

```mermaid
flowchart TD
  Client["Client Browser (/report & /report/[id])"] -->|"GET /"| Landing["Static Showcase (BlendySlider)"]
  Client -->|"GET /report"| Workbench["SSR + Client Workbench (FinanceWorkspaceHero)"]
  Workbench -->|"POST /api/analyze (JSON or SSE)"| AnalyzeAPI["API Route (/api/analyze)"]
  AnalyzeAPI -->|"Check cache"| Persistence["lib/db.ts (Vercel KV / .repolens-data)"]
  AnalyzeAPI -->|"Fetch metadata, tree, configs"| GitHub["lib/github.ts (@octokit/rest)"]
  GitHub -->|"RepoData"| Prompt["lib/parser.ts (generatePrompt)"]
  Prompt -->|"Structured prompt"| AI["lib/gemini.ts (@google/genai + Groq fallback)"]
  AI -->|"ReportContent JSON"| Persistence
  Persistence -->|"{ id } -> /report/[id] or inline fallback"| Client
```

## Frontend Structure

- **Landing Route (`app/page.tsx` -> `components/blendy/`):**
  - Renders `BlendySlider`, a 4-slide full-viewport showcase (`Explore`, `Architecture`, `Dependencies`, `Insights`) with Canvas `measureText()` oversized word fitting and clip-path wipe transitions.
- **Workspace Route (`app/report/page.tsx` -> `components/workspace/ReportWorkspaceClient.tsx`):**
  - Server component reads `searchParams.url` cleanly without client suspense flash.
  - When no `url` query parameter is present, renders `FinanceWorkspaceHero` (warm editorial surface, `RepoInput`, pointer-tracked `RepoIntelligenceSpecimen`) plus the browser-local `Recent Reports` ledger (`lib/recentReports.ts`) and `Inspection Scope` panel.
  - When `url` is present, opens a cancellable `fetch("/api/analyze", { headers: { Accept: "text/event-stream" } })` stream (`AbortController`), updating the 4-stage `AnalysisProgress` pipeline strictly from backend stage events (`validate`, `fetch`, `synthesize`, `persist`) and surfacing live discovered GitHub metadata while AI synthesis runs.
- **Report Dossier Route (`app/report/[id]/page.tsx` -> `components/ReportDashboard.tsx`):**
  - Dynamic server component (`export const dynamic = "force-dynamic"`) loading `getReportById(id)` and rendering `notFound()` (`app/report/[id]/not-found.tsx`) when unavailable.
  - Sections: `RepoCard`, `HealthScore`, `ComplexityBadge`, technology stack, `MermaidViewer` (strict mode + zoom + fullscreen + source copy), `StructureExplorer` (expandable tree from real report paths + priority entry files), `DependencyGrid` (searchable package inventory), `LearningPath` (browser-persisted checklist), `InterviewQuestions` (expandable prompts), suggested improvements, `MarkdownViewer`, and `ExportMenu` (`Share`, `.md`, `.json`, print PDF).

## Backend Integration Details

### 1. URL Validation & GitHub Extraction (`lib/github.ts`)
- `parseGithubUrl(url)` normalizes `github.com` / `www.github.com` URLs, strips trailing `.git`, rejects non-GitHub hosts and profile-only URLs.
- `fetchRepoData(owner, repo)` uses `@octokit/rest` (authenticated via `GITHUB_TOKEN` when present) to retrieve:
  1. Repository metadata (`owner`, `repo`, `description`, `stars`, `forks`, `watchers`, `openIssues`, `defaultBranch`, `createdAt`, `updatedAt`, `language`, `license`, `url`).
  2. Language byte counts via `octokit.repos.listLanguages`.
  3. README truncated to `15,000` characters (`readme.substring(0, 15000)`).
  4. Recursive Git tree of `defaultBranch` excluding `node_modules/`, `.git/`, `dist/`, and `build/`, capped at `1,000` paths.
  5. Up to 16 known root configuration manifests (`package.json`, `requirements.txt`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `pom.xml`, `composer.json`, `Dockerfile`, `docker-compose.yml`, `vite.config.ts/js`, `next.config.js/ts/mjs`, `angular.json`, `tsconfig.json`), capped at `5,000` characters each.

### 2. Prompt Construction (`lib/parser.ts`)
- `generatePrompt(data)` packages repository info, top 5 languages, truncated README (`5,000` chars), truncated tree (`5,000` chars), and root config contents into a strict JSON-only prompt specifying the `ReportContent` schema.

### 3. AI Synthesis & Fallback (`lib/gemini.ts`)
- Reads `GEMINI_API_KEYS` / `GEMINI_API_KEY` (comma/whitespace-separated pool).
- Rotates across keys (putting rate-limited `429` / `RESOURCE_EXHAUSTED` keys on a 5-minute cooldown) and model candidates (`process.env.GEMINI_MODEL`, `gemini-2.5-flash`, `gemini-2.5-flash-lite`, `gemini-1.5-flash`).
- Calls `cleanJsonResponse()` to extract JSON and `formatReportData()` to normalize fields and synthesize `rawMarkdown`.
- If all Gemini attempts fail, attempts Groq (`GROQ_API_KEY` -> `llama-3.3-70b-versatile`) before raising an actionable error.

### 4. API Endpoint Contract (`app/api/analyze/route.ts`)
- Exports `maxDuration = 60`.
- **Standard JSON mode (`Accept: application/json`):**
  - Success with persisted ID: `200 { "id": "<7-char-id>" }`
  - Inline fallback (when durable persistence is unavailable, e.g. serverless without reachable KV): `200 { "info": RepoInfo, "report": ReportContent }`
  - Error: `400 | 401 | 403 | 404 | 429 | 500 | 502 { "error": "<message>" }`
- **SSE streaming mode (`Accept: text/event-stream`):**
  - Emits framed `data: {...}\n\n` events:
    - `{"type":"stage","stage":"validate"|"fetch"|"synthesize"|"persist","status":"active"|"completed","meta"?:...}`
    - `{"type":"complete","id":"..."}` or `{"type":"complete","info":...,"report":...}`
    - `{"type":"error","stage":"...","status":...,"error":"..."}`

## Persistence Architecture (`lib/db.ts`)

1. **Remote Persistence (Production & Serverless):**
   - Uses `@vercel/kv` (`report:${id}` stored without TTL; `repolens:analysis:${owner}:${repo}` cached for 7 days / `604800`s).
   - `saveReport()` performs a read-after-write verification (`kv.get`) before treating a KV write as durable.
   - `getCachedReportId()` verifies the target report resolves via `getReportById()` before serving a cached ID.
2. **Serverless Safety Guard (`VERCEL=1` / `AWS_LAMBDA_FUNCTION_NAME`):**
   - Temporary disk (`/tmp`) and process memory are not shared across serverless instances. When running in a serverless environment without healthy remote KV, `saveReport()` returns `null` so `/api/analyze` serves `{ info, report }` inline rather than redirecting to an unretrievable `/report/[id]` 404.
3. **Local / Non-Serverless Node Hosts:**
   - Uses `globalThis` maps across route bundles backed by durable JSON files in `.repolens-data/` (with fallback reads from legacy `os.tmpdir()/repolens-reports`).

## Key Data Contracts (`lib/types.ts`)

- `RepoInfo`: GitHub repository metadata snapshot.
- `RepoData`: Complete extracted snapshot passed to `generatePrompt`.
- `ReportContent`: Structured AI report (`summary`, `healthScore`, `complexity`, `techStack`, `dependencies`, `folderStructure`, `learningPath`, `importantFiles`, `mermaidDiagram`, `interviewQuestions`, `improvements`, `rawMarkdown`).
- `ReportData` (`lib/db.ts`): Persisted wrapper `{ id, info, report, createdAt }`.

