"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebase";
import { ALIAS_UPDATED_EVENT, getStoredUserAlias } from "../lib/userAlias";
import {
  Tv,
  Film,
  Clapperboard,
  Radio,
  Compass,
  Bookmark,
  Sparkles,
  ChevronRight,
} from "lucide-react";

interface QuickTile {
  label: string;
  subtitle: string;
  href: string;
  icon: typeof Tv;
  hoverTextClass: string;
  iconBgClass: string;
  hoverBorderClass: string;
  isLive?: boolean;
  isWatchlist?: boolean;
}

const QUICK_TILES: QuickTile[] = [
  {
    label: "Anime",
    subtitle: "Sub & Dub Series",
    href: "/anime",
    icon: Tv,
    hoverTextClass: "group-hover:text-purple-300",
    iconBgClass: "bg-purple-500/15 border-purple-500/30 text-purple-300",
    hoverBorderClass: "hover:border-purple-500/45 hover:shadow-purple-500/10",
  },
  {
    label: "Movies",
    subtitle: "4K & Box Office",
    href: "/movies",
    icon: Film,
    hoverTextClass: "group-hover:text-amber-300",
    iconBgClass: "bg-amber-500/15 border-amber-500/30 text-amber-300",
    hoverBorderClass: "hover:border-amber-500/45 hover:shadow-amber-500/10",
  },
  {
    label: "Web Series",
    subtitle: "Binge-Worthy Shows",
    href: "/series",
    icon: Clapperboard,
    hoverTextClass: "group-hover:text-purple-200",
    iconBgClass: "bg-purple-500/15 border-purple-400/30 text-purple-200",
    hoverBorderClass: "hover:border-purple-400/45 hover:shadow-purple-500/10",
  },
  {
    label: "Live Cricket",
    subtitle: "Real-Time Matches",
    href: "/sports",
    icon: Radio,
    hoverTextClass: "group-hover:text-emerald-300",
    iconBgClass: "bg-emerald-500/15 border-emerald-500/30 text-emerald-300",
    hoverBorderClass: "hover:border-emerald-500/45 hover:shadow-emerald-500/10",
    isLive: true,
  },
  {
    label: "Browse & Filter",
    subtitle: "Genres, Year & Tags",
    href: "/browse",
    icon: Compass,
    hoverTextClass: "group-hover:text-amber-200",
    iconBgClass: "bg-amber-500/15 border-amber-400/30 text-amber-200",
    hoverBorderClass: "hover:border-amber-400/45 hover:shadow-amber-500/10",
  },
  {
    label: "My Watchlist",
    subtitle: "Saved Titles",
    href: "/watchlist",
    icon: Bookmark,
    hoverTextClass: "group-hover:text-emerald-200",
    iconBgClass: "bg-emerald-500/15 border-emerald-400/30 text-emerald-200",
    hoverBorderClass: "hover:border-emerald-400/45 hover:shadow-emerald-500/10",
    isWatchlist: true,
  },
];

function readWatchlistCount(): number {
  try {
    const raw = localStorage.getItem("anime_watchlist");
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export default function DashboardQuickBar() {
  const [watchlistCount, setWatchlistCount] = useState<number>(0);
  const [userName, setUserName] = useState<string>("");

  useEffect(() => {
    const syncAlias = () => {
      const alias = getStoredUserAlias();
      if (alias?.callName) {
        setUserName(alias.callName);
      }
    };
    syncAlias();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      const alias = getStoredUserAlias();
      if (alias?.callName) {
        setUserName(alias.callName);
      } else if (currentUser) {
        const name =
          currentUser.displayName ||
          currentUser.email?.split("@")[0] ||
          "";
        setUserName(name);
      } else {
        setUserName("");
      }
    });
    window.addEventListener(ALIAS_UPDATED_EVENT, syncAlias);
    return () => {
      unsubscribe();
      window.removeEventListener(ALIAS_UPDATED_EVENT, syncAlias);
    };
  }, []);

  useEffect(() => {
    const syncCount = () => {
      setWatchlistCount(readWatchlistCount());
    };

    syncCount();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "anime_watchlist") {
        syncCount();
      }
    };

    window.addEventListener("watchlist-updated", syncCount);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("watchlist-updated", syncCount);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return (
    <section
      aria-label="Your Hub Quick Access"
      className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 -mt-4 mb-10"
    >
      <div className="rounded-3xl bg-[#050608]/80 backdrop-blur-2xl border border-white/10 p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
        {/* Header Row */}
        <div className="flex items-center justify-between gap-3 mb-4 px-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-gradient-to-br from-purple-500/25 via-amber-500/15 to-emerald-500/20 border border-white/10 text-purple-300">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-black tracking-tight text-white">
                {userName ? `Welcome back, ${userName}` : "Your Hub"}
              </h2>
              <p className="text-[11px] text-neutral-400 hidden sm:block">
                Jump straight into live streams, curated catalogs, or your saved queue
              </p>
            </div>
          </div>

          <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 bg-white/[0.04] border border-white/10 px-2.5 py-1 rounded-full">
            Quick Access
          </span>
        </div>

        {/* Responsive Tile Grid: Mobile 2-col -> Tablet 3-col -> Desktop/Smart TV 6-col */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          {QUICK_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <Link
                key={tile.href}
                href={tile.href}
                className={`group relative flex flex-col justify-between rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 ${tile.hoverBorderClass} p-3.5 sm:p-4 transition-all duration-200 shadow-lg shadow-black/20 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050608]`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span
                    className={`inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl border transition-transform duration-200 group-hover:scale-105 ${tile.iconBgClass}`}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </span>

                  {tile.isLive && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                      </span>
                      Live
                    </span>
                  )}

                  {tile.isWatchlist && (
                    <span
                      aria-label={`${watchlistCount} saved items`}
                      className="inline-flex items-center justify-center min-w-[1.5rem] h-6 px-2 rounded-full bg-purple-500/20 border border-purple-400/35 text-[11px] font-black text-purple-200 tabular-nums"
                    >
                      {watchlistCount}
                    </span>
                  )}
                </div>

                <div className="flex items-end justify-between gap-1.5">
                  <div className="min-w-0">
                    <p
                      className={`text-xs sm:text-sm font-extrabold truncate text-white ${tile.hoverTextClass} transition-colors`}
                    >
                      {tile.label}
                    </p>
                    <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                      {tile.isWatchlist
                        ? watchlistCount === 1
                          ? "1 saved item"
                          : `${watchlistCount} saved items`
                        : tile.subtitle}
                    </p>
                  </div>

                  <ChevronRight className="w-4 h-4 text-neutral-500 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0 mb-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
