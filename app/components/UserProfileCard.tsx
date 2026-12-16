"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, SlidersHorizontal, ArrowRight } from "lucide-react";
import type { SavedMediaEntry, UserTasteProfile } from "../lib/agents";

export default function UserProfileCard({
  userId,
  watchlist,
}: {
  userId: string;
  watchlist: SavedMediaEntry[];
}) {
  const [profile, setProfile] = useState<UserTasteProfile | null>(null);

  useEffect(() => {
    if (watchlist.length === 0) return;
    let active = true;

    fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, watchlist }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.profile) {
          setProfile(data.profile);
        }
      })
      .catch(() => {
        // ignore
      });

    return () => {
      active = false;
    };
  }, [userId, watchlist]);

  if (!profile || watchlist.length === 0) return null;

  return (
    <div className="mb-8 p-5 rounded-3xl bg-gradient-to-r from-purple-950/30 via-neutral-900/80 to-neutral-900/80 border border-purple-500/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-purple-300 mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Taste Profile • {profile.personaLabel}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-2">
          {profile.topGenres.map((genre) => (
            <span
              key={genre}
              className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-neutral-200 font-semibold"
            >
              {genre}
            </span>
          ))}
        </div>
      </div>

      <Link
        href="/matchmaker"
        className="min-h-[40px] px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shrink-0"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
        <span>Open Matchmaker</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
