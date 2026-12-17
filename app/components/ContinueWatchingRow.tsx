"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play, History, X, Clock } from "lucide-react";
import MediaPoster from "./MediaPoster";
import {
  getWatchHistory,
  removeWatchHistoryItem,
  clearWatchHistory,
  formatWatchTimestamp,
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
              Resume from your exact timestamp or{" "}
              <Link href="/history" className="text-purple-400 hover:underline font-semibold">
                view full history
              </Link>
            </p>
          </div>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => clearWatchHistory()}
            className="text-[11px] font-semibold text-neutral-500 hover:text-rose-400 transition-colors cursor-pointer"
          >
            Clear History
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-neutral-400">
            Nothing in progress yet — start watching any anime, movie, or series and your exact timestamp will appear here.
          </p>
          <Link
            href="/history"
            className="text-xs font-bold text-purple-400 hover:text-purple-300 shrink-0"
          >
            Open Watch History →
          </Link>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {items.map((item) => {
          const watchedSec = item.progressSeconds ?? 0;
          const totalSec = item.durationSeconds ?? (item.mediaType === "movie" ? 7200 : 1440);
          const pct = Math.min(100, Math.max(4, Math.round((watchedSec / totalSec) * 100)));

          return (
            <div
              key={item.href}
              className="group relative w-48 sm:w-56 shrink-0 rounded-2xl overflow-hidden bg-neutral-950 border border-white/10 hover:border-purple-500/50 transition-all"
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
                <span className="absolute bottom-2.5 left-2.5 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-black/80 border border-white/15 text-purple-300">
                  {item.mediaType === "movie"
                    ? "Movie"
                    : `S${item.season || 1} • E${item.episode || 1}`}
                </span>
                <span className="absolute bottom-2.5 right-2.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-black/80 text-neutral-200 inline-flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5 text-purple-400" />
                  {formatWatchTimestamp(watchedSec)}
                </span>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/15">
                  <div className="h-full bg-purple-500" style={{ width: `${pct}%` }} />
                </div>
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
          );
        })}
        </div>
      )}
    </section>
  );
}
