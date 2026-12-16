"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { auth } from "../lib/firebase";
import { onAuthStateChanged, signOut, User as FirebaseUser } from "firebase/auth";
import LiveSearch from "./LiveSearch";
import MobileSearchModal from "./MobileSearchModal";
import { 
  Home, 
  Compass, 
  LayoutDashboard, 
  Bookmark, 
  PlayCircle, 
  Sparkles, 
  SlidersHorizontal,
  GitFork,
  Languages,
  Film,
  Globe,
  Tv,
  Calendar,
  LogOut,
  UserCheck,
  Search,
  Trophy
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setIsGuest(false);
      } else {
        try {
          setIsGuest(Boolean(localStorage.getItem("cine_guest_session")));
        } catch {
          setIsGuest(false);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore if not signed into Firebase
    }
    try {
      localStorage.removeItem("cine_guest_session");
    } catch {
      // ignore
    }
    setUser(null);
    setIsGuest(false);
    window.dispatchEvent(new Event("auth-state-changed"));
    router.push("/login");
  };

  const exploreLinks = [
    { name: "Home", href: "/", icon: Home },
    { name: "Anime Hub", href: "/anime", icon: Sparkles, tag: "Multiverse" },
    { name: "Global Movies", href: "/movies", icon: Film, tag: "Cinema" },
    { name: "Web Series", href: "/series", icon: Tv, tag: "K/C/US" },
    { name: "Airing Schedule", href: "/schedule", icon: Calendar, tag: "Today" },
    { name: "Browse All", href: "/browse", icon: Compass },
    { name: "Live Free Channels", href: "/free", icon: Globe, tag: "Free Streams" },
    { name: "Live Sports", href: "/sports", icon: Trophy, tag: "Live" },
    { name: "My Watchlist", href: "/watchlist", icon: Bookmark },
    { name: "Curated Boards", href: "/boards", icon: LayoutDashboard },
  ];

  const intelligenceLinks = [
    { name: "Scene Engine", href: "/scene-search", icon: Sparkles, tag: "AI NLP" },
    { name: "Lore Visualizer", href: "/lore-graph", icon: GitFork, tag: "Spoiler-Safe" },
    { name: "Language Immersion", href: "/immersion-player", icon: Languages, tag: "Smart Subs" },
    { name: "Matchmaker", href: "/matchmaker", icon: SlidersHorizontal, tag: "Algorithmic" },
  ];

  return (
    <>
      {/* Desktop & Smart TV Persistent Sidebar */}
      <aside className="w-64 2xl:w-72 h-screen fixed left-0 top-0 border-r border-white/5 bg-black/40 backdrop-blur-3xl p-6 hidden md:flex flex-col z-50">
        
        {/* Brand Header */}
        <Link href="/" className="flex items-center gap-3 mb-6 text-white font-black text-2xl tracking-tighter group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-rose-500 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.5)] group-hover:scale-105 transition-transform">
            <PlayCircle className="w-5 h-5 text-white" fill="white" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="bg-gradient-to-r from-white via-neutral-100 to-neutral-300 bg-clip-text text-transparent font-black tracking-tight">CineNexus</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/40 font-black">AI</span>
          </div>
        </Link>

        <nav className="flex-1 space-y-2 overflow-y-auto scrollbar-hide pr-2">
          {/* Universal Search Bar with Instant Typeahead */}
          <div className="mb-4">
            <LiveSearch placeholder="Search anime, movies, series..." variant="sidebar" />
          </div>
          
          {/* Core Working Webpages */}
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-2 px-3 mt-2">Explore Hubs</p>
          {exploreLinks.map((link) => {
            const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
            return (
              <Link key={link.name} href={link.href} className="relative block">
                <div
                  className={`flex items-center justify-between px-3 py-2 rounded-xl transition-all duration-200 ${
                    isActive ? "text-white bg-purple-600/20 border border-purple-500/30 font-bold" : "text-neutral-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <link.icon className="w-4 h-4 relative z-10" />
                    <span className="text-xs relative z-10">{link.name}</span>
                  </div>
                  {link.tag && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-purple-300 border border-white/5 font-semibold">
                      {link.tag}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}

          {/* AI Intelligence Suite */}
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-2 px-3 mt-5">Core AI Systems</p>
          {intelligenceLinks.map((link) => {
            const isActive = pathname.startsWith(link.href);
            return (
              <Link key={link.name} href={link.href} className="relative block">
                <div
                  className={`flex items-center justify-between px-3 py-2 rounded-xl transition-all duration-200 ${
                    isActive ? "text-white bg-amber-500/20 border border-amber-500/30 font-bold" : "text-neutral-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <link.icon className="w-4 h-4 relative z-10" />
                    <span className="text-xs relative z-10">{link.name}</span>
                  </div>
                  {link.tag && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-amber-300 border border-white/5 font-semibold">
                      {link.tag}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}

          {/* Free Anime Streaming Sites */}
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-2 px-3 mt-6">Free Anime Sites</p>
          <a href="https://hianimes.se/" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> HiAnime (Free)
          </a>
          <a href="https://animesalt.cc/" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-cyan-300 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> AnimeSalt (Anime &amp; Cartoons)
          </a>
          <a href="https://crunchyroll.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span> Crunchyroll (Free Tier)
          </a>

          {/* Legal Free Movies & Series Portals */}
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-2 px-3 mt-5">Free Movies &amp; Series (Legal)</p>
          <a href="https://www.youtube.com/feed/storefront" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-red-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> YouTube Movies (Worldwide)
          </a>
          <a href="https://www.viki.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-cyan-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span> Viki (Asian Dramas Free)
          </a>
          <a href="https://www.hotstar.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-pink-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span> JioHotstar (India)
          </a>
          <a href="https://tubitv.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-yellow-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-400"></span> Tubi TV (US Region Free)
          </a>
          <a href="https://pluto.tv" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-blue-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span> Pluto TV (US/UK Region)
          </a>
          <a href="https://watch.plex.tv" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-amber-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span> Plex Free Movies &amp; TV
          </a>
          <a href="https://www.mxplayer.in" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-sky-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span> Amazon MX Player (Free)
          </a>
          <a href="https://archive.org/details/movies" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-emerald-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Internet Archive (Classics)
          </a>

          {/* Official Paid Streaming Services */}
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-2 px-3 mt-5">Official Paid Subscriptions</p>
          <a href="https://netflix.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-red-500 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span> Netflix
          </a>
          <a href="https://primevideo.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-blue-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> Prime Video
          </a>
          <a href="https://hotstar.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-indigo-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span> Disney+ Hotstar
          </a>

          {/* Reference & Knowledge Databases */}
          <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-2 px-3 mt-5">Reference &amp; Knowledge Hub</p>
          <a href="https://www.imdb.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-amber-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span> IMDb Database
          </a>
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-emerald-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> The Movie DB (TMDB)
          </a>
          <a href="https://anilist.co" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-purple-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span> AniList Anime Graph
          </a>
          <a href="https://myanimelist.net" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-blue-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> MyAnimeList (MAL)
          </a>
          <a href="https://www.justwatch.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-yellow-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-400"></span> JustWatch Tracker
          </a>
          <a href="https://www.rottentomatoes.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-red-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Rotten Tomatoes
          </a>
          <a href="https://letterboxd.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-green-400 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Letterboxd Reviews
          </a>
          <a href="https://en.wikipedia.org" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-1.5 rounded-xl text-neutral-400 hover:text-neutral-200 hover:bg-white/5 transition-all text-xs font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-neutral-300"></span> Wikipedia
          </a>
        </nav>

        {/* Account / Login */}
        <div className="mt-4 pt-4 border-t border-white/10">
          {user || isGuest ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-[11px] text-neutral-200 font-semibold truncate">
                  {user?.email || "Guest Explorer"}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex items-center justify-center gap-2 w-full py-2 bg-neutral-900 border border-white/10 text-neutral-300 hover:text-red-400 text-xs font-bold rounded-xl hover:bg-white/5 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <Link href="/login" className="flex items-center justify-center gap-2 w-full py-2 bg-neutral-900 border border-white/10 text-white text-xs font-bold rounded-xl hover:bg-white/5 transition-colors">
              Account / Log In
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar with Safe-Area & 44px Touch Targets */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#070709]/95 backdrop-blur-2xl border-t border-white/10 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around">
        <Link href="/" className={`min-h-[44px] min-w-[48px] flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-xl text-xs font-semibold ${pathname === "/" ? "text-purple-400 font-bold" : "text-neutral-400"}`}>
          <Home className="w-4 h-4" />
          <span className="text-[9px]">Home</span>
        </Link>
        <button 
          onClick={() => setIsMobileSearchOpen(true)}
          className="min-h-[44px] min-w-[48px] flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-xl text-xs font-semibold text-neutral-300 hover:text-purple-400 transition-colors"
        >
          <Search className="w-4 h-4 text-purple-400" />
          <span className="text-[9px] font-bold text-purple-300">Search</span>
        </button>
        <Link href="/anime" className={`min-h-[44px] min-w-[48px] flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-xl text-xs font-semibold ${pathname.startsWith("/anime") ? "text-purple-400 font-bold" : "text-neutral-400"}`}>
          <Sparkles className="w-4 h-4" />
          <span className="text-[9px]">Anime</span>
        </Link>
        <Link href="/movies" className={`min-h-[44px] min-w-[48px] flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-xl text-xs font-semibold ${pathname.startsWith("/movies") ? "text-amber-400 font-bold" : "text-neutral-400"}`}>
          <Film className="w-4 h-4" />
          <span className="text-[9px]">Movies</span>
        </Link>
        <Link href="/series" className={`min-h-[44px] min-w-[48px] flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-xl text-xs font-semibold ${pathname.startsWith("/series") ? "text-cyan-400 font-bold" : "text-neutral-400"}`}>
          <Tv className="w-4 h-4" />
          <span className="text-[9px]">Series</span>
        </Link>
        <Link href="/watchlist" className={`min-h-[44px] min-w-[48px] flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-xl text-xs font-semibold ${pathname.startsWith("/watchlist") ? "text-rose-400 font-bold" : "text-neutral-400"}`}>
          <Bookmark className="w-4 h-4" />
          <span className="text-[9px]">Saved</span>
        </Link>
      </nav>

      {/* Full-Screen Mobile Search Modal Triggered From Bottom Nav */}
      <MobileSearchModal
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
      />
    </>
  );
}
