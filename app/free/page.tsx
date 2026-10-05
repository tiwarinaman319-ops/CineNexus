import Link from "next/link";
import { getCuratedFreeAnime } from "../lib/anilist";
import { getCuratedFreeGlobalMedia } from "../lib/tmdb";
import { Tv, Play, Film, Globe, Sparkles, ExternalLink, Star } from "lucide-react";

type AnimeResult = {
  id: number | string;
  title: {
    english?: string | null;
    romaji: string;
  };
  coverImage: {
    extraLarge: string;
  };
};

export default async function FreeHubPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const resolvedParams = await searchParams;
  const filter = typeof resolvedParams.filter === "string" ? resolvedParams.filter : "all";

  const [animeResults, globalFreeResults] = await Promise.all([
    getCuratedFreeAnime().catch(() => []),
    getCuratedFreeGlobalMedia().catch(() => [])
  ]);

  return (
    <main className="min-h-screen bg-[#06070a] text-white pt-28 pb-24 relative overflow-x-hidden">
      {/* Background Glows */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[10%] left-[-10%] w-[50vw] h-[50vw] bg-red-600/10 blur-[180px] rounded-full mix-blend-screen" />
        <div className="absolute top-[40%] right-[-10%] w-[45vw] h-[45vw] bg-purple-600/10 blur-[180px] rounded-full mix-blend-screen" />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 text-red-400 border border-red-500/30 text-xs font-bold mb-3 uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              100% Legal &amp; Official Free Streams
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white flex items-center gap-3">
              <Tv className="w-10 h-10 text-red-500" />
              <span>Free Movies, Series &amp; Anime</span>
            </h1>
            <p className="text-neutral-400 text-sm md:text-base mt-2 max-w-2xl leading-relaxed">
              Full movies and complete web series officially and legally distributed for free on <span className="text-red-400 font-bold">YouTube</span> (by Tencent, Bilibili, Dharma, Netzkino, Goldmines, Muse Asia) and top free AVOD platforms (Tubi, Viki, JioHotstar).
            </p>
          </div>

          {/* Quick Legal Free Portal Links */}
          <div className="flex flex-wrap items-center gap-2.5 p-4 rounded-2xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl">
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider mr-1">Direct Hubs:</span>
            <a href="https://www.youtube.com/feed/storefront" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-red-400 border border-white/10 transition-all flex items-center gap-1">
              <span>🔴 YouTube Free (Worldwide)</span>
              <ExternalLink className="w-3 h-3 text-neutral-400" />
            </a>
            <a href="https://hianimes.se/" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-emerald-300 border border-white/10 transition-all flex items-center gap-1">
              <span>🟢 HiAnime Portal</span>
              <ExternalLink className="w-3 h-3 text-neutral-400" />
            </a>
            <a href="https://www.viki.com" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-cyan-300 border border-white/10 transition-all flex items-center gap-1">
              <span>🟣 Viki Asian TV</span>
              <ExternalLink className="w-3 h-3 text-neutral-400" />
            </a>
            <a href="https://www.hotstar.com" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-pink-400 border border-white/10 transition-all flex items-center gap-1">
              <span>🇮🇳 JioHotstar (Free &amp; VIP)</span>
              <ExternalLink className="w-3 h-3 text-neutral-400" />
            </a>
            <a href="https://tubitv.com" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-yellow-300 border border-white/10 transition-all flex items-center gap-1">
              <span>🟡 Tubi TV (US Region)</span>
              <ExternalLink className="w-3 h-3 text-neutral-400" />
            </a>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-2 mb-10 overflow-x-auto pb-2 scrollbar-hide">
          <Link
            href="/free?filter=all"
            className={`px-5 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all shrink-0 ${
              filter === "all" ? "bg-red-600 text-white shadow-lg shadow-red-600/30" : "bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white"
            }`}
          >
            All Free Releases ({globalFreeResults.length + animeResults.length})
          </Link>
          <Link
            href="/free?filter=global"
            className={`px-5 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all shrink-0 ${
              filter === "global" ? "bg-red-600 text-white shadow-lg shadow-red-600/30" : "bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white"
            }`}
          >
            🎬 Movies &amp; Web Series ({globalFreeResults.length})
          </Link>
          <Link
            href="/free?filter=anime"
            className={`px-5 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all shrink-0 ${
              filter === "anime" ? "bg-red-600 text-white shadow-lg shadow-red-600/30" : "bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white"
            }`}
          >
            🎌 Free Anime (YouTube / Muse / Ani-One) ({animeResults.length})
          </Link>
        </div>

        {/* SECTION 1: FREE MOVIES & WEB SERIES (YOUTUBE / TUBI / VIKI) */}
        {(filter === "all" || filter === "global") && globalFreeResults.length > 0 && (
          <div className="mb-16">
            <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
                  <Film className="w-5 h-5 text-red-500" />
                  Free Movies &amp; Complete Web Series ({globalFreeResults.length})
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Available in full HD legally on YouTube channels (Tencent, Bilibili, Dharma, Netzkino) &amp; Tubi TV.
                </p>
              </div>
              <span className="text-xs text-emerald-400 font-bold hidden sm:block">100% Free to Watch</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {globalFreeResults.map((media) => (
                <Link
                  key={media.id}
                  href={`/media/${media.id}`}
                  className="group block rounded-2xl overflow-hidden bg-neutral-900/80 border border-white/10 shadow-lg hover:border-red-500/50 hover:shadow-2xl transition-all duration-300"
                >
                  <div className="aspect-[2/3] w-full relative overflow-hidden bg-neutral-950">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={media.posterImage || media.backdropImage}
                      alt={media.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Country Badge */}
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[9px] font-extrabold uppercase text-white border border-white/10 flex items-center gap-1">
                      <span>{media.countryFlag}</span>
                      <span>{media.category}</span>
                    </div>

                    {/* Rating Badge */}
                    <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-bold text-amber-300 border border-white/10">
                      <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                      {media.rating}
                    </div>

                    {/* Free Badge */}
                    <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-red-600/90 text-white text-[9px] font-black uppercase flex items-center gap-1 shadow-lg">
                      <Play className="w-2.5 h-2.5 fill-white" />
                      <span>{media.freeOnYouTube ? "Free on YouTube" : "Free Stream"}</span>
                    </div>

                    {/* Hover Play Button */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-70 group-hover:opacity-90 transition-opacity flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300">
                        <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                      </div>
                    </div>
                  </div>

                  <div className="p-3">
                    <p className="text-[10px] text-red-400 font-bold mb-0.5">
                      {media.countryFlag} {media.releaseYear} • {media.language}
                    </p>
                    <h3 className="text-xs md:text-sm font-bold text-white truncate group-hover:text-red-300 transition-colors">
                      {media.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 2: FREE ANIME STREAMS (MUSE ASIA, ANI-ONE ON YOUTUBE) */}
        {(filter === "all" || filter === "anime") && animeResults.length > 0 && (
          <div>
            <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse" />
                  Official Free Anime Broadcasts ({animeResults.length})
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Stream full episodes legally on official YouTube channels: Muse Asia, Muse India &amp; Ani-One.
                </p>
              </div>
              <span className="text-xs text-purple-400 font-bold hidden sm:block">Legal AniList Releases</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {animeResults.map((anime: AnimeResult) => (
                <Link
                  href={`/anime/${anime.id}`}
                  key={anime.id}
                  className="group relative rounded-2xl overflow-hidden bg-neutral-900 border border-white/10 hover:border-red-500/50 transition-all duration-300"
                >
                  <div className="aspect-[2/3] w-full relative overflow-hidden bg-neutral-950">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={anime.coverImage.extraLarge}
                      alt={anime.title.romaji}
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-red-600/90 text-white text-[9px] font-black uppercase flex items-center gap-1 shadow-md">
                      <Play className="w-2.5 h-2.5 fill-white" />
                      <span>YouTube</span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-neutral-900">
                    <h3 className="text-xs font-bold text-white truncate group-hover:text-red-400 transition-colors">
                      {anime.title.english || anime.title.romaji}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </main>
  );
}