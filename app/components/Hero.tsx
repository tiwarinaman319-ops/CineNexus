"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { 
  Play, 
  Sparkles, 
  Star, 
  ChevronRight, 
  ChevronLeft, 
  Tv, 
  Info, 
  ShieldCheck
} from "lucide-react";
import LiveSearch from "./LiveSearch";
import MediaPoster from "./MediaPoster";

interface FeaturedHeroItem {
  id: string | number;
  title: string;
  tagline: string;
  overview: string;
  backdropImage: string;
  posterImage: string;
  href: string;
  type: "anime" | "movie" | "tv";
  rating: string;
  year: string;
  genres: string[];
  badge: string;
  quality: string;
  durationOrEpisodes: string;
}

const FEATURED_HERO_ITEMS: FeaturedHeroItem[] = [
  {
    id: "153518",
    title: "Solo Leveling",
    tagline: "Arise. The Shadow Monarch Awakens.",
    overview: "In a world where hunters battle deadly monsters, Sung Jinwoo, ridiculed as the weakest hunter of all mankind, awakens a secretive quest log that only he can see.",
    backdropImage: "",
    posterImage: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx153518-7F0ODHjOzFSp.jpg",
    href: "/anime/153518",
    type: "anime",
    rating: "8.7",
    year: "2024",
    genres: ["Action", "Fantasy", "Supernatural"],
    badge: "#1 Trending Anime Worldwide",
    quality: "1080p FHD",
    durationOrEpisodes: "12 Episodes • S2 Confirmed"
  },
  {
    id: "us-oppenheimer",
    title: "Oppenheimer",
    tagline: "The World Forever Changes.",
    overview: "The story of J. Robert Oppenheimer's role in the development of the atomic bomb, exploring moral devastation, political witch-hunts, and cosmic dread.",
    backdropImage: "https://image.tmdb.org/t/p/w1280/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg",
    posterImage: "https://image.tmdb.org/t/p/w780/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    href: "/media/us-oppenheimer",
    type: "movie",
    rating: "8.9",
    year: "2023",
    genres: ["Biography", "Drama", "History", "Thriller"],
    badge: "7x Academy Award Winner",
    quality: "4K Ultra HD",
    durationOrEpisodes: "3h 0min • Masterpiece"
  },
  {
    id: "166240",
    title: "Demon Slayer: Hashira Training",
    tagline: "Prepare For The Final Battle.",
    overview: "Tanjiro visits the Stone Hashira, Himejima, who intends to prepare him for the coming battles. The training to become a Hashira is intense and demanding.",
    backdropImage: "",
    posterImage: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx166240-6R345GZsm6eS.jpg",
    href: "/anime/166240",
    type: "anime",
    rating: "8.8",
    year: "2024",
    genres: ["Action", "Fantasy", "Historical"],
    badge: "Ufotable Visual Spectacle",
    quality: "1080p FHD",
    durationOrEpisodes: "8 Episodes • Infinity Castle Next"
  },
  {
    id: "de-dark",
    title: "Dark",
    tagline: "The Question Is Not Where, But When.",
    overview: "A missing child sets four families on a frantic hunt for answers as they unearth a mind-bending mystery that spans three generations in the eerie town of Winden.",
    backdropImage: "",
    posterImage: "https://image.tmdb.org/t/p/w780/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
    href: "/media/de-dark",
    type: "tv",
    rating: "8.8",
    year: "2020",
    genres: ["Sci-Fi", "Mystery", "Drama", "Crime"],
    badge: "Cult German Masterpiece",
    quality: "1080p FHD",
    durationOrEpisodes: "3 Seasons • Complete Saga"
  },
  {
    id: "in-rrr",
    title: "RRR: Rise Roar Revolt",
    tagline: "Fire and Water Clash in British India.",
    overview: "A fearless revolutionary and an officer in the British force, who once shared a deep friendship, decide to join forces to wage an epic war against British tyranny.",
    backdropImage: "",
    posterImage: "https://image.tmdb.org/t/p/w780/nEufeZlyAOLqO2brrs0yeMu1Q2P.jpg",
    href: "/media/in-rrr",
    type: "movie",
    rating: "8.1",
    year: "2022",
    genres: ["Action", "Drama", "Adventure"],
    badge: "Golden Globe & Oscar Winner",
    quality: "4K Dolby Vision",
    durationOrEpisodes: "3h 7min • High Octane"
  },
  {
    id: "us-breaking-bad",
    title: "Breaking Bad",
    tagline: "All Hail the King.",
    overview: "A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine with a former student to secure his family's future.",
    backdropImage: "https://image.tmdb.org/t/p/w1280/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg",
    posterImage: "https://image.tmdb.org/t/p/w780/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
    href: "/media/us-breaking-bad",
    type: "tv",
    rating: "9.5",
    year: "2013",
    genres: ["Crime", "Drama", "Thriller"],
    badge: "#1 Highest Rated TV Series Ever",
    quality: "1080p FHD",
    durationOrEpisodes: "5 Seasons • 62 Episodes"
  }
];

