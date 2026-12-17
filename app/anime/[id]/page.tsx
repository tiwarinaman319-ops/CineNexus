import { getAnimeDetails } from "../../lib/anilist";
import { getMediaDetails } from "../../lib/tmdb";
import { withCoalescedCache } from "../../lib/requestCache";
import VideoPlayer from "../../components/VideoPlayer";
import OmniStreamPlayer, { POPULAR_ANIME_TMDB_MAP } from "../../components/OmniStreamPlayer";
import WatchlistButton from "../../components/WatchlistButton";
import FavoriteButton from "../../components/FavoriteButton";
import { redirect } from "next/navigation";
import { ExternalLink, Database, Globe, Play, Sparkles } from "lucide-react";

type ExternalLinkItem = {
  site: string;
  url: string;
  type?: string | null;
};

type AnimeDetails = {
  id: number | string;
  title: {
    english?: string | null;
    romaji: string;
  };
  description?: string | null;
  bannerImage?: string | null;
  coverImage?: {
    large?: string | null;
  };
  trailer?: {
    id?: string | null;
    site?: string | null;
  };
  episodes?: number | null;
  nextAiringEpisode?: {
    episode?: number | null;
  } | null;
  genres?: string[];
  averageScore?: number;
  characters?: {
    edges: {
      role: string;
      node: {
        id: number;
        name: { full: string };
        image: { medium: string };
      };
    }[];
  };
  externalLinks?: ExternalLinkItem[];
};

function getAnimeReferenceLinks(anime: {
  id: number | string;
  title: { english?: string | null; romaji: string };
}) {
  const title = anime.title.english || anime.title.romaji;
  const qTitle = encodeURIComponent(title);

  return [
    {
      site: "AniList",
      url: `https://anilist.co/anime/${anime.id}`,
      description: "Official AniList anime database sheet, relations & staff credits",
      badge: "AniList Live",
      color: "bg-blue-600 text-white"
    },
    {
      site: "MyAnimeList (MAL)",
      url: `https://myanimelist.net/anime.php?q=${qTitle}`,
      description: "MAL worldwide member score, ranked popularity & user reviews",
      badge: "MAL Score",
      color: "bg-blue-500 text-white"
    },
    {
      site: "IMDb",
      url: `https://www.imdb.com/find?q=${qTitle}&s=tt`,
      description: "Global IMDb rating, episodic breakdown & voice cast credits",
      badge: "IMDb Dossier",
      color: "bg-amber-400 text-black"
    },
    {
      site: "JustWatch",
      url: `https://www.justwatch.com/us/search?q=${qTitle}`,
      description: "Live streaming & simulcast legal availability in your country",
      badge: "Stream Tracker",
      color: "bg-yellow-500 text-black"
    },
    {
      site: "Wikipedia",
      url: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(title + " anime")}`,
      description: "Production history, manga serialization & cultural impact",
      badge: "Encyclopedia",
      color: "bg-neutral-200 text-black"
    },
    {
      site: "Rotten Tomatoes",
      url: `https://www.rottentomatoes.com/search?search=${qTitle}`,
      description: "Tomatometer critic ratings and audience popcorn consensus",
      badge: "Critic Consensus",
      color: "bg-red-600 text-white"
    },
    {
      site: "Reddit /r/anime",
      url: `https://www.reddit.com/r/anime/search/?q=${qTitle}&restrict_sr=1`,
      description: "Official episode discussion threads, fan art & theories",
      badge: "Community",
      color: "bg-orange-600 text-white"
    },
    {
      site: "YouTube Official & Clips",
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(title + " anime official clips episodes")}`,
      description: "Official Muse Asia, Ani-One & Crunchyroll releases and clips",
      badge: "Clips & OST",
      color: "bg-red-500 text-white"
    },
    {
      site: "Anime-Planet",
      url: `https://www.anime-planet.com/anime/all?name=${qTitle}`,
      description: "Character rankings, custom user lists & anime recommendations",
      badge: "Anime Catalog",
      color: "bg-emerald-600 text-white"
    }
  ];
}

