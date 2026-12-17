import { searchAnime } from "@/app/lib/anilist";
import { searchGlobalMedia } from "@/app/lib/tmdb";
import { searchLiveMoviesAndSeries } from "@/app/lib/liveMediaFallback";
import { getSearchBoost } from "@/app/lib/agents/learningLoop";
import { parseQueryIntent, ParsedSearchIntent } from "@/app/lib/agents/queryIntentParser";
import { runSearchRecommender, RecommendationItem } from "@/app/lib/agents/searchRecommender";
import { computeVectorSimilarity } from "@/app/lib/agents/fuzzyMatcher";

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
}

/**
 * Movie Search Agent:
 * Queries AniList and TMDB/Global catalogs in parallel, normalizes results,
 * and ranks exact/prefix matches above rating-sorted matches.
 */
export async function runMovieSearchAgent(query: string, limit = 8): Promise<{
  query: string;
  total: number;
  results: InstantSearchResult[];
  intent: ParsedSearchIntent;
  recommendations: RecommendationItem[];
}> {
  const q = query.trim();
  const intent = parseQueryIntent(q);

  if (!q) {
    return { query: q, total: 0, results: [], intent, recommendations: [] };
  }

  const shouldRecommend =
    intent.isRecommendation ||
    intent.themes.length > 0 ||
    intent.genres.length > 0 ||
    intent.keywords.length >= 3;

  const searchTerm = intent.cleanSearchTerm || q;

  const [animeResults, globalResults, liveFallbackResults, recommendations] = await Promise.all([
    searchAnime(searchTerm).catch(() => []),
    searchGlobalMedia(searchTerm).catch(() => []),
    searchLiveMoviesAndSeries(searchTerm).catch(() => []),
    shouldRecommend ? runSearchRecommender(intent).catch(() => []) : Promise.resolve([]),
  ]);

  const formattedResults: InstantSearchResult[] = [];

  if (Array.isArray(animeResults)) {
    (animeResults as AniListSearchItem[]).slice(0, 5).forEach((item) => {
      const title = item.title?.english || item.title?.romaji || "Unknown Anime";
      formattedResults.push({
        id: item.id,
        title,
        originalTitle: item.title?.romaji && item.title.romaji !== title ? item.title.romaji : undefined,
        type: "anime",
        category: "Japanese Anime",
        year: item.seasonYear || item.startDate?.year || "Anime",
        rating: item.averageScore ? Number((item.averageScore / 10).toFixed(1)) : 8.0,
        posterImage: item.coverImage?.large || item.coverImage?.medium || "",
        backdropImage: item.bannerImage || undefined,
        overview: item.description ? item.description.replace(/<[^>]*>/g, "").slice(0, 140) + "..." : "",
        href: `/anime/${item.id}`,
      });
    });
  }

  if (Array.isArray(globalResults)) {
    (globalResults as GlobalSearchItem[]).slice(0, 6).forEach((item) => {
      formattedResults.push({
        id: item.id,
        title: item.title,
        originalTitle: item.originalTitle !== item.title ? item.originalTitle : undefined,
        type: item.mediaType === "tv" ? "tv" : "movie",
        category: item.countryName || item.category || "International",
        year: item.releaseYear || "2024",
        rating: item.rating || 8.2,
        posterImage: item.posterImage || "",
        backdropImage: item.backdropImage || undefined,
        overview: item.overview ? item.overview.slice(0, 140) + "..." : "",
        href: `/media/${item.id}`,
      });
    });
  }

  // Merge unblocked live iTunes + TVMaze results if not already present
  const seenTitles = new Set(formattedResults.map((r) => r.title.toLowerCase()));
  for (const liveItem of liveFallbackResults) {
    if (!seenTitles.has(liveItem.title.toLowerCase())) {
      seenTitles.add(liveItem.title.toLowerCase());
      formattedResults.push(liveItem);
    }
  }

  const lowerQ = (intent.cleanSearchTerm || q).toLowerCase();
  formattedResults.sort((a, b) => {
    const aLower = a.title.toLowerCase();
    const bLower = b.title.toLowerCase();
    if (aLower === lowerQ && bLower !== lowerQ) return -1;
    if (aLower !== lowerQ && bLower === lowerQ) return 1;
    if (aLower.startsWith(lowerQ) && !bLower.startsWith(lowerQ)) return -1;
    if (!aLower.startsWith(lowerQ) && bLower.startsWith(lowerQ)) return 1;
    const aSim = computeVectorSimilarity(lowerQ, a.title) * 15;
    const bSim = computeVectorSimilarity(lowerQ, b.title) * 15;
    const aScore = (a.rating || 0) + aSim + getSearchBoost(q, a.title);
    const bScore = (b.rating || 0) + bSim + getSearchBoost(q, b.title);
    return bScore - aScore;
  });

  // Fuzzy fallback: if exact search returned few/no results (e.g. typos),
  // predict closest vectored titles via recommender.
  let finalRecommendations = recommendations;
  if (formattedResults.length < 2 && finalRecommendations.length === 0) {
    finalRecommendations = await runSearchRecommender(intent).catch(() => []);
  }

  return {
    query: q,
    total: formattedResults.length,
    results: formattedResults.slice(0, limit),
    intent,
    recommendations: finalRecommendations,
  };
}
