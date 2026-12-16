import Link from "next/link";
import { Film, Home, Search, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-[80vh] flex flex-col items-center justify-center px-6 py-20 text-center text-white">
      <div className="w-16 h-16 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(168,85,247,0.25)]">
        <Film className="w-8 h-8 text-purple-400" />
      </div>
      <span className="text-xs font-extrabold uppercase tracking-widest text-purple-400 mb-2">
        404 • Page Not Found
      </span>
      <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-3">
        This scene isn&apos;t in the reel
      </h1>
      <p className="text-sm md:text-base text-neutral-400 max-w-md mb-8">
        The page or title you&apos;re looking for may have moved or doesn&apos;t exist. Jump back to the catalog or search any movie, anime, or series.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-rose-600 hover:from-purple-500 hover:to-rose-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-lg"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
        <Link
          href="/search"
          className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs flex items-center gap-2 transition-all"
        >
          <Search className="w-4 h-4 text-purple-400" />
          Search Catalog
        </Link>
        <Link
          href="/anime"
          className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs flex items-center gap-2 transition-all"
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          Explore Anime
        </Link>
      </div>
    </main>
  );
}
