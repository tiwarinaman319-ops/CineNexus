import Link from "next/link";
import { getCuratedFreeAnime } from "../lib/anilist";
import { getCuratedFreeGlobalMedia } from "../lib/tmdb";
import { Tv, Play, Film, ExternalLink, Star, Globe, Trophy, Download, Sparkles } from "lucide-react";

const FREE_SITES_FOR_YOU = [
  {
    name: "Muse Asia",
    url: "https://www.youtube.com/@MuseAsia",
    category: "Official Anime • YouTube",
    badge: "100% Free Legal",
    description: "Official free licensed anime episodes & simulcasts on YouTube.",
    accent: "from-rose-500/20 to-pink-500/20 border-rose-500/30 text-rose-300",
    internal: false,
  },
  {
    name: "Muse India",
    url: "https://www.youtube.com/@MuseIndia",
    category: "Anime India • Hindi/Eng",
    badge: "100% Free Legal",
    description: "Official free anime for India with English & Hindi subtitles/dubs.",
    accent: "from-orange-500/20 to-amber-500/20 border-orange-500/30 text-orange-300",
    internal: false,
  },
  {
    name: "Ani-One Asia",
    url: "https://www.youtube.com/@AniOneAsia",
    category: "Official Anime • YouTube",
    badge: "Free Simulcast",
    description: "Medialink's official YouTube channel for free licensed anime series.",
    accent: "from-sky-500/20 to-cyan-500/20 border-sky-500/30 text-sky-300",
    internal: false,
  },
  {
    name: "Ani-One India",
    url: "https://www.youtube.com/@AniOneIndia",
    category: "Anime India • YouTube",
    badge: "100% Free Legal",
    description: "Free licensed anime curated for Indian viewers on YouTube.",
    accent: "from-emerald-500/20 to-green-500/20 border-emerald-500/30 text-emerald-300",
    internal: false,
  },
  {
    name: "CineJoy Art",
    url: "https://cinejoy.art/",
    category: "Anime • Movies • Series",
    badge: "On Our Servers",
    description: "Multi-server free streaming hub integrated directly into our player.",
    accent: "from-cyan-500/20 to-fuchsia-500/20 border-cyan-500/30 text-cyan-300",
    internal: false,
  },
  {
    name: "Flixer Engine",
    url: "/browse",
    category: "In-Site 1080p Server",
    badge: "On Our Servers",
    description: "Primary in-site 1080p FHD streaming engine for movies, anime & series.",
    accent: "from-purple-500/20 to-fuchsia-500/20 border-purple-500/30 text-purple-300",
    internal: true,
  },
  {
    name: "CineJoy Pro",
    url: "/browse",
    category: "In-Site HD Server",
    badge: "On Our Servers",
    description: "Fast 1080p HD backup server built into every CineNexus watch page.",
    accent: "from-indigo-500/20 to-cyan-500/20 border-indigo-500/30 text-indigo-300",
    internal: true,
  },
  {
    name: "VidFast Pro",
    url: "/browse",
    category: "In-Site Fast Mirror",
    badge: "On Our Servers",
    description: "Low-latency streaming mirror available inside the CineNexus player.",
    accent: "from-teal-500/20 to-emerald-500/20 border-teal-500/30 text-teal-300",
    internal: true,
  },
  {
    name: "DistroTV",
    url: "https://www.distro.tv/",
    category: "Live TV & Movies",
    badge: "100% Free",
    description: "Free ad-supported live channels, news, sports, and on-demand films.",
    accent: "from-violet-500/20 to-indigo-500/20 border-violet-500/30 text-violet-300",
    internal: false,
  },
  {
    name: "Goldmines Official",
    url: "https://www.youtube.com/@GoldminesTelefilms",
    category: "Bollywood & South",
    badge: "YouTube Official",
    description: "Full-length Hindi & South Indian dubbed blockbusters in HD.",
    accent: "from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-300",
    internal: false,
  },
  {
    name: "Netzkino",
    url: "https://www.youtube.com/@netzkino",
    category: "Full Movies • YouTube",
    badge: "100% Free Legal",
    description: "Official free full-length feature films & cult classics on YouTube.",
    accent: "from-red-500/20 to-orange-500/20 border-red-500/30 text-red-300",
    internal: false,
  },
  {
    name: "Tencent Video",
    url: "https://www.youtube.com/@TencentVideo",
    category: "C-Drama & Donghua",
    badge: "YouTube Official",
    description: "Official free Chinese dramas, donghua animations & variety shows.",
    accent: "from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-300",
    internal: false,
  },
  {
    name: "YouTube Free",
    url: "https://www.youtube.com/feed/storefront",
    category: "Global Movies",
    badge: "Ad-Supported",
    description: "Official free-with-ads movies and anime from studios worldwide.",
    accent: "from-red-500/20 to-rose-500/20 border-red-500/30 text-red-300",
    internal: false,
  },
  {
    name: "Viki Asian TV",
    url: "https://www.viki.com",
    category: "K-Drama & Asian",
    badge: "Free Tier",
    description: "Korean, Chinese, and Japanese dramas with community subtitles.",
    accent: "from-sky-500/20 to-blue-500/20 border-sky-500/30 text-sky-300",
    internal: false,
  },
  {
    name: "JioHotstar",
    url: "https://www.hotstar.com",
    category: "India • Sports • TV",
    badge: "Free & VIP",
    description: "Indian shows, highlights, and free-tier entertainment.",
    accent: "from-pink-500/20 to-purple-500/20 border-pink-500/30 text-pink-300",
    internal: false,
  },
  {
    name: "Tubi TV",
    url: "https://tubitv.com",
    category: "Hollywood & Anime",
    badge: "US Free AVOD",
    description: "Thousands of free Hollywood movies, series, and classic anime.",
    accent: "from-yellow-500/20 to-amber-500/20 border-yellow-500/30 text-yellow-300",
    internal: false,
  },
  {
    name: "Live Cricket Hub",
    url: "/sports",
    category: "Web2TV • Scorecard",
    badge: "In-Site Live",
    description: "Watch live cricket streams with real-time batter & bowler scorecards.",
    accent: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-300",
    internal: true,
  },
  {
    name: "Free Downloads & Torrents",
    url: "/downloads",
    category: "MP4 & .torrent",
    badge: "Direct + Torrent",
    description: "Download free public-domain movies & animations as MP4 or .torrent.",
    accent: "from-fuchsia-500/20 to-cyan-500/20 border-fuchsia-500/30 text-fuchsia-300",
    internal: true,
  },
];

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
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-bold mb-3 uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            Free Sites For You
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white flex items-center gap-3">
            <Globe className="w-10 h-10 text-cyan-400" />
            <span>Free Sites &amp; Streaming Hubs</span>
          </h1>
          <p className="text-neutral-400 text-sm md:text-base mt-2 max-w-2xl leading-relaxed">
            All the free streaming platforms, live cricket hubs, and direct MP4 download portals integrated into CineNexus—organized in one place.
          </p>
        </div>

        {/* Free Sites For You Grid */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-fuchsia-400" />
              <span>Free Sites For You</span>
            </h2>
            <span className="text-xs font-semibold text-neutral-400">{FREE_SITES_FOR_YOU.length} Platforms</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FREE_SITES_FOR_YOU.map((site) => {
              const cardContent = (
                <div className={`h-full p-4 rounded-2xl bg-gradient-to-br ${site.accent} bg-neutral-900/80 border backdrop-blur-xl hover:scale-[1.01] transition-all flex flex-col justify-between gap-3`}>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider opacity-80">{site.category}</span>
                      <span className="px-2 py-0.5 rounded-full bg-black/40 border border-white/10 text-[10px] font-bold text-white">
                        {site.badge}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                      {site.url === "/sports" ? (
                        <Trophy className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : site.url === "/downloads" ? (
                        <Download className="w-4 h-4 text-fuchsia-400 shrink-0" />
                      ) : (
                        <Tv className="w-4 h-4 shrink-0" />
                      )}
                      <span>{site.name}</span>
                    </h3>
                    <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed">{site.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs font-bold text-white/90">
                    <span>{site.internal ? "Open in CineNexus" : "Visit Free Site"}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </div>
                </div>
              );

              return site.internal ? (
                <Link key={site.name} href={site.url} className="block h-full">
                  {cardContent}
                </Link>
              ) : (
                <a key={site.name} href={site.url} target="_blank" rel="noreferrer" className="block h-full">
                  {cardContent}
                </a>
              );
            })}
          </div>
        </section>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-2 mb-10 overflow-x-auto pb-2 scrollbar-hide">
          <Link
            href="/free?filter=all"
            className={`px-5 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all shrink-0 ${filter === "all" ? "bg-red-600 text-white shadow-lg shadow-red-600/30" : "bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white"
              }`}
          >
            All Free Releases ({globalFreeResults.length + animeResults.length})
          </Link>
          <Link
            href="/free?filter=global"
            className={`px-5 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all shrink-0 ${filter === "global" ? "bg-red-600 text-white shadow-lg shadow-red-600/30" : "bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white"
              }`}
          >
            🎬 Movies &amp; Web Series ({globalFreeResults.length})
          </Link>
          <Link
            href="/free?filter=anime"
            className={`px-5 py-2.5 rounded-2xl text-xs md:text-sm font-bold transition-all shrink-0 ${filter === "anime" ? "bg-red-600 text-white shadow-lg shadow-red-600/30" : "bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white"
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