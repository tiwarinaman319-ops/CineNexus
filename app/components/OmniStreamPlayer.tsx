"use client";

import { useState, useEffect } from "react";
import NativeVideoPlayer from "./NativeVideoPlayer";
import { recordWatchHistory } from "../lib/watchHistory";
import {
  Sparkles,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Radio,
  Layers,
} from "lucide-react";

export const POPULAR_ANIME_TMDB_MAP: Record<string, number> = {
  "101922": 85937, // Demon Slayer: Kimetsu no Yaiba
  "166240": 85937, // Demon Slayer: Hashira Training Arc
  "145139": 85937, // Demon Slayer: Swordsmith Village Arc
  "129874": 85937, // Demon Slayer: Entertainment District Arc
  "151807": 209867, // Solo Leveling
  "153518": 209867, // Solo Leveling
  "16498": 1429, // Attack on Titan
  "20": 46260, // Naruto
  "1735": 31910, // Naruto Shippuden
  "21": 37854, // One Piece
  "105333": 95479, // Jujutsu Kaisen
  "21459": 65930, // My Hero Academia
  "117410": 114410, // Chainsaw Man
  "127230": 114410, // Chainsaw Man
  "5114": 31911, // Fullmetal Alchemist: Brotherhood
  "11061": 46298, // Hunter x Hunter (2011)
  "9253": 39358, // Steins;Gate
  "140960": 120089, // Spy x Family
  "154587": 209867, // Frieren: Beyond Journey's End
  "150672": 203737, // Oshi no Ko
  "20605": 61374, // Tokyo Ghoul
  "11757": 45782, // Sword Art Online
  "101348": 89456, // Vinland Saga
  "20464": 60863, // Haikyu!!
  "142329": 105248, // Cyberpunk: Edgerunners
  "1": 1251, // Cowboy Bebop
  "30": 890, // Neon Genesis Evangelion
  "21507": 67070, // Mob Psycho 100
  "21087": 63926, // One Punch Man
  "97940": 73223, // Black Clover
  "137822": 132717, // Blue Lock
  "10355": 2403, // Doraemon
  "2403": 2403, // Doraemon
  "36746": 36746, // Shin-chan
  "12971": 12971, // Dragon Ball Z
  "62710": 62710, // Dragon Ball Super
  "269": 30984, // Bleach
  "1535": 13916, // Death Note
};

const ANILIST_SEASON_MAP: Record<string, number> = {
  "129874": 2, // Demon Slayer Entertainment District
  "145139": 3, // Demon Slayer Swordsmith Village
  "166240": 4, // Demon Slayer Hashira Training
  "145064": 2, // Jujutsu Kaisen Season 2
  "153518": 2, // Solo Leveling Season 2
  "99147": 3,  // Attack on Titan Season 3
  "110277": 4, // Attack on Titan Final Season
};

function detectInitialSeason(title: string, anilistId?: number | string): number {
  if (anilistId && ANILIST_SEASON_MAP[String(anilistId)]) {
    return ANILIST_SEASON_MAP[String(anilistId)];
  }
  const match =
    title.match(/\bseason\s*(\d+)\b/i) ||
    title.match(/\b(\d+)(?:st|nd|rd|th)\s*season\b/i) ||
    title.match(/\bpart\s*(\d+)\b/i) ||
    title.match(/\bs(\d+)\b/i);
  if (match && match[1]) {
    const parsed = parseInt(match[1], 10);
    if (parsed >= 1 && parsed <= 20) return parsed;
  }
  return 1;
}

export type StreamSource = {
  id: string;
  name: string;
  badge: string;
  quality: string;
  getUrl: (params: {
    title: string;
    mediaType: "movie" | "tv" | "anime";
    targetId: number | string;
    season: number;
    episode: number;
    youtubeId?: string;
  }) => string;
};

