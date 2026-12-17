export type MediaKind = "anime" | "movie" | "tv";

export type FeedbackSignal =
  | { type: "search_click"; query: string; title: string; mediaType?: MediaKind }
  | {
      type: "result_feedback";
      query: string;
      title: string;
      vote: "up" | "down";
      mediaType?: MediaKind;
    }
  | { type: "search_query"; query: string; mediaType?: MediaKind }
  | { type: "server_success"; serverId: string }
  | { type: "genre_engage"; genres: string[] };

interface WeightedEntry {
  score: number;
  updatedAt: number;
}

interface QueryAffinityBucket {
  titles: Map<string, WeightedEntry>;
  updatedAt: number;
}

interface LearningStore {
  version: number;
  queryAffinity: Map<string, QueryAffinityBucket>;
  titleScores: Map<string, WeightedEntry>;
  queryCounts: Map<string, WeightedEntry>;
  serverScores: Map<string, WeightedEntry>;
  genreScores: Map<string, WeightedEntry>;
  hydrated: boolean;
  lastPersistAt: number;
}

const MAX_QUERY_KEYS = 500;
const MAX_TITLES_PER_QUERY = 30;
const MAX_GLOBAL_TITLES = 800;
const MAX_QUERY_COUNTS = 500;
const MAX_SERVER_KEYS = 200;
const MAX_GENRE_KEYS = 100;

const ENTRY_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const PERSIST_THROTTLE_MS = 5_000;

interface NodeFsLike {
  existsSync: (p: string) => boolean;
  readFileSync: (p: string, enc: "utf8") => string;
  writeFileSync: (p: string, data: string, enc: "utf8") => void;
}
interface NodeOsLike {
  tmpdir: () => string;
}
interface NodePathLike {
  join: (...parts: string[]) => string;
}

function getServerPersistence(): { fs: NodeFsLike; persistPath: string } | null {
  if (typeof window !== "undefined" || typeof process === "undefined") return null;
  const getBuiltin = (process as unknown as { getBuiltinModule?: (id: string) => unknown })
    .getBuiltinModule;
  if (typeof getBuiltin !== "function") return null;
  const fsMod = getBuiltin("node:fs") as NodeFsLike | undefined;
  const osMod = getBuiltin("node:os") as NodeOsLike | undefined;
  const pathMod = getBuiltin("node:path") as NodePathLike | undefined;
  if (!fsMod || !osMod || !pathMod) return null;
  return {
    fs: fsMod,
    persistPath: pathMod.join(osMod.tmpdir(), "cinenexus-learning-loop.json"),
  };
}

const MIN_AFFINITY_SCORE = -30;
const MAX_AFFINITY_SCORE = 40;
const MIN_GLOBAL_TITLE_SCORE = -20;
const MAX_GLOBAL_TITLE_SCORE = 30;

const STOP_TOKENS = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "of",
  "in",
  "to",
  "for",
  "with",
  "movie",
  "movies",
  "film",
  "films",
  "anime",
  "animes",
  "series",
  "show",
  "shows",
  "best",
  "top",
  "good",
  "recommend",
  "suggest",
]);

const globalForLearning = globalThis as typeof globalThis & {
  __cinenexusLearningStore?: LearningStore;
};

