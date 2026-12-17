import { NextResponse } from "next/server";
import { runMovieSearchAgent } from "@/app/lib/agents";
import { withCoalescedCache } from "@/app/lib/requestCache";
export type {
  InstantSearchResult,
  ParsedSearchIntent,
  RecommendationItem,
} from "@/app/lib/agents";

const SEARCH_CACHE_TTL_MS = 120_000;
const SEARCH_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQuery = searchParams.get("q")?.trim() || "";

  if (!rawQuery) {
    return NextResponse.json(
      { results: [], recommendations: [], intent: null },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
    );
  }

  if (rawQuery.length > 120) {
    return NextResponse.json(
      { error: "Search query must be 120 characters or fewer", results: [], recommendations: [], intent: null },
      { status: 400 }
    );
  }

  try {
    const cacheKey = `search:${rawQuery.toLowerCase()}`;
    const data = await withCoalescedCache(cacheKey, SEARCH_CACHE_TTL_MS, () =>
      runMovieSearchAgent(rawQuery, 8)
    );
    return NextResponse.json(data, { headers: SEARCH_CACHE_HEADERS });
  } catch (error) {
    console.error("Instant search API error:", error);
    return NextResponse.json(
      { query: rawQuery, total: 0, results: [], recommendations: [], intent: null },
      { status: 500 }
    );
  }
}
