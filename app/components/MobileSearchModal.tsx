"use client";

import { useEffect } from "react";
import LiveSearch from "./LiveSearch";
import { X, Sparkles, TrendingUp, Compass, Film, Tv } from "lucide-react";
import Link from "next/link";

interface MobileSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const QUICK_TRENDING_CHIPS = [
  { label: "Solo Leveling", href: "/search?q=Solo+Leveling", tag: "Anime" },
  { label: "Oppenheimer", href: "/search?q=Oppenheimer", tag: "Movie" },
  { label: "Doraemon", href: "/search?q=Doraemon", tag: "Cartoon" },
  { label: "Demon Slayer", href: "/search?q=Demon+Slayer", tag: "Anime" },
  { label: "Dark", href: "/search?q=Dark", tag: "German" },
  { label: "Breaking Bad", href: "/search?q=Breaking+Bad", tag: "Series" },
  { label: "RRR", href: "/search?q=RRR", tag: "Indian" },
  { label: "The Untamed", href: "/search?q=The+Untamed", tag: "Chinese" },
  { label: "Squid Game", href: "/search?q=Squid+Game", tag: "Korean" }
];

export default function MobileSearchModal({ isOpen, onClose }: MobileSearchModalProps) {
  // Prevent scrolling behind modal when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#06070a]/95 backdrop-blur-2xl flex flex-col p-4 md:hidden animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3 mb-4 pt-1">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-rose-500 flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white">Universal Search</h3>
            <p className="text-[10px] text-neutral-400">Search anything across Anime, Cinema &amp; Series</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          aria-label="Close search"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Live Search Input with Instant Results */}
      <div className="w-full mb-4">
        <LiveSearch
          placeholder="Type any movie, anime, or series..."
          variant="modal"
          autoFocus={true}
          onSelectResult={onClose}
        />
      </div>

      {/* Quick Suggestions & Trending Tags */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center gap-2 mb-3 text-xs font-bold text-neutral-400 uppercase tracking-wider">
          <TrendingUp className="w-3.5 h-3.5 text-purple-400" />
          <span>Trending &amp; Instant Tags</span>
        </div>
        <div className="flex flex-wrap gap-2 mb-6">
          {QUICK_TRENDING_CHIPS.map((chip) => (
            <Link
              key={chip.label}
              href={chip.href}
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-neutral-300 hover:text-white hover:border-purple-500/50 hover:bg-purple-600/10 transition-all flex items-center gap-1.5"
            >
              <span>{chip.label}</span>
              <span className="text-[9px] px-1 py-0.2 rounded bg-white/5 text-purple-300 border border-white/5">
                {chip.tag}
              </span>
            </Link>
          ))}
        </div>

        {/* Categories Quick Jump */}
        <div className="p-4 rounded-2xl bg-neutral-900/80 border border-white/10">
          <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
            Browse by Multiverse
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <Link
              href="/anime"
              onClick={onClose}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-purple-600/20 border border-white/5 text-neutral-200 font-bold flex items-center gap-2"
            >
              <span>🎌</span> Japanese Anime
            </Link>
            <Link
              href="/movies"
              onClick={onClose}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-amber-600/20 border border-white/5 text-neutral-200 font-bold flex items-center gap-2"
            >
              <span>🎬</span> Global Movies
            </Link>
            <Link
              href="/series"
              onClick={onClose}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-cyan-600/20 border border-white/5 text-neutral-200 font-bold flex items-center gap-2"
            >
              <span>📺</span> Web Series
            </Link>
            <Link
              href="/free"
              onClick={onClose}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-emerald-600/20 border border-white/5 text-neutral-200 font-bold flex items-center gap-2"
            >
              <span>🟢</span> 100% Free Streams
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
