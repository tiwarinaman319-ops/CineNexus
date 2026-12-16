const MAX_CACHE_ENTRIES = 500;

interface CacheEntry {
  value: unknown;
  expiresAt: number;
}

interface RequestCacheStore {
  cache: Map<string, CacheEntry>;
  inFlight: Map<string, Promise<unknown>>;
}

const globalForCache = globalThis as typeof globalThis & {
  __cinenexusRequestCache?: RequestCacheStore;
};

const store: RequestCacheStore =
  globalForCache.__cinenexusRequestCache ??
  (globalForCache.__cinenexusRequestCache = {
    cache: new Map<string, CacheEntry>(),
    inFlight: new Map<string, Promise<unknown>>(),
  });

function getCachedValue<T>(key: string): { hit: true; value: T } | { hit: false } {
  const entry = store.cache.get(key);
  if (!entry) {
    return { hit: false };
  }
  if (entry.expiresAt <= Date.now()) {
    store.cache.delete(key);
    return { hit: false };
  }
  return { hit: true, value: entry.value as T };
}

function setCachedValue(key: string, value: unknown, ttlMs: number): void {
  if (ttlMs <= 0) return;

  if (store.cache.has(key)) {
    store.cache.delete(key);
  }

  while (store.cache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = store.cache.keys().next().value;
    if (oldestKey === undefined) break;
    store.cache.delete(oldestKey);
  }

  store.cache.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

/**
 * Coalesces concurrent identical requests (single-flight) and caches
 * resolved values in a bounded-size (max 500 entries, FIFO eviction) TTL cache.
 */
export async function withCoalescedCache<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const cached = getCachedValue<T>(key);
  if (cached.hit) {
    return cached.value;
  }

  const existing = store.inFlight.get(key);
  if (existing) {
    return existing as Promise<T>;
  }

  const promise = Promise.resolve()
    .then(fetcher)
    .then((result) => {
      setCachedValue(key, result, ttlMs);
      return result;
    })
    .finally(() => {
      if (store.inFlight.get(key) === promise) {
        store.inFlight.delete(key);
      }
    });

  store.inFlight.set(key, promise);
  return promise;
}
