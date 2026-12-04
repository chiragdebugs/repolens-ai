import { NextResponse } from "next/server";
import { parseGithubUrl, fetchRepoData } from "@/lib/github";
import { generatePrompt } from "@/lib/parser";
import { generateArchitectureReport } from "@/lib/gemini";
import { getCachedReportId, getReportById, saveReport, generateShortId } from "@/lib/db";

export const maxDuration = 60; // Allow Vercel functions to run for 60 seconds

type AnalysisStageId = "validate" | "fetch" | "synthesize" | "persist";

function formatApiError(error: unknown): { message: string; status: number } {
  let errorMessage =
    error instanceof Error
      ? error.message
      : "An unexpected error occurred during analysis.";

  // Parse nested JSON strings thrown by @google/genai
  if (errorMessage.includes("{") && errorMessage.includes("}")) {
    try {
      const parsedError = JSON.parse(errorMessage);
      if (parsedError?.error?.message) {
        errorMessage = parsedError.error.message;
      }
    } catch {
      // Not valid JSON, keep original message
    }
  }

  const statusCode = (error as { status?: number })?.status;

  if (statusCode === 404 || errorMessage === "Not Found") {
    return {
      message:
        "Repository not found or inaccessible. Check the owner/repository spelling, or set a valid GITHUB_TOKEN in environment variables if the repository is private.",
      status: 404,
    };
  }

  if (
    statusCode === 403 &&
    /rate limit|secondary rate limit|abuse/i.test(errorMessage)
  ) {
    return {
      message:
        "GitHub API rate limit reached. Add or verify GITHUB_TOKEN in your environment variables, or wait briefly before retrying.",
      status: 429,
    };
  }

  if (
    statusCode === 401 ||
    (statusCode === 403 && /bad credentials|forbidden|private/i.test(errorMessage))
  ) {
    return {
      message:
        "GitHub authentication failed or access was denied. Verify GITHUB_TOKEN has read access to this repository.",
      status: statusCode,
    };
  }

  if (
    errorMessage.includes("429") ||
    errorMessage.includes("RESOURCE_EXHAUSTED") ||
    errorMessage.includes("quota")
  ) {
    return {
      message:
        "AI rate limit exceeded. You can add additional Gemini API keys (comma-separated in GEMINI_API_KEY) or set GROQ_API_KEY in your environment.",
      status: 429,
    };
  }

  if (
    statusCode === 400 ||
    /Invalid URL|Only GitHub URLs|GitHub profile URL|valid GitHub/i.test(
      errorMessage
    )
  ) {
    return { message: errorMessage, status: 400 };
  }

  return {
    message: errorMessage,
    status: statusCode && statusCode >= 400 && statusCode < 600 ? statusCode : 500,
  };
}

