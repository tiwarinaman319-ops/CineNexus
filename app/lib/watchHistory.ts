export interface WatchHistoryItem {
  href: string;
  title: string;
  image: string;
  mediaType: "movie" | "tv" | "anime";
  season?: number;
  episode?: number;
  progressSeconds?: number;
  durationSeconds?: number;
  watchedAt: string;
}

const HISTORY_KEY = "cinenexus_history";
const HISTORY_EVENT = "cinenexus-history-updated";

export function formatWatchTimestamp(seconds?: number): string {
  if (!seconds || !Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function getWatchHistory(): WatchHistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordWatchHistory(item: Omit<WatchHistoryItem, "watchedAt">) {
  if (typeof window === "undefined" || !item.href || !item.title) return;
  try {
    const all = getWatchHistory();
    const prev = all.find((entry) => entry.href === item.href);
    const sameEpisode =
      prev &&
      (prev.season ?? 1) === (item.season ?? 1) &&
      (prev.episode ?? 1) === (item.episode ?? 1);

    const nextProgress =
      typeof item.progressSeconds === "number"
        ? Math.floor(item.progressSeconds)
        : sameEpisode
          ? prev?.progressSeconds ?? 0
          : 0;

    const nextDuration =
      typeof item.durationSeconds === "number" && item.durationSeconds > 0
        ? Math.floor(item.durationSeconds)
        : prev?.durationSeconds ?? (item.mediaType === "movie" ? 7200 : 1440);

    const existing = all.filter((entry) => entry.href !== item.href);
    const updated: WatchHistoryItem[] = [
      {
        ...item,
        progressSeconds: nextProgress,
        durationSeconds: nextDuration,
        watchedAt: new Date().toISOString(),
      },
      ...existing,
    ].slice(0, 24);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(HISTORY_EVENT));
  } catch {
    // ignore storage quota errors
  }
}

export function removeWatchHistoryItem(href: string) {
  if (typeof window === "undefined") return;
  try {
    const updated = getWatchHistory().filter((entry) => entry.href !== href);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(HISTORY_EVENT));
  } catch {
    // ignore
  }
}

export function clearWatchHistory() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(HISTORY_KEY);
    window.dispatchEvent(new Event(HISTORY_EVENT));
  } catch {
    // ignore
  }
}
