export const dynamic = 'force-dynamic';

import { searchAnime } from "../lib/anilist";
import { searchGlobalMedia } from "../lib/tmdb";
import {
  parseQueryIntent,
  runSearchRecommender,
  RecommendationItem,
  expandQueryAliases,
  getSearchBoost,
  recordSearchQuery,
} from "../lib/agents";
import AnimeGrid from "../components/AnimeGrid";
import Link from "next/link";
import AdvancedFilterConsole from "../components/AdvancedFilterConsole";
import LiveSearch from "../components/LiveSearch";
import {
  ArrowLeft,
  Sparkles,
  Star,
  Play,
  Globe,
  Film,
  Compass,
  Clapperboard,
  ExternalLink,
  Tv,
  CheckCircle2
} from "lucide-react";

const UNIFIED_SEARCH_CHIPS = [
  // Anime & Nostalgic Childhood Cartoons
  { label: "Doraemon", q: "Doraemon" },
  { label: "Shin-chan", q: "Shin-chan" },
  { label: "Dragon Ball Z", q: "Dragon Ball Z" },
  { label: "Naruto", q: "Naruto" },
  { label: "One Piece", q: "One Piece" },
  { label: "Attack on Titan", q: "Attack on Titan" },
  { label: "Solo Leveling", q: "Solo Leveling" },
  { label: "Demon Slayer", q: "Demon Slayer" },
  // Worldwide Global Cinema & Series
  { label: "🇺🇸 Oppenheimer", q: "Oppenheimer" },
  { label: "🇨🇳 The Untamed", q: "The Untamed" },
  { label: "🇩🇪 Dark", q: "Dark" },
  { label: "🇰🇷 Squid Game", q: "Squid Game" },
  { label: "🇮🇳 RRR", q: "RRR" },
  { label: "🇮🇳 Kalki 2898 AD", q: "Kalki 2898 AD" },
  { label: "🇺🇸 Breaking Bad", q: "Breaking Bad" },
  { label: "🇪🇸 Money Heist", q: "Money Heist" },
  // Regional Categories
  { label: "🇩🇪 German Series", q: "German" },
  { label: "🇰🇷 K-Dramas", q: "Korean" },
  { label: "🇮🇳 Indian Cinema", q: "Indian" },
  { label: "🇨🇳 Chinese Donghua", q: "Chinese" },
  { label: "🇺🇸 Hollywood", q: "American" },
];

