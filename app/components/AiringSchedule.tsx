import Link from "next/link";
import { Calendar, PlayCircle } from "lucide-react";

type ScheduleItem = {
  episode: number;
  airingAt: number;
  media: {
    id: number;
    title: { english?: string | null; romaji: string };
    coverImage: { extraLarge: string };
  };
};

export default function AiringSchedule({ schedule }: { schedule: ScheduleItem[] }) {
  if (!schedule || schedule.length === 0) return null;

  return (
    <div className="w-full max-w-7xl mx-auto px-6 mb-16">
      <div className="flex items-center gap-3 mb-8">
        <Calendar className="w-6 h-6 text-rose-500" />
        <h2 className="text-3xl font-black text-white tracking-tight">Releasing Today</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {schedule.map((item, idx) => {
          // Convert unix timestamp to local time
          const date = new Date(item.airingAt * 1000);
          const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          return (
            <Link key={`${item.media.id}-${item.episode}-${item.airingAt}-${idx}`} href={`/anime/${item.media.id}`}>
              <div className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all group">
                <div className="w-20 h-28 shrink-0 rounded-xl overflow-hidden relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.media.coverImage.extraLarge} alt="Cover" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <PlayCircle className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div className="flex flex-col justify-center">
                  <h3 className="font-bold text-white text-sm line-clamp-2 mb-2 group-hover:text-rose-400 transition-colors">
                    {item.media.title.english || item.media.title.romaji}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 rounded bg-rose-500/20 text-rose-400 text-xs font-bold">
                      EP {item.episode}
                    </span>
                    <span className="text-neutral-400 text-xs font-medium">
                      @ {timeString}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
