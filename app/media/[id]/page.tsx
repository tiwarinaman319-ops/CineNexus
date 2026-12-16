import { getMediaDetails, getStreamingProvidersForMedia, getReferenceLinksForMedia, COMPREHENSIVE_GLOBAL_CATALOG } from "../../lib/tmdb";
import VideoPlayer from "../../components/VideoPlayer";
import OmniStreamPlayer from "../../components/OmniStreamPlayer";
import WatchlistButton from "../../components/WatchlistButton";
import FavoriteButton from "../../components/FavoriteButton";
import ReviewAnalysisCard from "../../components/ReviewAnalysisCard";
import MediaPoster from "../../components/MediaPoster";
import Link from "next/link";
import { 
  Play, 
  Star, 
  GitFork, 
  Languages, 
  ArrowLeft,
  Sparkles,
  ExternalLink,
  Tv,
  Film,
  ShieldCheck,
  Database,
  Globe
} from "lucide-react";

export default async function MediaPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const media = await getMediaDetails(resolvedParams.id);

  if (!media) {
    return (
      <main className="min-h-screen bg-[#070709] text-white p-12 flex flex-col items-center justify-center">
        <h1 className="text-3xl font-black mb-4">Media Not Found</h1>
        <Link href="/" className="px-5 py-2.5 rounded-xl bg-purple-600 text-white font-bold text-sm">
          Return to Global Hub
        </Link>
      </main>
    );
  }

  const { free, paid } = getStreamingProvidersForMedia(media);
  const referenceLinks = getReferenceLinksForMedia(media);
  const activeVideoId = media.youtubeFullVideoId || media.trailerYoutubeId;
  const relatedTitles = COMPREHENSIVE_GLOBAL_CATALOG.filter(
    item => item.id !== media.id && (item.category === media.category || item.genres.some(g => media.genres.includes(g)))
  ).slice(0, 5);

  return (
    <main className="min-h-screen bg-[#06070a] text-white pb-24 relative overflow-x-hidden">
      {/* Immersive Backdrop Banner */}
      <div className="w-full h-[34vh] sm:h-[44vh] md:h-[58vh] relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img 
          src={media.backdropImage || media.posterImage} 
          alt={media.title} 
          className="w-full h-full object-cover opacity-35 filter blur-[0.5px] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06070a] via-[#06070a]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06070a] via-transparent to-transparent opacity-90" />
      </div>

      {/* Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-12 -mt-24 sm:-mt-32 md:-mt-44 relative z-10">
        
        {/* Back Button */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 mb-6 px-3.5 py-1.5 rounded-xl bg-black/50 backdrop-blur-md border border-white/10 text-neutral-300 hover:text-white transition-colors text-xs font-semibold shadow-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Global Directory
        </Link>

        <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
          
          {/* Poster & Actions */}
          <div className="w-44 sm:w-56 md:w-72 mx-auto md:mx-0 shrink-0 self-start md:sticky md:top-8">
            <div className="rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-neutral-900 group relative">
              <MediaPoster
                src={media.posterImage}
                alt={media.title}
                title={media.title}
                mediaType={media.mediaType}
                className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-xl border border-white/10">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span className="text-xs font-black text-amber-300">{media.rating}</span>
              </div>
              {media.freeOnYouTube && (
                <div className="absolute bottom-3 left-3 right-3 px-2.5 py-1.5 rounded-xl bg-red-600/90 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg">
                  <Play className="w-3 h-3 fill-white" />
                  <span>Free on YouTube</span>
                </div>
              )}
            </div>

            {/* Smart Capability Actions */}
            <div className="mt-5 space-y-2.5">
              <div className="flex flex-wrap gap-2.5">
                <WatchlistButton
                  animeId={String(media.id)}
                  title={media.title}
                  image={media.posterImage}
                />
                <FavoriteButton
                  animeId={String(media.id)}
                  title={media.title}
                  image={media.posterImage}
                />
              </div>

              <Link 
                href={`/immersion-player?mediaId=${media.id}&title=${encodeURIComponent(media.title)}&youtubeId=${media.trailerYoutubeId || ""}`}
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-cyan-500/25"
              >
                <Languages className="w-4 h-4" />
                Language Immersion Player
              </Link>

              <Link 
                href={`/lore-graph?title=${encodeURIComponent(media.title)}`}
                className="w-full py-3 px-4 rounded-2xl bg-neutral-900/90 border border-white/10 hover:border-emerald-500/50 hover:bg-emerald-950/20 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <GitFork className="w-4 h-4 text-emerald-400" />
                Spoiler-Safe Lore Graph
              </Link>
            </div>
          </div>

          {/* Details & Overview */}
          <div className="flex-1 min-w-0 pt-2 md:pt-16">
            
            {/* Category and Year Pills */}
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="px-3 py-1 rounded-lg bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-[11px] font-black uppercase tracking-wider">
                {media.countryFlag} {media.category}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 text-neutral-300 text-[11px] font-semibold">
                {media.releaseYear}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 text-neutral-300 text-[11px] font-semibold">
                {media.language} ({media.originCountry})
              </span>
              {media.pacing && (
                <span className="px-2.5 py-1 rounded-lg bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[11px] font-bold">
                  {media.pacing} Pacing
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-6xl font-black text-white tracking-tight mb-2">
              {media.title}
            </h1>
            {media.originalTitle && media.originalTitle !== media.title && (
              <p className="text-sm font-semibold text-neutral-400 italic mb-4">
                Original Title: {media.originalTitle}
              </p>
            )}

            {/* Genres */}
            <div className="flex flex-wrap gap-2 mb-6">
              {media.genres.map((g, i) => (
                <span key={i} className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-neutral-300 font-medium">
                  {g}
                </span>
              ))}
            </div>

            {/* Overview */}
            <p className="text-neutral-300 text-base md:text-lg leading-relaxed max-w-3xl mb-8">
              {media.overview}
            </p>

            {/* AI Review & Consensus Analysis */}
            <ReviewAnalysisCard
              mediaId={media.id}
              title={media.title}
              rating={media.rating}
              genres={media.genres}
              tropes={media.tropes}
              pacing={media.pacing}
              tone={media.tone}
            />

            {/* Self-Dependent Direct In-Site Video Stream Player (CineJoy, Flixer, VidSrc, EmbedSU) */}
            <div className="mb-10 p-6 md:p-8 rounded-3xl bg-neutral-900/80 border border-white/10 max-w-3xl backdrop-blur-xl shadow-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-white/10">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[11px] font-black uppercase tracking-wider mb-2">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>CineJoy &amp; Flixer Multi-Server Engine</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black text-white flex items-center gap-2.5">
                    <Play className="w-6 h-6 text-purple-400 fill-purple-400" />
                    <span>Watch Full {media.mediaType === "tv" ? "Episodes" : "Movie"} Online</span>
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-emerald-400">100% Free • In-Site Player</span>
                </div>
              </div>

              <OmniStreamPlayer
                title={media.title}
                mediaType={media.mediaType}
                tmdbId={media.tmdbId || media.id}
                youtubeId={media.youtubeFullVideoId || media.trailerYoutubeId}
                totalEpisodes={media.episodesCount || 12}
                totalSeasons={media.seasonsCount || 1}
                episodesPerSeason={media.episodesPerSeason}
                bannerImage={media.backdropImage || media.posterImage}
                category={media.countryName}
              />
            </div>

            {/* WHERE TO STREAM SECTION (FREE & PAID STREAMING SITES) */}
            <div className="mb-10 p-6 rounded-3xl bg-neutral-900/80 border border-white/10 max-w-3xl backdrop-blur-xl shadow-2xl">
              <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <Tv className="w-5 h-5 text-purple-400" />
                  <h2 className="text-lg md:text-xl font-black text-white">
                    Where to Watch &amp; Stream
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Verified Legal Platforms</span>
                </div>
              </div>

              {/* Streaming Transparency Tip */}
              <div className="mb-4 p-3 rounded-xl bg-white/5 border border-white/5 flex items-center gap-2.5 text-xs text-neutral-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                <span>
                  <strong className="text-white">Worldwide Guarantee:</strong> YouTube, Google Stream Finder, and HiAnime links work globally with zero blocks. Regional services (Tubi/Pluto) are tagged for US/North America.
                </span>
              </div>

              {/* 1. 100% Free Streaming Options (YouTube Official, Tubi, Viki, JioHotstar) */}
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-emerald-300">
                    Free Streaming Platforms (No Cost)
                  </h3>
                </div>
                
                {/* Special Highlight Banner if Free on YouTube */}
                {media.freeOnYouTube && (
                  <div className="mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-red-950/60 via-neutral-900 to-neutral-950 border border-red-500/40 flex items-center justify-between gap-3 shadow-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center text-white shrink-0 shadow-[0_0_15px_rgba(220,38,38,0.5)]">
                        <Play className="w-4 h-4 fill-white ml-0.5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">Full Release Legally Free on YouTube</p>
                        <p className="text-[10px] text-neutral-400">Stream in 1080p HD with official multi-language subtitles</p>
                      </div>
                    </div>
                    <a
                      href={media.youtubePlaylistUrl || `https://www.youtube.com/watch?v=${activeVideoId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs transition-all flex items-center gap-1.5 shrink-0 shadow-md"
                    >
                      <span>Watch on YouTube</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {free.map((provider, idx) => (
                    <a
                      key={idx}
                      href={provider.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate group-hover:text-emerald-300 transition-colors">
                            {provider.site}
                          </p>
                          <p className="text-[10px] text-neutral-400 truncate">
                            {provider.badge || "Free Stream"}
                          </p>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-neutral-500 group-hover:text-white transition-colors shrink-0 ml-2" />
                    </a>
                  ))}
                </div>
              </div>

              {/* 2. Official Subscription / Rental Platforms (Netflix, Prime, Hotstar, Max, Apple) */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-indigo-400" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-indigo-300">
                    Official Subscription &amp; Rental Hubs
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {paid.map((provider, idx) => (
                    <a
                      key={idx}
                      href={provider.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/10 transition-all group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate group-hover:text-indigo-300 transition-colors">
                            {provider.site}
                          </p>
                          <p className="text-[10px] text-neutral-400 truncate">
                            {provider.badge || "Subscription Required"}
                          </p>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-neutral-500 group-hover:text-white transition-colors shrink-0 ml-2" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* EXTERNAL KNOWLEDGE, DOSSIERS & REFERENCE DATABASES */}
            <div className="mb-10 p-6 rounded-3xl bg-neutral-900/80 border border-white/10 max-w-3xl backdrop-blur-xl shadow-2xl">
              <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <Database className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-lg md:text-xl font-black text-white">
                    External Knowledge &amp; Reference Hub
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                  <Globe className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Authoritative Global Portals</span>
                </div>
              </div>
              <p className="text-xs text-neutral-400 mb-5 leading-relaxed">
                Explore in-depth technical specifications, cast trivia, critic consensus, community discussions, and worldwide streaming availability across global authority databases:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {referenceLinks.map((ref, idx) => (
                  <a
                    key={idx}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col justify-between p-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/50 hover:bg-purple-500/10 transition-all group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-black text-white group-hover:text-purple-300 transition-colors truncate">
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

            {/* Video Player / Official Preview & Free Release */}
            {activeVideoId && (
              <div className="mt-8 max-w-3xl mb-12">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Play className="w-4 h-4 text-rose-500 fill-rose-500" />
                    {media.freeOnYouTube ? "Official Full Stream / Preview Player" : "Official 4K Cinematic Trailer"}
                  </h2>
                  {media.freeOnYouTube && (
                    <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-red-600/20 text-red-400 border border-red-500/40">
                      YouTube Stream Ready
                    </span>
                  )}
                </div>
                <VideoPlayer videoId={activeVideoId} />
              </div>
            )}

            {/* Cast List */}
            {media.cast && media.cast.length > 0 && (
              <div className="mb-10">
                <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
                  Leading Cast &amp; Performers
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-2xl">
                  {media.cast.map((actor, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 p-2 rounded-xl bg-white/5 border border-white/10">
                      <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold text-xs">
                        {actor.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{actor.name}</p>
                        <p className="text-[10px] text-neutral-400 truncate">{actor.character}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Related Media in Same Category or Genre */}
            {relatedTitles.length > 0 && (
              <div className="mt-12 pt-8 border-t border-white/10 max-w-3xl">
                <h3 className="text-sm font-black uppercase tracking-wider text-neutral-300 mb-4 flex items-center gap-2">
                  <Film className="w-4 h-4 text-purple-400" />
                  More From {media.countryName} &amp; Similar Genres
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
                  {relatedTitles.map(item => (
                    <Link
                      key={item.id}
                      href={`/media/${item.id}`}
                      className="group block rounded-2xl overflow-hidden bg-neutral-900 border border-white/10 hover:border-purple-500/50 transition-all"
                    >
                      <div className="aspect-[3/4] relative overflow-hidden bg-neutral-950">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.posterImage}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[9px] font-bold text-amber-300">
                          ★ {item.rating}
                        </div>
                      </div>
                      <div className="p-2">
                        <p className="text-[10px] font-bold text-white truncate group-hover:text-purple-300 transition-colors">
                          {item.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </main>
  );
}
