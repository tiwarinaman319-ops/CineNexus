const MAX_STORE_ENTRIES = 10_000;

interface RateLimitEntry {
  timestamps: number[];
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

function evictStaleOrOldest(now: number): void {
  for (const [key, entry] of rateLimitStore) {
    const cutoff = now - entry.windowMs;
    const latest = entry.timestamps[entry.timestamps.length - 1];
    if (latest === undefined || latest <= cutoff) {
      rateLimitStore.delete(key);
    }
    if (rateLimitStore.size < MAX_STORE_ENTRIES) {
      return;
    }
  }

  while (rateLimitStore.size >= MAX_STORE_ENTRIES) {
    const oldestKey = rateLimitStore.keys().next().value;
    if (oldestKey === undefined) break;
    rateLimitStore.delete(oldestKey);
  }
}

/**
 * Bounded-memory sliding-window rate limiter.
 * Caps the in-memory store to MAX_STORE_ENTRIES (10,000) to prevent unbounded memory growth.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const safeLimit = Math.max(1, Math.floor(limit));
  const safeWindowMs = Math.max(1000, Math.floor(windowMs));
  const cutoff = now - safeWindowMs;

  const existing = rateLimitStore.get(key);
  const recent = existing
    ? existing.timestamps.filter((ts) => ts > cutoff)
    : [];

  if (recent.length >= safeLimit) {
    const oldestInWindow = recent[0];
    const resetAt = oldestInWindow + safeWindowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));

    // Refresh insertion order for LRU behavior
    rateLimitStore.delete(key);
    rateLimitStore.set(key, { timestamps: recent, windowMs: safeWindowMs });

    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
      resetAt,
    };
  }

  recent.push(now);

  if (existing) {
    rateLimitStore.delete(key);
  } else if (rateLimitStore.size >= MAX_STORE_ENTRIES) {
    evictStaleOrOldest(now);
  }

  rateLimitStore.set(key, { timestamps: recent, windowMs: safeWindowMs });

  return {
    allowed: true,
    remaining: safeLimit - recent.length,
    retryAfterSeconds: 0,
    resetAt: now + safeWindowMs,
  };
}

/**
 * Extracts a bounded client IP identifier from standard proxy headers.
 */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp.slice(0, 64);
    }
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp.slice(0, 64);
  }

  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) {
    return cfIp.slice(0, 64);
  }

  return "unknown";
}
