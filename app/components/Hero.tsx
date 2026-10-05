"use client";

import { motion } from "framer-motion";
import { 
  Play, 
  Sparkles, 
  Globe, 
  GitFork, 
  Languages, 
  SlidersHorizontal, 
  ChevronRight, 
  Film, 
  Tv,
  Flame,
  User,
  Star,
  Compass,
  Calendar
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { auth } from "../lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";

export default function Hero() {
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const scrollToBrowse = () => {
    document.getElementById("browse")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[92vh] px-6 text-center overflow-hidden pt-6">
      {/* Deep Immersive Atmospheric Backdrop Glows */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-15%] left-[-10%] w-[65%] h-[65%] bg-purple-700/25 blur-[150px] rounded-full animate-pulse mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-rose-600/20 blur-[150px] rounded-full animate-pulse mix-blend-screen delay-1000" />
        <div className="absolute top-[25%] right-[25%] w-[35%] h-[35%] bg-indigo-600/20 blur-[120px] rounded-full mix-blend-screen" />
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center">
        {/* Floating Futuristic Badge */}
        <motion.div 
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
          className="mb-6 inline-flex items-center gap-3 px-5 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-xl shadow-[0_0_30px_rgba(168,85,247,0.15)] text-xs md:text-sm font-semibold text-neutral-200 cursor-default"
        >
          <span className="flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-r from-purple-500 to-rose-500 text-white">
            <Sparkles className="w-3 h-3" />
          </span>
          CineNexus AI • Universal Cinema &amp; Anime Intelligence
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40">
            AniList + TMDB
          </span>
        </motion.div>

        {/* Global Scaled Typography */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="text-5xl sm:text-7xl md:text-[6.5rem] font-black tracking-tight leading-[0.95] text-transparent bg-clip-text bg-gradient-to-br from-white via-neutral-100 to-neutral-400 drop-shadow-2xl"
        >
          Beyond Reality. <br className="hidden sm:block" /> 
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 filter drop-shadow-[0_0_30px_rgba(236,72,153,0.4)]">
            Every Dimension.
          </span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 text-sm sm:text-base md:text-lg text-neutral-300 max-w-3xl font-normal leading-relaxed"
        >
          Stream top Japanese masterpieces, nostalgic childhood cartoons, Donghua, and Aeni—seamlessly unified with Hollywood blockbusters, Bollywood epics, K-Dramas, and German sagas.
        </motion.p>

        {/* Natural Language Semantic Scene Search Prompt */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="w-full max-w-2xl mt-8"
        >
          <form action="/scene-search" method="GET" className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500" />
            <div className="relative flex items-center bg-[#090a0f] border border-white/10 rounded-2xl p-2 shadow-2xl">
              <Sparkles className="w-5 h-5 text-purple-400 ml-3 shrink-0 animate-pulse" />
              <input 
                name="q" 
                type="text" 
                placeholder='Search moments: "Chemistry teacher blowing up office" or "RRR tiger jump"'
                className="w-full bg-transparent px-3 py-2 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none"
              />
              <button 
                type="submit" 
                className="shrink-0 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-xs sm:text-sm transition-all shadow-lg flex items-center gap-1.5"
              >
                <span>Semantic Search</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </form>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-[11px] text-neutral-400">
            <span className="font-semibold text-neutral-500">Popular Scenes:</span>
            <Link href="/scene-search?q=chemistry+teacher+blows+up+office" className="hover:text-purple-300 transition-colors underline decoration-purple-500/30">Breaking Bad explosion</Link>
            <span>•</span>
            <Link href="/scene-search?q=The+Untamed+cliff+fall" className="hover:text-pink-300 transition-colors underline decoration-pink-500/30">The Untamed Cliff</Link>
            <span>•</span>
            <Link href="/scene-search?q=RRR+tiger+jump" className="hover:text-amber-300 transition-colors underline decoration-amber-500/30">RRR Tiger Jump</Link>
            <span>•</span>
            <Link href="/scene-search?q=Dark+cave+bunker+door" className="hover:text-cyan-300 transition-colors underline decoration-cyan-500/30">Dark Time Portal</Link>
          </div>
        </motion.div>

        {/* Primary Action Buttons (Original Anime Portal Auth + Live Channels Restored) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          {user ? (
            <button 
              onClick={scrollToBrowse}
              className="px-8 py-3.5 bg-white text-black font-extrabold rounded-2xl hover:scale-105 transition-all shadow-[0_0_40px_rgba(255,255,255,0.4)] flex items-center justify-center gap-2.5 group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white via-neutral-200 to-white opacity-0 group-hover:opacity-100 transition-opacity" />
              <Play className="w-4 h-4 fill-black relative z-10 group-hover:scale-110 transition-transform duration-300" />
              <span className="relative z-10 text-sm md:text-base">Continue Watching</span>
            </button>
          ) : (
            <Link 
              href="/login"
              className="px-8 py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-extrabold rounded-2xl hover:scale-105 transition-all shadow-[0_0_40px_rgba(236,72,153,0.4)] flex items-center justify-center gap-2.5 group relative overflow-hidden"
            >
              <User className="w-4 h-4 relative z-10" />
              <span className="relative z-10 text-sm md:text-base">Create Account to Unlock</span>
            </Link>
          )}

          {/* Live Channels Page (Original Free Streaming from Anime Portal) */}
          <Link 
            href="/free"
            className="px-6 py-3.5 bg-neutral-900/80 backdrop-blur-xl text-white font-bold rounded-2xl border border-white/10 hover:bg-neutral-800 hover:border-red-500/50 transition-all flex items-center justify-center gap-2.5 group shadow-[0_0_20px_rgba(0,0,0,0.5)]"
          >
            <Tv className="w-4 h-4 text-red-500 group-hover:text-red-400 transition-colors" />
            <span className="text-sm md:text-base">Live Channels</span>
          </Link>

          {/* Core Capability Shortcuts */}
          <Link 
            href="/lore-graph"
            className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/10 text-white font-bold text-xs md:text-sm transition-all duration-300 backdrop-blur-md"
          >
            <GitFork className="w-4 h-4 text-emerald-400" />
            Lore Graph
          </Link>

          <Link 
            href="/immersion-player"
            className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-cyan-500/50 hover:bg-cyan-500/10 text-white font-bold text-xs md:text-sm transition-all duration-300 backdrop-blur-md"
          >
            <Languages className="w-4 h-4 text-cyan-400" />
            Immersion Player
          </Link>

          <Link 
            href="/matchmaker"
            className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/50 hover:bg-purple-500/10 text-white font-bold text-xs md:text-sm transition-all duration-300 backdrop-blur-md"
          >
            <SlidersHorizontal className="w-4 h-4 text-purple-400" />
            Matchmaker
          </Link>
        </motion.div>

        {/* Quick Cultural & Category Anchors (Original Anime Portal tags + Global) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.6 }}
          className="mt-14 flex flex-wrap justify-center items-center gap-4 md:gap-7 text-xs font-bold text-neutral-400 tracking-wide uppercase"
        >
          <a href="#airing" className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer group">
            <Calendar className="w-3.5 h-3.5 text-rose-500 group-hover:scale-110 transition-transform" />
            <span>Airing Today</span>
          </a>
          <a href="#trending" className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer group">
            <Flame className="w-3.5 h-3.5 text-orange-500 group-hover:scale-110 transition-transform" />
            <span>Trending Anime</span>
          </a>
          <a href="#cartoons" className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer group">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
            <span>Cartoons (DBZ, Doraemon)</span>
          </a>
          <a href="#donghua" className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer group">
            <Globe className="w-3.5 h-3.5 text-blue-500 group-hover:scale-110 transition-transform" />
            <span>Donghua</span>
          </a>
          <a href="#aeni" className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer group">
            <Sparkles className="w-3.5 h-3.5 text-purple-400 group-hover:scale-110 transition-transform" />
            <span>Aeni</span>
          </a>
          <a href="#american" className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer group">
            <Film className="w-3.5 h-3.5 text-indigo-400 group-hover:scale-110 transition-transform" />
            <span>Hollywood 🇺🇸</span>
          </a>
          <a href="#indian" className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer group">
            <Star className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
            <span>Indian Cinema 🇮🇳</span>
          </a>
          <a href="#korean" className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer group">
            <Tv className="w-3.5 h-3.5 text-pink-400 group-hover:scale-110 transition-transform" />
            <span>K-Drama 🇰🇷</span>
          </a>
          <a href="#german" className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer group">
            <Compass className="w-3.5 h-3.5 text-yellow-400 group-hover:scale-110 transition-transform" />
            <span>German Series 🇩🇪</span>
          </a>
        </motion.div>
      </div>

      {/* Decorative Bottom Fade */}
      <div className="absolute bottom-0 w-full h-24 bg-gradient-to-t from-[#050505] to-transparent pointer-events-none z-10" />
    </div>
  );
}