# Environment Configuration

RepoLens AI reads all configuration from server-side environment variables. Copy `.env.example` to `.env.local` for local development. **Never commit `.env.local` or share live secrets.**

## Variables Reference

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `GITHUB_TOKEN` | Recommended (Required for private repos) | — | GitHub Personal Access Token passed to `@octokit/rest`. Increases rate limits above the unauthenticated 60 req/hr limit and grants read access to private repositories (`repo` scope). |
| `GEMINI_API_KEY` | Yes (unless `GEMINI_API_KEYS` or `GROQ_API_KEY` is set) | — | One or more comma-separated Google AI Studio API keys used by `@google/genai` for rate-limit rotation. |
| `GEMINI_API_KEYS` | No | — | Alternative key list variable checked ahead of `GEMINI_API_KEY`. |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Overrides the primary Gemini model tried first in `lib/gemini.ts`. |
| `GROQ_API_KEY` | No | — | Fallback Groq API key (`llama-3.3-70b-versatile`) invoked automatically if Gemini attempts fail. |
| `KV_REST_API_URL` | Required for shared `/report/[id]` links on Vercel | — | Vercel KV / Upstash REST endpoint used by `@vercel/kv`. |
| `KV_REST_API_TOKEN` | Required for shared `/report/[id]` links on Vercel | — | Vercel KV / Upstash REST authentication token. |

## Persistence Behavior Without KV

- **Local / Self-Hosted Node (`npm run dev` / `npm run start`):** When `KV_REST_API_URL` and `KV_REST_API_TOKEN` are unset or unreachable, reports persist cleanly in `.repolens-data/` and shared `globalThis` memory so `/report/[id]` links continue to resolve across restarts.
- **Serverless Production (Vercel):** If Vercel KV is unconfigured or fails a read-after-write check, `POST /api/analyze` automatically returns `{ info, report }` inline so the UI renders the full dossier on `/report?url=...` without navigating to a 404. To enable shareable `/report/[id]` permalinks in serverless production, provision an active Vercel KV / Upstash Redis database and verify both `KV_REST_API_URL` and `KV_REST_API_TOKEN`.

