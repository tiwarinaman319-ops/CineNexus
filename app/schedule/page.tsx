export const revalidate = 120;
import Link from "next/link";
import { getAiringToday } from "../lib/anilist";
import { Calendar, PlayCircle, Clock, Tv, ExternalLink, AlertCircle } from "lucide-react";

interface AiringScheduleItem {
  episode: number;
  airingAt: number;
  media: {
    id: number;
    title: {
      english?: string | null;
      romaji: string;
    };
    coverImage: {
      extraLarge: string;
    };
  };
}

function getCurrentTimestampMs() {
  return Date.now();
}



export const metadata = {
  title: "Airing Schedule & Simulcasts | Today's Anime Releases",
  description: "Live broadcast schedule for Japanese anime episodes releasing today. Track release times, episode countdowns, and official simulcast streams."
};

export default async function SchedulePage() {
  const schedule: AiringScheduleItem[] = await getAiringToday();
  const nowMs = getCurrentTimestampMs();

  return (
    <main className="min-h-screen bg-[#050505] text-white p-6 md:p-12 pb-28">
      <div className="max-w-7xl mx-auto">

        {/* Hero Header */}
        <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-br from-rose-950/40 via-neutral-900 to-black p-8 md:p-12 mb-10 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-rose-600/10 blur-[130px] rounded-full pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-600/10 blur-[130px] rounded-full pointer-events-none" />

          <div className="relative z-10 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-xs font-black px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Live Simulcast Schedule
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/5 text-neutral-300 border border-white/10">
                Synchronized with Tokyo JST
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-4 text-white">
              Anime Releasing Today
            </h1>
            <p className="text-base md:text-lg text-neutral-300 leading-relaxed mb-6">
              Track episodes premiering today on Japanese television networks and streaming simultaneously worldwide across Crunchyroll, Netflix, and free simulcast networks.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://crunchyroll.com/simulcasts"
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-black font-extrabold text-xs flex items-center gap-2 transition-all shadow-lg"
              >
                <ExternalLink className="w-4 h-4" /> Crunchyroll Simulcast Calendar
              </a>
              <a
                href="https://hianimes.se/schedule"
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center gap-2 border border-white/10 transition-all"
              >
                <span>🟢</span> HiAnime Daily Timetable
              </a>
            </div>
          </div>
        </div>

        {/* Schedule List */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-rose-400" />
              <h2 className="text-xl font-bold text-white">Today&apos;s Broadcast Timetable</h2>
            </div>
            <span className="text-xs text-neutral-400 font-semibold">
              {schedule.length} Episodes Airing
            </span>
          </div>

          {schedule.length === 0 ? (
            <div className="text-center py-16 px-6 bg-white/5 border border-white/10 rounded-3xl max-w-xl mx-auto">
              <AlertCircle className="w-12 h-12 text-neutral-600 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">No More Airings Scheduled For Today</h3>
              <p className="text-xs text-neutral-400 mb-6">
                All daily broadcasts have concluded or the Japanese broadcasting blocks are updating for tomorrow morning.
              </p>
              <Link
                href="/anime"
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition-all inline-block"
              >
                Browse Trending Anime Instead
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {schedule.map((item) => {
                const date = new Date(item.airingAt * 1000);
                const timeString = date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                const isPast = date.getTime() < nowMs;
                const englishTitle = item.media.title.english || item.media.title.romaji;

                return (
                  <Link
                    key={`${item.media.id}-${item.episode}`}
                    href={`/anime/${item.media.id}`}
                    className="flex gap-4 p-4 rounded-2xl bg-neutral-900/80 border border-white/10 hover:border-rose-500/50 hover:bg-neutral-900 transition-all duration-300 group shadow-lg"
                  >
                    <div className="w-24 h-32 shrink-0 rounded-xl overflow-hidden relative bg-neutral-950">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.media.coverImage.extraLarge}
                        alt="Cover"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <PlayCircle className="w-8 h-8 text-white" />
                      </div>
                    </div>

                    <div className="flex flex-col justify-between py-1 flex-1">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-rose-500/20 text-rose-400 border border-rose-500/30">
                            EPISODE {item.episode}
                          </span>
                          <span className={`text-[10px] font-bold ${isPast ? "text-emerald-400" : "text-amber-400"}`}>
                            {isPast ? "● Already Broadcast" : "⏰ Upcoming"}
                          </span>
                        </div>

                        <h3 className="font-bold text-white text-sm line-clamp-2 group-hover:text-rose-400 transition-colors leading-snug">
                          {englishTitle}
                        </h3>
                        {item.media.title.english && item.media.title.romaji !== item.media.title.english && (
                          <p className="text-[11px] text-neutral-500 line-clamp-1 mt-0.5">
                            {item.media.title.romaji}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
                        <span className="text-neutral-400 font-medium">
                          Time: <strong className="text-white">{timeString}</strong>
                        </span>
                        <span className="text-rose-400 font-bold group-hover:translate-x-1 transition-transform">
                          Details →
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Global Simulcast Streaming Channels Guide */}
        <div className="p-8 rounded-3xl bg-neutral-900/60 border border-white/10 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-4">
            <Tv className="w-5 h-5 text-purple-400" />
            <h3 className="text-lg font-bold text-white">Simulcast &amp; Streaming Platforms</h3>
          </div>
          <p className="text-xs text-neutral-400 mb-6 max-w-2xl leading-relaxed">
            Episodes appear on digital services within 1 to 2 hours of their broadcast in Japan. Use the direct portals below to stream with verified English, Spanish, French, and German subtitles.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <a
              href="https://crunchyroll.com"
              target="_blank"
              rel="noreferrer"
              className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <span className="font-bold text-sm text-orange-400 block mb-1">Crunchyroll</span>
              <span className="text-xs text-neutral-400">Official Simulcasts in 1080p</span>
            </a>
            <a
              href="https://hianimes.se/"
              target="_blank"
              rel="noreferrer"
              className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <span className="font-bold text-sm text-emerald-400 block mb-1">HiAnime</span>
              <span className="text-xs text-neutral-400">100% Free HD Streaming</span>
            </a>
            <a
              href="https://hianimes.se"
              target="_blank"
              rel="noreferrer"
              className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <span className="font-bold text-sm text-yellow-400 block mb-1">HiAnime</span>
              <span className="text-xs text-neutral-400">Free Multi-Audio &amp; Subtitles</span>
            </a>
            <a
              href="https://netflix.com"
              target="_blank"
              rel="noreferrer"
              className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
            >
              <span className="font-bold text-sm text-red-500 block mb-1">Netflix</span>
              <span className="text-xs text-neutral-400">Worldwide Simulcast Releases</span>
            </a>
          </div>
        </div>

      </div>
    </main>
  );
}
