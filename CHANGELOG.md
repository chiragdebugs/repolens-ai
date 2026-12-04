# Changelog

All notable changes verified in this repository are documented below. Unreleased items summarize audited work currently in the working tree prior to tagging/pushing.

## [Unreleased]

### Added
- Blendy-inspired 4-slide full-viewport showcase on `/` (`Explore`, `Architecture`, `Dependencies`, `Insights`) backed by transparent `.webp` assets in `public/blendy/` and local variable fonts (`app/fonts/`).
- Finance Hand–adapted warm editorial workspace hero (`components/workspace/FinanceWorkspaceHero.tsx`, `components/workspace/RepoIntelligenceSpecimen.tsx`) with interactive 3D pointer parallax, circuit traces, and integrated workspace strip on `/report`.
- Real server-driven SSE progress streaming (`Accept: text/event-stream`) on `POST /api/analyze` alongside standard JSON mode (`components/workspace/ReportWorkspaceClient.tsx`).
- Interactive collapsible repository tree (`components/StructureExplorer.tsx`), expandable interview prompts (`components/InterviewQuestions.tsx`), diagram fullscreen mode (`components/MermaidViewer.tsx`), and branded recovery route (`app/report/[id]/not-found.tsx`).
- Project documentation suite (`CONTRIBUTING.md`, `SECURITY.md`, `docs/ARCHITECTURE.md`, `docs/ENVIRONMENT.md`).

### Fixed
- Resolved `/report/[id]` 404 failures caused by unreachable Upstash KV (`ENOTFOUND`) combined with unshared module-scoped in-memory maps: shared `globalThis` stores, verified KV read-after-write on serverless hosts (falling back cleanly to inline `{ info, report }` responses when remote KV fails in production), and persisted reports to `.repolens-data/` on non-serverless hosts (`lib/db.ts`, `app/api/analyze/route.ts`).
- Hardened `MermaidViewer` from `securityLevel: "loose"` to `securityLevel: "strict"`.
- Added client/server TypeScript guards in `lib/gemini.ts` and `components/RepoInput.tsx`.

### Removed
- Removed unused legacy landing components (`Hero`, `HeroRibbons`, `Features`, `FinalCta`, `HowItWorks`, `ProductPreview`, `TrustedBy`, `ThreeUIStage`, `KageScene`), stale `hooks/useAnalyze.ts`, ad-hoc root debug scripts (`test-gemini*.js/mjs`), unused scaffold SVGs, stale `public/landing-pages/`, and unused packages (`uuid`, `@vercel/analytics`).

## Notable Prior Git History Milestones

- `f54ccb2` — Editorial UI/UX redesign pass.
- `dfabac0` — Added Gemini key rotation, model fallback list, and Groq fallback engine.
- `f7cb326` — Added Vercel KV caching for generated analysis reports and `/report/[id]` permalink route.
- `65f91fa` — Normalized Gemini rate-limit error messages.
- `da7966d` — Initial full-stack RepoLens AI architecture report & dashboard release.