const STREAM_SERVERS: StreamSource[] = [
  {
    id: "youtube-preview",
    name: "Official 4K Trailer",
    badge: "YouTube",
    quality: "4K YouTube",
    getUrl: ({ youtubeId }) => {
      if (youtubeId) {
        return `https://www.youtube.com/embed/${youtubeId}?autoplay=0&rel=0`;
      }
      return "";
    }
  },
  {
    id: "flixer",
    name: "Flixer Engine",
    badge: "Fast & Smooth",
    quality: "1080p FHD",
    getUrl: ({ mediaType, targetId, season, episode }) => {
      if (mediaType === "movie") {
        return `https://vidlink.pro/movie/${targetId}?primaryColor=a855f7&secondaryColor=ec4899&iconColor=ffffff&autoplay=false`;
      }
      return `https://vidlink.pro/tv/${targetId}/${season}/${episode}?primaryColor=a855f7&secondaryColor=ec4899&iconColor=ffffff&autoplay=false`;
    }
  },
  {
    id: "cinejoy",
    name: "CineJoy Pro",
    badge: "2Embed Cloud",
    quality: "1080p HD",
    getUrl: ({ mediaType, targetId, season, episode }) => {
      if (mediaType === "movie") {
        return `https://www.2embed.cc/embed/${targetId}`;
      }
      return `https://www.2embed.cc/embedtv/${targetId}&s=${season}&e=${episode}`;
    }
  },
  {
    id: "vidfast",
    name: "VidFast Pro",
    badge: "Low Latency",
    quality: "1080p",
    getUrl: ({ mediaType, targetId, season, episode }) => {
      if (mediaType === "movie") {
        return `https://vidfast.pro/movie/${targetId}?autoPlay=false`;
      }
      return `https://vidfast.pro/tv/${targetId}/${season}/${episode}?autoPlay=false`;
    }
  },
  {
    id: "native-hls",
    name: "Native Player",
    badge: "In-Site HLS/MP4",
    quality: "Zero Ads",
    getUrl: () => ""
  }
];

interface OmniStreamPlayerProps {
  title: string;
  mediaType: "movie" | "tv" | "anime";
  tmdbId?: number | string;
  anilistId?: number | string;
  youtubeId?: string;
  totalEpisodes?: number;
  totalSeasons?: number;
  episodesPerSeason?: Record<number, number>;
  bannerImage?: string;
  category?: string;
}

