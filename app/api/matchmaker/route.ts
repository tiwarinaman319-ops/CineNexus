import { NextResponse } from "next/server";
import { runRecommendationAgent } from "@/app/lib/agents";
import { withCoalescedCache } from "@/app/lib/requestCache";
export type { GlobalMatchMedia } from "@/app/lib/agents";

const MATCHMAKER_CACHE_TTL_MS = 300_000;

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
  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const params = {
      pacing: clampScore(body.pacing, 50),
      action: clampScore(body.action, 50),
      romance: clampScore(body.romance, 0),
      tone: clampScore(body.tone, 50),
      intellect: clampScore(body.intellect, 50),
      chosenOne: clampScore(body.chosenOne, 50),
      antiHero: clampScore(body.antiHero, 50),
      foundFamily: clampScore(body.foundFamily, 50),
      categoryFilter:
        typeof body.categoryFilter === "string" && VALID_CATEGORIES.has(body.categoryFilter)
          ? body.categoryFilter
          : "all",
      searchKeyword: typeof body.searchKeyword === "string" ? body.searchKeyword.slice(0, 120) : "",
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
