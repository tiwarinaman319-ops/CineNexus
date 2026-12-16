import { NextResponse } from "next/server";
import { resolvePosterForTitle } from "@/app/lib/liveMediaFallback";
import { withCoalescedCache } from "@/app/lib/requestCache";

const POSTER_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const POSTER_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400",
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title")?.trim() || "";
  const rawType = searchParams.get("type")?.trim() || "movie";
  const mediaType: "movie" | "tv" | "anime" =
    rawType === "tv" || rawType === "anime" ? rawType : "movie";

  if (!title || title.length > 140) {
    return NextResponse.json({ posterUrl: null }, { status: 400 });
  }

  try {
    const cacheKey = `poster:${mediaType}:${title.toLowerCase()}`;
    const posterUrl = await withCoalescedCache(cacheKey, POSTER_CACHE_TTL_MS, () =>
      resolvePosterForTitle(title, mediaType)
    );
    return NextResponse.json({ posterUrl }, { headers: POSTER_CACHE_HEADERS });
  } catch {
    return NextResponse.json({ posterUrl: null }, { status: 500 });
  }
}
