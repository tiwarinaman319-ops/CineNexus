import { NextResponse } from "next/server";
import {
  runMovieSearchAgent,
  normalizeMediaTypeFilter,
  getLearningVersion,
} from "@/app/lib/agents";
import { withCoalescedCache } from "@/app/lib/requestCache";
export type {
  InstantSearchResult,
  ParsedSearchIntent,
  RecommendationItem,
  MediaTypeFilter,
} from "@/app/lib/agents";

const SEARCH_CACHE_TTL_MS = 120_000;
const SEARCH_CACHE_HEADERS = {
  "Cache-Control": "private, no-cache",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQuery = searchParams.get("q")?.trim() || "";
  const mediaType = normalizeMediaTypeFilter(
    searchParams.get("mediaType") || searchParams.get("type")
  );
  const rawLimit = Number.parseInt(searchParams.get("limit") || "8", 10);
  const limit = Number.isNaN(rawLimit)
    ? 8
    : Math.min(20, Math.max(1, rawLimit));

  if (!rawQuery) {
    return NextResponse.json(
      { mediaType, results: [], recommendations: [], intent: null },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
    );
  }

  if (rawQuery.length > 120) {
    return NextResponse.json(
      {
        error: "Search query must be 120 characters or fewer",
        mediaType,
        results: [],
        recommendations: [],
        intent: null,
      },
      { status: 400 }
    );
  }

  try {
    const learningVersion = getLearningVersion();
    const cacheKey = `search:${mediaType}:${limit}:${rawQuery.toLowerCase()}:v${learningVersion}`;
    const data = await withCoalescedCache(cacheKey, SEARCH_CACHE_TTL_MS, () =>
      runMovieSearchAgent(rawQuery, limit, { mediaType })
    );
    return NextResponse.json(data, { headers: SEARCH_CACHE_HEADERS });
  } catch (error) {
    console.error("Instant search API error:", error);
    return NextResponse.json(
      {
        query: rawQuery,
        mediaType,
        total: 0,
        results: [],
        recommendations: [],
        intent: null,
      },
      { status: 500 }
    );
  }
}
