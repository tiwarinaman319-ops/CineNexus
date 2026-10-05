import Link from "next/link";
import { 
  getTrendingGlobal,
  GlobalMediaItem,
  getStreamingProvidersForMedia
} from "../lib/tmdb";
import { 
  Tv, 
  Sparkles, 
  PlayCircle, 
  Globe, 
  Star, 
  GitFork,
  Search,
  Layers,
  Flame
} from "lucide-react";

export const metadata = {
  title: "Global Web Series & Television | K-Drama, C-Drama, Dark & US Series",
  description: "Binge the world’s most acclaimed television sagas: US prestige thrillers, Korean K-Dramas, Chinese Xianxia epics, German sci-fi (Dark), and Indian series."
};

export default async function SeriesPage({
  searchParams
}: {
  searchParams?: Promise<{ region?: string; free?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const currentRegion = resolvedParams.region || "all";
  const onlyFree = resolvedParams.free === "true";

  const allMedia = await getTrendingGlobal();
  
  // Filter for TV series only
  let series = allMedia.filter(m => m.mediaType === "tv");

  // Region filtering
  if (currentRegion !== "all") {
    series = series.filter(m => m.category === currentRegion);
  }

  // Free filtering
  if (onlyFree) {
    series = series.filter(m => m.freeOnYouTube || m.category === "chinese" || m.category === "indian");
  }

  const regions = [
    { id: "all", label: "All Series", flag: "🌐" },
    { id: "korean", label: "Korean K-Dramas", flag: "🇰🇷" },
    { id: "chinese", label: "Chinese C-Dramas", flag: "🇨🇳" },
    { id: "german", label: "German Thrillers (Dark)", flag: "🇩🇪" },
    { id: "american", label: "US Prestige TV", flag: "🇺🇸" },
    { id: "indian", label: "Indian Web Series", flag: "🇮🇳" },
    { id: "spanish", label: "Spanish Sagas", flag: "🇪🇸" }
  ];

  return (
    <main className="min-h-screen bg-[#050505] text-white p-6 md:p-12 pb-28">
      <div className="max-w-7xl mx-auto">

        {/* Hero Header */}
        <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-br from-indigo-950/40 via-neutral-900 to-black p-8 md:p-12 mb-10 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 blur-[130px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-600/10 blur-[130px] rounded-full pointer-events-none" />

          <div className="relative z-10 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-xs font-black px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider flex items-center gap-1.5">
                <Tv className="w-3.5 h-3.5" /> Prestige Television &amp; Sagas
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/5 text-neutral-300 border border-white/10">
                Multi-Season Epics
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 text-white">
              Global Web Series &amp; K-Dramas
            </h1>
            <p className="text-base md:text-lg text-neutral-300 leading-relaxed mb-6">
              Dive into multi-season phenomena: South Korean sensation (Squid Game), mind-bending German time-travel (Dark), high-fantasy Chinese Xianxia (The Untamed), and intense Indian crime syndicates (Mirzapur).
            </p>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/lore-graph"
                className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)]"
              >
                <GitFork className="w-4 h-4" />
                Spoiler-Safe Lore Graph (Character Timelines)
              </Link>

              <Link
                href={`/series?region=${currentRegion}&free=${onlyFree ? "false" : "true"}`}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all ${
                  onlyFree
                    ? "bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                    : "bg-white/10 text-white hover:bg-white/15 border border-white/10"
                }`}
              >
                <Globe className="w-4 h-4" />
                {onlyFree ? "✓ Showing Free Episodes Only" : "Filter: Free Series (YouTube / Viki)"}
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
                href={`/series?region=${reg.id}${onlyFree ? "&free=true" : ""}`}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                  isSelected
                    ? "bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                    : "bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <span>{reg.flag}</span>
                <span>{reg.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
            Showing {series.length} Television Sagas {currentRegion !== "all" ? `(${currentRegion.toUpperCase()})` : "(Global)"}
          </p>
          <Link
            href="/search"
            className="text-xs text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" /> Search Any Series Title →
          </Link>
        </div>

        {/* Series Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
          {series.map((item) => {
            const providers = getStreamingProvidersForMedia(item);
            const hasFree = providers.free.length > 0;
            return (
              <div
                key={item.id}
                className="group relative flex flex-col bg-neutral-950 rounded-2xl overflow-hidden border border-white/10 hover:border-cyan-500/50 transition-all duration-300 hover:shadow-[0_0_25px_rgba(6,182,212,0.2)]"
              >
                {/* Poster */}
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
                    <div className="w-12 h-12 rounded-full bg-cyan-500 text-black flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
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
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-black bg-cyan-500 text-black flex items-center gap-0.5 shadow-md">
                      <Star className="w-2.5 h-2.5 fill-black" />
                      {item.rating}
                    </span>
                  </div>

                  {/* Seasons Count Badge */}
                  <div className="absolute bottom-2 left-2 z-10">
                    <span className="px-2 py-0.5 rounded text-[9px] font-black bg-black/80 text-cyan-300 border border-cyan-500/30">
                      {item.seasonsCount ? `${item.seasonsCount} Seasons` : item.episodesCount ? `${item.episodesCount} Episodes` : "TV Series"}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-3.5 flex flex-col justify-between flex-1">
                  <div>
                    <h3 className="font-bold text-xs text-white group-hover:text-cyan-400 transition-colors line-clamp-1 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-neutral-400 mt-0.5 flex items-center gap-1">
                      <span>{item.releaseYear}</span>
                      <span>•</span>
                      <span className="line-clamp-1">{item.genres[0]}</span>
                    </p>
                    {item.tone && (
                      <span className="inline-block mt-2 text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-neutral-400 border border-white/5">
                        {item.tone}
                      </span>
                    )}
                  </div>

                  {/* Reference & Stream Quick Anchors */}
                  <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px]">
                    <Link
                      href={`/lore-graph`}
                      className="text-neutral-400 hover:text-cyan-400 font-semibold flex items-center gap-1"
                    >
                      <GitFork className="w-2.5 h-2.5" /> Lore
                    </Link>
                    <Link
                      href={`/media/${item.id}`}
                      className="text-cyan-400 font-bold group-hover:translate-x-0.5 transition-transform"
                    >
                      Episodes &amp; Cast →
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
