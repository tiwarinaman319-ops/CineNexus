import { searchAnime } from "@/app/lib/anilist";
import { searchGlobalMedia } from "@/app/lib/tmdb";
import { searchLiveMoviesAndSeries } from "@/app/lib/liveMediaFallback";
import {
  getSearchBoost,
  recordSearchQuery,
} from "@/app/lib/agents/learningLoop";
import {
  parseQueryIntent,
  ParsedSearchIntent,
} from "@/app/lib/agents/queryIntentParser";
import {
  runSearchRecommender,
  RecommendationItem,
} from "@/app/lib/agents/searchRecommender";
import {
  computeVectorSimilarity,
  expandQueryAliases,
} from "@/app/lib/agents/fuzzyMatcher";

export type MediaTypeFilter = "all" | "anime" | "movie" | "tv";

export interface InstantSearchResult {
  id: string | number;
  title: string;
  originalTitle?: string;
  type: "anime" | "movie" | "tv";
  category: string;
  year: number | string;
  rating: number;
  posterImage: string;
  backdropImage?: string;
  overview: string;
  href: string;
  genres?: string[];
}

export interface SearchAgentOptions {
  mediaType?: MediaTypeFilter | "series";
}

interface AniListSearchItem {
  id: number;
  title?: { english?: string | null; romaji?: string | null };
  seasonYear?: number | null;
  startDate?: { year?: number | null };
  averageScore?: number | null;
  coverImage?: { large?: string | null; medium?: string | null };
  bannerImage?: string | null;
  description?: string | null;
  genres?: string[];
}

interface GlobalSearchItem {
  id: string | number;
  title: string;
  originalTitle?: string;
  mediaType?: "movie" | "tv";
  countryName?: string;
  category?: string;
  releaseYear?: number | string;
  rating?: number;
  posterImage?: string;
  backdropImage?: string;
  overview?: string;
  genres?: string[];
}

export function normalizeMediaTypeFilter(
  raw?: string | null
): MediaTypeFilter {
  const value = (raw || "").toLowerCase().trim();
  if (value === "anime") return "anime";
  if (value === "movie" || value === "movies" || value === "film") return "movie";
  if (value === "tv" || value === "series" || value === "show") return "tv";
  return "all";
}

/**
 * Movie Search Agent:
 * Queries AniList, TMDB/Global catalog, Live iTunes/TVMaze, and the Semantic Recommender
 * in parallel with alias/typo expansion, strict mediaType filtering, and auto-learned
 * ranking weights.
 */
