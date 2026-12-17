import { NextResponse } from "next/server";
import { withCoalescedCache } from "@/app/lib/requestCache";
import { computeVectorSimilarity } from "@/app/lib/agents/fuzzyMatcher";

function slugToTitle(slug: string): string {
  // e.g. "2867356962868579120-one-piece-1999" -> "one piece 1999"
  return slug
    .replace(/^\d+-/, "")
    .replace(/-\d{4}$/, "")
    .replace(/-/g, " ")
    .trim();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQuery = (searchParams.get("q") || "").trim().slice(0, 120);
  const mediaType = (searchParams.get("type") || "movie").toLowerCase();

  if (!rawQuery) {
    return NextResponse.json(
      { url: "https://cinejoy.art/" },
      { headers: { "Cache-Control": "public, s-maxage=3600" } }
    );
  }

  const fallbackUrl = `https://cinejoy.art/search?q=${encodeURIComponent(rawQuery)}`;

  const resolvedUrl = await withCoalescedCache(
    `cinejoy-resolve:${mediaType}:${rawQuery.toLowerCase()}`,
    3600_000,
    async () => {
      try {
        const res = await fetch(fallbackUrl, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          },
          signal: AbortSignal.timeout(4500),
        });
        if (!res.ok) return fallbackUrl;
        const html = await res.text();
        const matches = html.match(/\/title\/[a-zA-Z0-9_-]+/g);
        if (!matches || matches.length === 0) return fallbackUrl;

        const uniquePaths = Array.from(new Set(matches)).slice(0, 15);
        let bestPath = uniquePaths[0];
        let bestScore = -1;

        for (const path of uniquePaths) {
          const slug = path.replace(/^\/title\//, "");
          const candidateTitle = slugToTitle(slug);
          let score = computeVectorSimilarity(rawQuery, candidateTitle);

          // Prefer main series over spin-off movies when anime/tv is requested
          if (
            (mediaType === "anime" || mediaType === "tv") &&
            /\b(film|movie|special|fan letter)\b/i.test(candidateTitle)
          ) {
            score -= 0.2;
          }
          // Prefer 1999 animated One Piece over 2023 live-action when anime is requested
          if (
            mediaType === "anime" &&
            rawQuery.toLowerCase().includes("one piece") &&
            slug.endsWith("-1999")
          ) {
            score += 0.35;
          }

          if (score > bestScore) {
            bestScore = score;
            bestPath = path;
          }
        }

        return `https://cinejoy.art${bestPath}`;
      } catch {
        return fallbackUrl;
      }
    }
  );

  return NextResponse.json(
    { url: resolvedUrl },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