export async function POST(req: Request) {
  const wantsStream =
    req.headers.get("accept")?.includes("text/event-stream") ?? false;

  let body: { url?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const url = body.url;

  if (!wantsStream) {
    try {
      if (!url) {
        return NextResponse.json({ error: "URL is required" }, { status: 400 });
      }

      const parsed = await parseGithubUrl(url);
      if (!parsed) {
        return NextResponse.json({ error: "Invalid GitHub URL" }, { status: 400 });
      }

      const { owner, repo } = parsed;

      const cachedId = await getCachedReportId(owner, repo);
      if (cachedId) {
        const verifiedCached = await getReportById(cachedId);
        if (verifiedCached) {
          console.log(`[Cache Hit] Serving ${owner}/${repo} from Cache (${cachedId})`);
          return NextResponse.json({ id: cachedId });
        }
      }

      console.log(`[Cache Miss] Fetching ${owner}/${repo} from GitHub and analyzing with AI engine...`);

      const repoData = await fetchRepoData(owner, repo);
      const prompt = generatePrompt(repoData);
      const report = await generateArchitectureReport(prompt);

      if (!report || !report.summary) {
        return NextResponse.json(
          { error: "AI analysis returned an incomplete report. Please try again." },
          { status: 502 }
        );
      }

      const newId = generateShortId();
      const saved = await saveReport(newId, owner, repo, {
        info: repoData.info,
        report,
      });

      const verifiedSaved = saved ? await getReportById(newId) : null;

      if (verifiedSaved) {
        return NextResponse.json({ id: newId });
      }

      // Fallback only if persistence could not be verified: return report payload directly
      return NextResponse.json({
        info: repoData.info,
        report,
      });
    } catch (error: unknown) {
      console.error("Analysis API Error:", error);
      const formatted = formatApiError(error);
      return NextResponse.json(
        { error: formatted.message },
        { status: formatted.status }
      );
    }
  }

  // Streaming SSE progress mode: reports real backend stage transitions
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let currentStage: AnalysisStageId = "validate";
      let closed = false;

      const send = (payload: Record<string, unknown>) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
          );
        } catch {
          closed = true;
        }
      };

      const finish = () => {
        if (closed) return;
        closed = true;
        try {
          controller.close();
        } catch {
          // ignore already-closed controller
        }
      };

      try {
        if (!url) {
          send({
            type: "error",
            stage: "validate",
            status: 400,
            error: "Repository URL is required.",
          });
          finish();
          return;
        }

        currentStage = "validate";
        send({ type: "stage", stage: "validate", status: "active" });

        const parsed = await parseGithubUrl(url);
        if (!parsed) {
          send({
            type: "error",
            stage: "validate",
            status: 400,
            error: "Invalid GitHub URL.",
          });
          finish();
          return;
        }

        const { owner, repo } = parsed;
        send({
          type: "stage",
          stage: "validate",
          status: "completed",
          meta: { owner, repo },
        });

        // Check verified cache hit before hitting GitHub/AI
        const cachedId = await getCachedReportId(owner, repo);
        if (cachedId) {
          const verifiedCached = await getReportById(cachedId);
          if (verifiedCached) {
            console.log(`[Cache Hit] Serving ${owner}/${repo} from Cache (${cachedId})`);
            send({ type: "stage", stage: "fetch", status: "completed", cached: true });
            send({ type: "stage", stage: "synthesize", status: "completed", cached: true });
            send({ type: "stage", stage: "persist", status: "completed", cached: true });
            send({ type: "complete", id: cachedId, cached: true });
            finish();
            return;
          }
        }

        currentStage = "fetch";
        send({ type: "stage", stage: "fetch", status: "active" });
        const repoData = await fetchRepoData(owner, repo);
        send({
          type: "stage",
          stage: "fetch",
          status: "completed",
          meta: {
            owner: repoData.info.owner,
            repo: repoData.info.repo,
            language: repoData.info.language,
            stars: repoData.info.stars,
            defaultBranch: repoData.info.defaultBranch,
            configCount: Object.keys(repoData.configFiles).length,
          },
        });

        currentStage = "synthesize";
        send({ type: "stage", stage: "synthesize", status: "active" });
        const prompt = generatePrompt(repoData);
        const report = await generateArchitectureReport(prompt);

        if (!report || !report.summary) {
          send({
            type: "error",
            stage: "synthesize",
            status: 502,
            error: "AI engine returned an incomplete report. Please retry.",
          });
          finish();
          return;
        }
        send({ type: "stage", stage: "synthesize", status: "completed" });

        currentStage = "persist";
        send({ type: "stage", stage: "persist", status: "active" });
        const newId = generateShortId();
        const saved = await saveReport(newId, owner, repo, {
          info: repoData.info,
          report,
        });
        const verifiedSaved = saved ? await getReportById(newId) : null;

        send({ type: "stage", stage: "persist", status: "completed" });

        if (verifiedSaved) {
          send({ type: "complete", id: newId });
        } else {
          send({
            type: "complete",
            info: repoData.info,
            report,
          });
        }
        finish();
      } catch (error: unknown) {
        console.error("Analysis API Stream Error:", error);
        const formatted = formatApiError(error);
        send({
          type: "error",
          stage: currentStage,
          status: formatted.status,
          error: formatted.message,
        });
        finish();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
