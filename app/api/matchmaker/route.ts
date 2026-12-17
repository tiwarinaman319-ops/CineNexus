import { NextResponse } from "next/server";
import { runRecommendationAgent } from "@/app/lib/agents";
import { withCoalescedCache } from "@/app/lib/requestCache";
import { checkRateLimit, getClientIp } from "@/app/lib/rateLimit";
export type { GlobalMatchMedia } from "@/app/lib/agents";

const MATCHMAKER_CACHE_TTL_MS = 300_000;
const MATCHMAKER_RATE_LIMIT = 60;
const MATCHMAKER_WINDOW_MS = 60_000;

const clampScore = (val: unknown, fallback = 50): number => {
  const num = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, num));
};

const VALID_CATEGORIES = new Set([
  "all",
  "hollywood",
  "bollywood",
  "kdrama",
  "series",
  "animation",
  "chinese",
  "german",
]);

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`matchmaker:${ip}`, MATCHMAKER_RATE_LIMIT, MATCHMAKER_WINDOW_MS);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;

  try {
    const params = {
      pacing: clampScore(payload.pacing, 50),
      action: clampScore(payload.action, 50),
      romance: clampScore(payload.romance, 0),
      tone: clampScore(payload.tone, 50),
      intellect: clampScore(payload.intellect, 50),
      chosenOne: clampScore(payload.chosenOne, 50),
      antiHero: clampScore(payload.antiHero, 50),
      foundFamily: clampScore(payload.foundFamily, 50),
      categoryFilter:
        typeof payload.categoryFilter === "string" && VALID_CATEGORIES.has(payload.categoryFilter)
          ? payload.categoryFilter
          : "all",
      searchKeyword: typeof payload.searchKeyword === "string" ? payload.searchKeyword.slice(0, 120) : "",
    };

    const cacheKey = `matchmaker:${params.categoryFilter}:${params.pacing}:${params.action}:${params.romance}:${params.tone}:${params.intellect}:${params.chosenOne}:${params.antiHero}:${params.foundFamily}:${params.searchKeyword.toLowerCase()}`;
    const { totalCandidates, results } = await withCoalescedCache(
      cacheKey,
      MATCHMAKER_CACHE_TTL_MS,
      async () => runRecommendationAgent(params)
    );

    return NextResponse.json({
      success: true,
      agent: "recommendation-agent",
      totalCandidates,
      results,
    });
  } catch (error: unknown) {
    console.error("Matchmaker API error:", error);
    return NextResponse.json({ error: "Failed to score matchmaker" }, { status: 500 });
  }
}
