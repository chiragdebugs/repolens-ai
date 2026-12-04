import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { kv } from "@vercel/kv";
import { ReportContent, RepoInfo } from "./types";

export interface ReportData {
  id: string;
  info: RepoInfo;
  report: ReportContent;
  createdAt: string;
}

const isKVSettingsAvailable =
  !!process.env.KV_REST_API_URL && !!process.env.KV_REST_API_TOKEN;

// Ephemeral serverless hosts (e.g. Vercel lambdas) must not rely on local disk or process memory
// as a cross-request source of truth in production.
const isEphemeralServerlessProd =
  process.env.VERCEL === "1" || process.env.AWS_LAMBDA_FUNCTION_NAME !== undefined;

const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const LOCAL_PERSISTENT_DIR = path.join(process.cwd(), ".repolens-data");
const LEGACY_TMP_DIR = path.join(os.tmpdir(), "repolens-reports");

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const globalForDb = globalThis as typeof globalThis & {
  __repolensReportStore?: Map<string, ReportData>;
  __repolensRepoCache?: Map<string, CacheEntry<{ id: string }>>;
};

const memoryReportStore =
  globalForDb.__repolensReportStore ?? new Map<string, ReportData>();
const memoryRepoCache =
  globalForDb.__repolensRepoCache ?? new Map<string, CacheEntry<{ id: string }>>();

globalForDb.__repolensReportStore = memoryReportStore;
globalForDb.__repolensRepoCache = memoryRepoCache;

function sanitizeSegment(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9._-]/g, "_");
}

function getReportFilePath(dir: string, id: string): string {
  return path.join(dir, `report-${sanitizeSegment(id)}.json`);
}

function getRepoIndexFilePath(dir: string, owner: string, repo: string): string {
  return path.join(
    dir,
    `index-${sanitizeSegment(owner)}__${sanitizeSegment(repo)}.json`
  );
}

