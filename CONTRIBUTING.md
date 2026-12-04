# Contributing to RepoLens AI

Thank you for considering contributing to **RepoLens AI**. This guide documents the local development workflow, repository conventions, and verification expectations based on the actual project setup.

## Development Setup

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/chiragdebugs/repolens-ai.git
   cd repolens-ai
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env.local` and configure required credentials (see [docs/ENVIRONMENT.md](./docs/ENVIRONMENT.md)):
   ```bash
   cp .env.example .env.local
   ```
4. Start the local development server:
   ```bash
   npm run dev
   ```

## Branch Naming

Use clear, scoped branch names from `main`:

- `feat/<short-description>` — new functionality
- `fix/<short-description>` — bug fixes
- `docs/<short-description>` — documentation updates
- `chore/<short-description>` — maintenance, dependencies, or tooling

## Code Conventions

- **Framework:** Next.js 16 App Router (`app/`), React 19, TypeScript (`strict: true`), Tailwind CSS v4.
- **Fonts & Assets:** Fonts load locally via `next/font/local` (`app/fonts/`) so builds do not require external font CDNs. Static images under `public/blendy/` back the root landing page (`/`).
- **Client / Server Separation:** Keep external API SDKs (`@octokit/rest`, `@google/genai`, `@vercel/kv`) strictly inside server modules (`lib/` and `app/api/`). Never import server secrets into client components.
- **Data Integrity:** Surface real values returned by GitHub and the AI pipeline. Never fall back to synthetic repository statistics or mock analysis results on error.
- **No Secret Leakage:** Never commit `.env.local` or print tokens in server/client logs.

## Verification Before Opening a Pull Request

Run all static and build checks locally before pushing your branch:

```bash
npm run typecheck
npm run lint
npm run build
```

When modifying `/api/analyze`, persistence (`lib/db.ts`), or report views (`/report`, `/report/[id]`), also test against a real public GitHub repository locally and confirm:
- Valid repositories complete analysis and resolve `/report/[id]` with HTTP 200 (or inline fallback when remote KV is unavailable on serverless hosts).
- Invalid or inaccessible repositories surface actionable feedback without redirecting to a 404 page.

## Pull Request Process

1. Keep pull requests focused on a single concern.
2. Summarize what changed, why it was needed, and how it was verified locally.
3. Update `README.md` or `docs/` if your change alters API contracts, environment variables, or architecture.