export default async function AnimePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  let anime: AnimeDetails | null = null;
  
  if (resolvedParams.id.startsWith("tmdb-")) {
    redirect(`/media/${resolvedParams.id}`);
  }

  try {
    anime = await getAnimeDetails(resolvedParams.id);
  } catch {
    // try fallback
  }

  if (!anime) {
    const fallbackMedia = await getMediaDetails(resolvedParams.id);
    if (fallbackMedia) {
      redirect(`/media/${fallbackMedia.id}`);
    }
    return <main className="min-h-screen bg-neutral-950 text-white p-12 text-center">Title not found.</main>;
  }

  const cleanDescription = anime.description?.replace(/<[^>]*>?/gm, "") ?? "";
  const fullStreamingLinks = anime.externalLinks?.filter((link) => link.type === "STREAMING") ?? [];
  const characterList = anime.characters?.edges || [];
  const animeRefLinks = getAnimeReferenceLinks(anime);

  // Server-side TMDB ID resolution so embed players work instantly
  const strAnimeId = String(anime.id);
  let animeTmdbId: number | string | undefined = POPULAR_ANIME_TMDB_MAP[strAnimeId];
  if (!animeTmdbId) {
    animeTmdbId = await withCoalescedCache<number | string | undefined>(
      `anizip-tmdb:${strAnimeId}`,
      86_400_000,
      async () => {
        try {
          const mappingRes = await fetch(
            `https://api.ani.zip/mappings?anilist_id=${strAnimeId}`,
            {
              cache: "no-store",
              signal: AbortSignal.timeout(4000),
            }
          );
          if (!mappingRes.ok) return undefined;
          const mappingData = await mappingRes.json();
          return mappingData?.mappings?.themoviedb_id || mappingData?.mappings?.tmdb_id;
        } catch {
          return undefined;
        }
      }
    );
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-white pb-20">
      <div className="w-full h-[32vh] sm:h-[38vh] md:h-[42vh] relative">
        {anime.bannerImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={anime.bannerImage} alt="Banner" className="w-full h-full object-cover opacity-50" />
        ) : (
          <div className="w-full h-full bg-neutral-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-20 sm:-mt-28 md:-mt-32 relative z-10">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
          <div className="w-44 sm:w-52 md:w-64 mx-auto md:mx-0 shrink-0 self-start md:sticky md:top-8 space-y-4">
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-neutral-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={anime.coverImage?.large ?? ""} alt="Cover" className="w-full h-auto object-cover" />
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-neutral-400 font-semibold">Rating</span>
                <span className="font-black text-amber-300">
                  {anime.averageScore ? `${anime.averageScore}%` : "N/A"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400 font-semibold">Episodes</span>
                <span className="font-bold text-white">
                  {anime.episodes ||
                    (anime.nextAiringEpisode?.episode
                      ? `${anime.nextAiringEpisode.episode - 1}+ (Airing)`
                      : "Ongoing")}
                </span>
              </div>
              {anime.genres && anime.genres.length > 0 && (
                <div className="pt-2 border-t border-white/10 flex flex-wrap gap-1.5">
                  {anime.genres.slice(0, 5).map((g) => (
                    <span
                      key={g}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-200 border border-purple-500/25 font-semibold"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-2 md:pt-32 flex-1 min-w-0">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black mb-4">{anime.title.english || anime.title.romaji}</h1>
            <p className="text-neutral-300 text-base md:text-lg max-w-3xl leading-relaxed mb-6">{cleanDescription}</p>
            <div className="flex flex-wrap gap-4 mb-8">
              <WatchlistButton 
                animeId={anime.id.toString()} 
                title={anime.title.english || anime.title.romaji}
                image={anime.coverImage?.large ?? ""}
              />
              <FavoriteButton 
                animeId={anime.id.toString()} 
                title={anime.title.english || anime.title.romaji}
                image={anime.coverImage?.large ?? ""}
              />
            </div>

            {/* Main Characters Avatars */}
            {characterList.length > 0 && (
              <div className="pt-4 border-t border-white/10">
                <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">Main Characters</h3>
                <div className="flex flex-wrap gap-3">
                  {characterList.map((c, i) => (
                    <div key={i} className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.node.image.medium} alt={c.node.name.full} className="w-8 h-8 rounded-full object-cover border border-purple-500/40" />
                      <div>
                        <p className="text-xs font-bold text-white line-clamp-1">{c.node.name.full}</p>
                        <p className="text-[10px] text-neutral-400 capitalize">{c.role.toLowerCase()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Self-Dependent Direct In-Site Video Stream Player (CineJoy, Flixer, VidSrc, HiAnime Engine) */}
        <div className="mt-12 bg-neutral-900/60 border border-white/10 p-6 md:p-8 rounded-3xl shadow-2xl backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-white/10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[11px] font-black uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>OmniStream Multi-Server Engine</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-white flex items-center gap-2.5">
                <Play className="w-6 h-6 text-purple-400 fill-purple-400" />
                <span>Stream &amp; Watch Episodes Online</span>
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-emerald-400">100% Free • In-Site Player</span>
            </div>
          </div>

          <OmniStreamPlayer
            title={anime.title.english || anime.title.romaji}
            mediaType="anime"
            tmdbId={animeTmdbId}
            anilistId={anime.id}
            youtubeId={anime.trailer?.id || undefined}
            totalEpisodes={
              anime.episodes ||
              (anime.nextAiringEpisode?.episode ? anime.nextAiringEpisode.episode - 1 : undefined) ||
              24
            }
            bannerImage={anime.bannerImage || anime.coverImage?.large || undefined}
            category="Japanese Anime"
          />
        </div>

        {fullStreamingLinks.length > 0 ? (
          <div className="mt-16 bg-neutral-900/50 border border-neutral-800 p-8 rounded-2xl">
            <h2 className="text-2xl font-bold mb-2 text-white">Watch Full Episodes</h2>
            <p className="text-neutral-400 mb-6">Official streaming platforms for this series:</p>
            <div className="flex flex-wrap gap-4">
              {fullStreamingLinks.map((link, index) => {
                const isYouTubeFree = link.site.toLowerCase().includes("youtube");

                return (
                  <a
                    key={`${link.site}-${index}`}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`px-6 py-3 rounded-full transition-all font-semibold flex items-center gap-2 border ${
                      isYouTubeFree
                        ? "bg-red-600/20 text-red-400 border-red-500/30 hover:bg-red-600 hover:text-white hover:border-red-600"
                        : "bg-purple-600/20 text-purple-400 border-purple-500/30 hover:bg-purple-600 hover:text-white hover:border-purple-600"
                    }`}
                  >
                    {isYouTubeFree ? `Free on ${link.site}` : `Stream on ${link.site}`}
                  </a>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-16 bg-neutral-900/50 border border-neutral-800 p-8 rounded-2xl">
            <h2 className="text-xl font-bold text-neutral-400 mb-2">No Official Streams Found</h2>
            <p className="text-neutral-500">We couldn&apos;t find official streams in our database.</p>
          </div>
        )}

        {/* Free Streaming / Search Links */}
        <div className="mt-8 bg-neutral-900/50 border border-neutral-800 p-8 rounded-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              Watch &amp; Stream Online
            </h2>
            <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              Verified Working Links
            </span>
          </div>
          <p className="text-neutral-400 mb-6 text-sm">
            Stream full episodes across verified global mirrors, official free YouTube broadcasts, and simulcast channels:
          </p>
          <div className="flex flex-wrap gap-3">
            {/* 1. HiAnime Direct Google Indexed Search */}
            <a
              href={`https://www.google.com/search?q=site:hianimes.se+${encodeURIComponent(anime.title.english || anime.title.romaji)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all bg-[#ffbade]/15 text-[#ffbade] border border-[#ffbade]/30 hover:bg-[#ffbade] hover:text-black shadow-sm"
            >
              <span>🟢 Watch on HiAnime</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {/* 2. Muse Asia (Official Free YouTube Anime) */}
            <a
              href={`https://www.youtube.com/@MuseAsia/search?query=${encodeURIComponent(anime.title.english || anime.title.romaji)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500 hover:text-black shadow-sm"
            >
              <span>▶ Muse Asia (Free 1080p)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {/* 3. Ani-One Asia (Official Free YouTube Anime) */}
            <a
              href={`https://www.youtube.com/@AniOneAsia/search?query=${encodeURIComponent(anime.title.english || anime.title.romaji)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500 hover:text-black shadow-sm"
            >
              <span>▶ Ani-One Asia (Official)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {/* 4. AnimeSalt (Free Anime & Cartoons Hindi/Sub/Dub) */}
            <a
              href={`https://animesalt.cc/?s=${encodeURIComponent(anime.title.english || anime.title.romaji)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500 hover:text-black shadow-sm"
            >
              <span>🧂 Watch on AnimeSalt</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {/* 3. HiAnime Portal Direct */}
            <a
              href="https://hianimes.se/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all bg-white/5 text-neutral-300 border border-white/10 hover:bg-white/10 hover:text-white"
            >
              <span>HiAnime Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {/* 3. YouTube Full Official Broadcasts & Clips (100% Worldwide) */}
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent((anime.title.english || anime.title.romaji) + " episode 1 full official")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all bg-red-600/15 text-red-300 border border-red-500/30 hover:bg-red-600 hover:text-white shadow-sm"
            >
              <span>🔴 YouTube Free Episodes</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {/* 4. Crunchyroll Official */}
            <a
              href={`https://www.crunchyroll.com/search?q=${encodeURIComponent(anime.title.english || anime.title.romaji)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all bg-orange-500/15 text-orange-300 border border-orange-500/30 hover:bg-orange-500 hover:text-black"
            >
              <span>🟠 Crunchyroll (Official)</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {/* 5. Google Live Stream Finder */}
            <a
              href={`https://www.google.com/search?q=watch+${encodeURIComponent(anime.title.english || anime.title.romaji)}+anime+online+free+streaming`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all bg-blue-500/15 text-blue-300 border border-blue-500/30 hover:bg-blue-500 hover:text-white"
            >
              <span>🌐 Active Global Mirrors</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {/* 6. Netflix Anime */}
            <a
              href={`https://www.netflix.com/search?q=${encodeURIComponent(anime.title.english || anime.title.romaji)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all bg-neutral-800 text-neutral-300 border border-white/10 hover:bg-red-950 hover:text-red-300 hover:border-red-600/40"
            >
              <span>Netflix Anime</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* External Knowledge, Dossiers & Reference Hub */}
        <div className="mt-8 bg-neutral-900/50 border border-neutral-800 p-8 rounded-2xl">
          <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-purple-400" />
              <h2 className="text-xl font-bold text-white">External Knowledge &amp; Reference Hub</h2>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-neutral-400">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>Worldwide Anime Databases</span>
            </div>
          </div>
          <p className="text-neutral-400 mb-6 text-sm">
            Access encyclopedic records, community episode threads, global reviews, and streaming availability across official authority databases:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {animeRefLinks.map((ref, idx) => (
              <a
                key={idx}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col justify-between p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/50 hover:bg-purple-500/10 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors truncate">
                      {ref.site}
                    </span>
                    {ref.badge && (
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md ${ref.color || "bg-white/10 text-white"} shrink-0`}>
                        {ref.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-neutral-400 leading-snug line-clamp-2">
                    {ref.description}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-bold text-neutral-500 group-hover:text-white transition-colors">
                  <span>Open Reference Dossier</span>
                  <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </a>
            ))}
          </div>
        </div>

        {anime.trailer?.id && anime.trailer?.site === "youtube" && (
          <div className="mt-16">
            <h2 className="text-xl font-bold mb-6 text-neutral-500">Official Trailer / Preview</h2>
            <div className="opacity-90 hover:opacity-100 transition-opacity">
              <VideoPlayer videoId={anime.trailer.id} />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}