async function readReportFromDir(dir: string, id: string): Promise<ReportData | null> {
  try {
    const raw = await fs.readFile(getReportFilePath(dir, id), "utf-8");
    const parsed = JSON.parse(raw) as ReportData;
    if (parsed?.id && parsed?.info && parsed?.report) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function writeReportToLocalStore(reportData: ReportData): Promise<boolean> {
  if (isEphemeralServerlessProd) return false;
  try {
    await fs.mkdir(LOCAL_PERSISTENT_DIR, { recursive: true });
    await fs.writeFile(
      getReportFilePath(LOCAL_PERSISTENT_DIR, reportData.id),
      JSON.stringify(reportData),
      "utf-8"
    );
    return true;
  } catch (e) {
    console.warn(`Failed to write report ${reportData.id} to local store:`, e);
    return false;
  }
}

async function writeRepoIndexToLocalStore(
  owner: string,
  repo: string,
  id: string
): Promise<void> {
  if (isEphemeralServerlessProd) return;
  try {
    await fs.mkdir(LOCAL_PERSISTENT_DIR, { recursive: true });
    const payload: CacheEntry<{ id: string }> = {
      value: { id },
      expiresAt: Date.now() + CACHE_TTL_MS,
    };
    await fs.writeFile(
      getRepoIndexFilePath(LOCAL_PERSISTENT_DIR, owner, repo),
      JSON.stringify(payload),
      "utf-8"
    );
  } catch (e) {
    console.warn(`Failed to write repo index ${owner}/${repo} to local store:`, e);
  }
}

async function readRepoIndexFromDir(
  dir: string,
  owner: string,
  repo: string
): Promise<string | null> {
  try {
    const raw = await fs.readFile(getRepoIndexFilePath(dir, owner, repo), "utf-8");
    const parsed = JSON.parse(raw) as CacheEntry<{ id: string }>;
    if (parsed?.value?.id && parsed.expiresAt > Date.now()) {
      return parsed.value.id;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Generate a short, non-sequential unique ID (e.g. 'f7e9d12')
 */
export function generateShortId(): string {
  return Math.random().toString(36).substring(2, 9);
}

/**
 * Get a report by its unique ID.
 * Prefers remote Vercel KV when configured & reachable; on non-serverless hosts falls back
 * to durable project storage (.repolens-data).
 */
export async function getReportById(id: string): Promise<ReportData | null> {
  if (!id) return null;

  // 1. Check remote Vercel KV first when available
  if (isKVSettingsAvailable) {
    try {
      const data = await kv.get(`report:${id}`);
      if (data) {
        const typed = data as ReportData;
        memoryReportStore.set(id, typed);
        return typed;
      }
    } catch (e) {
      console.warn(`Failed to fetch report ${id} from KV:`, e);
    }
  }

  // On ephemeral serverless production, do not trust unshared local memory or tmp
  if (isEphemeralServerlessProd) {
    return null;
  }

  // 2. Check shared in-process store (same Node server instance)
  const mem = memoryReportStore.get(id);
  if (mem) {
    return mem;
  }

  // 3. Check persistent project data directory (.repolens-data) + legacy tmp migration
  const localData =
    (await readReportFromDir(LOCAL_PERSISTENT_DIR, id)) ??
    (await readReportFromDir(LEGACY_TMP_DIR, id));
  if (localData) {
    memoryReportStore.set(id, localData);
    return localData;
  }

  return null;
}

/**
 * Save a report persistently.
 * Returns ReportData only when durably persisted in KV (always required on ephemeral serverless)
 * or in local persistent storage on non-serverless Node hosts; otherwise returns null so the
 * caller renders inline instead of redirecting to a 404.
 */
export async function saveReport(
  id: string,
  owner: string,
  repo: string,
  data: Omit<ReportData, "id" | "createdAt">
): Promise<ReportData | null> {
  const reportData: ReportData = {
    ...data,
    id,
    createdAt: new Date().toISOString(),
  };

  const cacheKey = `repolens:analysis:${owner.toLowerCase()}:${repo.toLowerCase()}`;

  let savedToKV = false;
  if (isKVSettingsAvailable) {
    try {
      await kv.set(`report:${id}`, reportData);
      await kv.set(cacheKey, { id }, { ex: 604800 });
      // Confirm read-after-write on KV before certifying remote durability
      const readBack = await kv.get(`report:${id}`);
      savedToKV = Boolean(readBack);
    } catch (e) {
      console.warn(`Failed to persist report ${id} to KV:`, e);
      savedToKV = false;
    }
  }

  if (savedToKV) {
    memoryReportStore.set(id, reportData);
    memoryRepoCache.set(cacheKey, {
      value: { id },
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return reportData;
  }

  // In multi-instance serverless production without healthy KV, decline ID redirect
  if (isEphemeralServerlessProd) {
    return null;
  }

  // Self-hosted / single-host Node persistence fallback (.repolens-data)
  const savedLocally = await writeReportToLocalStore(reportData);
  if (savedLocally) {
    await writeRepoIndexToLocalStore(owner, repo, id);
    memoryReportStore.set(id, reportData);
    memoryRepoCache.set(cacheKey, {
      value: { id },
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return reportData;
  }

  return null;
}

/**
 * Check if a repo was recently analyzed and verify its target report still resolves.
 */
export async function getCachedReportId(
  owner: string,
  repo: string
): Promise<string | null> {
  const cacheKey = `repolens:analysis:${owner.toLowerCase()}:${repo.toLowerCase()}`;

  // 1. Check remote Vercel KV cache first
  if (isKVSettingsAvailable) {
    try {
      const cached = await kv.get<{ id: string }>(cacheKey);
      if (cached?.id) {
        const existing = await getReportById(cached.id);
        if (existing) {
          memoryRepoCache.set(cacheKey, {
            value: { id: existing.id },
            expiresAt: Date.now() + CACHE_TTL_MS,
          });
          return existing.id;
        }
      }
    } catch (e) {
      console.warn(`Failed to read cache for ${owner}/${repo} from KV:`, e);
    }
  }

  if (isEphemeralServerlessProd) {
    return null;
  }

  // 2. Check shared in-process cache
  const memoryCached = memoryRepoCache.get(cacheKey);
  if (memoryCached && memoryCached.expiresAt > Date.now()) {
    const existing = await getReportById(memoryCached.value.id);
    if (existing) return existing.id;
    memoryRepoCache.delete(cacheKey);
  }

  // 3. Check persistent project data directory + legacy tmp
  const localId =
    (await readRepoIndexFromDir(LOCAL_PERSISTENT_DIR, owner, repo)) ??
    (await readRepoIndexFromDir(LEGACY_TMP_DIR, owner, repo));
  if (localId) {
    const existing = await getReportById(localId);
    if (existing) {
      memoryRepoCache.set(cacheKey, {
        value: { id: existing.id },
        expiresAt: Date.now() + CACHE_TTL_MS,
      });
      return existing.id;
    }
  }

  return null;
}
