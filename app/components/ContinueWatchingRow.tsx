"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play, History, X } from "lucide-react";
import MediaPoster from "./MediaPoster";
import {
  getWatchHistory,
  removeWatchHistoryItem,
  clearWatchHistory,
  type WatchHistoryItem,
} from "../lib/watchHistory";

export default function ContinueWatchingRow() {
  const [items, setItems] = useState<WatchHistoryItem[]>([]);

  useEffect(() => {
    const sync = () => setItems(getWatchHistory());
    sync();
    window.addEventListener("cinenexus-history-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cinenexus-history-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="px-4 sm:px-6 md:px-12 max-w-7xl mx-auto mb-10">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-black text-white tracking-tight">
              Continue Watching
            </h2>
            <p className="text-[11px] text-neutral-400">
              Jump right back into your recent titles and episodes
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => clearWatchHistory()}
          className="text-[11px] font-semibold text-neutral-500 hover:text-rose-400 transition-colors cursor-pointer"
        >
          Clear History
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {items.map((item) => (
          <div
            key={item.href}
            className="group relative w-44 sm:w-52 shrink-0 rounded-2xl overflow-hidden bg-neutral-950 border border-white/10 hover:border-purple-500/50 transition-all"
          >
            <Link href={item.href} className="block relative aspect-video bg-neutral-900 overflow-hidden">
              <MediaPoster
                src={item.image}
                alt={item.title}
                title={item.title}
                mediaType={item.mediaType === "anime" ? "anime" : item.mediaType === "tv" ? "tv" : "movie"}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-lg">
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                </div>
              </div>
              <span className="absolute bottom-2 left-2.5 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-black/75 border border-white/15 text-purple-300">
                {item.mediaType === "movie"
                  ? "Movie"
                  : `S${item.season || 1} • E${item.episode || 1}`}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => removeWatchHistoryItem(item.href)}
              aria-label={`Remove ${item.title} from history`}
              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/75 border border-white/15 text-neutral-300 hover:text-white hover:bg-rose-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>

            <Link href={item.href} className="block p-3">
              <h3 className="text-xs font-bold text-white truncate group-hover:text-purple-300 transition-colors">
                {item.title}
              </h3>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
