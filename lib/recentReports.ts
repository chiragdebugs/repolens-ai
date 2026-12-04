export interface RecentReportEntry {
  id?: string;
  owner: string;
  repo: string;
  url: string;
  description?: string | null;
  language: string | null;
  healthScore: number;
  complexityLevel: string;
  viewedAt: string;
}

const STORAGE_KEY = "repolens:recent-reports";
const MAX_ENTRIES = 6;
const EMPTY_RECENT: RecentReportEntry[] = [];

let cachedRaw: string | null | undefined = undefined;
let cachedParsed: RecentReportEntry[] = EMPTY_RECENT;
const listeners = new Set<() => void>();

export function subscribeRecentReports(callback: () => void): () => void {
  listeners.add(callback);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(callback);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedRaw = undefined;
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

export function getRecentReports(): RecentReportEntry[] {
  if (typeof window === "undefined") return EMPTY_RECENT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_RECENT;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? parsed : EMPTY_RECENT;
    return cachedParsed;
  } catch {
    return EMPTY_RECENT;
  }
}

export function getRecentReportsServerSnapshot(): RecentReportEntry[] {
  return EMPTY_RECENT;
}

export function saveRecentReport(entry: RecentReportEntry): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getRecentReports().filter(
      (item) =>
        !(
          item.owner.toLowerCase() === entry.owner.toLowerCase() &&
          item.repo.toLowerCase() === entry.repo.toLowerCase()
        )
    );
    const updated = [entry, ...existing].slice(0, MAX_ENTRIES);
    const serialized = JSON.stringify(updated);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = updated;
    listeners.forEach((cb) => cb());
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function clearRecentReports(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    cachedRaw = null;
    cachedParsed = EMPTY_RECENT;
    listeners.forEach((cb) => cb());
  } catch {
    // Ignore storage errors
  }
}
