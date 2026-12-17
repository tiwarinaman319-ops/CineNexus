import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, Play, Sparkles } from "lucide-react";
import { getAnimeDetails } from "../../../lib/anilist";
import { getMediaDetails } from "../../../lib/tmdb";
import OmniStreamPlayer, { POPULAR_ANIME_TMDB_MAP } from "../../../components/OmniStreamPlayer";
import WatchlistButton from "../../../components/WatchlistButton";

export default async function WatchPage({
  params,
}: {
  params: Promise<{ type: string; id: string }>;
}) {
  const { type, id } = await params;

  if (type === "anime") {
    const anime = await getAnimeDetails(id).catch(() => null);
    if (!anime) notFound();

    const title = anime.title.english || anime.title.romaji;
    const animeTmdbId = POPULAR_ANIME_TMDB_MAP[String(anime.id)] ?? undefined;
    const poster = anime.bannerImage || anime.coverImage?.large || "";
    const cleanDesc = anime.description
      ? anime.description.replace(/<[^>]*>/g, "")
      : "";

    return (
      <main className="min-h-screen bg-[#050608] text-white pb-20 px-4 sm:px-6 lg:px-10 pt-4 sm:pt-6 max-w-7xl mx-auto">
        {/* Compact Watch Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-neutral-300 hover:text-white transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  <Play className="w-2.5 h-2.5 fill-current" />
                  Watch Window
                </span>
                {anime.averageScore && (
                  <span className="text-[11px] font-bold text-amber-300">
                    ★ {(anime.averageScore / 10).toFixed(1)}
                  </span>
                )}
              </div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight text-white truncate mt-0.5">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <WatchlistButton animeId={String(anime.id)} title={title} image={poster} />
            <Link
              href={`/anime/${anime.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-neutral-200 hover:text-white transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-400" />
              <span>Info &amp; Wiki</span>
            </Link>
          </div>
        </div>

        {/* Video Player & Server Switcher FIRST at the very top */}
        <section className="bg-neutral-900/60 border border-white/10 p-4 sm:p-6 rounded-3xl shadow-2xl backdrop-blur-xl">
          <OmniStreamPlayer
            title={title}
            mediaType="anime"
            tmdbId={animeTmdbId}
            anilistId={anime.id}
            youtubeId={anime.trailer?.id || undefined}
            totalEpisodes={
              anime.episodes ||
              (anime.nextAiringEpisode?.episode
                ? anime.nextAiringEpisode.episode - 1
                : undefined) ||
              24
            }
            bannerImage={poster || undefined}
            category="Japanese Anime"
          />
        </section>

        {/* Compact Details Below Player */}
        {(cleanDesc || (anime.genres && anime.genres.length > 0)) && (
          <section className="mt-6 p-5 rounded-2xl bg-white/[0.03] border border-white/10">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>About {title}</span>
              </span>
              {anime.genres?.slice(0, 5).map((g: string) => (
                <span
                  key={g}
                  className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-neutral-300"
                >
                  {g}
                </span>
              ))}
            </div>
            {cleanDesc && (
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed line-clamp-4">
                {cleanDesc}
              </p>
            )}
          </section>
        )}
      </main>
    );
  }

  if (type === "media") {
    const media = await getMediaDetails(id).catch(() => null);
    if (!media) notFound();

    const poster = media.backdropImage || media.posterImage || "";

    return (
      <main className="min-h-screen bg-[#050608] text-white pb-20 px-4 sm:px-6 lg:px-10 pt-4 sm:pt-6 max-w-7xl mx-auto">
        {/* Compact Watch Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-neutral-300 hover:text-white transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  <Play className="w-2.5 h-2.5 fill-current" />
                  Watch Window
                </span>
                <span className="text-[11px] font-bold text-amber-300">
                  ★ {media.rating}
                </span>
                <span className="text-[11px] text-neutral-400">{media.releaseYear}</span>
              </div>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight text-white truncate mt-0.5">
                {media.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <WatchlistButton
              animeId={String(media.id)}
              title={media.title}
              image={poster}
            />
            <Link
              href={`/media/${media.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-neutral-200 hover:text-white transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-400" />
              <span>Info &amp; Wiki</span>
            </Link>
          </div>
        </div>

        {/* Video Player & Server Switcher FIRST at the very top */}
        <section className="bg-neutral-900/60 border border-white/10 p-4 sm:p-6 rounded-3xl shadow-2xl backdrop-blur-xl">
          <OmniStreamPlayer
            title={media.title}
            mediaType={media.mediaType}
            tmdbId={media.tmdbId || media.id}
            youtubeId={media.youtubeFullVideoId || media.trailerYoutubeId}
            totalEpisodes={media.episodesCount || 12}
            totalSeasons={media.seasonsCount || 1}
            episodesPerSeason={media.episodesPerSeason}
            bannerImage={poster || undefined}
            category={media.countryName}
          />
        </section>

        {/* Compact Details Below Player */}
        <section className="mt-6 p-5 rounded-2xl bg-white/[0.03] border border-white/10">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>About {media.title}</span>
            </span>
            {media.genres.slice(0, 5).map((g) => (
              <span
                key={g}
                className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-neutral-300"
              >
                {g}
              </span>
            ))}
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed line-clamp-4">
            {media.overview}
          </p>
        </section>
      </main>
    );
  }

  notFound();
}
