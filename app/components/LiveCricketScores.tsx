"use client";

import { useEffect, useState, useCallback } from "react";
import { Activity, RotateCcw, Radio, Pin } from "lucide-react";
import type { LiveCricketMatch, InningsScorecard } from "../api/cricket-scores/route";

export default function LiveCricketScores() {
  const [matches, setMatches] = useState<LiveCricketMatch[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [scorecard, setScorecard] = useState<InningsScorecard[]>([]);
  const [activeInningsIdx, setActiveInningsIdx] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [updatedAt, setUpdatedAt] = useState<string>("");

  const fetchScores = useCallback(async (matchIdOverride?: string | null) => {
    try {
      const targetId = matchIdOverride !== undefined ? matchIdOverride : selectedMatchId;
      const url = targetId
        ? `/api/cricket-scores?matchId=${encodeURIComponent(targetId)}`
        : "/api/cricket-scores";

      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();

      setMatches(Array.isArray(data.matches) ? data.matches : []);
      setScorecard(Array.isArray(data.scorecard) ? data.scorecard : []);
      if (!targetId && data.activeMatchId) {
        setSelectedMatchId(data.activeMatchId);
      }
      if (data.updatedAt) {
        setUpdatedAt(
          new Date(data.updatedAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        );
      }
    } catch {
      // keep existing state
    } finally {
      setLoading(false);
    }
  }, [selectedMatchId]);

  useEffect(() => {
    const initial = setTimeout(() => {
      void fetchScores();
    }, 0);
    const interval = setInterval(() => {
      void fetchScores();
    }, 30000);
    return () => {
      clearTimeout(initial);
      clearInterval(interval);
    };
  }, [fetchScores]);

  const handleSelectMatch = (matchId: string) => {
    setSelectedMatchId(matchId);
    setActiveInningsIdx(0);
    void fetchScores(matchId);
  };

  const activeMatch =
    matches.find((m) => m.id === selectedMatchId) || matches[0] || null;
  const activeInnings = scorecard[activeInningsIdx] || scorecard[0] || null;

  return (
    <section className="mb-10 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Activity className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg sm:text-xl font-black text-white">
            Live Match Scorecard (In-Site)
          </h2>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold uppercase">
            Auto-Updates 30s
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs text-neutral-400">
          {updatedAt && <span>Updated: {updatedAt}</span>}
          <button
            type="button"
            onClick={() => void fetchScores()}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-neutral-200 flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Refresh Score</span>
          </button>
        </div>
      </div>

      {/* #1 Prioritized Playing Match Full Scorecard */}
      {!loading && activeMatch && (
        <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-emerald-950/30 via-neutral-900/90 to-neutral-950 border border-emerald-500/35 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Pin className="w-3 h-3" />
                  Now Playing Priority
                </span>
                {activeMatch.state === "in" && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40">
                    <Radio className="w-2.5 h-2.5 animate-pulse" />
                    LIVE
                  </span>
                )}
              </div>
              <h3 className="text-base sm:text-xl font-black text-white">{activeMatch.name}</h3>
              <p className="text-xs text-neutral-400">{activeMatch.series}</p>
            </div>

            <div className="flex flex-wrap gap-4">
              {activeMatch.teams.map((t, i) => (
                <div key={i} className="px-3.5 py-2 rounded-2xl bg-black/40 border border-white/10 flex items-center gap-2.5">
                  {t.logo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.logo} alt={t.shortName} className="w-6 h-6 rounded-full object-contain bg-white/10" />
                  )}
                  <div>
                    <p className="text-[11px] font-bold text-neutral-300">{t.shortName}</p>
                    <p className="text-sm sm:text-base font-black text-amber-300">{t.score}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs font-bold text-emerald-300 mb-4">{activeMatch.status}</p>

          {/* Innings Tabs */}
          {scorecard.length > 0 ? (
            <>
              <div className="flex flex-wrap gap-2 mb-4">
                {scorecard.map((inn, idx) => (
                  <button
                    key={inn.teamName + idx}
                    type="button"
                    onClick={() => setActiveInningsIdx(idx)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      activeInningsIdx === idx
                        ? "bg-emerald-600 text-white border-emerald-400"
                        : "bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10"
                    }`}
                  >
                    {inn.teamName}
                  </button>
                ))}
              </div>

              {activeInnings && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Batters Table */}
                  {activeInnings.batters.length > 0 && (
                    <div className="rounded-2xl bg-black/40 border border-white/10 overflow-hidden">
                      <div className="px-4 py-2.5 bg-white/5 border-b border-white/10 text-xs font-black uppercase tracking-wider text-purple-300">
                        Batting
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="text-[10px] uppercase text-neutral-400 border-b border-white/10">
                            <tr>
                              <th className="py-2 px-3">Batter</th>
                              <th className="py-2 px-2 text-right">R</th>
                              <th className="py-2 px-2 text-right">B</th>
                              <th className="py-2 px-2 text-right">4s</th>
                              <th className="py-2 px-2 text-right">6s</th>
                              <th className="py-2 px-3 text-right">SR</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {activeInnings.batters.map((b, i) => (
                              <tr key={i} className="hover:bg-white/[0.03]">
                                <td className="py-2 px-3">
                                  <p className="font-bold text-white">{b.name}</p>
                                  <p className="text-[10px] text-neutral-400">{b.dismissal}</p>
                                </td>
                                <td className="py-2 px-2 text-right font-black text-amber-300">{b.runs}</td>
                                <td className="py-2 px-2 text-right text-neutral-300">{b.balls}</td>
                                <td className="py-2 px-2 text-right text-neutral-400">{b.fours}</td>
                                <td className="py-2 px-2 text-right text-neutral-400">{b.sixes}</td>
                                <td className="py-2 px-3 text-right text-neutral-300">{b.strikeRate}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Bowlers Table */}
                  {activeInnings.bowlers.length > 0 && (
                    <div className="rounded-2xl bg-black/40 border border-white/10 overflow-hidden">
                      <div className="px-4 py-2.5 bg-white/5 border-b border-white/10 text-xs font-black uppercase tracking-wider text-cyan-300">
                        Bowling
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="text-[10px] uppercase text-neutral-400 border-b border-white/10">
                            <tr>
                              <th className="py-2 px-3">Bowler</th>
                              <th className="py-2 px-2 text-right">O</th>
                              <th className="py-2 px-2 text-right">M</th>
                              <th className="py-2 px-2 text-right">R</th>
                              <th className="py-2 px-2 text-right">W</th>
                              <th className="py-2 px-3 text-right">ECON</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {activeInnings.bowlers.map((bw, i) => (
                              <tr key={i} className="hover:bg-white/[0.03]">
                                <td className="py-2 px-3 font-bold text-white">{bw.name}</td>
                                <td className="py-2 px-2 text-right text-neutral-300">{bw.overs}</td>
                                <td className="py-2 px-2 text-right text-neutral-400">{bw.maidens}</td>
                                <td className="py-2 px-2 text-right text-neutral-300">{bw.runs}</td>
                                <td className="py-2 px-2 text-right font-black text-emerald-300">{bw.wickets}</td>
                                <td className="py-2 px-3 text-right text-neutral-300">{bw.economy}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-neutral-400">
              Detailed batter/bowler scorecard will appear once play begins for this match.
            </p>
          )}
        </div>
      )}

      {/* Other Live & Recent Matches (Click any to switch scorecard priority) */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
          ))}
        </div>
      ) : matches.length > 1 && (
        <div>
          <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">
            Switch Match Scorecard
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matches.map((match) => {
              const isLive = match.state === "in";
              const isSelected = match.id === activeMatch?.id;
              return (
                <button
                  key={match.id}
                  type="button"
                  onClick={() => handleSelectMatch(match.id)}
                  className={`text-left p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? "bg-emerald-950/30 border-emerald-400/60"
                      : "bg-white/5 border-white/10 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider truncate">
                      {match.series}
                    </span>
                    {isLive ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 shrink-0">
                        <Radio className="w-2.5 h-2.5 animate-pulse" />
                        LIVE
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-neutral-300 shrink-0">
                        {match.state === "post" ? "Result" : "Upcoming"}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 mb-2.5">
                    {match.teams.map((team, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white truncate">{team.name}</span>
                        <span className="text-xs font-black text-amber-300 shrink-0">{team.score}</span>
                      </div>
                    ))}
                  </div>

                  <p className="text-[11px] font-semibold text-emerald-300 pt-2 border-t border-white/10">
                    {match.status}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
