export const dynamic = 'force-dynamic';
import Link from "next/link";
import { 
  getTrendingGlobal,
  getCuratedFreeGlobalMedia,
  GlobalMediaItem,
  getReferenceLinksForMedia,
  getStreamingProvidersForMedia
} from "../lib/tmdb";
import { 


  Film, 
  Sparkles, 
  PlayCircle, 
  Tv, 
  Globe, 
  Star, 
  CheckCircle2, 
  ExternalLink,
  Flame,
  Search
} from "lucide-react";

export const metadata = {
  title: "Global Cinema Vault | Hollywood, Bollywood, Korean & German Movies",
  description: "Explore world cinema across Hollywood, Indian Bollywood, South Korean thrillers, German masterpieces, and European epics with free and subscription streaming links."
};

export default async function MoviesPage({
  searchParams
}: {
  searchParams?: Promise<{ region?: string; free?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const currentRegion = resolvedParams.region || "all";
  const onlyFree = resolvedParams.free === "true";

  const allMedia = await getTrendingGlobal();
  
  // Filter for movies only
  let movies = allMedia.filter(m => m.mediaType === "movie");

  // Region filtering
  if (currentRegion !== "all") {
    movies = movies.filter(m => m.category === currentRegion);
  }

  // Free filtering
  if (onlyFree) {
    movies = movies.filter(m => m.freeOnYouTube || m.category === "chinese" || m.category === "indian" || m.id.toString().includes("de-all-quiet"));
  }

  const regions = [
    { id: "all", label: "All Cinema", flag: "🌐" },
    { id: "american", label: "Hollywood", flag: "🇺🇸" },
    { id: "indian", label: "Bollywood & Indian", flag: "🇮🇳" },
    { id: "korean", label: "Korean Cinema", flag: "🇰🇷" },
    { id: "chinese", label: "Chinese Epics", flag: "🇨🇳" },
    { id: "german", label: "German Cinema", flag: "🇩🇪" },
    { id: "spanish", label: "Spanish & European", flag: "🇪🇸" }
  ];

  return (
    <main className="min-h-screen bg-[#050505] text-white p-6 md:p-12 pb-28">
      <div className="max-w-7xl mx-auto">

        {/* Hero Header */}
        <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-br from-amber-950/30 via-neutral-900 to-black p-8 md:p-12 mb-10 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-600/10 blur-[130px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-red-600/10 blur-[130px] rounded-full pointer-events-none" />

          <div className="relative z-10 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-xs font-black px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase tracking-wider flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5" /> Global Cinema Vault
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/5 text-neutral-300 border border-white/10">
                4K UHD &amp; Legal AVOD
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 text-white">
              Worldwide Cinema &amp; Blockbusters
            </h1>
            <p className="text-base md:text-lg text-neutral-300 leading-relaxed mb-6">
              From Christopher Nolan’s Hollywood spectacles and Indian mega-blockbusters (RRR, Kalki) to Korean award winners (Parasite) and German war epics (All Quiet on the Western Front).
            </p>

            {/* Quick Free Streams Switch */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/movies?region=${currentRegion}&free=${onlyFree ? "false" : "true"}`}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
                  onlyFree
                    ? "bg-amber-500 text-black shadow-[0_0_20px_rgba(245,158,11,0.4)]"
                    : "bg-white/10 text-white hover:bg-white/15 border border-white/10"
                }`}
              >
                <Tv className="w-4 h-4" />
                {onlyFree ? "✓ Showing 100% Free Movies Only" : "Filter: Free Legal Movies (YouTube / Tubi)"}
              </Link>
              
              <Link
                href="/scene-search"
                className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white font-bold text-xs border border-white/10 transition-all flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                Find Movie by Scene Description
              </Link>
            </div>
          </div>
        </div>

        {/* Culture & Region Selector Tabs */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          {regions.map((reg) => {
            const isSelected = currentRegion === reg.id;
            return (
              <Link
                key={reg.id}
                href={`/movies?region=${reg.id}${onlyFree ? "&free=true" : ""}`}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                  isSelected
                    ? "bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                    : "bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <span>{reg.flag}</span>
                <span>{reg.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Results Count & Quick Search Link */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
            Showing {movies.length} Cinema Masterpieces {currentRegion !== "all" ? `(${currentRegion.toUpperCase()})` : "(Global)"}
          </p>
          <Link
            href="/search"
            className="text-xs text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" /> Search Any Movie Title →
          </Link>
        </div>

        {/* Movies Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
          {movies.map((item) => {
            const providers = getStreamingProvidersForMedia(item);
            const hasFree = providers.free.length > 0;
            return (
              <div
                key={item.id}
                className="group relative flex flex-col bg-neutral-950 rounded-2xl overflow-hidden border border-white/10 hover:border-amber-500/50 transition-all duration-300 hover:shadow-[0_0_25px_rgba(245,158,11,0.2)]"
              >
                {/* Poster & Badges */}
                <div className="relative aspect-[2/3] overflow-hidden bg-neutral-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.posterImage}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                  {/* Play Overlay */}
                  <Link
                    href={`/media/${item.id}`}
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                  >
                    <div className="w-12 h-12 rounded-full bg-amber-500 text-black flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <PlayCircle className="w-6 h-6" fill="black" />
                    </div>
                  </Link>

                  {/* Regional Flag Badge */}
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

                  {/* Free badge */}
                  {hasFree && (
                    <div className="absolute bottom-2 left-2 z-10">
                      <span className="px-2 py-0.5 rounded text-[9px] font-black bg-emerald-500 text-black shadow-md">
                        FREE STREAM
                      </span>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="p-3.5 flex flex-col justify-between flex-1">
                  <div>
                    <h3 className="font-bold text-xs text-white group-hover:text-amber-400 transition-colors line-clamp-1 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-neutral-400 mt-0.5 flex items-center gap-1">
                      <span>{item.releaseYear}</span>
                      <span>•</span>
                      <span className="line-clamp-1">{item.genres[0]}</span>
                    </p>
                  </div>

                  {/* Reference & Stream Quick Anchors */}
                  <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px]">
                    <a
                      href={`https://www.imdb.com/find?q=${encodeURIComponent(item.title)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-neutral-400 hover:text-amber-400 font-semibold"
                    >
                      IMDb ↗
                    </a>
                    <Link
                      href={`/media/${item.id}`}
                      className="text-amber-400 font-bold group-hover:translate-x-0.5 transition-transform"
                    >
                      Watch &amp; Info →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </main>
  );
}
