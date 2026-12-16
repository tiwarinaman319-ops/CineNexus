export type FeedbackSignal =
  | { type: "search_click"; query: string; title: string }
  | { type: "server_success"; serverId: string }
  | { type: "genre_engage"; genres: string[] };

const MAX_KEYS = 500;
const queryAffinity = new Map<string, Map<string, number>>();
const serverScores = new Map<string, number>();
const genreScores = new Map<string, number>();

function bumpMap(map: Map<string, number>, key: string, delta = 1) {
  if (!key) return;
  if (!map.has(key) && map.size >= MAX_KEYS) {
    const firstKey = map.keys().next().value;
    if (firstKey !== undefined) map.delete(firstKey);
  }
  map.set(key, (map.get(key) || 0) + delta);
}

/**
 * Self-Learning Feedback Loop:
 * Captures anonymized interaction signals (search clicks, working servers, genre engagement)
 * so agents continuously refine search ranking and server prioritization.
 */
export function recordFeedbackSignal(signal: FeedbackSignal): void {
  if (signal.type === "search_click") {
    const q = signal.query.toLowerCase().trim();
    const title = signal.title.toLowerCase().trim();
    if (!q || !title) return;

    let titleMap = queryAffinity.get(q);
    if (!titleMap) {
      if (queryAffinity.size >= MAX_KEYS) {
        const firstKey = queryAffinity.keys().next().value;
        if (firstKey !== undefined) queryAffinity.delete(firstKey);
      }
      titleMap = new Map<string, number>();
      queryAffinity.set(q, titleMap);
    }
    bumpMap(titleMap, title, 1);
  } else if (signal.type === "server_success") {
    bumpMap(serverScores, signal.serverId.trim(), 1);
  } else if (signal.type === "genre_engage") {
    signal.genres.slice(0, 6).forEach((g) => {
      bumpMap(genreScores, g.toLowerCase().trim(), 1);
    });
  }
}

export function getSearchBoost(query: string, title: string): number {
  const q = query.toLowerCase().trim();
  const t = title.toLowerCase().trim();
  const titleMap = queryAffinity.get(q);
  if (!titleMap) return 0;
  return Math.min(25, (titleMap.get(t) || 0) * 5);
}

export function getServerScore(serverId: string): number {
  return serverScores.get(serverId) || 0;
}

export function getLearningSnapshot() {
  return {
    learnedQueries: queryAffinity.size,
    topServers: [...serverScores.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([serverId, score]) => ({ serverId, score })),
    topGenres: [...genreScores.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([genre, score]) => ({ genre, score })),
  };
}
