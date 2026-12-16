"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("CineNexus runtime error:", error);
  }, [error]);

  return (
    <main className="min-h-[80vh] flex flex-col items-center justify-center px-6 py-20 text-center text-white">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mb-6">
        <AlertTriangle className="w-8 h-8 text-rose-400" />
      </div>
      <span className="text-xs font-extrabold uppercase tracking-widest text-rose-400 mb-2">
        Playback / Data Error
      </span>
      <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-3">
        Something went wrong
      </h1>
      <p className="text-sm text-neutral-400 max-w-md mb-8">
        We hit an unexpected snag loading this page. Try reloading the view or head back to Home.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 transition-all cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Try Again
        </button>
        <Link
          href="/"
          className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-xs flex items-center gap-2 transition-all"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </main>
  );
}
