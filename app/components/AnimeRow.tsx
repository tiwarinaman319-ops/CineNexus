"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Play, ChevronLeft, ChevronRight } from "lucide-react";
import MediaPoster from "./MediaPoster";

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
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!animeList || animeList.length === 0) return null;

  const scrollByAmount = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const distance = Math.max(scrollRef.current.clientWidth * 0.75, 320);
    scrollRef.current.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="mb-10 relative z-10 group/row"
    >
      <div className="px-4 sm:px-6 md:px-12 mb-4 flex items-end justify-between gap-2">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white flex items-center gap-3 tracking-tight">
          <div className="w-1.5 h-7 bg-gradient-to-b from-purple-500 via-pink-500 to-rose-500 rounded-full shadow-[0_0_15px_rgba(236,72,153,0.5)] shrink-0" />
          <span>{title}</span>
        </h2>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              aria-label={`Scroll ${title} left`}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              aria-label={`Scroll ${title} right`}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <Link
            href="/anime"
            className="text-xs font-bold text-purple-400 hover:text-purple-300 transition-colors ml-2"
          >
            See all →
          </Link>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex overflow-x-auto gap-4 sm:gap-5 px-4 sm:px-6 md:px-12 pb-4 snap-x snap-mandatory scrollbar-hide"
      >
        {animeList.map((anime, idx) => {
          const displayTitle = anime.title.english || anime.title.romaji;
          return (
            <motion.div
              key={`${anime.id}-${idx}`}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.3) }}
              className="snap-start shrink-0"
            >
              <Link
                href={`/watch/anime/${anime.id}`}
                className="block w-[155px] sm:w-[180px] md:w-[215px] 2xl:w-[250px] group relative rounded-2xl overflow-hidden bg-neutral-900/90 border border-white/10 shadow-xl hover:shadow-[0_20px_50px_rgba(0,0,0,0.8)] hover:border-purple-500/50 focus-visible:border-purple-400 transition-all duration-300"
              >
                <div className="aspect-[2/3] w-full relative overflow-hidden bg-neutral-950">
                  <MediaPoster
                    src={anime.coverImage.extraLarge}
                    alt={displayTitle}
                    title={displayTitle}
                    mediaType="anime"
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
                  />

                  {/* 9Anime-inspired top badges */}
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                    <span className="px-2 py-0.5 rounded-md bg-white/95 text-neutral-900 text-[10px] font-black shadow-sm">
                      PG-13
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-purple-600/95 text-white text-[10px] font-black shadow-sm">
                      HD
                    </span>
                  </div>

                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08080c] via-[#08080c]/30 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

                  {/* Hover Play Button */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                    <div className="w-12 h-12 bg-white/15 border border-white/25 backdrop-blur-md rounded-full flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300 shadow-[0_0_25px_rgba(255,255,255,0.15)]">
                      <Play className="w-6 h-6 text-white fill-white ml-0.5" />
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-3.5 sm:p-4">
                  <h3 className="text-white text-sm sm:text-base font-bold line-clamp-2 leading-tight group-hover:text-purple-300 transition-colors drop-shadow-md">
                    {displayTitle}
                  </h3>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
