export const revalidate = 300;
import Hero, { type FeaturedHeroItem } from "./components/Hero";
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

  // Build dynamic trending slides from live AniList & Global Cinema feeds
  const animeSlides: FeaturedHeroItem[] = (Array.isArray(trendingJP) ? trendingJP : [])
    .slice(0, 3)
    .map((a: {
      id: number | string;
      title: { english?: string | null; romaji: string };
      description?: string | null;
      bannerImage?: string | null;
      coverImage: { extraLarge: string };
      averageScore?: number | null;
      seasonYear?: number | null;
      genres?: string[];
      episodes?: number | null;
    }, idx: number) => ({
      id: String(a.id),
      title: a.title.english || a.title.romaji,
      tagline: idx === 0 ? "Trending #1 Anime Right Now" : "Hot New Season Release",
      overview: a.description
        ? a.description.replace(/<[^>]*>/g, "").slice(0, 180)
        : "Stream the latest trending anime episodes free in HD.",
      backdropImage: a.bannerImage || "",
      posterImage: a.coverImage.extraLarge,
      href: `/anime/${a.id}`,
      type: "anime" as const,
      rating: a.averageScore ? (a.averageScore / 10).toFixed(1) : "8.5",
      year: String(a.seasonYear || "2026"),
      genres: (a.genres || ["Anime", "Action"]).slice(0, 4),
      badge: idx === 0 ? "Trending #1 Anime" : "Trending Anime",
      quality: "1080p FHD",
      durationOrEpisodes: a.episodes ? `${a.episodes} Episodes` : "Ongoing Series",
    }));

  const globalPool = [
    ...(Array.isArray(american) ? american.slice(0, 2) : []),
    ...(Array.isArray(korean) ? korean.slice(0, 1) : []),
    ...(Array.isArray(indian) ? indian.filter((m) => m.id !== "in-rrr").slice(0, 1) : []),
  ];

  const globalSlides: FeaturedHeroItem[] = globalPool.slice(0, 3).map((m) => ({
    id: String(m.id),
    title: m.title,
    tagline: `${m.countryName} • ${m.tone || "Featured Release"}`,
    overview: m.overview,
    backdropImage: m.backdropImage || "",
    posterImage: m.posterImage,
    href: `/media/${m.id}`,
    type: m.mediaType === "tv" ? ("tv" as const) : ("movie" as const),
    rating: String(m.rating || "8.2"),
    year: String(m.releaseYear || "2025"),
    genres: (m.genres || ["Drama"]).slice(0, 4),
    badge: m.mediaType === "tv" ? "Trending Series" : "Trending Movie",
    quality: "4K / FHD",
    durationOrEpisodes: m.episodesCount ? `${m.episodesCount} Episodes` : "Feature Film",
  }));

  const dynamicHeroSlides: FeaturedHeroItem[] = [];
  const maxPairs = Math.max(animeSlides.length, globalSlides.length);
  for (let i = 0; i < maxPairs; i += 1) {
    if (animeSlides[i]) dynamicHeroSlides.push(animeSlides[i]);
    if (globalSlides[i]) dynamicHeroSlides.push(globalSlides[i]);
  }

  return (
    <main className="min-h-screen bg-transparent text-white pb-24 overflow-x-hidden">
      <AutoRefreshFeed />
      <Hero featuredItems={dynamicHeroSlides} />

      <div id="browse" className="relative -mt-6 pt-6">
        
        {/* Quick Hub Dashboard */}
        <DashboardQuickBar />

        {/* Continue Watching History */}
        <ContinueWatchingRow />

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