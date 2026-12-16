export const revalidate = 300;
import Link from "next/link";
import { 
  getAnimeByCategory, 
  getNostalgicCartoons, 
  getAiringToday
} from "../lib/anilist";
import { 
  Sparkles, 
  PlayCircle, 
  Calendar, 
  Tv, 
  Zap
} from "lucide-react";
import AdvancedFilterConsole from "../components/AdvancedFilterConsole";

interface AnimeCardItem {
  id: number;
  title?: {
    english?: string | null;
    romaji?: string | null;
  };
  coverImage?: {
    extraLarge?: string | null;
    large?: string | null;
  };
}



export const metadata = {
  title: "Anime Multiverse | Japanese Anime, Donghua, Aeni & Classics",
  description: "Browse thousands of Japanese anime, Chinese Donghua, Korean Aeni, and childhood nostalgic cartoons with verified streaming links and scene timestamps."
};

export default async function AnimeHubPage() {
  const [
    trending,
    popular,
    cartoons,
    donghua,
    aeni,
    indianAnim,
    airing
  ] = await Promise.all([
    getAnimeByCategory("TRENDING_DESC", "JP").catch(() => []),
    getAnimeByCategory("POPULARITY_DESC", "JP").catch(() => []),
    getNostalgicCartoons().catch(() => []),
    getAnimeByCategory("POPULARITY_DESC", "CN").catch(() => []),
    getAnimeByCategory("POPULARITY_DESC", "KR").catch(() => []),
    getAnimeByCategory("POPULARITY_DESC", "IN").catch(() => []),
    getAiringToday().catch(() => [])
  ]);

  const categories = [
    { id: "trending", title: "Trending Now in Japan", data: trending, badge: "🔥 HOT", desc: "Top seasonal broadcasts currently airing in Tokyo" },
    { id: "popular", title: "All-Time Masterpieces", data: popular, badge: "👑 GOAT", desc: "Highest ranked anime series and legendary epics" },
    { id: "cartoons", title: "Childhood Nostalgic Hits", data: cartoons, badge: "🎈 90s & 00s", desc: "DBZ, Doraemon, Shin-chan, Pokemon, Beyblade & Cartoon Network memories" },
    { id: "donghua", title: "Chinese Donghua", data: donghua, badge: "🇨🇳 Donghua", desc: "Cultivation sagas, 3D/2D animation & Xianxia fantasy" },
    { id: "aeni", title: "Korean Aeni & Webtoons", data: aeni, badge: "🇰🇷 Aeni", desc: "Solo Leveling, Tower of God & manhwa adaptations" },
    { id: "indian", title: "Indian Animation", data: indianAnim, badge: "🇮🇳 Desi Hits", desc: "Indian animated sagas, mythological epics & animated comedies" }
  ];

  return (
    <main className="min-h-screen bg-[#050505] text-white p-6 md:p-12 pb-28">
      <div className="max-w-7xl mx-auto">
        
        {/* Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-br from-purple-950/40 via-neutral-900 to-black p-8 md:p-12 mb-12 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-rose-600/10 blur-[120px] rounded-full pointer-events-none" />

          <div className="relative z-10 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-xs font-black px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Dedicated Anime Hub
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/5 text-neutral-300 border border-white/10">
                10,000+ Indexed Titles
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
                Free Streams Linked
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 text-white">
              The Anime &amp; Animation Universe
            </h1>
            <p className="text-base md:text-lg text-neutral-300 leading-relaxed mb-8">
              Explore Japanese shonen and seinen epics, Chinese cultivation Donghua, Korean Webtoon Aeni, and nostalgic 90s/00s childhood cartoons with direct free and official streaming links.
            </p>

            {/* Quick Action Navigation */}
            <div className="flex flex-wrap items-center gap-3">
              <Link 
                href="/schedule" 
                className="px-5 py-3 rounded-2xl bg-white text-black font-extrabold text-xs flex items-center gap-2 hover:bg-neutral-200 transition-all shadow-lg"
              >
                <Calendar className="w-4 h-4 text-purple-600" /> Airing Schedule ({airing.length} Today)
              </Link>
              <Link 
                href="/scene-search" 
                className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-extrabold text-xs flex items-center gap-2 border border-white/10 transition-all"
              >
                <Zap className="w-4 h-4 text-amber-400" /> AI Scene Engine
              </Link>
              <Link 
                href="/free" 
                className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-extrabold text-xs flex items-center gap-2 border border-white/10 transition-all"
              >
                <Tv className="w-4 h-4 text-emerald-400" /> Free Live Channels
              </Link>
            </div>
          </div>
        </div>

        {/* Free Streaming Portals Quick Strip */}
        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl mb-12 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-bold text-neutral-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            Direct Streaming Partners:
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <a href="https://hianimes.se/" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-purple-600/30 border border-white/10 text-white font-semibold transition-all">
              🟢 HiAnime (Free)
            </a>
            <a href="https://hianimes.se" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-purple-600/30 border border-white/10 text-white font-semibold transition-all">
              🟠 HiAnime (Free)
            </a>
            <a href="https://crunchyroll.com" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-orange-500/30 border border-white/10 text-white font-semibold transition-all">
              🟠 Crunchyroll (Official)
            </a>
            <a href="https://netflix.com" target="_blank" rel="noreferrer" className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-red-600/30 border border-white/10 text-white font-semibold transition-all">
              🔴 Netflix Anime
            </a>
          </div>
        </div>

        {/* Advanced Multi-Vector Filter Console (Image Reference Implementation) */}
        <AdvancedFilterConsole
          initialType="Anime"
          targetPath="/browse"
          collapsible={true}
        />

        {/* Section Jump Anchors */}
        <div className="flex items-center gap-2 mb-10 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className="px-4 py-2 rounded-xl bg-neutral-900 border border-white/10 hover:border-purple-500/50 text-xs font-bold text-neutral-300 hover:text-white transition-all whitespace-nowrap"
            >
              {c.badge} {c.title}
            </a>
          ))}
        </div>

        {/* Anime Grids By Category */}
        <div className="space-y-16">
          {categories.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6 pb-4 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black px-2.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      {section.badge}
                    </span>
                    <h2 className="text-2xl font-black text-white">{section.title}</h2>
                  </div>
                  <p className="text-xs text-neutral-400 mt-1">{section.desc}</p>
                </div>
                <Link 
                  href={`/search?q=${encodeURIComponent(section.id === "cartoons" ? "cartoon nostalgia" : section.title)}`}
                  className="text-xs text-purple-400 hover:text-purple-300 font-bold transition-colors"
                >
                  View All in Search →
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {section.data.map((item: AnimeCardItem) => {
                  const title = item.title?.english || item.title?.romaji || "Anime Title";
                  const cover = item.coverImage?.extraLarge || item.coverImage?.large;
                  return (
                    <Link
                      key={item.id}
                      href={`/anime/${item.id}`}
                      className="group relative flex flex-col bg-neutral-950 rounded-2xl overflow-hidden border border-white/5 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_20px_rgba(168,85,247,0.2)]"
                    >
                      <div className="relative aspect-[2/3] overflow-hidden bg-neutral-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={cover || undefined} 
                          alt={title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                        
                        {/* Hover Overlay Play Icon */}
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                            <PlayCircle className="w-6 h-6" />
                          </div>
                        </div>

                        <div className="absolute top-2 left-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-black/60 backdrop-blur-md text-white border border-white/10">
                            #{item.id}
                          </span>
                        </div>
                      </div>

                      <div className="p-3 flex flex-col justify-between flex-1">
                        <h3 className="font-bold text-xs text-white group-hover:text-purple-400 transition-colors line-clamp-2 leading-snug">
                          {title}
                        </h3>
                        <div className="mt-2 flex items-center justify-between text-[10px] text-neutral-400">
                          <span>AniList DB</span>
                          <span className="text-purple-400 font-bold group-hover:translate-x-0.5 transition-transform">
                            Details →
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

      </div>
    </main>
  );
}
