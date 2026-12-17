"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Play, Star, Film, Tv, ChevronLeft, ChevronRight } from "lucide-react";
import { GlobalMediaItem } from "../lib/tmdb";
import MediaPoster from "./MediaPoster";

interface GlobalMediaRowProps {
  title: string;
  badge?: string;
  subtitle?: string;
  mediaList: GlobalMediaItem[];
}

export default function GlobalMediaRow({ title, badge, subtitle, mediaList }: GlobalMediaRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!mediaList || mediaList.length === 0) return null;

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
      className="mb-10 relative z-10"
    >
      <div className="px-4 sm:px-6 md:px-12 mb-4 flex flex-col md:flex-row md:items-end justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            {badge && (
              <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 uppercase tracking-wider">
                {badge}
              </span>
            )}
            {subtitle && (
              <span className="text-xs text-neutral-400 font-medium">
                {subtitle}
              </span>
            )}
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white flex items-center gap-3 tracking-tight">
            <div className="w-1.5 h-7 bg-gradient-to-b from-indigo-500 via-purple-500 to-rose-500 rounded-full shadow-[0_0_15px_rgba(168,85,247,0.6)] shrink-0" />
            <span>{title}</span>
          </h2>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto">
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
            href={`/search?category=${encodeURIComponent(title.toLowerCase())}`}
            className="text-xs font-bold text-neutral-400 hover:text-white transition-colors uppercase tracking-wider ml-2"
          >
            Explore All →
          </Link>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex overflow-x-auto gap-4 sm:gap-5 px-4 sm:px-6 md:px-12 pb-4 snap-x snap-mandatory scrollbar-hide"
      >
        {mediaList.map((item, idx) => (
          <motion.div
            key={`${item.id}-${idx}`}
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: idx * 0.04 }}
            className="snap-start shrink-0"
          >
            <Link
              href={`/watch/media/${item.id}`}
              className="block w-[155px] sm:w-[180px] md:w-[220px] 2xl:w-[260px] group relative rounded-2xl overflow-hidden bg-neutral-900/90 border border-white/10 shadow-xl hover:shadow-[0_20px_50px_rgba(0,0,0,0.8)] hover:border-purple-500/50 focus-visible:border-purple-400 transition-all duration-500"
            >
              <div className="aspect-[2/3] w-full relative overflow-hidden bg-neutral-950">
                <MediaPoster
                  src={item.posterImage || item.backdropImage}
                  alt={item.title}
                  title={item.title}
                  mediaType={item.mediaType}
                  className="object-cover w-full h-full group-hover:scale-108 transition-transform duration-700 ease-out"
                />

                {/* Badges overlay */}
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-white border border-white/10 uppercase flex items-center gap-1">
                    {item.mediaType === "movie" ? <Film className="w-2.5 h-2.5 text-indigo-400" /> : <Tv className="w-2.5 h-2.5 text-rose-400" />}
                    {item.mediaType}
                  </span>
                </div>

                <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-md border border-white/10">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span className="text-[11px] font-extrabold text-amber-300">{item.rating}</span>
                </div>

                {/* Overlay Gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#08080c] via-[#08080c]/30 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

                {/* Hover Play Button */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[1px]">
                  <div className="w-14 h-14 bg-white/20 border border-white/30 backdrop-blur-md rounded-full flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300 shadow-[0_0_30px_rgba(168,85,247,0.5)]">
                    <Play className="w-6 h-6 text-white fill-white ml-0.5" />
                  </div>
                </div>

                {/* Bottom title & metadata */}
                <div className="absolute bottom-0 left-0 right-0 p-3.5 flex flex-col justify-end">
                  <p className="text-xs text-purple-400 font-semibold mb-0.5">
                    {item.releaseYear} • {item.language}
                  </p>
                  <h3 className="text-sm md:text-base font-bold text-white line-clamp-1 group-hover:text-purple-300 transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-1 overflow-hidden">
                    {item.genres?.slice(0, 2).map((g, i) => (
                      <span key={i} className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-neutral-300 whitespace-nowrap">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
