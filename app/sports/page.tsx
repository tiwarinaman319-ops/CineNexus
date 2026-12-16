"use client";

import { useState, useEffect } from "react";
import {
  Trophy,
  Radio,
  ExternalLink,
  Play,
  RotateCcw,
  Maximize2,
  Minimize2,
  Activity,
  Tv,
  ShieldCheck,
} from "lucide-react";

interface SportsServer {
  id: string;
  name: string;
  quality: string;
  language: string;
  url: string;
}

const SPORTS_SERVERS: SportsServer[] = [
  {
    id: "sports-hub",
    name: "Web2TV Sports Hub",
    quality: "Multi-Channel",
    language: "All Sports",
    url: "https://web2tv.pages.dev/sports",
  },
  {
    id: "h2sd",
    name: "Sports Server 1 (H2SD)",
    quality: "SD Live",
    language: "Hindi",
    url: "https://web2tv.pages.dev/sportz?id=H2SD",
  },
  {
    id: "e2hd",
    name: "Sports Server 2 (E2HD)",
    quality: "HD Live",
    language: "English",
    url: "https://web2tv.pages.dev/sportz?id=E2HD",
  },
  {
    id: "e2sd",
    name: "Sports Server 3 (E2SD)",
    quality: "SD Live",
    language: "English",
    url: "https://web2tv.pages.dev/sportz?id=E2SD",
  },
];

const SCORE_CENTERS = [
  {
    name: "Cricbuzz Live Scores",
    description: "Ball-by-ball commentary, live scorecards & match schedule",
    url: "https://www.cricbuzz.com/cricket-match/live-scores",
  },
  {
    name: "ESPNcricinfo Live",
    description: "Live stats, pitch reports, wagon wheels & series standings",
    url: "https://www.espncricinfo.com/live-cricket-score",
  },
  {
    name: "JioHotstar Sports",
    description: "Official sports portal for cricket, football & kabaddi",
    url: "https://www.hotstar.com/in/sports/cricket",
  },
];

export default function SportsPage() {
  const [selectedServer, setSelectedServer] = useState<string>(SPORTS_SERVERS[1].id);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [isTheater, setIsTheater] = useState<boolean>(false);
  const [shieldActive, setShieldActive] = useState<boolean>(true);

  // Warn before any external iframe script tries to redirect the main tab away
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  const currentServer =
    SPORTS_SERVERS.find((s) => s.id === selectedServer) || SPORTS_SERVERS[0];

  return (
    <main className="min-h-screen bg-[#050608] text-white px-4 sm:px-6 md:px-12 py-8 md:py-10 pb-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-black uppercase tracking-wider mb-3">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>Live Sports Hub • Multi-Server Stream</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight flex items-center gap-3">
            <Trophy className="w-8 h-8 md:w-10 md:h-10 text-amber-400" />
            <span>Live Sports Streaming</span>
          </h1>
          <p className="text-neutral-400 text-xs sm:text-sm md:text-base mt-2 max-w-2xl">
            Switch between Hindi and English live sports servers below, or open any channel directly in a new tab.
          </p>
        </div>

        {/* In-Page Sports Player */}
        <section
          className={`mb-10 p-4 sm:p-6 md:p-8 rounded-3xl bg-neutral-900/80 border border-white/10 shadow-2xl ${
            isTheater ? "w-full" : ""
          }`}
        >
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-2.5 w-2.5 relative shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-black text-white truncate">
                  {currentServer.name}
                </h2>
                <p className="text-[11px] text-neutral-400">
                  {currentServer.language} • {currentServer.quality}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShieldActive((prev) => !prev)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  shieldActive
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : "bg-white/5 text-neutral-300 border-white/10"
                }`}
                title="Blocks iframe popups and redirects (turn off if a player says Sandbox not allowed)"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{shieldActive ? "Popup Shield: ON" : "Popup Shield: OFF"}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsTheater((prev) => !prev)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-neutral-200 flex items-center gap-1.5 transition-colors"
              >
                {isTheater ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{isTheater ? "Compact" : "Theater"}</span>
              </button>
              <button
                type="button"
                onClick={() => setReloadKey((prev) => prev + 1)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-neutral-200 flex items-center gap-1.5 transition-colors"
                title="Reload Stream"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reload</span>
              </button>
              <a
                href={currentServer.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <span>Open Tab</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Server Selector */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400 mr-1 flex items-center gap-1">
              <Tv className="w-3.5 h-3.5 text-purple-400" />
              Servers:
            </span>
            {SPORTS_SERVERS.map((server) => {
              const isActive = server.id === selectedServer;
              return (
                <button
                  key={server.id}
                  type="button"
                  onClick={() => setSelectedServer(server.id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                    isActive
                      ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white border-purple-400 shadow-md shadow-purple-600/30"
                      : "bg-neutral-950/80 hover:bg-white/10 text-neutral-300 border-white/10"
                  }`}
                >
                  <span>{server.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/30 text-neutral-200">
                    {server.language}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Embedded Stream Frame */}
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/15">
            <iframe
              key={`${currentServer.url}-${reloadKey}-${shieldActive}`}
              src={currentServer.url}
              title={currentServer.name}
              className="w-full h-full border-0 absolute inset-0"
              sandbox={shieldActive ? "allow-scripts allow-same-origin allow-forms allow-presentation" : undefined}
              referrerPolicy="no-referrer"
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            />
          </div>
        </section>

        {/* Quick Server Grid */}
        <section className="mb-10">
          <h2 className="text-lg sm:text-xl font-black mb-4 flex items-center gap-2">
            <Play className="w-5 h-5 text-emerald-400 fill-emerald-400" />
            <span>Direct Sports Channels</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SPORTS_SERVERS.map((server) => (
              <a
                key={server.id}
                href={server.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-purple-500/40 transition-all flex flex-col justify-between gap-3"
              >
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {server.quality}
                  </span>
                  <h3 className="text-sm font-black text-white mt-2">{server.name}</h3>
                  <p className="text-xs text-neutral-400 mt-0.5">{server.language}</p>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-purple-300 pt-2 border-t border-white/10">
                  <span>Open Stream</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Live Scorecards */}
        <section>
          <h2 className="text-lg sm:text-xl font-black mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-400" />
            <span>Live Scorecards &amp; Official Portals</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SCORE_CENTERS.map((center) => (
              <a
                key={center.name}
                href={center.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-between gap-3"
              >
                <div>
                  <h3 className="text-sm font-bold text-white">{center.name}</h3>
                  <p className="text-xs text-neutral-400 mt-1">{center.description}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-neutral-400 shrink-0" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
