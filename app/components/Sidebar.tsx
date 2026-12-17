"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { auth } from "../lib/firebase";
import { onAuthStateChanged, signOut, User as FirebaseUser } from "firebase/auth";
import { WATCH_LINKS, LIBRARY_LINKS, type NavLinkItem } from "../lib/navigation";
import { ALIAS_UPDATED_EVENT, getStoredUserAlias, type UserAliasProfile } from "../lib/userAlias";
import LiveSearch from "./LiveSearch";
import MobileSearchModal from "./MobileSearchModal";
import {
  Home,
  Bookmark,
  Sparkles,
  Film,
  LogOut,
  UserCheck,
  Search,
  Trophy,
} from "lucide-react";

function SidebarSection({
  title,
  links,
  pathname,
  accentClass = "bg-purple-600/20 border-purple-500/30",
  tagClass = "text-purple-300",
}: {
  title: string;
  links: NavLinkItem[];
  pathname: string;
  accentClass?: string;
  tagClass?: string;
}) {
  return (
    <div className="mb-4">
      <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-1.5 px-3">
        {title}
      </p>
      <div className="space-y-1">
        {links.map((link) => {
          const isActive =
            pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));
          return (
            <Link key={link.name} href={link.href} className="relative block">
              <div
                className={`flex items-center justify-between px-3 py-2 rounded-xl transition-all duration-200 ${
                  isActive
                    ? `text-white border font-bold ${accentClass}`
                    : "text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-3">
                  <link.icon className="w-4 h-4 relative z-10" />
                  <span className="text-xs relative z-10">{link.name}</span>
                </div>
                {link.tag && (
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded bg-white/5 border border-white/5 font-semibold ${tagClass}`}
                  >
                    {link.tag}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [aliasProfile, setAliasProfile] = useState<UserAliasProfile | null>(null);

  useEffect(() => {
    const syncAlias = () => setAliasProfile(getStoredUserAlias());
    syncAlias();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    window.addEventListener(ALIAS_UPDATED_EVENT, syncAlias);
    return () => {
      unsubscribe();
      window.removeEventListener(ALIAS_UPDATED_EVENT, syncAlias);
    };
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
    setUser(null);
    window.dispatchEvent(new Event("auth-state-changed"));
    router.push("/login");
  };

  return (
    <>
      {/* Desktop & Smart TV Persistent Sidebar */}
      <aside className="w-64 2xl:w-72 h-screen fixed left-0 top-0 border-r border-white/5 bg-black/40 backdrop-blur-3xl p-6 hidden md:flex flex-col z-50">
        {/* Brand Header */}
        <Link href="/" className="flex items-center gap-3 mb-6 text-white font-black text-2xl tracking-tighter group">
          <div className="w-9 h-9 rounded-xl overflow-hidden border border-cyan-400/30 bg-[#0d1017] shadow-[0_0_20px_rgba(34,211,238,0.3)] group-hover:scale-105 transition-transform shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/cinenexus-icon.png" alt="CineNexus" className="w-full h-full object-cover" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="bg-gradient-to-r from-white via-cyan-100 to-pink-200 bg-clip-text text-transparent font-black tracking-tight">CineNexus</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-gradient-to-r from-cyan-500/20 to-pink-500/20 text-cyan-300 border border-cyan-400/40 font-black">AI</span>
          </div>
        </Link>

        <nav className="flex-1 overflow-y-auto scrollbar-hide pr-1">
          <div className="mb-5">
            <LiveSearch placeholder="Search anime, movies, series..." variant="sidebar" />
          </div>

          <SidebarSection title="Watch" links={WATCH_LINKS} pathname={pathname} />
          <SidebarSection
            title="My Library"
            links={LIBRARY_LINKS}
            pathname={pathname}
            accentClass="bg-cyan-500/20 border-cyan-400/30"
            tagClass="text-cyan-300"
          />
        </nav>

        {/* Account / Sign Out */}
        <div className="mt-4 pt-4 border-t border-white/10">
          {user ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                {aliasProfile?.avatar ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={aliasProfile.avatar}
                    alt={aliasProfile.characterName}
                    className="w-7 h-7 rounded-lg object-cover border border-cyan-400/40 shrink-0"
                  />
                ) : (
                  <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-[11px] text-white font-bold truncate">
                    {aliasProfile?.callName || user.displayName || user.email?.split("@")[0] || "Signed In"}
                  </p>
                  <p className="text-[10px] text-cyan-300 font-mono truncate">
                    {aliasProfile?.handle || user.email}
                  </p>
                </div>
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

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#070709]/95 backdrop-blur-2xl border-t border-white/10 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around">
        <Link href="/" className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 py-1 px-1.5 rounded-xl text-xs font-semibold ${pathname === "/" ? "text-purple-400 font-bold" : "text-neutral-400"}`}>
          <Home className="w-4 h-4" />
          <span className="text-[9px]">Home</span>
        </Link>
        <button 
          onClick={() => setIsMobileSearchOpen(true)}
          className="min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 py-1 px-1.5 rounded-xl text-xs font-semibold text-neutral-300 hover:text-purple-400 transition-colors"
        >
          <Search className="w-4 h-4 text-purple-400" />
          <span className="text-[9px] font-bold text-purple-300">Search</span>
        </button>
        <Link href="/anime" className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 py-1 px-1.5 rounded-xl text-xs font-semibold ${pathname.startsWith("/anime") ? "text-purple-400 font-bold" : "text-neutral-400"}`}>
          <Sparkles className="w-4 h-4" />
          <span className="text-[9px]">Anime</span>
        </Link>
        <Link href="/movies" className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 py-1 px-1.5 rounded-xl text-xs font-semibold ${pathname.startsWith("/movies") ? "text-amber-400 font-bold" : "text-neutral-400"}`}>
          <Film className="w-4 h-4" />
          <span className="text-[9px]">Movies</span>
        </Link>
        <Link href="/sports" className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 py-1 px-1.5 rounded-xl text-xs font-semibold ${pathname.startsWith("/sports") ? "text-emerald-400 font-bold" : "text-neutral-400"}`}>
          <Trophy className="w-4 h-4 text-amber-400" />
          <span className="text-[9px]">Cricket</span>
        </Link>
        <Link href="/watchlist" className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 py-1 px-1.5 rounded-xl text-xs font-semibold ${pathname.startsWith("/watchlist") ? "text-rose-400 font-bold" : "text-neutral-400"}`}>
          <Bookmark className="w-4 h-4" />
          <span className="text-[9px]">Saved</span>
        </Link>
      </nav>

      <MobileSearchModal
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
      />
    </>
  );
}
