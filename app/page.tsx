export const revalidate = 300;
import Hero from "./components/Hero";
import AutoRefreshFeed from "./components/AutoRefreshFeed";
import AnimeRow from "./components/AnimeRow";
import AiringSchedule from "./components/AiringSchedule";
import GlobalMediaRow from "./components/GlobalMediaRow";
import ContinueWatchingRow from "./components/ContinueWatchingRow";
import DashboardQuickBar from "./components/DashboardQuickBar";
import { 
  getAnimeByCategory, 
  getNostalgicCartoons, 
  getAiringToday 
} from "./lib/anilist";
import { 
  getAmericanMedia, 
  getChineseMedia, 
  getKoreanMedia, 
  getGermanMedia, 
  getIndianMedia,
  getSpanishAndEuropeanMedia 
} from "./lib/tmdb";
import {
  Globe,
} from "lucide-react";

export default async function Page() {
  // Fetch both Anime Portal data AND Global International Media in parallel
  const [
    trendingJP, 
    popularJP, 
    classics,
    indianAnim,
    donghua, 
    aeni,
    airingToday,
    american,
    chinese,
    korean,
    german,
    indian,
    spanish
  ] = await Promise.all([
    getAnimeByCategory("TRENDING_DESC", "JP").catch(() => []),     // Japanese Trending Anime
    getAnimeByCategory("POPULARITY_DESC", "JP").catch(() => []),   // Japanese All-Time Masterpieces
    getNostalgicCartoons().catch(() => []),                        // Childhood Classics (Doraemon, Shin-chan, DBZ)
    getAnimeByCategory("POPULARITY_DESC", "IN").catch(() => []),   // Indian Animation
    getAnimeByCategory("POPULARITY_DESC", "CN").catch(() => []),   // Chinese Donghua
    getAnimeByCategory("POPULARITY_DESC", "KR").catch(() => []),   // Korean Aeni
    getAiringToday().catch(() => []),                              // Anime Releasing Today
    getAmericanMedia().catch(() => []),                            // Hollywood & US Series
    getChineseMedia().catch(() => []),                             // Chinese C-Dramas & Donghua
    getKoreanMedia().catch(() => []),                              // South Korean K-Dramas & Cinema
    getGermanMedia().catch(() => []),                              // German Cinema & Series (Dark, etc.)
    getIndianMedia().catch(() => []),                              // Indian Cinema (RRR, Kalki, Mirzapur)
    getSpanishAndEuropeanMedia().catch(() => [])                   // Spanish Sagas (Money Heist)
  ]);

  return (
    <main className="min-h-screen bg-transparent text-white pb-24 overflow-x-hidden">
      <AutoRefreshFeed />
      <Hero />
      
      <div id="browse" className="relative -mt-6 pt-6">
        
        {/* Quick Hub Dashboard */}
        <DashboardQuickBar />

        {/* Continue Watching History (shown when user has watched titles) */}
        <ContinueWatchingRow />

        {/* Quick Culture & Category Jump Bar */}
        <div className="px-4 sm:px-6 md:px-12 max-w-7xl mx-auto mb-8">
          <div className="px-4 py-3 rounded-2xl bg-neutral-900/70 border border-white/10 backdrop-blur-xl flex flex-wrap items-center justify-between gap-2.5 shadow-lg">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-purple-400" />
              <span className="text-[11px] font-black uppercase tracking-wider text-neutral-300">
                Jump To:
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <a href="#airing" className="px-2.5 py-1 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-xs font-bold border border-purple-500/30 text-purple-300 transition-all flex items-center gap-1">
                <span>⚡</span> Releasing Today
              </a>
              <a href="#anime-jp" className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1">
                <span>🇯🇵</span> Anime
              </a>
              <a href="#cartoons" className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1">
                <span>🎈</span> Cartoons
              </a>
              <a href="#american" className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1">
                <span>🇺🇸</span> Hollywood
              </a>
              <a href="#indian" className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1">
                <span>🇮🇳</span> Indian Cinema
              </a>
              <a href="#korean" className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1">
                <span>🇰🇷</span> K-Drama
              </a>
              <a href="#chinese" className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1">
                <span>🇨🇳</span> C-Drama
              </a>
              <a href="#german" className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1">
                <span>🇩🇪</span> German
              </a>
            </div>
          </div>
        </div>

        {/* 1. ORIGINAL ANIME SCHEDULE: Anime Releasing Today */}
        <section id="airing">
          <AiringSchedule schedule={airingToday} />
        </section>

        {/* 2. ORIGINAL ANIME PORTAL ROWS */}
        <section id="anime-jp">
          <AnimeRow title="Top Japanese Masterpieces" animeList={popularJP} />
        </section>

        <section id="trending">
          <AnimeRow title="Trending in Japan" animeList={trendingJP} />
        </section>
        
        {/* The Nostalgic Childhood Cartoons Section */}
        <section id="cartoons">
          <AnimeRow title="Nostalgic Childhood Classics (Doraemon, Shin-chan & DBZ)" animeList={classics} />
        </section>
        
        {/* 4. GLOBAL INTERNATIONAL ENTERTAINMENT ROWS */}
        <section id="american">
          <GlobalMediaRow 
            title="American & Hollywood Blockbusters 🇺🇸" 
            badge="Hollywood" 
            subtitle="Visionary directors, high-concept sci-fi & prestige US series" 
            mediaList={american} 
          />
        </section>

        <section id="chinese">
          <GlobalMediaRow 
            title="Chinese Masterpieces, C-Dramas & Donghua 🇨🇳" 
            badge="East Asia" 
            subtitle="Xianxia cultivation epics, Three-Body hard sci-fi & Wuxia martial legends" 
            mediaList={chinese} 
          />
        </section>

        <section id="korean">
          <GlobalMediaRow 
            title="South Korean K-Dramas & Cinema 🇰🇷" 
            badge="Hallyu Wave" 
            subtitle="Award-winning thrillers, survival games & sweeping romances" 
            mediaList={korean} 
          />
        </section>

        <section id="german">
          <GlobalMediaRow 
            title="German Cinema & Prestige Series 🇩🇪" 
            badge="European Masterpieces" 
            subtitle="Mind-bending temporal loops, Weimar Republic noir & historical anti-war epics" 
            mediaList={german} 
          />
        </section>

        <section id="indian">
          <GlobalMediaRow 
            title="Indian Cinema & Web Series 🇮🇳" 
            badge="Bollywood & Pan-India" 
            subtitle="High-octane spectacles from RRR, Kalki 2898 AD to Mirzapur & Baahubali" 
            mediaList={indian} 
          />
        </section>

        <section id="spanish">
          <GlobalMediaRow 
            title="Spanish & Latin American Sagas 🇪🇸" 
            badge="High Stakes" 
            subtitle="Mastermind heists, ideological resistance & suspense thrillers" 
            mediaList={spanish} 
          />
        </section>

        {/* Asian Animation Sections from original anime portal */}
        <section id="donghua">
          <AnimeRow title="Top Chinese Donghua" animeList={donghua} />
        </section>

        <section id="aeni">
          <AnimeRow title="Top Korean Aeni" animeList={aeni} />
        </section>

        <section id="indian-anim">
          <AnimeRow title="Indian Animated Films & Series" animeList={indianAnim} />
        </section>

      </div>
    </main>
  );
}