export default function Hero() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-advance slides every 6.5 seconds unless paused
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % FEATURED_HERO_ITEMS.length);
    }, 6500);
    return () => clearInterval(interval);
  }, [isPaused]);

  const currentItem = FEATURED_HERO_ITEMS[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? FEATURED_HERO_ITEMS.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % FEATURED_HERO_ITEMS.length);
  };

  return (
    <div 
      className="relative w-full min-h-[85vh] sm:min-h-[92vh] flex flex-col justify-between overflow-x-clip pt-4 pb-10 sm:pb-12 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Dynamic Background Backdrop with Crossfade Animation */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#050608]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentItem.id}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.65, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="absolute inset-0 w-full h-full"
          >
            <MediaPoster
              key={currentItem.id}
              src={currentItem.backdropImage || currentItem.posterImage}
              alt={currentItem.title}
              title={currentItem.title}
              mediaType={currentItem.type}
              className="w-full h-full object-cover object-center filter brightness-105"
            />
          </motion.div>
        </AnimatePresence>

        {/* Cinematic Multi-Angle Lighting & Gradient Vignettes */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050608] via-[#050608]/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050608] via-[#050608]/60 to-transparent sm:w-3/4" />
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#050608] to-transparent opacity-80" />
        
        {/* Soft Ambient Color Glow */}
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-600/20 rounded-full blur-[160px] pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-80 h-80 bg-rose-600/15 rounded-full blur-[150px] pointer-events-none" />
      </div>

      {/* Top Banner Tag */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full pt-3 md:pt-6 flex items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-2 sm:gap-2.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-xl text-xs font-semibold text-neutral-200 shadow-lg max-w-full">
          <span className="flex h-2 w-2 relative shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-bold">
            Flixer &amp; CineJoy OmniStream Active
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-200 border border-purple-500/50 font-black">
            100% Free
          </span>
        </div>

        {/* Flixer-like Slide Counter Indicator */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-neutral-400 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10 backdrop-blur-md">
          <span className="text-white font-black">{currentIndex + 1}</span>
          <span>/</span>
          <span>{FEATURED_HERO_ITEMS.length}</span>
        </div>
      </div>

      {/* Main Hero Showcase Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full my-auto py-6 sm:py-8 flex items-center justify-between gap-10">
        <div className="max-w-3xl flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentItem.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              {/* Feature Badges & Metadata */}
              <div className="flex flex-wrap items-center gap-2.5 mb-3.5">
                <span className="px-3 py-1 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white text-[11px] font-black uppercase tracking-wider shadow-md shadow-purple-600/30">
                  {currentItem.badge}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10 text-white text-[11px] font-bold border border-white/10">
                  {currentItem.quality}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10 text-neutral-300 text-[11px] font-semibold">
                  {currentItem.year}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10 text-neutral-300 text-[11px] font-semibold">
                  {currentItem.durationOrEpisodes}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-bold flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {currentItem.rating}
                </span>
              </div>

              {/* Huge Cinematic Title */}
              <h1 className="text-3xl sm:text-6xl md:text-7xl font-black text-white tracking-tight leading-[1.05] sm:leading-[1] mb-3 break-words drop-shadow-[0_4px_25px_rgba(0,0,0,0.8)]">
                {currentItem.title}
              </h1>

              {/* Tagline */}
              <p className="text-sm sm:text-base font-semibold text-purple-300 mb-3 italic">
                {currentItem.tagline}
              </p>

              {/* Overview */}
              <p className="text-sm sm:text-base text-neutral-300 line-clamp-3 leading-relaxed max-w-2xl mb-5">
                {currentItem.overview}
              </p>

              {/* Genre Pills */}
              <div className="flex flex-wrap gap-2 mb-8">
                {currentItem.genres.map((genre) => (
                  <span
                    key={genre}
                    className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-neutral-300 font-medium"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              {/* Flixer-Style Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5">
                <Link
                  href={currentItem.href}
                  className="px-5 sm:px-7 py-3 sm:py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-500 hover:to-rose-500 text-white font-black text-sm md:text-base flex items-center gap-2.5 transition-all shadow-[0_0_35px_rgba(236,72,153,0.5)] hover:scale-105 active:scale-95"
                >
                  <Play className="w-5 h-5 fill-white" />
                  <span>Watch Now Free</span>
                </Link>

                <Link
                  href={currentItem.href}
                  className="px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm md:text-base flex items-center gap-2 transition-all backdrop-blur-md hover:border-white/30"
                >
                  <Info className="w-4 h-4 text-neutral-300" />
                  <span>Overview &amp; Servers</span>
                </Link>

                <Link
                  href="/free"
                  className="px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 font-bold text-sm flex items-center gap-2 transition-all"
                >
                  <Tv className="w-4 h-4 text-emerald-400" />
                  <span className="hidden sm:inline">100% Free Hub</span>
                  <span className="sm:hidden">Free</span>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Desktop & Smart TV Floating Poster Card */}
        <Link
          href={currentItem.href}
          aria-label={`Watch ${currentItem.title}`}
          className="hidden lg:block w-56 xl:w-64 shrink-0 aspect-[2/3] rounded-3xl overflow-hidden border border-white/15 bg-neutral-900 shadow-[0_25px_70px_rgba(0,0,0,0.85)] hover:border-purple-400/60 hover:scale-[1.03] transition-all duration-500 relative group"
        >
          <MediaPoster
            key={`card-${currentItem.id}`}
            src={currentItem.posterImage || currentItem.backdropImage}
            alt={currentItem.title}
            title={currentItem.title}
            mediaType={currentItem.type}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-bold text-white">
            <span className="px-2 py-0.5 rounded-md bg-purple-600/90 backdrop-blur-md">
              {currentItem.quality}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-black/70 border border-white/15 text-amber-300">
              ★ {currentItem.rating}
            </span>
          </div>
        </Link>
      </div>

      {/* Flixer-Style Live Search & Slide Switcher Footer Section */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full pt-4">
        
        {/* Instant Live Search Bar right inside the Hero */}
        <div className="mb-8">
          <div className="max-w-2xl mx-auto text-center mb-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-300">
              <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
              <span>Instant AI Search • Shows Results As You Type</span>
            </span>
          </div>

          <LiveSearch
            placeholder="Type any movie, anime, or series (e.g. 'Solo Leveling', 'Oppenheimer', 'Dark')..."
            variant="hero"
          />

          {/* Quick Trending Searches Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs">
            <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
              Quick Pick:
            </span>
            <Link href="/anime/153518" className="px-2.5 py-0.5 rounded-lg bg-white/5 hover:bg-purple-600/20 text-neutral-300 hover:text-white border border-white/5 text-[11px] transition-colors">
              Solo Leveling
            </Link>
            <Link href="/media/us-oppenheimer" className="px-2.5 py-0.5 rounded-lg bg-white/5 hover:bg-amber-600/20 text-neutral-300 hover:text-white border border-white/5 text-[11px] transition-colors">
              Oppenheimer
            </Link>
            <Link href="/search?q=Doraemon" className="px-2.5 py-0.5 rounded-lg bg-white/5 hover:bg-cyan-600/20 text-neutral-300 hover:text-white border border-white/5 text-[11px] transition-colors">
              Doraemon
            </Link>
            <Link href="/media/de-dark" className="px-2.5 py-0.5 rounded-lg bg-white/5 hover:bg-yellow-600/20 text-neutral-300 hover:text-white border border-white/5 text-[11px] transition-colors">
              Dark
            </Link>
            <Link href="/media/us-breaking-bad" className="px-2.5 py-0.5 rounded-lg bg-white/5 hover:bg-rose-600/20 text-neutral-300 hover:text-white border border-white/5 text-[11px] transition-colors">
              Breaking Bad
            </Link>
            <Link href="/media/in-rrr" className="px-2.5 py-0.5 rounded-lg bg-white/5 hover:bg-emerald-600/20 text-neutral-300 hover:text-white border border-white/5 text-[11px] transition-colors">
              RRR
            </Link>
          </div>
        </div>

        {/* Flixer-Style Slide Navigation Thumbnails */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/10">
          
          {/* Left: Platform Guarantee */}
          <div className="flex items-center gap-3 text-neutral-400 text-xs">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <p className="font-bold text-white text-xs">
                Zero Ads Player • Multi-Cluster Mirror Network
              </p>
              <p className="text-[10px] text-neutral-500">
                Direct in-site playback powered by CineJoy, Flixer &amp; VidFast Pro
              </p>
            </div>
          </div>

          {/* Right: Slide Selector Thumbnails with Prev/Next Controls */}
          <div className="flex items-center justify-center sm:justify-end gap-2 overflow-x-auto w-full sm:w-auto max-w-full pb-1 scrollbar-hide">
            <button
              onClick={handlePrev}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-neutral-300 hover:text-white border border-white/10 transition-colors shrink-0"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              {FEATURED_HERO_ITEMS.map((item, idx) => {
                const isActive = currentIndex === idx;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Select slide: ${item.title}`}
                    className={`relative rounded-xl overflow-hidden transition-all duration-300 shrink-0 text-left border ${
                      isActive
                        ? "w-28 sm:w-36 h-12 border-purple-500 ring-2 ring-purple-500/50 shadow-lg shadow-purple-500/30 scale-105"
                        : "w-10 sm:w-12 h-12 border-white/10 opacity-50 hover:opacity-100 hover:border-white/30"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.backdropImage || item.posterImage}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50" />

                    {isActive && (
                      <div className="absolute inset-0 p-1.5 flex flex-col justify-end bg-gradient-to-t from-black via-black/40 to-transparent">
                        <span className="text-[9px] font-black text-white truncate leading-tight">
                          {item.title}
                        </span>
                        <span className="text-[8px] text-purple-300 font-extrabold truncate">
                          ★ {item.rating} • {item.quality}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleNext}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-neutral-300 hover:text-white border border-white/10 transition-colors shrink-0"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Decorative Bottom Fade */}
      <div className="absolute bottom-0 w-full h-12 bg-gradient-to-t from-[#050608] to-transparent pointer-events-none z-10" />
    </div>
  );
}