import Link from "next/link";
import { Star, Tv, Play, Clapperboard } from "lucide-react";

type AnimeItem = {
  id: number | string;
  title: {
    english?: string | null;
    romaji: string;
  };
  coverImage: {
    extraLarge: string;
    large?: string;
  };
  bannerImage?: string | null;
  genres?: string[];
  averageScore?: number | null;
  episodes?: number | null;
  startDate?: {
    year?: number | null;
  };
  characters?: {
    edges: {
      node: {
        id: number | string;
        name: { full: string };
        image?: { medium: string };
      };
    }[];
  };
};

type AnimeProps = {
  animeList?: AnimeItem[];
};

export default function AnimeGrid({ animeList = [] }: AnimeProps) {
  if (!animeList || animeList.length === 0) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6 gap-4 sm:gap-5 pb-20 mx-auto relative z-10 w-full">
      {animeList.map((anime, idx) => {
        const title = anime.title.english || anime.title.romaji;
        const cover = anime.coverImage?.extraLarge || anime.coverImage?.large || "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80";
        const year = anime.startDate?.year;

        return (
          <Link 
            href={`/anime/${anime.id}`} 
            key={`${anime.id}-${idx}`} 
            className="group relative rounded-2xl overflow-hidden bg-neutral-900/60 border border-white/10 shadow-xl hover:shadow-[0_15px_40px_rgba(168,85,247,0.25)] hover:border-purple-500/50 focus-visible:border-purple-400 transition-all duration-300 flex flex-col justify-between backdrop-blur-md"
          >
            {/* Poster with gradient & badges */}
            <div className="aspect-[2/3] w-full relative overflow-hidden bg-neutral-950">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={cover} 
                alt={title} 
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-black/40 opacity-80 group-hover:opacity-90 transition-opacity" />

              {/* Floating Rating Badge */}
              {anime.averageScore && (
                <div className="absolute top-2.5 left-2.5 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/10 text-[11px] font-bold text-white flex items-center gap-1 shadow-md">
                  <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                  <span>{anime.averageScore}%</span>
                </div>
              )}

              {/* Floating Episode or Format Badge */}
              <div className="absolute top-2.5 right-2.5 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/10 text-[10px] font-semibold text-neutral-300 flex items-center gap-1 shadow-md">
                {anime.episodes ? (
                  <>
                    <Tv className="w-3 h-3 text-purple-400" />
                    <span>{anime.episodes} eps</span>
                  </>
                ) : (
                  <>
                    <Clapperboard className="w-3 h-3 text-blue-400" />
                    <span>Special</span>
                  </>
                )}
              </div>

              {/* Quick Play Hover Indicator */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-12 h-12 rounded-full bg-white/90 text-black flex items-center justify-center shadow-2xl scale-75 group-hover:scale-100 transition-transform">
                  <Play className="w-5 h-5 fill-black ml-0.5" />
                </div>
              </div>

              {/* Year at bottom of image */}
              {year && (
                <div className="absolute bottom-2 left-2.5 text-[10px] font-bold text-neutral-400">
                  {year}
                </div>
              )}
            </div>

            {/* Content Details */}
            <div className="p-3.5 flex flex-col justify-between flex-1">
              <div>
                <h3 className="text-white text-sm font-bold line-clamp-1 group-hover:text-purple-300 transition-colors">
                  {title}
                </h3>
                {anime.title.romaji && anime.title.romaji !== title && (
                  <p className="text-[10px] text-neutral-500 truncate italic mt-0.5">
                    {anime.title.romaji}
                  </p>
                )}
              </div>

              {/* Genres Pills & Characters */}
              <div className="flex items-center justify-between mt-2.5">
                {anime.genres && anime.genres.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {anime.genres.slice(0, 2).map((genre) => (
                      <span 
                        key={genre}
                        className="px-2 py-0.5 rounded-md bg-white/5 border border-white/5 text-[10px] font-medium text-neutral-400"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                ) : <div />}

                {/* Character circle avatars from old anime portal */}
                {anime.characters?.edges && anime.characters.edges.length > 0 && (
                  <div className="flex -space-x-1.5 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                    {anime.characters.edges.slice(0, 3).map((c, i) => (
                      c.node.image?.medium ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          key={i} 
                          src={c.node.image.medium} 
                          alt={c.node.name.full}
                          title={c.node.name.full}
                          className="w-5 h-5 rounded-full object-cover border border-neutral-900 shadow-sm"
                        />
                      ) : null
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