export async function runMovieSearchAgent(
  query: string,
  limit = 8,
  options: SearchAgentOptions = {}
): Promise<{
  query: string;
  mediaType: MediaTypeFilter;
  total: number;
  results: InstantSearchResult[];
  intent: ParsedSearchIntent;
  recommendations: RecommendationItem[];
}> {
  const q = query.trim();
  const explicitFilter = normalizeMediaTypeFilter(options.mediaType);
  const parsedIntent = parseQueryIntent(q);

  const strictTypes: ("anime" | "movie" | "tv")[] =
    explicitFilter !== "all"
      ? [explicitFilter]
      : parsedIntent.mediaTypes;

  const intent: ParsedSearchIntent =
    explicitFilter !== "all"
      ? { ...parsedIntent, mediaTypes: [explicitFilter] }
      : parsedIntent;

  if (!q) {
    return {
      query: q,
      mediaType: explicitFilter,
      total: 0,
      results: [],
      intent,
      recommendations: [],
    };
  }

  recordSearchQuery(q, strictTypes.length === 1 ? strictTypes[0] : undefined);

  const shouldRecommend =
    intent.isRecommendation ||
    intent.themes.length > 0 ||
    intent.genres.length > 0 ||
    intent.keywords.length >= 3;

  const baseTerm = intent.cleanSearchTerm || q;
  const aliasVariants = expandQueryAliases(baseTerm);
  const primarySearchTerm = aliasVariants[1] || aliasVariants[0] || baseTerm;

  const wantAnime =
    strictTypes.length === 0 || strictTypes.includes("anime");
  const wantGlobal =
    strictTypes.length === 0 ||
    strictTypes.includes("movie") ||
    strictTypes.includes("tv");

  const [animeResults, globalResults, liveFallbackResults, recommendations] =
    await Promise.all([
      wantAnime ? searchAnime(primarySearchTerm).catch(() => []) : Promise.resolve([]),
      wantGlobal
        ? searchGlobalMedia(primarySearchTerm).catch(() => [])
        : Promise.resolve([]),
      wantGlobal
        ? searchLiveMoviesAndSeries(primarySearchTerm).catch(() => [])
        : Promise.resolve([]),
      shouldRecommend
        ? runSearchRecommender(intent).catch(() => [])
        : Promise.resolve([]),
    ]);

  const mergedMap = new Map<string, InstantSearchResult>();

  const upsertResult = (candidate: InstantSearchResult) => {
    const idStr = String(candidate.id || "");
    if (
      idStr.startsWith("wiki-") &&
      (shouldRecommend ||
        /\b(is a (film |literary |television |video game |anime )?(genre|subgenre|category|trope|concept)|refers to)\b/i.test(
          candidate.overview || ""
        ))
    ) {
      return;
    }
    if (
      strictTypes.length > 0 &&
      !strictTypes.includes(candidate.type)
    ) {
      return;
    }
    const key = `${candidate.type}:${candidate.title.toLowerCase().trim()}`;
    const existing = mergedMap.get(key);
    if (!existing) {
      mergedMap.set(key, candidate);
      return;
    }
    mergedMap.set(key, {
      ...existing,
      posterImage: existing.posterImage || candidate.posterImage,
      backdropImage: existing.backdropImage || candidate.backdropImage,
      overview:
        existing.overview.length >= candidate.overview.length
          ? existing.overview
          : candidate.overview,
      genres:
        existing.genres && existing.genres.length > 0
          ? existing.genres
          : candidate.genres,
    });
  };

  if (Array.isArray(animeResults)) {
    (animeResults as AniListSearchItem[]).slice(0, 8).forEach((item) => {
      const title = item.title?.english || item.title?.romaji || "Unknown Anime";
      upsertResult({
        id: item.id,
        title,
        originalTitle:
          item.title?.romaji && item.title.romaji !== title
            ? item.title.romaji
            : undefined,
        type: "anime",
        category: "Japanese Anime",
        year: item.seasonYear || item.startDate?.year || "Anime",
        rating: item.averageScore
          ? Number((item.averageScore / 10).toFixed(1))
          : 8.0,
        posterImage: item.coverImage?.large || item.coverImage?.medium || "",
        backdropImage: item.bannerImage || undefined,
        overview: item.description
          ? item.description.replace(/<[^>]*>/g, "").slice(0, 140) + "..."
          : "",
        href: `/anime/${item.id}`,
        genres: item.genres || ["Anime"],
      });
    });
  }

  if (Array.isArray(globalResults)) {
    (globalResults as GlobalSearchItem[]).slice(0, 10).forEach((item) => {
      const idStr = String(item.id || "");
      const overviewStr = item.overview || "";
      // Skip Wikipedia genre/concept articles (e.g. "Psychological thriller is a genre...")
      if (
        idStr.startsWith("wiki-") &&
        (shouldRecommend ||
          /\b(is a (film |literary |television |video game |anime )?(genre|subgenre|category|trope|concept)|refers to)\b/i.test(
            overviewStr
          ))
      ) {
        return;
      }
      const itemType: "movie" | "tv" = item.mediaType === "tv" ? "tv" : "movie";
      upsertResult({
        id: item.id,
        title: item.title,
        originalTitle:
          item.originalTitle !== item.title ? item.originalTitle : undefined,
        type: itemType,
        category: item.countryName || item.category || "International",
        year: item.releaseYear || "2024",
        rating: item.rating || 8.2,
        posterImage: item.posterImage || "",
        backdropImage: item.backdropImage || undefined,
        overview: overviewStr ? overviewStr.slice(0, 140) + "..." : "",
        href: `/media/${item.id}`,
        genres: item.genres || [],
      });
    });
  }

  // Merge unblocked live iTunes + TVMaze results
  for (const liveItem of liveFallbackResults) {
    upsertResult(liveItem);
  }

  // Fuzzy / mood fallback: if direct sources returned few results,
  // backfill with semantic recommender items matching the strict mediaType.
  let finalRecommendations = recommendations;
  if (mergedMap.size < 3 && finalRecommendations.length === 0) {
    finalRecommendations = await runSearchRecommender(intent).catch(() => []);
  }

  if (strictTypes.length > 0) {
    finalRecommendations = finalRecommendations.filter((rec) =>
      strictTypes.includes(rec.mediaType)
    );
  }

  if (mergedMap.size < 3 && finalRecommendations.length > 0) {
    for (const rec of finalRecommendations) {
      upsertResult({
        id: rec.id,
        title: rec.title,
        type: rec.mediaType,
        category: rec.reason || "Semantic Match",
        year: rec.year,
        rating: rec.rating,
        posterImage: rec.poster,
        overview: rec.reason,
        href: rec.href,
        genres: rec.genres,
      });
    }
  }

  const formattedResults = Array.from(mergedMap.values());
  const matchQueries = Array.from(
    new Set(
      [baseTerm, ...aliasVariants]
        .map((v) => v.toLowerCase().trim())
        .filter(Boolean)
    )
  );
  const requestedGenresLower = new Set(
    intent.genres.map((g) => g.toLowerCase())
  );

  const scoreResult = (item: InstantSearchResult): number => {
    const titleLower = item.title.toLowerCase();
    const origLower = (item.originalTitle || "").toLowerCase();
    let score = (item.rating || 7.5) * 2.5;

    let bestTextMatch = 0;
    for (const mq of matchQueries) {
      if (titleLower === mq || origLower === mq) {
        bestTextMatch = Math.max(bestTextMatch, 220);
      } else if (titleLower.startsWith(mq) || origLower.startsWith(mq)) {
        bestTextMatch = Math.max(bestTextMatch, 130);
      } else if (titleLower.includes(mq) || origLower.includes(mq)) {
        bestTextMatch = Math.max(bestTextMatch, 75);
      } else {
        const sim = Math.max(
          computeVectorSimilarity(mq, item.title),
          origLower ? computeVectorSimilarity(mq, item.originalTitle || "") : 0
        );
        bestTextMatch = Math.max(bestTextMatch, sim * 45);
      }
    }
    score += bestTextMatch;

    if (requestedGenresLower.size > 0 && item.genres) {
      for (const g of item.genres) {
        if (requestedGenresLower.has(g.toLowerCase())) {
          score += 12;
        }
      }
    }

    score += getSearchBoost(q, item.title, item.genres);
    return score;
  };

  formattedResults.sort((a, b) => scoreResult(b) - scoreResult(a));

  return {
    query: q,
    mediaType: explicitFilter,
    total: formattedResults.length,
    results: formattedResults.slice(0, limit),
    intent,
    recommendations: finalRecommendations,
  };
}
