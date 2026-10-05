import Hero from "./components/Hero";
import AnimeRow from "./components/AnimeRow";
import AiringSchedule from "./components/AiringSchedule";
import GlobalMediaRow from "./components/GlobalMediaRow";
import Link from "next/link";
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

export const dynamic = 'force-dynamic';

  Sparkles, 
  GitFork, 
  Languages, 
  SlidersHorizontal, 
  Flame, 
  Globe, 
  Tv, 
  Film 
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
    getAnimeByCategory("TRENDING_DESC", "JP"),     // Japanese Trending Anime
    getAnimeByCategory("POPULARITY_DESC", "JP"),   // Japanese All-Time Masterpieces
    getNostalgicCartoons(),                        // Childhood Classics (Doraemon, Shin-chan, DBZ)
    getAnimeByCategory("POPULARITY_DESC", "IN"),   // Indian Animation
    getAnimeByCategory("POPULARITY_DESC", "CN"),   // Chinese Donghua
    getAnimeByCategory("POPULARITY_DESC", "KR"),   // Korean Aeni
    getAiringToday(),                              // Anime Releasing Today
    getAmericanMedia(),                            // Hollywood & US Series
    getChineseMedia(),                             // Chinese C-Dramas & Donghua
    getKoreanMedia(),                              // South Korean K-Dramas & Cinema
    getGermanMedia(),                              // German Cinema & Series (Dark, etc.)
    getIndianMedia(),                              // Indian Cinema (RRR, Kalki, Mirzapur)
    getSpanishAndEuropeanMedia()                   // Spanish Sagas (Money Heist)
  ]);

  return (
    <main className="min-h-screen bg-transparent text-white pb-24 overflow-x-hidden">
      <Hero />
      
      <div id="browse" className="relative -mt-8 pt-8">
        
        {/* Quick Culture & Category Jump Bar */}
        <div className="px-6 md:px-12 max-w-7xl mx-auto mb-8">
          <div className="p-4 rounded-2xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 shadow-xl">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-black uppercase tracking-wider text-neutral-300">
                Explore Everything:
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a href="#airing" className="px-3 py-1 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-xs font-bold border border-purple-500/30 text-purple-300 transition-all flex items-center gap-1.5">
                <span>⚡</span> Releasing Today
              </a>
              <a href="#anime-jp" className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1.5">
                <span>🇯🇵</span> Japanese Anime
              </a>
              <a href="#cartoons" className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1.5">
                <span>🎈</span> Nostalgic Cartoons
              </a>
              <a href="#american" className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1.5">
                <span>🇺🇸</span> Hollywood & US Sagas
              </a>
              <a href="#chinese" className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1.5">
                <span>🇨🇳</span> Chinese C-Drama & Donghua
              </a>
              <a href="#korean" className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1.5">
                <span>🇰🇷</span> Korean K-Drama
              </a>
              <a href="#german" className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1.5">
                <span>🇩🇪</span> German Series (Dark)
              </a>
              <a href="#indian" className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold border border-white/10 text-neutral-300 hover:text-white transition-all flex items-center gap-1.5">
                <span>🇮🇳</span> Indian Blockbusters
              </a>
            </div>
          </div>
        </div>

        {/* 1. ORIGINAL ANIME SCHEDULE: Anime Releasing Today */}
        <section id="airing">
          <AiringSchedule schedule={airingToday} />
        </section>

        {/* 2. THE 4 ADVANCED CORE SYSTEM CAPABILITIES */}
        <div className="px-6 md:px-12 max-w-7xl mx-auto my-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-gradient-to-r from-purple-500/20 to-indigo-500/20 text-purple-300 border border-purple-500/30 uppercase tracking-wider">
                Core Systems
              </span>
              <h2 className="text-2xl md:text-3xl font-black mt-2 text-white">
                Intelligent Entertainment Systems
              </h2>
            </div>
            <p className="text-xs text-neutral-400 hidden sm:block max-w-xs text-right">
              Semantic scene timestamps, spoiler-safe lore graphs, and live language immersion.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Capability 1: Semantic Scene Engine */}
            <Link 
              href="/scene-search" 
              className="p-5 rounded-2xl bg-gradient-to-br from-amber-950/30 via-neutral-900/90 to-neutral-950 border border-amber-500/30 hover:border-amber-400 transition-all duration-300 group flex flex-col justify-between hover:shadow-[0_0_30px_rgba(245,158,11,0.2)]"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center mb-4 text-amber-400 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider">
                  Capability 1
                </span>
                <h3 className="text-lg font-black text-white group-hover:text-amber-300 transition-colors mt-1 mb-2">
                  Semantic Scene Engine
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Search any scene: &ldquo;chemistry teacher blowing up office&rdquo;, &ldquo;Untamed cliff drop&rdquo;, or anime reels to jump to the exact second.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center text-xs font-bold text-amber-400 group-hover:translate-x-1 transition-transform">
                Launch Scene Engine →
              </div>
            </Link>

            {/* Capability 2: Spoiler-Safe Lore Visualizer */}
            <Link 
              href="/lore-graph" 
              className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/30 via-neutral-900/90 to-neutral-950 border border-emerald-500/30 hover:border-emerald-400 transition-all duration-300 group flex flex-col justify-between hover:shadow-[0_0_30px_rgba(16,185,129,0.2)]"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mb-4 text-emerald-400 group-hover:scale-110 transition-transform">
                  <GitFork className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-wider">
                  Capability 2
                </span>
                <h3 className="text-lg font-black text-white group-hover:text-emerald-300 transition-colors mt-1 mb-2">
                  Spoiler-Safe Lore Graph
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Interactive spatial node-graphs for Game of Thrones, Dark, The Untamed & Mahabharata with automated episode spoiler gates.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform">
                Explore Lore Graph →
              </div>
            </Link>

            {/* Capability 3: Universal Language Immersion */}
            <Link 
              href="/immersion-player" 
              className="p-5 rounded-2xl bg-gradient-to-br from-cyan-950/30 via-neutral-900/90 to-neutral-950 border border-cyan-500/30 hover:border-cyan-400 transition-all duration-300 group flex flex-col justify-between hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center mb-4 text-cyan-400 group-hover:scale-110 transition-transform">
                  <Languages className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-extrabold text-cyan-400 uppercase tracking-wider">
                  Capability 3
                </span>
                <h3 className="text-lg font-black text-white group-hover:text-cyan-300 transition-colors mt-1 mb-2">
                  Language Immersion Player
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Hover subtitles for instant auto-pause, word-by-word pronunciation (Pinyin, Romaji), and grammar context across foreign cinema.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center text-xs font-bold text-cyan-400 group-hover:translate-x-1 transition-transform">
                Open Subtitle Player →
              </div>
            </Link>

            {/* Capability 4: Algorithmic Trope & Pacing Matchmaker */}
            <Link 
              href="/matchmaker" 
              className="p-5 rounded-2xl bg-gradient-to-br from-purple-950/30 via-neutral-900/90 to-neutral-950 border border-purple-500/30 hover:border-purple-400 transition-all duration-300 group flex flex-col justify-between hover:shadow-[0_0_30px_rgba(168,85,247,0.2)]"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center mb-4 text-purple-400 group-hover:scale-110 transition-transform">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-extrabold text-purple-400 uppercase tracking-wider">
                  Capability 4
                </span>
                <h3 className="text-lg font-black text-white group-hover:text-purple-300 transition-colors mt-1 mb-2">
                  Trope & Pacing Matchmaker
                </h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Dial in 80% Fast Pacing, 90% Action, 0% Chosen One trope with weighted sorting across anime & global catalog.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center text-xs font-bold text-purple-400 group-hover:translate-x-1 transition-transform">
                Dial Preferences →
              </div>
            </Link>

          </div>
        </div>

        {/* 3. ORIGINAL ANIME PORTAL ROWS */}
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