// Helper to strip HTML tags and entity codes from AniList descriptions
function cleanDescription(desc?: string): string {
  if (!desc) return "";
  return desc
    .replace(/<[^>]*>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const resolvedParams = await searchParams;
  const q = typeof resolvedParams.q === "string" ? resolvedParams.q.trim() : "";
  const rawTab = typeof resolvedParams.tab === "string" ? resolvedParams.tab.trim().toLowerCase() : "all";
  const tab =
    rawTab === "anime" || rawTab === "movie" || rawTab === "series" || rawTab === "global"
      ? rawTab
      : "all";

  if (q) {
    recordSearchQuery(q, tab === "anime" ? "anime" : tab === "movie" ? "movie" : tab === "series" ? "tv" : undefined);
  }

  const baseIntent = q ? parseQueryIntent(q) : null;
  const strictMediaType =
    tab === "anime" ? "anime" : tab === "movie" ? "movie" : tab === "series" ? "tv" : null;
  const intent =
    baseIntent && strictMediaType
      ? { ...baseIntent, mediaTypes: [strictMediaType] as ("anime" | "movie" | "tv")[] }
      : baseIntent;

  const shouldRecommend = Boolean(
    intent &&
    (intent.isRecommendation ||
      intent.themes.length > 0 ||
      (intent.genres.length > 0 && intent.keywords.length >= 2) ||
      intent.keywords.length >= 3)
  );
  const rawCatalogQuery = intent?.cleanSearchTerm || q;
  const aliasVariants = rawCatalogQuery ? expandQueryAliases(rawCatalogQuery) : [];
  const catalogQuery = aliasVariants[1] || aliasVariants[0] || rawCatalogQuery;

  const fetchAnime = Boolean(q) && (tab === "all" || tab === "anime");
  const fetchGlobal = Boolean(q) && (tab === "all" || tab === "movie" || tab === "series" || tab === "global");

  // Fetch AniList, Global media, and AI recommendations in parallel when query is provided
  const [rawAnimeResults, rawGlobalResults, rawRecommendations] = await Promise.all([
    fetchAnime ? searchAnime(catalogQuery).catch(() => []) : Promise.resolve([]),
    fetchGlobal ? searchGlobalMedia(catalogQuery).catch(() => []) : Promise.resolve([]),
    shouldRecommend && intent
      ? runSearchRecommender(intent).catch(() => [] as RecommendationItem[])
      : Promise.resolve([] as RecommendationItem[]),
  ]);

  const animeResults = [...(rawAnimeResults || [])].sort((a, b) => {
    const aTitle = a.title?.english || a.title?.romaji || "";
    const bTitle = b.title?.english || b.title?.romaji || "";
    return getSearchBoost(q, bTitle, b.genres) - getSearchBoost(q, aTitle, a.genres);
  });

  const filteredGlobal = (rawGlobalResults || []).filter((item) => {
    if (tab === "movie") return item.mediaType !== "tv";
    if (tab === "series") return item.mediaType === "tv";
    return true;
  });

  const globalResults = [...filteredGlobal].sort(
    (a, b) => getSearchBoost(q, b.title, b.genres) - getSearchBoost(q, a.title, a.genres)
  );

  const movieCount = globalResults.filter((i) => i.mediaType !== "tv").length;
  const seriesCount = globalResults.filter((i) => i.mediaType === "tv").length;

  const recommendations = strictMediaType
    ? (rawRecommendations || []).filter((rec) => rec.mediaType === strictMediaType)
    : rawRecommendations || [];

  const hasAnime = animeResults && animeResults.length > 0;
  const hasGlobal = globalResults && globalResults.length > 0;
  const totalResults = (animeResults?.length || 0) + (globalResults?.length || 0);

  // =========================================================================
  // INTELLIGENT SPOTLIGHT ENGINE: IDENTIFY THE DEFINITIVE #1 BEST ANSWER
  // =========================================================================
  const topAnime = animeResults?.[0];
  const topGlobal = globalResults?.[0];
  const qLower = q.toLowerCase();

  let animeConfidence = 0;
  if (topAnime) {
    const eng = (topAnime.title?.english || "").toLowerCase();
    const rom = (topAnime.title?.romaji || "").toLowerCase();
    if (eng === qLower || rom === qLower) animeConfidence = 220;
    else if (eng.startsWith(qLower) || rom.startsWith(qLower)) animeConfidence = 160;
    else if (eng.includes(qLower) || rom.includes(qLower)) animeConfidence = 120;
    else animeConfidence = 70;

    if (topAnime.characters?.edges?.some((e: { node?: { name?: { full?: string } } }) => (e.node?.name?.full || "").toLowerCase().includes(qLower))) {
      animeConfidence += 60;
    }
  }

  let globalConfidence = 0;
  if (topGlobal) {
    const title = (topGlobal.title || "").toLowerCase();
    const orig = (topGlobal.originalTitle || "").toLowerCase();
    if (title === qLower || orig === qLower) globalConfidence = 220;
    else if (title.startsWith(qLower) || orig.startsWith(qLower)) globalConfidence = 160;
    else if (title.includes(qLower) || orig.includes(qLower)) globalConfidence = 120;
    else globalConfidence = 70;

    if (topGlobal.cast?.some((c: { name: string; character: string }) => c.name.toLowerCase().includes(qLower) || c.character.toLowerCase().includes(qLower))) {
      globalConfidence += 70;
    }
  }

  type SpotlightItem = {
    type: "anime" | "global";
    id: string | number;
    title: string;
    subtitle?: string;
    poster: string;
    backdrop?: string;
    ratingText: string;
    ratingNum: number;
    year: string | number;
    originFlag: string;
    originName: string;
    format: string;
    runtimeOrEpisodes: string;
    overview: string;
    genres: string[];
    tropes?: string[];
    cast: Array<{ name: string; role?: string; avatar?: string }>;
    directLink: string;
    hotstarUrl: string;
    youtubeUrl: string;
    hianimeUrl?: string;
    tubiUrl: string;
    netflixUrl: string;
    imdbUrl: string;
    justwatchUrl: string;
    matchReason: string;
  };

  let spotlight: SpotlightItem | null = null;

  if (q && animeConfidence > 0 && animeConfidence >= globalConfidence && topAnime) {
    const title = topAnime.title?.english || topAnime.title?.romaji || "Anime Masterpiece";
    const subtitle = topAnime.title?.romaji && topAnime.title?.romaji !== topAnime.title?.english ? topAnime.title.romaji : "";
    const cleanDesc = cleanDescription(topAnime.description) || "Iconic animated production streaming with complete episode archives, characters, and direct mirrors.";
    const ratingScore = topAnime.averageScore ? (topAnime.averageScore / 10).toFixed(1) : "8.5";
    const cast = (topAnime.characters?.edges || []).slice(0, 4).map((e: { node?: { name?: { full?: string }; image?: { medium?: string } } }) => ({
      name: e.node?.name?.full || "Character",
      role: "Lead Character",
      avatar: e.node?.image?.medium
    }));
    const originCountry = topAnime.countryOfOrigin === "CN" ? "China" : topAnime.countryOfOrigin === "KR" ? "South Korea" : "Japan";
    const originFlag = topAnime.countryOfOrigin === "CN" ? "🇨🇳" : topAnime.countryOfOrigin === "KR" ? "🇰🇷" : "🇯🇵";

    spotlight = {
      type: "anime",
      id: topAnime.id,
      title,
      subtitle,
      poster: topAnime.coverImage?.extraLarge || topAnime.coverImage?.large || "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=780&q=80",
      backdrop: topAnime.bannerImage || topAnime.coverImage?.extraLarge,
      ratingText: `${ratingScore} / 10 (${topAnime.averageScore || 85}% AniList)`,
      ratingNum: parseFloat(ratingScore),
      year: topAnime.startDate?.year || "Classic",
      originFlag,
      originName: originCountry,
      format: topAnime.format || "TV Anime",
      runtimeOrEpisodes: topAnime.episodes ? `${topAnime.episodes} Episodes` : "Broadcast Series",
      overview: cleanDesc,
      genres: topAnime.genres || ["Animation", "Action"],
      cast,
      directLink: `/anime/${topAnime.id}`,
      hotstarUrl: `https://www.hotstar.com/in/explore?search_query=${encodeURIComponent(title)}`,
      youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(title + " official episodes full free")}`,
      hianimeUrl: "https://hianimes.se/",
      tubiUrl: `https://tubitv.com/search/${encodeURIComponent(title)}`,
      netflixUrl: `https://www.netflix.com/search?q=${encodeURIComponent(title)}`,
      imdbUrl: `https://www.imdb.com/find?q=${encodeURIComponent(title)}&s=tt`,
      justwatchUrl: `https://www.justwatch.com/us/search?q=${encodeURIComponent(title)}`,
      matchReason: `Canonical AniList indexed title matching "${q}" with real-time character profiles.`
    };
  } else if (q && globalConfidence > 0 && topGlobal) {
    const cast = (topGlobal.cast || []).slice(0, 4).map((c: { name: string; character: string }) => ({
      name: c.name,
      role: c.character
    }));

    spotlight = {
      type: "global",
      id: topGlobal.id,
      title: topGlobal.title,
      subtitle: topGlobal.originalTitle && topGlobal.originalTitle !== topGlobal.title ? topGlobal.originalTitle : "",
      poster: topGlobal.posterImage || topGlobal.backdropImage || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=780&q=80",
      backdrop: topGlobal.backdropImage || topGlobal.posterImage,
      ratingText: `${topGlobal.rating} / 10 (IMDb & TMDB)`,
      ratingNum: topGlobal.rating,
      year: topGlobal.releaseYear,
      originFlag: topGlobal.countryFlag,
      originName: topGlobal.countryName,
      format: topGlobal.mediaType === "tv" ? "Prestige TV Series" : "Feature Film",
      runtimeOrEpisodes: topGlobal.mediaType === "tv" ? (topGlobal.episodesCount ? `${topGlobal.episodesCount} Episodes` : `${topGlobal.seasonsCount || 1} Seasons`) : "Theatrical Cinema",
      overview: topGlobal.overview,
      genres: topGlobal.genres || [],
      tropes: topGlobal.tropes || [],
      cast,
      directLink: `/media/${topGlobal.id}`,
      hotstarUrl: `https://www.hotstar.com/in/explore?search_query=${encodeURIComponent(topGlobal.title)}`,
      youtubeUrl: topGlobal.youtubePlaylistUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(topGlobal.title + " full movie official")}`,
      hianimeUrl: topGlobal.category === "chinese" || topGlobal.category === "korean" || topGlobal.genres.includes("Animation") ? "https://hianimes.se/" : undefined,
      tubiUrl: `https://tubitv.com/search/${encodeURIComponent(topGlobal.title)}`,
      netflixUrl: `https://www.netflix.com/search?q=${encodeURIComponent(topGlobal.title)}`,
      imdbUrl: `https://www.imdb.com/find?q=${encodeURIComponent(topGlobal.title)}&s=tt`,
      justwatchUrl: `https://www.justwatch.com/us/search?q=${encodeURIComponent(topGlobal.title)}`,
      matchReason: `Direct CineNexus Universal Catalog match for "${q}" across worldwide cinema archives.`
    };
  }

  return (
    <main className="min-h-screen bg-[#06070a] text-white p-6 md:p-12 pb-24 relative overflow-x-hidden">
      {/* Background Atmospheric Glows */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[10%] left-[-10%] w-[50vw] h-[50vw] bg-purple-600/10 blur-[180px] rounded-full mix-blend-screen" />
        <div className="absolute top-[40%] right-[-10%] w-[45vw] h-[45vw] bg-indigo-600/10 blur-[180px] rounded-full mix-blend-screen" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">

        {/* Navigation & Header */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-neutral-400 hover:text-white transition-colors text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Portal
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/scene-search"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 hover:bg-amber-500/25 transition-all text-xs font-bold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Scene Search
            </Link>
            <Link
              href="/matchmaker"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 hover:bg-purple-500/25 transition-all text-xs font-bold"
            >
              <Compass className="w-3.5 h-3.5" />
              Trope Matchmaker
            </Link>
          </div>
        </div>

        {/* Universal Search Bar */}
        <div className="max-w-3xl mx-auto mb-8">
          <LiveSearch
            placeholder="Search anime, cartoons, Hollywood, Bollywood, K-Dramas, C-Dramas, German cinema..."
            variant="hero"
          />

          {/* Quick Search Chips */}
          <div className="flex flex-wrap gap-2 mt-4 justify-center">
            {UNIFIED_SEARCH_CHIPS.map((chip, idx) => (
              <Link
                key={idx}
                href={`/search?q=${encodeURIComponent(chip.q)}`}
                className={`text-xs px-3 py-1 rounded-full border transition-all ${q.toLowerCase() === chip.q.toLowerCase()
                    ? "bg-purple-600 border-purple-500 text-white shadow-md shadow-purple-600/30"
                    : "bg-white/5 border-white/10 text-neutral-300 hover:text-white hover:bg-white/10"
                  }`}
              >
                {chip.label}
              </Link>
            ))}
          </div>

          {/* Always-Visible Top Direct Info & YouTube Search Bar */}
          {q && (
            <div className="mt-5 p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs">
                <p className="font-bold text-white">
                  Direct Lookup for &ldquo;{q}&rdquo;
                </p>
                <p className="text-neutral-400">
                  View full info dossier or jump straight to YouTube results.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  href={`/media/dynamic-${encodeURIComponent(q.toLowerCase().replace(/\s+/g, "-"))}`}
                  className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Full Info &amp; Player</span>
                </Link>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(q + " full official")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>YouTube Search</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={`https://www.imdb.com/find?q=${encodeURIComponent(q)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <span>IMDb</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* ======================================================== */}
        {/* AI RECOMMENDATIONS: RECOMMENDED FOR YOU                  */}
        {/* ======================================================== */}
        {q && recommendations.length > 0 && (
          <section className="mb-12 p-6 md:p-7 rounded-3xl bg-gradient-to-br from-purple-950/50 via-neutral-900/90 to-indigo-950/50 border border-purple-500/30 shadow-[0_0_45px_rgba(168,85,247,0.14)] backdrop-blur-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 border-b border-white/10 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-200 text-[10px] font-black uppercase tracking-wider mb-1.5">
                  <Sparkles className="w-3 h-3 text-purple-300" />
                  <span>AI Recommendations</span>
                </div>
                <h2 className="text-xl md:text-2xl font-black text-white">
                  Recommended For You
                </h2>
              </div>
              <span className="text-xs text-neutral-300 font-semibold">
                {recommendations.length} tailored {recommendations.length === 1 ? "pick" : "picks"} for &ldquo;{q}&rdquo;
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {recommendations.map((rec) => (
                <Link
                  key={`${rec.mediaType}-${rec.id}`}
                  href={rec.href}
                  className="group rounded-2xl overflow-hidden bg-neutral-950/80 border border-white/10 hover:border-purple-400/60 shadow-lg hover:shadow-purple-500/20 transition-all duration-300 flex flex-col"
                >
                  <div className="aspect-[3/4] w-full relative overflow-hidden bg-neutral-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={rec.poster}
                      alt={rec.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/85 backdrop-blur-md text-[9px] font-extrabold uppercase text-white border border-white/15">
                      {rec.mediaType === "anime" ? "🎌 ANIME" : rec.mediaType === "tv" ? "📺 SERIES" : "🎬 MOVIE"}
                    </div>
                    <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/85 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-bold text-amber-300 border border-white/15">
                      <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                      <span>{rec.rating}</span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black via-black/80 to-transparent">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-purple-600/80 text-white text-[10px] font-bold leading-tight line-clamp-2">
                        {rec.reason}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[10px] text-purple-300 font-bold mb-0.5">
                        {rec.year}
                      </p>
                      <h3 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors line-clamp-1">
                        {rec.title}
                      </h3>
                    </div>
                    {rec.genres.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {rec.genres.slice(0, 2).map((genre) => (
                          <span
                            key={genre}
                            className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] font-medium text-neutral-300"
                          >
                            {genre}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ======================================================== */}
        {/* SPOTLIGHT: BEST DIRECT ANSWER (HIGH-CONFIDENCE HERO CARD)*/}
        {/* ======================================================== */}
        {spotlight && (
          <div className="mb-10 p-6 md:p-8 rounded-3xl bg-neutral-900/90 border border-purple-500/30 shadow-[0_0_50px_rgba(168,85,247,0.15)] relative overflow-hidden backdrop-blur-2xl">
            {/* Ambient Background Backdrop with Smooth Fade */}
            {spotlight.backdrop && (
              <div
                className="absolute inset-0 bg-cover bg-center opacity-15 pointer-events-none scale-105 blur-sm"
                style={{ backgroundImage: `url(${spotlight.backdrop})` }}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#06070a] via-[#06070a]/90 to-transparent pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">

              {/* Left Column: High-Res Visual Poster with Badges */}
              <div className="shrink-0 w-full sm:w-56 md:w-64 mx-auto lg:mx-0">
                <div className="aspect-[3/4] w-full rounded-2xl overflow-hidden relative border border-white/15 shadow-2xl group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={spotlight.poster}
                    alt={spotlight.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-black/85 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-bold text-amber-300 border border-white/15 shadow-md">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span>{spotlight.ratingNum}</span>
                  </div>
                  <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/85 backdrop-blur-md text-[10px] font-extrabold uppercase text-white border border-white/15 flex items-center gap-1.5 shadow-md">
                    <span>{spotlight.originFlag}</span>
                    <span>{spotlight.originName}</span>
                  </div>
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 px-3 py-1.5 rounded-xl bg-black/85 backdrop-blur-md text-[11px] font-bold text-neutral-200 border border-white/15 flex items-center justify-between">
                    <span>{spotlight.format}</span>
                    <span className="text-purple-300 font-semibold">{spotlight.year}</span>
                  </div>
                </div>

                <Link
                  href={spotlight.directLink}
                  className="mt-3.5 w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <span>Open Full Smart Dossier</span>
                  <ExternalLink className="w-3.5 h-3.5 text-purple-300" />
                </Link>
              </div>

              {/* Right Column: Full Best Answer Intelligence & Direct Actions */}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  {/* Confidence Pill & Match Rationale */}
                  <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black uppercase tracking-wider shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      🎯 #1 Best Direct Answer
                    </div>
                    <span className="text-xs text-neutral-400 font-medium">
                      {spotlight.matchReason}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight">
                    {spotlight.title}
                  </h2>
                  {spotlight.subtitle && (
                    <p className="text-xs md:text-sm text-purple-300 font-medium italic mt-0.5 mb-2">
                      {spotlight.subtitle}
                    </p>
                  )}

                  {/* Specification Row */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-300 mt-2 mb-3.5">
                    <span className="font-bold text-amber-300 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {spotlight.ratingText}
                    </span>
                    <span>•</span>
                    <span>{spotlight.originFlag} {spotlight.originName}</span>
                    <span>•</span>
                    <span className="text-neutral-400">{spotlight.runtimeOrEpisodes}</span>
                    <span>•</span>
                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-bold text-neutral-300">
                      {spotlight.year}
                    </span>
                  </div>

                  {/* Genres & Tropes */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {spotlight.genres.map((g) => (
                      <span key={g} className="px-2.5 py-1 rounded-lg bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-semibold">
                        {g}
                      </span>
                    ))}
                    {spotlight.tropes && spotlight.tropes.slice(0, 3).map((t) => (
                      <span key={t} className="px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
                        ✦ {t}
                      </span>
                    ))}
                  </div>

                  {/* Story Overview */}
                  <p className="text-xs md:text-sm text-neutral-300 leading-relaxed mb-5 line-clamp-4">
                    {spotlight.overview}
                  </p>

                  {/* Cast / Character Bubbles */}
                  {spotlight.cast.length > 0 && (
                    <div className="mb-5">
                      <p className="text-[11px] font-black uppercase tracking-wider text-neutral-400 mb-2">
                        Starring / Key Characters:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {spotlight.cast.map((c, i) => (
                          <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white">
                            {c.avatar ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={c.avatar} alt={c.name} className="w-5 h-5 rounded-full object-cover border border-white/20" />
                            ) : (
                              <div className="w-5 h-5 rounded-full bg-purple-600/40 text-purple-300 flex items-center justify-center text-[10px] font-bold">
                                {c.name.charAt(0)}
                              </div>
                            )}
                            <div>
                              <span className="font-bold">{c.name}</span>
                              {c.role && <span className="text-[10px] text-neutral-400 ml-1">({c.role})</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Primary Direct Working Streaming Action Bar */}
                <div className="pt-4 border-t border-white/10">
                  <p className="text-[11px] font-black uppercase tracking-wider text-neutral-400 mb-2.5 flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5 text-purple-400 fill-current" />
                    Direct Working Streaming Portals:
                  </p>

                  <div className="flex flex-wrap gap-2.5">
                    {/* HiAnime (for Anime & Donghua) */}
                    {spotlight.hianimeUrl && (
                      <a
                        href={spotlight.hianimeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs transition-all shadow-lg flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Stream on HiAnime (Free)</span>
                        <ExternalLink className="w-3 h-3 ml-0.5" />
                      </a>
                    )}

                    {/* JioHotstar (Free & VIP) */}
                    <a
                      href={spotlight.hotstarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-extrabold text-xs transition-all shadow-lg flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Stream on JioHotstar</span>
                      <ExternalLink className="w-3 h-3 ml-0.5" />
                    </a>

                    {/* YouTube Free Stream */}
                    <a
                      href={spotlight.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2.5 rounded-xl bg-red-600/20 hover:bg-red-600 hover:text-white border border-red-500/40 text-red-300 font-bold text-xs transition-all flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>YouTube Free</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    {/* Tubi TV */}
                    <a
                      href={spotlight.tubiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2.5 rounded-xl bg-yellow-500/15 hover:bg-yellow-500 hover:text-black border border-yellow-500/30 text-yellow-300 font-bold text-xs transition-all flex items-center gap-1.5"
                    >
                      <span>Tubi Free</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    {/* Netflix */}
                    <a
                      href={spotlight.netflixUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs transition-all flex items-center gap-1.5"
                    >
                      <span>Netflix</span>
                      <ExternalLink className="w-3 h-3 text-neutral-400" />
                    </a>

                    {/* IMDb Reference */}
                    <a
                      href={spotlight.imdbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400 hover:text-black border border-amber-400/30 text-amber-300 font-bold text-xs transition-all flex items-center gap-1.5"
                    >
                      <span>IMDb</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* If Query Present: Show Results Header, View Switcher, and Quick Stream Toolbar DIRECTLY at top */}
        {q && (
          <div className="mb-8 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">
                    Live Search Catalog
                  </span>
                  <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {totalResults} Titles Found
                  </span>
                </div>
                <h1 className="text-2xl md:text-3xl font-black text-white">
                  All Matches for &ldquo;{q}&rdquo;
                </h1>
              </div>

              {/* View Switcher Tabs */}
              <div className="bg-neutral-900/90 p-1 rounded-2xl border border-white/10 flex flex-wrap items-center gap-1 backdrop-blur-xl shrink-0">
                <Link
                  href={`/search?q=${encodeURIComponent(q)}&tab=all`}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${tab === "all" ? "bg-purple-600 text-white shadow-md" : "text-neutral-400 hover:text-white"
                    }`}
                >
                  All ({totalResults})
                </Link>
                <Link
                  href={`/search?q=${encodeURIComponent(q)}&tab=anime`}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${tab === "anime" ? "bg-purple-600 text-white shadow-md" : "text-neutral-400 hover:text-white"
                    }`}
                >
                  🎌 Anime ({animeResults.length})
                </Link>
                <Link
                  href={`/search?q=${encodeURIComponent(q)}&tab=movie`}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${tab === "movie" ? "bg-purple-600 text-white shadow-md" : "text-neutral-400 hover:text-white"
                    }`}
                >
                  🎬 Movies ({movieCount})
                </Link>
                <Link
                  href={`/search?q=${encodeURIComponent(q)}&tab=series`}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${tab === "series" ? "bg-purple-600 text-white shadow-md" : "text-neutral-400 hover:text-white"
                    }`}
                >
                  📺 Series ({seriesCount})
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* DIRECT VISUAL PICTURE RESULTS (SHOWN PROMINENTLY AT TOP) */}
        {/* ======================================================== */}

        {/* Section 1: AniList Anime Grid (Original Anime Portal feature restored with full pictures) */}
        {q && (tab === "all" || tab === "anime") && hasAnime && (
          <div className="mb-14">
            <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse" />
                Anime &amp; Animated Releases ({animeResults.length})
              </h2>
              <span className="text-xs text-neutral-400 font-semibold">AniList Live Database</span>
            </div>
            <AnimeGrid animeList={animeResults} />
          </div>
        )}

        {/* Section 2: Global Cinema & Series (Hollywood, Bollywood, K-Drama, C-Drama, German) */}
        {q && (tab === "all" || tab === "movie" || tab === "series" || tab === "global") && hasGlobal && (
          <div className="mb-14">
            <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-indigo-400" />
                Global Cinema &amp; Prestige Series ({globalResults.length})
              </h2>
              <span className="text-xs text-neutral-400 font-semibold">Worldwide TMDB Hub</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {globalResults.map((item) => (
                <div
                  key={item.id}
                  className="group rounded-2xl overflow-hidden bg-neutral-900/80 border border-white/10 shadow-lg hover:border-purple-500/50 hover:shadow-2xl transition-all duration-300 flex flex-col justify-between"
                >
                  <Link href={`/media/${item.id}`} className="block">
                    <div className="aspect-[3/4] w-full relative overflow-hidden bg-neutral-950">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.posterImage || item.backdropImage || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=780&q=80"}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-bold text-amber-300 border border-white/10">
                        <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                        {item.rating}
                      </div>
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[9px] font-extrabold uppercase text-white border border-white/10 flex items-center gap-1">
                        <span>{item.countryFlag}</span>
                        <span>{item.category}</span>
                      </div>

                      {/* Floating Format / Episode Badge */}
                      <div className="absolute bottom-9 right-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[9px] font-bold text-neutral-300 border border-white/10 flex items-center gap-1">
                        {item.mediaType === "tv" ? (
                          <>
                            <Tv className="w-2.5 h-2.5 text-purple-400" />
                            <span>{item.episodesCount ? `${item.episodesCount} eps` : "Series"}</span>
                          </>
                        ) : (
                          <>
                            <Film className="w-2.5 h-2.5 text-blue-400" />
                            <span>Movie</span>
                          </>
                        )}
                      </div>

                      {/* Free Streaming Availability Badge */}
                      {item.freeOnYouTube ? (
                        <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-red-600/90 text-white text-[9px] font-black uppercase flex items-center gap-1 shadow-md">
                          <Play className="w-2.5 h-2.5 fill-white" />
                          <span>Free on YouTube</span>
                        </div>
                      ) : (
                        <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-emerald-400 text-[9px] font-bold border border-emerald-500/30 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span>JioHotstar &amp; Global</span>
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-70 group-hover:opacity-90 transition-opacity flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300">
                          <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                        </div>
                      </div>
                    </div>

                    <div className="p-3">
                      <p className="text-[10px] text-purple-400 font-bold mb-0.5">
                        {item.countryFlag} {item.releaseYear} • {item.language}
                      </p>
                      <h3 className="text-xs md:text-sm font-bold text-white truncate group-hover:text-purple-300 transition-colors">
                        {item.title}
                      </h3>

                      {/* Genres Pills on Card */}
                      {item.genres && item.genres.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {item.genres.slice(0, 2).map((genre) => (
                            <span
                              key={genre}
                              className="px-1.5 py-0.5 rounded bg-white/5 border border-white/5 text-[9px] font-medium text-neutral-400"
                            >
                              {genre}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Cast Names on Card */}
                      {item.cast && item.cast.length > 0 && (
                        <p className="text-[10px] text-neutral-400 truncate mt-1.5">
                          Cast: {item.cast.slice(0, 2).map(c => c.name).join(", ")}
                        </p>
                      )}
                    </div>
                  </Link>

                  {/* Quick Reference Dossier Links on Card */}
                  <div className="px-3 pb-3 pt-1 border-t border-white/5 flex items-center justify-between gap-1 text-[10px]">
                    <a
                      href={`https://www.imdb.com/find?q=${encodeURIComponent(item.title)}&s=tt`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-0.5 rounded bg-amber-400/10 hover:bg-amber-400 hover:text-black text-amber-300 font-bold transition-colors"
                      title="Open IMDb"
                    >
                      IMDb
                    </a>
                    <a
                      href={`https://www.hotstar.com/in/explore?search_query=${encodeURIComponent(item.title)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-0.5 rounded bg-pink-500/10 hover:bg-pink-500 hover:text-white text-pink-300 font-bold transition-colors"
                      title="JioHotstar"
                    >
                      JioHotstar
                    </a>
                    <Link
                      href={`/media/${item.id}`}
                      className="px-2 py-0.5 rounded bg-purple-500/15 hover:bg-purple-500 hover:text-white text-purple-300 font-bold transition-colors"
                    >
                      Stream →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fallback Assistance for single-character or ultra-short queries */}
        {q && !hasAnime && !hasGlobal && recommendations.length === 0 && (
          <div className="text-center py-16 p-8 rounded-3xl bg-neutral-900/60 border border-white/10 max-w-xl mx-auto backdrop-blur-xl mb-12">
            <p className="text-xl font-bold text-white mb-2">Refine Search for &ldquo;{q}&rdquo;</p>
            <p className="text-xs text-neutral-400 mb-6 leading-relaxed">
              Type at least 2 characters for full catalog indexing, or use the instant 1-click search buttons above to explore directly on YouTube, Tubi, JioHotstar, and IMDb.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Link href="/search?q=Doraemon" className="px-3 py-1.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-xs font-bold text-purple-300 hover:bg-purple-500/25">
                🎈 Doraemon
              </Link>
              <Link href="/search?q=Dark" className="px-3 py-1.5 rounded-xl bg-yellow-500/15 border border-yellow-500/30 text-xs font-bold text-yellow-300 hover:bg-yellow-500/25">
                🇩🇪 Dark (Germany)
              </Link>
              <Link href="/search?q=Inception" className="px-3 py-1.5 rounded-xl bg-blue-500/15 border border-blue-500/30 text-xs font-bold text-blue-300 hover:bg-blue-500/25">
                🇺🇸 Inception
              </Link>
              <Link href="/search?q=RRR" className="px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs font-bold text-rose-300 hover:bg-rose-500/25">
                🇮🇳 RRR (India)
              </Link>
              <Link href="/search?q=Squid+Game" className="px-3 py-1.5 rounded-xl bg-pink-500/15 border border-pink-500/30 text-xs font-bold text-pink-300 hover:bg-pink-500/25">
                🇰🇷 Squid Game
              </Link>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* LOWER SECTION: ADVANCED FILTERS & DETAILED DOSSIER HUB  */}
        {/* ======================================================== */}

        {/* Advanced Multi-Vector Filter Console (Starts collapsed on search so pictures are always seen first) */}
        <div className="mt-8">
          <AdvancedFilterConsole
            initialKeyword={q}
            targetPath="/search"
            collapsible={true}
            defaultExpanded={false}
          />
        </div>

        {/* COMPREHENSIVE STREAMING & REFERENCE DOSSIER HUB (Placed below the pictures) */}
        {q && (
          <div className="mt-10 p-6 md:p-8 rounded-3xl bg-neutral-900/90 border border-white/10 backdrop-blur-2xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-white/10 pb-5 relative z-10">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white shadow-[0_0_25px_rgba(168,85,247,0.4)]">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-md border border-purple-500/20">
                      Live Entertainment Intelligence
                    </span>
                    <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Zero Dead-End Guarantee
                    </span>
                  </div>
                  <h2 className="text-lg md:text-xl font-black text-white mt-1">
                    Complete Legal Streaming &amp; Encyclopedic Dossier for &ldquo;{q}&rdquo;
                  </h2>
                </div>
              </div>

              {/* Direct Media Dossier Jump if viewing dynamic query */}
              <Link
                href={`/media/dynamic-${encodeURIComponent(q.toLowerCase().replace(/\s+/g, "-"))}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs transition-all shadow-lg hover:shadow-purple-500/25 shrink-0"
              >
                <span>Open Full Smart Dossier</span>
                <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
              </Link>
            </div>

            {/* Quick 1-Click Stream & Knowledge Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">

              {/* 1. Free Legal Streaming Searches */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-emerald-300">
                      Free Streaming Portals (100% Free)
                    </h3>
                  </div>
                  <p className="text-[11px] text-neutral-400 mb-3.5 leading-snug">
                    Search legal free-with-ads channels and official YouTube studio releases:
                  </p>
                  <div className="space-y-2">
                    <a
                      href="https://hianimes.se/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 hover:bg-emerald-500 hover:text-black text-emerald-300 text-xs font-bold transition-all group"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                        HiAnime (Free Anime Stream Portal)
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(q + " full movie free official")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-red-600/15 border border-red-500/30 hover:bg-red-600 hover:text-white text-red-300 text-xs font-bold transition-all group"
                    >
                      <span className="flex items-center gap-2">
                        <Play className="w-3.5 h-3.5 fill-current" />
                        YouTube Free Stream
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://tubitv.com/search/${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-yellow-500/15 border border-yellow-500/30 hover:bg-yellow-500 hover:text-black text-yellow-300 text-xs font-bold transition-all group"
                    >
                      <span>Tubi TV (Free AVOD)</span>
                      <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://www.viki.com/search?q=${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 hover:bg-cyan-500 hover:text-black text-cyan-300 text-xs font-bold transition-all group"
                    >
                      <span>Viki (Free Asian TV)</span>
                      <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://pluto.tv/en/search/details/${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-blue-500/15 border border-blue-500/30 hover:bg-blue-500 hover:text-white text-blue-300 text-xs font-bold transition-all group"
                    >
                      <span>Pluto TV (Free Live/VOD)</span>
                      <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://www.hotstar.com/in/explore?search_query=${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-pink-500/15 border border-pink-500/30 hover:bg-pink-500 hover:text-white text-pink-300 text-xs font-bold transition-all group"
                    >
                      <span>JioHotstar (Free &amp; VIP)</span>
                      <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>

              {/* 2. Official Subscription Providers */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-400" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-indigo-300">
                      Paid Subscription Hubs
                    </h3>
                  </div>
                  <p className="text-[11px] text-neutral-400 mb-3.5 leading-snug">
                    Instantly check catalog availability across premium streaming services:
                  </p>
                  <div className="space-y-2">
                    <a
                      href={`https://www.netflix.com/search?q=${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-red-500/50 hover:bg-red-500/10 text-white text-xs font-bold transition-all group"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-600" />
                        Netflix 4K HDR
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://www.amazon.com/s?k=${encodeURIComponent(q)}&i=instant-video`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-blue-500/50 hover:bg-blue-500/10 text-white text-xs font-bold transition-all group"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500" />
                        Amazon Prime Video
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://www.hotstar.com/in/explore?search_query=${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/10 text-white text-xs font-bold transition-all group"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-500" />
                        JioHotstar VIP &amp; Disney+
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://tv.apple.com/search?term=${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-neutral-400/50 hover:bg-neutral-500/10 text-white text-xs font-bold transition-all group"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-neutral-300" />
                        Apple TV+ 4K Atmos
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>

              {/* 3. Reference & Encyclopedic Dossiers */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-2 h-2 rounded-full bg-purple-400" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-purple-300">
                      Reference &amp; Knowledge Hub
                    </h3>
                  </div>
                  <p className="text-[11px] text-neutral-400 mb-3.5 leading-snug">
                    View global ratings, cast biographies, and worldwide streaming guides:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={`https://www.imdb.com/find?q=${encodeURIComponent(q)}&s=tt`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-amber-400/10 border border-amber-400/30 hover:bg-amber-400 hover:text-black text-amber-300 text-xs font-bold flex items-center justify-between transition-all group"
                    >
                      <span>IMDb</span>
                      <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://www.themoviedb.org/search?query=${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500 hover:text-white text-emerald-300 text-xs font-bold flex items-center justify-between transition-all group"
                    >
                      <span>TMDB</span>
                      <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://anilist.co/search/anime?search=${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500 hover:text-white text-purple-300 text-xs font-bold flex items-center justify-between transition-all group"
                    >
                      <span>AniList</span>
                      <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://myanimelist.net/anime.php?q=${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/30 hover:bg-blue-500 hover:text-white text-blue-300 text-xs font-bold flex items-center justify-between transition-all group"
                    >
                      <span>MAL</span>
                      <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://www.justwatch.com/us/search?q=${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-yellow-500/10 border border-yellow-500/30 hover:bg-yellow-500 hover:text-black text-yellow-300 text-xs font-bold flex items-center justify-between transition-all group"
                    >
                      <span>JustWatch</span>
                      <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-neutral-500/10 border border-neutral-500/30 hover:bg-neutral-200 hover:text-black text-neutral-300 text-xs font-bold flex items-center justify-between transition-all group"
                    >
                      <span>Wikipedia</span>
                      <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://www.rottentomatoes.com/search?search=${encodeURIComponent(q)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-red-600/10 border border-red-600/30 hover:bg-red-600 hover:text-white text-red-300 text-xs font-bold flex items-center justify-between transition-all group"
                    >
                      <span>Rotten Tom.</span>
                      <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                    <a
                      href={`https://www.reddit.com/search/?q=${encodeURIComponent(q + " discussion review")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-orange-600/10 border border-orange-600/30 hover:bg-orange-600 hover:text-white text-orange-300 text-xs font-bold flex items-center justify-between transition-all group"
                    >
                      <span>Reddit</span>
                      <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Welcoming State when no query has been typed */}
        {!q && (
          <div className="text-center py-24 px-6 rounded-3xl bg-neutral-900/40 border border-white/10 max-w-2xl mx-auto backdrop-blur-xl shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(168,85,247,0.4)]">
              <Clapperboard className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white mb-3">
              Explore Unlimited Anime &amp; Global Cinema
            </h2>
            <p className="text-sm text-neutral-400 max-w-md mx-auto mb-8 leading-relaxed">
              Search by title, anime character, genre, or country to discover live AniList broadcasts, nostalgic childhood favorites, and international cinema.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Link href="/search?q=Doraemon" className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-neutral-200 transition-all">
                🎈 Doraemon
              </Link>
              <Link href="/search?q=Shin-chan" className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-neutral-200 transition-all">
                🌟 Shin-chan
              </Link>
              <Link href="/search?q=German" className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-yellow-300 transition-all">
                🇩🇪 German Series
              </Link>
              <Link href="/search?q=Korean" className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-pink-300 transition-all">
                🇰🇷 K-Dramas
              </Link>
              <Link href="/search?q=Indian" className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-emerald-300 transition-all">
                🇮🇳 Indian Blockbusters
              </Link>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}