# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **RepoLens AI**, please report it responsibly without opening a public GitHub issue containing exploit details.

Preferred reporting channels:
- **GitHub Private Vulnerability Reporting:** Use the repository's **Security -> Advisories -> Report a vulnerability** workflow on GitHub if enabled.
- **Maintainer Contact:** Contact the repository owner (`@chiragdebugs`) directly via GitHub if private advisories are not enabled on the fork/repository.

When submitting a report, please include:
- A clear description of the vulnerability and potential impact.
- Exact steps or a minimal proof of concept to reproduce the issue.
- Affected files, routes, or dependency versions.

## Security Design & Practices in RepoLens AI

- **Server-Only Secrets:** `GITHUB_TOKEN`, `GEMINI_API_KEY` / `GEMINI_API_KEYS`, `GROQ_API_KEY`, and `KV_REST_API_URL` / `KV_REST_API_TOKEN` are accessed only in server-side modules (`lib/github.ts`, `lib/gemini.ts`, `lib/db.ts`, `app/api/analyze/route.ts`).
- **Diagram Rendering:** `MermaidViewer` initializes Mermaid with `securityLevel: "strict"` so generated diagrams cannot execute inline scripts or unsafe click bindings.
- **Safe Logging:** Rate-limit cooldown logs truncate Gemini API keys to the trailing 4 characters (`...xxxx`) and never record full tokens or secrets.
- **Scope Limitations:** Only metadata, README excerpts, filtered tree paths, and root configuration manifests are transmitted for analysis; full source trees are never cloned or cached on disk.

