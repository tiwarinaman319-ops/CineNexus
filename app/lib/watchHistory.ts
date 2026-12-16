export interface WatchHistoryItem {
  href: string;
  title: string;
  image: string;
  mediaType: "movie" | "tv" | "anime";
  season?: number;
  episode?: number;
  watchedAt: string;
}

const HISTORY_KEY = "cinenexus_history";
const HISTORY_EVENT = "cinenexus-history-updated";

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
    const existing = getWatchHistory().filter((entry) => entry.href !== item.href);
    const updated: WatchHistoryItem[] = [
      { ...item, watchedAt: new Date().toISOString() },
      ...existing,
    ].slice(0, 12);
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
