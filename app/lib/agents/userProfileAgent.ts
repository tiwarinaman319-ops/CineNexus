import { COMPREHENSIVE_GLOBAL_CATALOG } from "@/app/lib/tmdb";

export interface SavedMediaEntry {
  animeId: string;
  title: string;
  boardCategory?: string;
  addedAt?: string;
}

export interface UserTasteProfile {
  userId: string;
  totalWatchlist: number;
  totalBoards: number;
  topGenres: string[];
  preferredCategories: string[];
  suggestedMatchmakerWeights: {
    pacing: number;
    action: number;
    romance: number;
    tone: number;
    intellect: number;
  };
  personaLabel: string;
}

/**
 * User Profile Agent:
 * Aggregates a user's saved watchlist and curated boards to infer genre preferences,
 * regional cinema affinity, and suggested Matchmaker weights.
 */
export function runUserProfileAgent(params: {
  userId?: string;
  watchlist?: SavedMediaEntry[];
  boards?: SavedMediaEntry[];
}): UserTasteProfile {
  const userId = params.userId || "guest";
  const watchlist = Array.isArray(params.watchlist) ? params.watchlist : [];
  const boards = Array.isArray(params.boards) ? params.boards : [];
  const combined = [...watchlist, ...boards];

  const genreCounts = new Map<string, number>();
  const categoryCounts = new Map<string, number>();

  for (const entry of combined) {
    const catalogMatch = COMPREHENSIVE_GLOBAL_CATALOG.find(
      (item) =>
        String(item.id) === String(entry.animeId) ||
        item.title.toLowerCase() === entry.title.toLowerCase()
    );
    if (catalogMatch) {
      catalogMatch.genres.forEach((g) => genreCounts.set(g, (genreCounts.get(g) || 0) + 1));
      categoryCounts.set(
        catalogMatch.category,
        (categoryCounts.get(catalogMatch.category) || 0) + 1
      );
    } else if (entry.boardCategory) {
      categoryCounts.set(entry.boardCategory, (categoryCounts.get(entry.boardCategory) || 0) + 1);
    }
  }

  const topGenres = [...genreCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([g]) => g);

  const preferredCategories = [...categoryCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([c]) => c);

  const hasAction = topGenres.some((g) => /action|thriller|sci-fi/i.test(g));
  const hasRomance = topGenres.some((g) => /romance|comedy/i.test(g));
  const hasMystery = topGenres.some((g) => /mystery|sci-fi|crime/i.test(g));

  let personaLabel = "Balanced Cinephile";
  if (hasMystery && !hasRomance) personaLabel = "Mind-Bending Strategist";
  else if (hasAction) personaLabel = "High-Octane Spectacle Seeker";
  else if (hasRomance) personaLabel = "Character & Emotion Enthusiast";

  return {
    userId,
    totalWatchlist: watchlist.length,
    totalBoards: boards.length,
    topGenres: topGenres.length > 0 ? topGenres : ["Action", "Sci-Fi", "Drama"],
    preferredCategories: preferredCategories.length > 0 ? preferredCategories : ["american", "japanese"],
    suggestedMatchmakerWeights: {
      pacing: hasAction ? 80 : 60,
      action: hasAction ? 85 : 50,
      romance: hasRomance ? 75 : 30,
      tone: hasMystery ? 80 : 55,
      intellect: hasMystery ? 88 : 65,
    },
    personaLabel,
  };
}
