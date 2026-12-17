"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { History, Play, Trash2, Clock, Film } from "lucide-react";
import MediaPoster from "../components/MediaPoster";
import {
  clearWatchHistory,
  formatWatchTimestamp,
  getWatchHistory,
  removeWatchHistoryItem,
  type WatchHistoryItem,
} from "../lib/watchHistory";

export default function WatchHistoryPage() {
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
    <main className="min-h-screen bg-[#06070a] text-white pt-10 md:pt-14 pb-24 px-4 sm:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Watch History
            </h1>
            <p className="text-xs text-neutral-400">
              Track everything you watched and resume from the exact timestamp where you left off
            </p>
          </div>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => clearWatchHistory()}
            className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white/5 hover:bg-rose-500/15 border border-white/10 hover:border-rose-500/30 text-xs font-bold text-neutral-300 hover:text-rose-300 transition-colors cursor-pointer"
          >
            Clear All History
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-12 text-center max-w-xl mx-auto">
          <Film className="w-10 h-10 text-purple-400 mx-auto mb-3 opacity-80" />
          <h2 className="text-lg font-bold text-white mb-1">No watch history yet</h2>
          <p className="text-xs text-neutral-400 mb-6">
            Start watching any anime, movie, or web series and your exact timestamp progress will appear here.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-colors"
          >
            Explore Home
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const watchedSec = item.progressSeconds ?? 0;
            const totalSec = item.durationSeconds ?? (item.mediaType === "movie" ? 7200 : 1440);
            const pct = Math.min(100, Math.max(4, Math.round((watchedSec / totalSec) * 100)));

            return (
              <div
                key={item.href}
                className="group relative flex gap-3.5 p-3.5 rounded-2xl bg-[#0b0d14] border border-white/10 hover:border-purple-500/45 transition-all"
              >
                <Link
                  href={item.href}
                  className="relative w-28 sm:w-32 aspect-video rounded-xl overflow-hidden bg-neutral-900 shrink-0"
                >
                  <MediaPoster
                    src={item.image}
                    alt={item.title}
                    title={item.title}
                    mediaType={item.mediaType}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center">
                      <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
                    <div
                      className="h-full bg-purple-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={item.href}
                        className="text-sm font-bold text-white truncate hover:text-purple-300 transition-colors"
                      >
                        {item.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeWatchHistoryItem(item.href)}
                        aria-label={`Remove ${item.title} from history`}
                        className="p-1 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-white/5 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-[11px] font-semibold text-purple-300 mt-1">
                      {item.mediaType === "movie"
                        ? "Movie"
                        : `Season ${item.season || 1} • Episode ${item.episode || 1}`}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-white/5 text-[11px] text-neutral-400">
                    <span className="inline-flex items-center gap-1 font-medium text-neutral-300">
                      <Clock className="w-3 h-3 text-purple-400" />
                      Left at {formatWatchTimestamp(watchedSec)} / {formatWatchTimestamp(totalSec)}
                    </span>
                    <Link
                      href={item.href}
                      className="font-bold text-purple-400 hover:text-purple-300"
                    >
                      Resume →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
