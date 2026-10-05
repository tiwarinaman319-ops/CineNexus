"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Play } from "lucide-react";

type AnimeRowItem = {
  id: number | string;
  title: {
    english?: string | null;
    romaji: string;
  };
  coverImage: {
    extraLarge: string;
  };
};

export default function AnimeRow({ title, animeList }: { title: string; animeList: AnimeRowItem[] }) {
  if (!animeList || animeList.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="mb-16 relative z-10"
    >
      <div className="px-6 md:px-10 mb-6 flex items-center justify-between">
        <h2 className="text-2xl md:text-3xl font-black text-white flex items-center gap-4 tracking-tight">
          <div className="w-1.5 h-8 bg-gradient-to-b from-purple-500 via-pink-500 to-rose-500 rounded-full shadow-[0_0_15px_rgba(236,72,153,0.5)]" />
          {title}
        </h2>
        <button className="text-sm font-bold text-neutral-400 hover:text-white transition-colors uppercase tracking-wider">
          View All
        </button>
      </div>

      <div className="flex overflow-x-auto gap-6 px-6 md:px-10 pb-10 snap-x snap-mandatory scrollbar-hide">
        {animeList.map((anime, idx) => (
          <motion.div
            key={anime.id}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: idx * 0.05 }}
            className="snap-start shrink-0"
          >
            <Link
              href={`/anime/${anime.id}`}
              className="block w-[160px] md:w-[220px] group relative rounded-3xl overflow-hidden bg-neutral-900 border border-white/5 shadow-2xl hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:border-purple-500/30 transition-all duration-500"
            >
              <div className="aspect-[2/3] w-full relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={anime.coverImage.extraLarge} 
                  alt={anime.title.romaji} 
                  className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700 ease-out" 
                />
                
                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                {/* Hover Play Button */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center backdrop-blur-[2px]">
                  <div className="w-16 h-16 bg-white/10 border border-white/20 backdrop-blur-md rounded-full flex items-center justify-center transform scale-50 group-hover:scale-100 transition-transform duration-500 ease-[0.16,1,0.3,1] shadow-[0_0_30px_rgba(255,255,255,0.1)]">
                    <Play className="w-8 h-8 text-white fill-white ml-1" />
                  </div>
                </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-5 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                <h3 className="text-white text-base md:text-lg font-bold line-clamp-2 leading-tight group-hover:text-purple-300 transition-colors drop-shadow-md">
                  {anime.title.english || anime.title.romaji}
                </h3>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}