function createEmptyStore(): LearningStore {
  return {
    version: 1,
    queryAffinity: new Map(),
    titleScores: new Map(),
    queryCounts: new Map(),
    serverScores: new Map(),
    genreScores: new Map(),
    hydrated: false,
    lastPersistAt: 0,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function extractMeaningfulTokens(query: string): string[] {
  return normalizeText(query)
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_TOKENS.has(t))
    .slice(0, 8);
}

function pruneMap<T extends { updatedAt: number }>(
  map: Map<string, T>,
  maxKeys: number,
  now: number
): void {
  for (const [key, entry] of map.entries()) {
    if (now - entry.updatedAt > ENTRY_TTL_MS) {
      map.delete(key);
    }
  }
  while (map.size > maxKeys) {
    const oldestKey = map.keys().next().value;
    if (oldestKey === undefined) break;
    map.delete(oldestKey);
  }
}

function touchWeightedMap(
  map: Map<string, WeightedEntry>,
  key: string,
  delta: number,
  maxKeys: number,
  minScore: number,
  maxScore: number,
  now: number
): void {
  if (!key) return;
  const existing = map.get(key);
  const base =
    existing && now - existing.updatedAt <= ENTRY_TTL_MS ? existing.score : 0;
  // Re-insert to maintain LRU order
  if (existing) {
    map.delete(key);
  }
  map.set(key, {
    score: clamp(base + delta, minScore, maxScore),
    updatedAt: now,
  });
  pruneMap(map, maxKeys, now);
}

function getFreshScore(
  map: Map<string, WeightedEntry>,
  key: string,
  now: number
): number {
  const entry = map.get(key);
  if (!entry) return 0;
  if (now - entry.updatedAt > ENTRY_TTL_MS) {
    map.delete(key);
    return 0;
  }
  return entry.score;
}

interface SerializedLearningState {
  version: number;
  queryAffinity: Array<[string, { updatedAt: number; titles: Array<[string, WeightedEntry]> }]>;
  titleScores: Array<[string, WeightedEntry]>;
  queryCounts: Array<[string, WeightedEntry]>;
  serverScores: Array<[string, WeightedEntry]>;
  genreScores: Array<[string, WeightedEntry]>;
}

function hydrateStore(store: LearningStore): void {
  if (store.hydrated) return;
  store.hydrated = true;

  try {
    const persistence = getServerPersistence();
    if (!persistence || !persistence.fs.existsSync(persistence.persistPath)) return;
    const raw = persistence.fs.readFileSync(persistence.persistPath, "utf8");
    if (!raw || raw.length > 512_000) return;

    const parsed = JSON.parse(raw) as Partial<SerializedLearningState>;
    const now = Date.now();

    if (typeof parsed.version === "number" && parsed.version > 0) {
      store.version = parsed.version;
    }

    if (Array.isArray(parsed.queryAffinity)) {
      for (const [q, bucket] of parsed.queryAffinity.slice(-MAX_QUERY_KEYS)) {
        if (typeof q !== "string" || !bucket || !Array.isArray(bucket.titles)) continue;
        if (now - (bucket.updatedAt || 0) > ENTRY_TTL_MS) continue;
        const titles = new Map<string, WeightedEntry>();
        for (const [title, entry] of bucket.titles.slice(-MAX_TITLES_PER_QUERY)) {
          if (
            typeof title === "string" &&
            entry &&
            typeof entry.score === "number" &&
            typeof entry.updatedAt === "number" &&
            now - entry.updatedAt <= ENTRY_TTL_MS
          ) {
            titles.set(title, {
              score: clamp(entry.score, MIN_AFFINITY_SCORE, MAX_AFFINITY_SCORE),
              updatedAt: entry.updatedAt,
            });
          }
        }
        if (titles.size > 0) {
          store.queryAffinity.set(q, { titles, updatedAt: bucket.updatedAt });
        }
      }
    }

    const restoreWeighted = (
      source: unknown,
      target: Map<string, WeightedEntry>,
      maxKeys: number,
      minScore: number,
      maxScore: number
    ) => {
      if (!Array.isArray(source)) return;
      for (const pair of source.slice(-maxKeys)) {
        if (!Array.isArray(pair) || pair.length !== 2) continue;
        const [key, entry] = pair as [unknown, WeightedEntry];
        if (
          typeof key === "string" &&
          entry &&
          typeof entry.score === "number" &&
          typeof entry.updatedAt === "number" &&
          now - entry.updatedAt <= ENTRY_TTL_MS
        ) {
          target.set(key, {
            score: clamp(entry.score, minScore, maxScore),
            updatedAt: entry.updatedAt,
          });
        }
      }
    };

    restoreWeighted(
      parsed.titleScores,
      store.titleScores,
      MAX_GLOBAL_TITLES,
      MIN_GLOBAL_TITLE_SCORE,
      MAX_GLOBAL_TITLE_SCORE
    );
    restoreWeighted(parsed.queryCounts, store.queryCounts, MAX_QUERY_COUNTS, 0, 1000);
    restoreWeighted(parsed.serverScores, store.serverScores, MAX_SERVER_KEYS, 0, 500);
    restoreWeighted(parsed.genreScores, store.genreScores, MAX_GENRE_KEYS, 0, 500);
  } catch {
    // Persistence is best-effort; ignore corrupt or inaccessible tmp files
  }
}

function persistStore(store: LearningStore, force = false): void {
  const now = Date.now();
  if (!force && now - store.lastPersistAt < PERSIST_THROTTLE_MS) {
    return;
  }
  store.lastPersistAt = now;

  try {
    const persistence = getServerPersistence();
    if (!persistence) return;
    const payload: SerializedLearningState = {
      version: store.version,
      queryAffinity: Array.from(store.queryAffinity.entries()).map(([q, bucket]) => [
        q,
        {
          updatedAt: bucket.updatedAt,
          titles: Array.from(bucket.titles.entries()),
        },
      ]),
      titleScores: Array.from(store.titleScores.entries()),
      queryCounts: Array.from(store.queryCounts.entries()),
      serverScores: Array.from(store.serverScores.entries()),
      genreScores: Array.from(store.genreScores.entries()),
    };
    persistence.fs.writeFileSync(persistence.persistPath, JSON.stringify(payload), "utf8");
  } catch {
    // Ignore read-only filesystem errors in serverless/edge environments
  }
}

function getStore(): LearningStore {
  if (!globalForLearning.__cinenexusLearningStore) {
    globalForLearning.__cinenexusLearningStore = createEmptyStore();
  }
  const store = globalForLearning.__cinenexusLearningStore;
  hydrateStore(store);
  return store;
}

function applyQueryTitleDelta(
  store: LearningStore,
  query: string,
  title: string,
  delta: number,
  now: number
): void {
  const q = normalizeText(query);
  const t = normalizeText(title);
  if (!q || !t) return;

  let bucket = store.queryAffinity.get(q);
  if (bucket && now - bucket.updatedAt > ENTRY_TTL_MS) {
    store.queryAffinity.delete(q);
    bucket = undefined;
  }
  if (!bucket) {
    bucket = { titles: new Map<string, WeightedEntry>(), updatedAt: now };
  } else {
    store.queryAffinity.delete(q);
  }
  bucket.updatedAt = now;
  store.queryAffinity.set(q, bucket);

  touchWeightedMap(
    bucket.titles,
    t,
    delta,
    MAX_TITLES_PER_QUERY,
    MIN_AFFINITY_SCORE,
    MAX_AFFINITY_SCORE,
    now
  );
  pruneMap(store.queryAffinity, MAX_QUERY_KEYS, now);
}

/**
 * Self-Learning Feedback Loop:
 * Captures anonymized interaction signals (search clicks, thumbs up/down feedback,
 * repeat queries, working servers, genre engagement) in a bounded LRU+TTL store
 * so search & recommendation rankings visibly improve over time without unbounded growth.
 */
export function recordFeedbackSignal(signal: FeedbackSignal): void {
  const store = getStore();
  const now = Date.now();

  if (signal.type === "search_click") {
    const q = normalizeText(signal.query);
    const t = normalizeText(signal.title);
    if (!q || !t) return;

    applyQueryTitleDelta(store, q, t, 3, now);
    for (const token of extractMeaningfulTokens(q)) {
      if (token !== q) {
        applyQueryTitleDelta(store, token, t, 1, now);
      }
    }
    touchWeightedMap(
      store.titleScores,
      t,
      1.5,
      MAX_GLOBAL_TITLES,
      MIN_GLOBAL_TITLE_SCORE,
      MAX_GLOBAL_TITLE_SCORE,
      now
    );
    store.version += 1;
    persistStore(store);
  } else if (signal.type === "result_feedback") {
    const q = normalizeText(signal.query);
    const t = normalizeText(signal.title);
    if (!t) return;

    const queryDelta = signal.vote === "up" ? 6 : -8;
    const tokenDelta = signal.vote === "up" ? 2 : -3;
    const globalDelta = signal.vote === "up" ? 4 : -4;

    if (q) {
      applyQueryTitleDelta(store, q, t, queryDelta, now);
      for (const token of extractMeaningfulTokens(q)) {
        if (token !== q) {
          applyQueryTitleDelta(store, token, t, tokenDelta, now);
        }
      }
    }
    touchWeightedMap(
      store.titleScores,
      t,
      globalDelta,
      MAX_GLOBAL_TITLES,
      MIN_GLOBAL_TITLE_SCORE,
      MAX_GLOBAL_TITLE_SCORE,
      now
    );
    store.version += 1;
    persistStore(store);
  } else if (signal.type === "search_query") {
    const q = normalizeText(signal.query);
    if (q.length < 2) return;
    touchWeightedMap(store.queryCounts, q, 1, MAX_QUERY_COUNTS, 0, 1000, now);
    persistStore(store);
  } else if (signal.type === "server_success") {
    const serverId = signal.serverId.trim();
    if (!serverId) return;
    touchWeightedMap(store.serverScores, serverId, 1, MAX_SERVER_KEYS, 0, 500, now);
    store.version += 1;
    persistStore(store);
  } else if (signal.type === "genre_engage") {
    signal.genres.slice(0, 6).forEach((g) => {
      const normalized = normalizeText(g);
      if (normalized) {
        touchWeightedMap(store.genreScores, normalized, 1, MAX_GENRE_KEYS, 0, 500, now);
      }
    });
    store.version += 1;
    persistStore(store);
  }
}

export function recordSearchQuery(query: string, mediaType?: MediaKind): void {
  recordFeedbackSignal({ type: "search_query", query, mediaType });
}

export function getLearningVersion(): number {
  return getStore().version;
}

/**
 * Computes a bounded ranking adjustment for a candidate title given the search query
 * and optional candidate genres, combining exact query affinity, token-level affinity,
 * global thumbs-up/down consensus, repeat-query reinforcement, and learned genre affinity.
 */
export function getSearchBoost(
  query: string,
  title: string,
  genres?: string[]
): number {
  const store = getStore();
  const now = Date.now();
  const q = normalizeText(query);
  const t = normalizeText(title);
  if (!t) return 0;

  let boost = 0;

  // 1. Exact query -> title affinity (scaled up for repeat queries)
  if (q) {
    const exactBucket = store.queryAffinity.get(q);
    if (exactBucket && now - exactBucket.updatedAt <= ENTRY_TTL_MS) {
      const exactScore = getFreshScore(exactBucket.titles, t, now);
      if (exactScore !== 0) {
        const repeatCount = getFreshScore(store.queryCounts, q, now);
        const repeatMultiplier = repeatCount >= 3 ? 1.2 : 1;
        boost += clamp(exactScore * 1.6 * repeatMultiplier, -25, 25);
      }
    }

    // 2. Token-level affinity for related/rephrased queries
    let tokenBoost = 0;
    for (const token of extractMeaningfulTokens(q)) {
      if (token === q) continue;
      const tokenBucket = store.queryAffinity.get(token);
      if (tokenBucket && now - tokenBucket.updatedAt <= ENTRY_TTL_MS) {
        tokenBoost += getFreshScore(tokenBucket.titles, t, now) * 0.5;
      }
    }
    boost += clamp(tokenBoost, -8, 8);
  }

  // 3. Global title quality/feedback consensus (thumbs up/down + clicks)
  const globalTitleScore = getFreshScore(store.titleScores, t, now);
  if (globalTitleScore !== 0) {
    boost += clamp(globalTitleScore * 0.8, -12, 12);
  }

  // 4. Learned genre engagement tie-breaker
  if (genres && genres.length > 0) {
    let genreBonus = 0;
    for (const g of genres.slice(0, 4)) {
      const gScore = getFreshScore(store.genreScores, normalizeText(g), now);
      if (gScore > 0) {
        genreBonus += Math.min(1.5, gScore * 0.15);
      }
    }
    boost += Math.min(4, genreBonus);
  }

  return Math.round(clamp(boost, -35, 40) * 10) / 10;
}

export function getServerScore(serverId: string): number {
  const store = getStore();
  return getFreshScore(store.serverScores, serverId, Date.now());
}

export function getLearningSnapshot() {
  const store = getStore();
  const now = Date.now();
  pruneMap(store.queryAffinity, MAX_QUERY_KEYS, now);
  pruneMap(store.titleScores, MAX_GLOBAL_TITLES, now);
  pruneMap(store.queryCounts, MAX_QUERY_COUNTS, now);
  pruneMap(store.serverScores, MAX_SERVER_KEYS, now);
  pruneMap(store.genreScores, MAX_GENRE_KEYS, now);

  return {
    version: store.version,
    learnedQueries: store.queryAffinity.size,
    trackedTitles: store.titleScores.size,
    topTitles: [...store.titleScores.entries()]
      .sort((a, b) => b[1].score - a[1].score)
      .slice(0, 8)
      .map(([title, entry]) => ({ title, score: entry.score })),
    topRepeatedQueries: [...store.queryCounts.entries()]
      .sort((a, b) => b[1].score - a[1].score)
      .slice(0, 6)
      .map(([query, entry]) => ({ query, count: entry.score })),
    topServers: [...store.serverScores.entries()]
      .sort((a, b) => b[1].score - a[1].score)
      .slice(0, 6)
      .map(([serverId, entry]) => ({ serverId, score: entry.score })),
    topGenres: [...store.genreScores.entries()]
      .sort((a, b) => b[1].score - a[1].score)
      .slice(0, 6)
      .map(([genre, entry]) => ({ genre, score: entry.score })),
  };
}