export default function OmniStreamPlayer({
  title,
  mediaType,
  tmdbId,
  anilistId,
  youtubeId,
  totalEpisodes = 12,
  totalSeasons = 1,
  episodesPerSeason,
  bannerImage,
}: OmniStreamPlayerProps) {
  // Normalize clean initial TMDB ID (handles "tmdb-123", "tmdb-movie-123", "tmdb-tv-123")
  const initialTmdb = tmdbId ? String(tmdbId).replace(/^tmdb-(movie-|tv-)?/, "") : undefined;
  const [resolvedTmdbId, setResolvedTmdbId] = useState<string | number | undefined>(initialTmdb);
  const [resolvedEpisodesCount, setResolvedEpisodesCount] = useState<number | null>(null);
  const [isResolvingId, setIsResolvingId] = useState<boolean>(!initialTmdb && !!anilistId);

  const detectedSeason = detectInitialSeason(title, anilistId);
  const [selectedServer, setSelectedServer] = useState<string>(
    youtubeId ? "youtube-preview" : "flixer"
  );
  const [currentSeason, setCurrentSeason] = useState<number>(detectedSeason);
  const [currentEpisode, setCurrentEpisode] = useState<number>(1);
  const [episodePage, setEpisodePage] = useState<number>(0);
  const [jumpInput, setJumpInput] = useState<string>("");
  const [loadedStreamKey, setLoadedStreamKey] = useState<string>("");
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [shieldActive, setShieldActive] = useState<boolean>(false);

  const handleSelectServer = (serverId: string) => {
    setSelectedServer(serverId);
    try {
      localStorage.setItem("cinenexus_preferred_server", serverId);
    } catch {
      // ignore
    }
    fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "server_success", serverId }),
    }).catch(() => {});
  };

  // Intercept attempts by any embedded player to redirect the main tab away
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  // Record title & current episode in Continue Watching history
  useEffect(() => {
    const href = window.location.pathname;
    if (!href || href === "/") return;
    recordWatchHistory({
      href,
      title,
      image: bannerImage || "",
      mediaType,
      season: currentSeason,
      episode: currentEpisode,
    });
  }, [title, mediaType, currentSeason, currentEpisode, bannerImage]);

  // Automatically resolve AniList ID to TMDB ID if tmdbId wasn't passed directly
  useEffect(() => {
    if (resolvedTmdbId || !anilistId) return;

    const strId = String(anilistId);
    if (POPULAR_ANIME_TMDB_MAP[strId]) {
      Promise.resolve().then(() => {
        setResolvedTmdbId(POPULAR_ANIME_TMDB_MAP[strId]);
        setIsResolvingId(false);
      });
      return;
    }

    fetch(`https://api.ani.zip/mappings?anilist_id=${strId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed");
        return res.json();
      })
      .then((data) => {
        const id = data?.mappings?.themoviedb_id || data?.mappings?.tmdb_id;
        if (id) {
          setResolvedTmdbId(id);
        } else {
          // Fallback to title search or anilistId
          setResolvedTmdbId(anilistId);
        }
        const aniZipEpCount = data?.episodes ? Object.keys(data.episodes).length : 0;
        if (aniZipEpCount > 0) {
          setResolvedEpisodesCount(aniZipEpCount);
        }
      })
      .catch(() => {
        setResolvedTmdbId(anilistId);
      })
      .finally(() => {
        setIsResolvingId(false);
      });
  }, [anilistId, resolvedTmdbId]);

  // Available servers (only show TMDB-ID embed servers when we have a numeric ID)
  const targetPlaybackId = resolvedTmdbId || anilistId || "85937";
  const hasNumericPlaybackId = /^\d+$/.test(String(targetPlaybackId));

  const activeServers = STREAM_SERVERS.filter((s) => {
    if (s.id === "youtube-preview") return !!youtubeId;
    if (s.id === "native-hls") return true;
    return hasNumericPlaybackId;
  });

  const currentServerObj =
    activeServers.find((s) => s.id === selectedServer) || activeServers[0] || STREAM_SERVERS[0];

  const currentUrl = currentServerObj.getUrl({
    title,
    mediaType,
    targetId: targetPlaybackId,
    season: currentSeason,
    episode: currentEpisode,
    youtubeId
  });

  const streamKey = `${currentUrl}-${reloadKey}-${shieldActive}`;
  const isLoading = loadedStreamKey !== streamKey;

  // Fallback timeout so loading overlay clears even if an external iframe is slow
  useEffect(() => {
    const timer = setTimeout(() => setLoadedStreamKey(streamKey), 5000);
    return () => clearTimeout(timer);
  }, [streamKey]);

  const seasonEpisodeCount = episodesPerSeason?.[currentSeason];
  const episodeCount = Math.max(
    seasonEpisodeCount || resolvedEpisodesCount || totalEpisodes || 12,
    1
  );
  const seasonCount =
    mediaType === "movie"
      ? 1
      : Math.min(
          Math.max(
            episodesPerSeason ? Object.keys(episodesPerSeason).length : 1,
            totalSeasons || 1,
            detectedSeason
          ),
          20
        );
  const EPISODES_PER_PAGE = 50;
  const totalPages = Math.ceil(episodeCount / EPISODES_PER_PAGE);
  const safePage = Math.min(episodePage, Math.max(totalPages - 1, 0));
  const pageStart = safePage * EPISODES_PER_PAGE + 1;
  const pageEnd = Math.min((safePage + 1) * EPISODES_PER_PAGE, episodeCount);

  const handleSelectEpisode = (ep: number) => {
    const clamped = Math.max(1, Math.min(episodeCount, ep));
    setCurrentEpisode(clamped);
    setEpisodePage(Math.floor((clamped - 1) / EPISODES_PER_PAGE));
  };

  return (
    <div className="relative min-w-0 w-full">
        
        {/* Top Control Bar & Badges */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3 p-3 rounded-2xl bg-neutral-900/90 border border-white/10 backdrop-blur-xl">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-black text-white truncate flex items-center gap-2">
                <span>{title}</span>
                {mediaType !== "movie" && (
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/40">
                    S{currentSeason} : E{currentEpisode}
                  </span>
                )}
              </h3>
              <p className="text-[10px] text-neutral-400">
                Playing on <strong className="text-purple-300">{currentServerObj.name}</strong> • 100% Free In-Site Stream
              </p>
            </div>
          </div>

          {/* Quick Player Utility Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              onClick={() => setShieldActive((prev) => !prev)}
              title="Blocks iframe popups and redirects (turn off if a server says Sandbox not allowed)"
              className={`min-h-[40px] p-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
                shieldActive
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                  : "bg-white/5 hover:bg-white/10 text-neutral-300 border-white/10"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px]">{shieldActive ? "Shield ON" : "Shield OFF"}</span>
            </button>

            <button
              onClick={() => setReloadKey((prev) => prev + 1)}
              title="Refresh / Reload Stream"
              className="min-h-[40px] p-2 px-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 border border-white/10 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline text-[11px]">Reload</span>
            </button>
          </div>
        </div>

        {/* Server Selector Bar */}
        <div className="mb-3 w-full min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 pb-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400 mr-1 shrink-0 flex items-center gap-1">
              <Radio className="w-3 h-3 text-purple-400" />
              Servers:
            </span>
            {activeServers.map((server) => {
              const isActive = server.id === selectedServer;
              return (
                <button
                  key={server.id}
                  onClick={() => handleSelectServer(server.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 border ${
                    isActive
                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white border-purple-400 shadow-md shadow-purple-600/30"
                      : "bg-neutral-900/80 hover:bg-white/10 text-neutral-300 border-white/10 hover:text-white"
                  }`}
                >
                  <span>{server.name}</span>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-extrabold ${
                    isActive ? "bg-white/20 text-white" : "bg-white/5 text-neutral-400"
                  }`}>
                    {server.quality}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* The Main Embedded IFrame Video Player */}
        <div className="relative aspect-video w-full rounded-3xl overflow-hidden bg-black border border-white/15 shadow-2xl group">
          {/* Pulsing Loading / Buffering Skeleton Overlay */}
          {selectedServer !== "native-hls" && (isLoading || isResolvingId) && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-neutral-950/90 backdrop-blur-md text-white">
              <div className="w-12 h-12 rounded-2xl border-2 border-purple-500 border-t-transparent animate-spin mb-4" />
              <p className="text-sm font-black tracking-tight text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
                Connecting to {currentServerObj.name}...
              </p>
              <p className="text-xs text-neutral-400 mt-1 max-w-sm text-center px-4">
                Loading high-speed 1080p free stream. If playback doesn&apos;t start in a few seconds, switch server above!
              </p>
            </div>
          )}

          {/* Native In-Site HLS/MP4 Player OR External Embedded IFrame */}
          {selectedServer === "native-hls" ? (
            <div className="w-full h-full absolute inset-0 z-10">
              <NativeVideoPlayer title={title} />
            </div>
          ) : (
            targetPlaybackId && (
              <iframe
                key={streamKey}
                src={currentUrl}
                title={title}
                className="w-full h-full border-0 absolute inset-0 z-10"
                sandbox={shieldActive ? "allow-scripts allow-same-origin allow-forms allow-presentation" : undefined}
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                onLoad={() => setLoadedStreamKey(streamKey)}
              />
            )
          )}
        </div>

        {/* In-Site Redirect Shield Status Banner */}
        <div className="mt-3.5 p-3.5 rounded-2xl bg-neutral-900/80 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-neutral-300 shadow-xl">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white text-[12px]">
                In-Site Playback &amp; Redirect Shield Active
              </p>
              <p className="text-[10px] text-neutral-400">
                Popups and external redirects are blocked so you stay on CineNexus. If a server says &ldquo;Sandbox not allowed&rdquo;, click Shield OFF above (main-tab redirect guard stays active).
              </p>
            </div>
          </div>
        </div>

        {/* Episode & Season Navigation for TV Series and Anime */}
        {mediaType !== "movie" && (
          <div className="mt-4 p-4 rounded-2xl bg-neutral-900/90 border border-white/10 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                <h4 className="text-xs font-black uppercase tracking-wider text-white">
                  Episodes &amp; Seasons Selector
                </h4>
              </div>

              {/* Next, Previous & Jump-To Episode Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const parsed = parseInt(jumpInput, 10);
                    if (!Number.isNaN(parsed)) {
                      handleSelectEpisode(parsed);
                      setJumpInput("");
                    }
                  }}
                  className="flex items-center gap-1"
                >
                  <input
                    type="number"
                    min={1}
                    max={episodeCount}
                    value={jumpInput}
                    onChange={(e) => setJumpInput(e.target.value)}
                    placeholder={`Ep (1-${episodeCount})`}
                    className="w-24 px-2 py-1 rounded-lg bg-black/50 border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white"
                  >
                    Go
                  </button>
                </form>

                <button
                  disabled={currentEpisode <= 1}
                  onClick={() => handleSelectEpisode(currentEpisode - 1)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none text-xs font-bold text-neutral-300 hover:text-white transition-all flex items-center gap-1 border border-white/10"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev Ep</span>
                </button>
                <span className="text-xs font-black text-purple-400 px-2 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20">
                  Ep {currentEpisode} / {episodeCount}
                </span>
                <button
                  disabled={currentEpisode >= episodeCount}
                  onClick={() => handleSelectEpisode(currentEpisode + 1)}
                  className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-30 disabled:pointer-events-none text-xs font-bold text-white transition-all flex items-center gap-1 shadow-md shadow-purple-600/30"
                >
                  <span>Next Ep</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Season Selector Tabs (if multi-season) */}
            {seasonCount > 1 && (
              <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-1 scrollbar-hide">
                <span className="text-[10px] font-bold text-neutral-400 uppercase mr-1 shrink-0">
                  Season:
                </span>
                {Array.from({ length: seasonCount }, (_, i) => i + 1).map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setCurrentSeason(s);
                      handleSelectEpisode(1);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all shrink-0 ${
                      currentSeason === s
                        ? "bg-purple-600 text-white"
                        : "bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Season {s}
                  </button>
                ))}
              </div>
            )}

            {/* Episode Range / Page Tabs for 50+ Episode Series (e.g. Bleach, One Piece) */}
            {totalPages > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                <span className="text-[10px] font-bold text-neutral-400 uppercase mr-1">
                  Range:
                </span>
                {Array.from({ length: totalPages }, (_, pageIdx) => {
                  const start = pageIdx * EPISODES_PER_PAGE + 1;
                  const end = Math.min((pageIdx + 1) * EPISODES_PER_PAGE, episodeCount);
                  const isActivePage = safePage === pageIdx;
                  return (
                    <button
                      key={pageIdx}
                      onClick={() => setEpisodePage(pageIdx)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                        isActivePage
                          ? "bg-purple-600 text-white border-purple-400"
                          : "bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10"
                      }`}
                    >
                      {start}–{end}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Episode Grid Quick Click */}
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-1.5 max-h-60 overflow-y-auto pr-1">
              {Array.from({ length: pageEnd - pageStart + 1 }, (_, i) => pageStart + i).map((ep) => {
                const isCurrent = ep === currentEpisode;
                return (
                  <button
                    key={ep}
                    onClick={() => handleSelectEpisode(ep)}
                    className={`py-2 px-1 rounded-xl text-center text-xs font-bold transition-all border ${
                      isCurrent
                        ? "bg-gradient-to-br from-purple-600 to-pink-600 text-white border-purple-400 shadow-md shadow-purple-600/40 scale-105"
                        : "bg-white/5 hover:bg-white/15 text-neutral-300 border-white/5 hover:text-white"
                    }`}
                  >
                    <span className="text-[10px] text-neutral-400 block -mb-0.5">EP</span>
                    <span>{ep}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

      </div>
  );
}
