import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#07090f]/70 backdrop-blur-xl px-6 md:px-12 py-8 text-xs text-neutral-400">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <Link href="/" className="flex items-center gap-2 text-white font-black text-base tracking-tight">
            <span className="w-7 h-7 rounded-lg overflow-hidden border border-cyan-400/30 bg-[#0d1017]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/cinenexus-icon.png" alt="CineNexus" className="w-full h-full object-cover" />
            </span>
            <span className="bg-gradient-to-r from-white via-cyan-100 to-pink-200 bg-clip-text text-transparent">
              CineNexus
            </span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 font-black">
              AI
            </span>
          </Link>
          <p className="text-[11px] text-neutral-500 max-w-sm">
            Universal discovery and streaming index for Anime, Hollywood, Bollywood, Global Series, and Live Cricket.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-neutral-400">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <Link href="/anime" className="hover:text-white transition-colors">Anime</Link>
          <Link href="/movies" className="hover:text-white transition-colors">Movies</Link>
          <Link href="/series" className="hover:text-white transition-colors">Web Series</Link>
          <Link href="/sports" className="hover:text-white transition-colors">Live Sports</Link>
          <Link href="/browse" className="hover:text-white transition-colors">Browse</Link>
          <Link href="/watchlist" className="hover:text-white transition-colors">Watchlist</Link>
        </div>
      </div>
    </footer>
  );
}
