# RepoLens AI

**Understand any codebase. Discover its architecture. Turn repository complexity into actionable intelligence.**

RepoLens AI is an AI-powered GitHub repository intelligence platform built with Next.js App Router, TypeScript, `@octokit/rest`, and Google Gemini AI. It transforms any public (or token-authorized private) GitHub repository into a structured architecture dossier complete with a Mermaid topology diagram, hygiene score, dependency breakdown, priority reading order, and exportable technical spec.

**Live Demo:** [repolens-ai-coral.vercel.app](https://repolens-ai-coral.vercel.app/) · **Repository:** [github.com/chiragdebugs/repolens-ai](https://github.com/chiragdebugs/repolens-ai) · **Docs:** [Architecture](./docs/ARCHITECTURE.md) · [Environment Setup](./docs/ENVIRONMENT.md)

---

## Overview

Evaluating or onboarding onto an unfamiliar codebase is slow: engineers click through dozens of directories, piece together dependencies from scattered config manifests, hunt for entry points, and build mental architecture diagrams from scratch.

**RepoLens AI** automates that initial discovery pass without cloning entire repositories locally. Given a GitHub URL or `owner/repo` shorthand, it inspects repository metadata, language statistics, documentation, filtered file-tree paths, and root configuration files via the GitHub REST API, then synthesizes those signals into an interactive, exportable architecture report.

---

## Key Features

- **GitHub Repository Analysis (`lib/github.ts`):** Validates GitHub repository references, inspects public repositories out of the box, and supports private repositories when `GITHUB_TOKEN` is configured on the server.
- **Interactive Folder Structure Explorer (`components/StructureExplorer.tsx`):** Builds an expandable/collapsible directory tree strictly from paths identified during analysis alongside an architectural organization summary and direct links to the default branch on GitHub.
- **Important File Discovery:** Highlights 3 priority files to inspect first, explaining what each file controls and linking directly to its GitHub blob view.
- **AI-Powered Architecture Visualization (`components/MermaidViewer.tsx`):** Renders Mermaid.js system topology graphs (`securityLevel: "strict"`) with zoom controls, reset, fullscreen modal expansion, raw Mermaid source copy, and graceful raw-syntax fallback on parse failures.
- **Technology Stack & Dependency Explorer (`components/DependencyGrid.tsx`):** Surfaces detected technologies alongside a searchable dependency inventory explaining each package's architectural role with quick copy support.
- **Repository Health & Complexity Assessment (`components/HealthScore.tsx`, `components/ComplexityBadge.tsx`):** Reports an AI-evaluated `0–100` hygiene index (based on docs clarity, tests, CI configs, and structure) and a 4-tier complexity classification (`Beginner`, `Intermediate`, `Advanced`, `Enterprise`) with contextual explanation.
- **Interactive Learning Path (`components/LearningPath.tsx`):** Provides a sequential 5–7 step onboarding reading list with browser-persisted completion checkboxes and progress tracking.
- **Technical Interview Questions & Improvements (`components/InterviewQuestions.tsx`, `components/ReportDashboard.tsx`):** Generates 5–10 architecture-grounded technical interview prompts in expandable cards alongside actionable improvement suggestions.
- **Real-Time Pipeline Progress & Exports (`app/report/`, `components/ExportMenu.tsx`):** Streams live backend stage updates over Server-Sent Events (with cancellable `AbortController`), keeps browser-local `Recent Reports` history, and exports reports to Markdown (`.md`), structured JSON (`.json`), print/save PDF, and shareable `/report/[id]` links.

---

## Screenshots & Product Preview

Screenshot placeholders below map to the active application routes under [`docs/screenshots/`](./docs/screenshots/). Capture real screenshots from a running local instance and save them using these filenames:

| View | Route | Planned Asset Path | Status |
|---|---|---|---|
| Product Showcase Landing | `/` | `docs/screenshots/landing.png` | Screenshot pending capture |
| Developer Workbench Hero | `/report` | `docs/screenshots/workspace.png` | Screenshot pending capture |
| Live SSE Pipeline Progress | `/report?url=...` | `docs/screenshots/analysis-progress.png` | Screenshot pending capture |
| Repository Architecture Report | `/report/[id]` | `docs/screenshots/report-dashboard.png` | Screenshot pending capture |
| Mermaid Architecture Topology | `/report/[id]#architecture` | `docs/screenshots/architecture-diagram.png` | Screenshot pending capture |

---

## How It Works

1. **Submit a GitHub Repository:** Enter a repository URL or `owner/repo` shorthand on `/report` using `RepoInput` (`facebook/react`, `vercel/next.js`, `chiragdebugs/repolens-ai`, etc.).
2. **Validate the Reference:** Client validation normalizes `github.com` / `owner/repo` inputs and rejects profile-only or malformed URLs; the backend `parseGithubUrl()` re-validates on `POST /api/analyze`.
3. **Retrieve Metadata & Key Files (`lib/github.ts`):** `@octokit/rest` fetches repository info, language bytes, README (truncated to `15,000` chars), the recursive default-branch tree (filtered of `node_modules/`, `.git/`, `dist/`, `build/`, capped at `1,000` paths), and up to `16` root config manifests (`package.json`, `tsconfig.json`, `Cargo.toml`, `pyproject.toml`, `Dockerfile`, etc., truncated to `5,000` chars each).
4. **Build Prompt Snapshot (`lib/parser.ts`):** `generatePrompt()` serializes metadata, top 5 languages, truncated README, tree paths, and root configuration contents into a JSON-constrained prompt.
5. **Synthesize Intelligence Report (`lib/gemini.ts`):** `@google/genai` (default `gemini-2.5-flash`) generates the structured `ReportContent` JSON with multi-key rate-limit cooldown rotation and Groq (`GROQ_API_KEY`) fallback.
6. **Persist & Verify Report (`lib/db.ts`):** Saves the report to Vercel KV with read-after-write verification (or `.repolens-data/` + shared `globalThis` cache on non-serverless Node hosts). If remote KV is unavailable on stateless serverless hosts, `/api/analyze` returns `{ info, report }` directly so the report renders inline without redirecting to a 404.
7. **Explore & Export (`/report/[id]`):** Inspect interactive sections, track onboarding files, copy prompts, and export the dossier as Markdown, JSON, or PDF.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js `16.2.11` (App Router), React `19.2.4`, TypeScript `^5`, Tailwind CSS `^4` (`@tailwindcss/typography`), Framer Motion, Lucide React, Sonner, `next-themes`, `@designcodeio/threeui` (shared CSS) |
| **Visualization & Content** | Mermaid `^11.16.0`, `react-markdown` |
| **Backend & API** | Next.js Route Handlers (`app/api/analyze/route.ts`, Node.js runtime with JSON & `text/event-stream` SSE responses) |
| **External Integrations** | GitHub REST API (`@octokit/rest`), Google Gemini AI (`@google/genai`), Groq Chat Completions API (fallback) |
| **Persistence & Infrastructure** | Vercel KV / Upstash Redis (`@vercel/kv`), local `.repolens-data/` JSON store on non-serverless hosts, browser `localStorage` for history & reading progress |

---

## Architecture

Full runtime contracts and persistence details are documented in [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

```mermaid
flowchart LR
  User["User Browser (/report)"] -->|"POST /api/analyze (JSON or SSE)"| Frontend["Next.js Frontend"]
  Frontend -->|"Request"| API["Analysis API (app/api/analyze)"]
  API -->|"Check/Save Cache"| DB["Persistence (lib/db.ts: Vercel KV / .repolens-data)"]
  API -->|"Metadata, Tree, Configs"| GitHub["GitHub Integration (lib/github.ts)"]
  GitHub -->|"RepoData Snapshot"| Parser["Repository Parser (lib/parser.ts)"]
  Parser -->|"Structured JSON Prompt"| AI["Gemini AI + Groq Fallback (lib/gemini.ts)"]
  AI -->|"ReportContent"| API
  DB -->|"Verified ID -> /report/[id] or inline fallback"| Report["Generated Report Dashboard"]
```

---

## Project Structure

```text
repolens-ai/
├── app/
│   ├── api/analyze/route.ts       # Analysis API route (JSON + SSE stream modes)
│   ├── fonts/                     # Local Onest & Geist Mono variable fonts (.woff2)
│   ├── report/
│   │   ├── page.tsx               # SSR workspace & live pipeline entrypoint
│   │   └── [id]/
│   │       ├── page.tsx           # Persisted report SSR dossier page
│   │       └── not-found.tsx      # Recovery view for missing/expired report IDs
│   ├── globals.css                # Editorial theme tokens & typography rules
│   ├── layout.tsx                 # Root layout, local fonts & theme provider
│   └── page.tsx                   # Full-viewport showcase landing route (/)
├── components/
│   ├── blendy/                    # 4-slide landing showcase, CSS & slide config
│   ├── workspace/                 # Editorial workbench hero, interactive specimen & client flow
│   ├── ComplexityBadge.tsx        # 4-tier complexity assessment card
│   ├── DependencyGrid.tsx         # Filterable dependency inventory
│   ├── ExportMenu.tsx             # Share link, Markdown, JSON & print PDF actions
│   ├── HealthScore.tsx            # Animated 0–100 hygiene gauge
│   ├── InterviewQuestions.tsx     # Expandable interview prompt cards
│   ├── LearningPath.tsx           # Persistent reading checklist
│   ├── MarkdownViewer.tsx         # Formatted architecture spec & raw copy
│   ├── MermaidViewer.tsx          # Strict-mode Mermaid graph with zoom & expand modal
│   ├── RepoCard.tsx               # Repository metadata & star/fork/issue strip
│   ├── RepoInput.tsx              # Validated GitHub URL / owner/repo input
│   ├── ReportDashboard.tsx        # Main report layout & scroll-spy navigation
│   └── StructureExplorer.tsx      # Collapsible tree & top entry files list
├── docs/
│   ├── ARCHITECTURE.md            # System architecture & data contracts
│   ├── ENVIRONMENT.md             # Environment variable & persistence guide
│   └── screenshots/               # Directory for captured application screenshots
├── lib/
│   ├── db.ts                      # Vercel KV + non-serverless disk persistence
│   ├── gemini.ts                  # Gemini key rotation & Groq fallback engine
│   ├── github.ts                  # Octokit repository fetcher & URL parser
│   ├── parser.ts                  # Context truncation & prompt builder
│   ├── recentReports.ts           # Browser localStorage recent-report store
│   └── types.ts                   # Shared TypeScript interfaces
├── public/blendy/                 # Transparent WebP assets for landing slides
├── .env.example                   # Environment template with placeholders
├── CHANGELOG.md                   # Verified repository change log
├── CONTRIBUTING.md                # Development & PR guidelines
├── SECURITY.md                    # Vulnerability reporting & security notes
└── package.json                   # Dependencies and npm scripts
```

---

## Getting Started

### Prerequisites

- **Node.js 20+** and **npm**
- A **Google Gemini API key** (`GEMINI_API_KEY`)
- A **GitHub Personal Access Token** (`GITHUB_TOKEN`) — recommended to avoid unauthenticated GitHub REST rate limits (`60 req/hr`) and required for private repositories

### Setup

```bash
git clone https://github.com/chiragdebugs/repolens-ai.git
cd repolens-ai
npm install
cp .env.example .env.local
```

Add your keys inside `.env.local`, then start the development server. Never commit `.env.local`.

---

## Environment Variables

All environment variables are read exclusively on the server. See [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md) and [`.env.example`](./.env.example) for details.

| Variable | Required | Default | Description |
|---|---|---|---|
| `GITHUB_TOKEN` | Recommended (Required for private repos) | — | GitHub PAT for higher REST API rate limits and private repository access (`repo` scope). |
| `GEMINI_API_KEY` | Required (unless `GEMINI_API_KEYS` or `GROQ_API_KEY` set) | — | Google Gemini API key or comma-separated keys for automatic rotation. |
| `GEMINI_API_KEYS` | Optional | — | Alternative key pool variable checked ahead of `GEMINI_API_KEY`. |
| `GEMINI_MODEL` | Optional | `gemini-2.5-flash` | Overrides the primary Gemini model tried first. |
| `GROQ_API_KEY` | Optional | — | Groq API key used automatically if all Gemini attempts fail. |
| `KV_REST_API_URL` | Required for shared `/report/[id]` links on Vercel | — | Vercel KV / Upstash Redis REST URL. |
| `KV_REST_API_TOKEN` | Required for shared `/report/[id]` links on Vercel | — | Vercel KV / Upstash Redis REST token. |

---

## Running Locally

All commands map directly to [`package.json`](./package.json):

```bash
npm run dev        # Start development server at http://localhost:3000
npm run build      # Create optimized Next.js production build
npm run start      # Start production server after building
npm run typecheck  # Run TypeScript check (tsc --noEmit)
npm run lint       # Run ESLint across the repository
```

---

## Deployment

RepoLens AI runs on **Vercel** or any self-hosted **Node.js 20+** runtime (`app/api/analyze/route.ts` sets `maxDuration = 60` for Vercel Functions):

1. Connect the repository in Vercel or your Node host.
2. Configure `GEMINI_API_KEY`, `GITHUB_TOKEN`, and optional `GROQ_API_KEY` / `GEMINI_MODEL` in deployment environment variables.
3. For persistent, shareable `/report/[id]` URLs in serverless production (Vercel), provision **Vercel KV / Upstash Redis** and set `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
   - Note: Without active KV credentials in a serverless multi-instance deployment, `POST /api/analyze` falls back to returning report data inline instead of issuing `/report/[id]` links across unshared instances.

---

## Limitations

- **Snapshot Analysis Only:** Inspects repository metadata, language stats, README excerpts (up to 15,000 chars), filtered tree paths (up to 1,000), and up to 16 common root manifest files—it does not download or read full application source code files.
- **Monorepo Subpackage Manifests:** Configuration files nested inside subpackages outside the root directory are represented via tree structure and README context rather than full manifest contents.
- **Serverless Permalink Dependency:** Shareable `/report/[id]` URLs in multi-instance production depend on healthy Vercel KV / Upstash Redis configuration.
- **No Automated Test Suite Configured:** Currently verified via TypeScript (`tsc --noEmit`), ESLint (`eslint`), Next.js production builds, and manual end-to-end checks.
- **Provider Model Deprecations:** Secondary model fallbacks inside `lib/gemini.ts` (`gemini-2.5-flash-lite`, `gemini-1.5-flash`, `llama-3.3-70b-versatile`) may return `404` on current provider APIs if the primary `gemini-2.5-flash` model encounters transient `503` availability spikes.

---

## Future Improvements *(Planned)*

- Automated unit and end-to-end test suite covering URL parsing, persistence fallback, and report rendering
- Updated AI model fallback matrix matching current Google GenAI and Groq model IDs
- Nested workspace manifest inspection for monorepos (`apps/*/package.json`, `packages/*/package.json`)
- Multi-repository comparison views and user-authenticated GitHub OAuth sessions

---

## Contributing

Contributions are welcome. Please review [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md) before opening a pull request.

---

## License

No `LICENSE` file is currently present in this repository. Please check with the maintainer (`@chiragdebugs`) before redistributing or deploying modified versions, and add an explicit `LICENSE` file once licensing terms are chosen.
