import Link from "next/link";
import { COMPREHENSIVE_GLOBAL_CATALOG } from "../lib/tmdb";
import { 
  Compass, 
  Search, 
  Star, 
  PlayCircle
} from "lucide-react";
import AdvancedFilterConsole from "../components/AdvancedFilterConsole";
import MediaPoster from "../components/MediaPoster";

export const metadata = {
  title: "Universal Media Catalog | Browse Movies, Series & Anime",
  description: "Browse our unified global entertainment catalog spanning Hollywood, Bollywood, Japanese Anime, K-Dramas, Chinese Donghua, and German Cinema."
};

export default async function BrowsePage({
  searchParams
}: {
  searchParams?: Promise<{ 
    region?: string; 
    type?: string; 
    free?: string; 
    q?: string;
    score?: string;
    sort?: string;
    genres?: string;
    status?: string;
  }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const currentRegion = resolvedParams.region || "all";
  const currentType = resolvedParams.type || "all";
  const onlyFree = resolvedParams.free === "true";
  const query = (resolvedParams.q || "").toLowerCase().trim();
  const scoreParam = resolvedParams.score ? parseFloat(resolvedParams.score) : 0;
  const sortParam = (resolvedParams.sort || "default").toLowerCase();
  const genresParam = resolvedParams.genres ? (resolvedParams.genres as string).split(",") : [];

  let items = [...COMPREHENSIVE_GLOBAL_CATALOG];

  // Search keyword filter
  if (query) {
    items = items.filter(item => 
      item.title.toLowerCase().includes(query) ||
      (item.originalTitle && item.originalTitle.toLowerCase().includes(query)) ||
      item.genres.some(g => g.toLowerCase().includes(query)) ||
      item.overview.toLowerCase().includes(query) ||
      item.countryName.toLowerCase().includes(query)
    );
  }

  // Type filter
  if (currentType === "movie") {
    items = items.filter(i => i.mediaType === "movie");
  } else if (currentType === "tv") {
    items = items.filter(i => i.mediaType === "tv");
  }

  // Region filter
  if (currentRegion !== "all") {
    items = items.filter(i => i.category === currentRegion);
  }

  // Free filter
  if (onlyFree) {
    items = items.filter(i => i.freeOnYouTube || i.category === "chinese" || i.category === "indian" || i.id.toString().includes("de-all-quiet"));
  }

  // Score threshold filter
  if (scoreParam > 0) {
    items = items.filter(i => i.rating >= scoreParam);
  }

  // Genre filter (matching any or all selected genres)
  if (genresParam.length > 0) {
    items = items.filter(i =>
      genresParam.some(g => i.genres.some(itemGenre => itemGenre.toLowerCase().includes(g.toLowerCase())))
    );
  }

  // Sort logic
  if (sortParam === "score") {
    items.sort((a, b) => b.rating - a.rating);
  } else if (sortParam === "name a-z") {
    items.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortParam === "recently added") {
    items.sort((a, b) => Number(b.releaseYear) - Number(a.releaseYear));
  }

  const regions = [
    { id: "all", label: "Worldwide", flag: "🌐" },
    { id: "american", label: "USA / Hollywood", flag: "🇺🇸" },
    { id: "indian", label: "India / Bollywood", flag: "🇮🇳" },
    { id: "korean", label: "South Korea", flag: "🇰🇷" },
    { id: "chinese", label: "China", flag: "🇨🇳" },
    { id: "german", label: "Germany", flag: "🇩🇪" },
    { id: "spanish", label: "Spain & Europe", flag: "🇪🇸" },
    { id: "japanese", label: "Japan", flag: "🇯🇵" }
  ];

  return (
    <main className="min-h-screen bg-[#050505] text-white p-6 md:p-12 pb-28">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Compass className="w-4 h-4" />
              </div>
              <span className="text-xs font-black tracking-wider text-purple-400 uppercase">
                Universal Catalog
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight">
              Browse All Entertainment
            </h1>
            <p className="text-sm text-neutral-400 mt-2 max-w-xl">
              Cross-border indexed directory with multi-language metadata, verified streaming availability, and scene engine indexing.
            </p>
          </div>

          {/* Quick Region Selector Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide max-w-xl">
            {regions.map((reg) => (
              <Link
                key={reg.id}
                href={`/browse?type=${currentType}&region=${reg.id}${onlyFree ? "&free=true" : ""}${query ? `&q=${encodeURIComponent(query)}` : ""}`}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  currentRegion === reg.id
                    ? "bg-white text-black shadow-md"
                    : "bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white"
                }`}
              >
                <span>{reg.flag}</span>
                <span>{reg.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Streamlined Filter Console */}
        <AdvancedFilterConsole
          initialKeyword={resolvedParams.q || ""}
          initialType={currentType === "movie" ? "Movie" : currentType === "tv" ? "TV" : "All"}
          initialRegion={currentRegion}
          initialScore={resolvedParams.score || "All"}
          initialSort={
            sortParam === "score"
              ? "Score"
              : sortParam === "recently added"
                ? "Recently Added"
                : sortParam === "name a-z"
                  ? "Name A-Z"
                  : "Default"
          }
          initialGenres={genresParam}
          targetPath="/browse"
          collapsible={true}
        />

        {/* Results Counter & Reset Action */}
        <div className="flex items-center justify-between mb-6 pb-2 border-b border-white/5 text-xs text-neutral-400 font-medium">
          <span>
            Found <strong className="text-white">{items.length} titles</strong> matching current filters
          </span>
          {(query || currentRegion !== "all" || currentType !== "all" || onlyFree || scoreParam > 0 || genresParam.length > 0) && (
            <Link href="/browse" className="text-pink-400 hover:text-pink-300 font-bold underline transition-colors">
              Reset All Filters
            </Link>
          )}
        </div>

        {/* Empty State */}
        {items.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10 max-w-lg mx-auto p-8 shadow-xl">
            <Search className="w-12 h-12 text-neutral-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No Titles Match These Exact Filters</h3>
            <p className="text-xs text-neutral-400 mb-6">
              Try easing your genre, score, or keyword criteria in the Advanced Filter Console above.
            </p>
            <Link
              href="/browse"
              className="px-6 py-2.5 bg-pink-500 hover:bg-pink-400 text-black font-bold text-xs rounded-xl transition-all"
            >
              Reset to Full Catalog
            </Link>
          </div>
        ) : (
          /* Media Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
            {items.map((item, idx) => {
              return (
                <div
                  key={`${item.id}-${idx}`}
                  className="group relative flex flex-col bg-neutral-950 rounded-2xl overflow-hidden border border-white/10 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_20px_rgba(168,85,247,0.2)]"
                >
                  {/* Poster */}
                  <div className="relative aspect-[2/3] overflow-hidden bg-neutral-900">
                    <MediaPoster
                      src={item.posterImage}
                      alt={item.title}
                      title={item.title}
                      mediaType={item.mediaType}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                    {/* Play Overlay */}
                    <Link
                      href={`/media/${item.id}`}
                      className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    >
                      <div className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <PlayCircle className="w-6 h-6" fill="white" />
                      </div>
                    </Link>

                    {/* Country Flag Badge */}
                    <div className="absolute top-2 left-2 z-10">
                      <span className="px-2 py-0.5 rounded text-[10px] font-black bg-black/70 backdrop-blur-md text-white border border-white/10 flex items-center gap-1">
                        <span>{item.countryFlag}</span>
                        <span>{item.countryName}</span>
                      </span>
                    </div>

                    {/* Rating */}
                    <div className="absolute top-2 right-2 z-10">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-amber-500 text-black flex items-center gap-0.5 shadow-md">
                        <Star className="w-2.5 h-2.5 fill-black" />
                        {item.rating}
                      </span>
                    </div>

                    {/* Format tag */}
                    <div className="absolute bottom-2 left-2 z-10">
                      <span className="px-2 py-0.5 rounded text-[9px] font-black bg-black/80 text-purple-300 border border-purple-500/30">
                        {item.mediaType === "movie" ? "Movie" : "Series"}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-3.5 flex flex-col justify-between flex-1">
                    <div>
                      <h3 className="font-bold text-xs text-white group-hover:text-purple-400 transition-colors line-clamp-1 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-neutral-400 mt-0.5 flex items-center gap-1">
                        <span>{item.releaseYear}</span>
                        <span>•</span>
                        <span className="line-clamp-1">{item.genres[0]}</span>
                      </p>
                    </div>

                    {/* Quick Watch Link */}
                    <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px]">
                      <span className="text-neutral-500">{item.language}</span>
                      <Link
                        href={`/media/${item.id}`}
                        className="text-purple-400 font-bold group-hover:translate-x-0.5 transition-transform"
                      >
                        Stream &amp; Links →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </main>
  );
}
