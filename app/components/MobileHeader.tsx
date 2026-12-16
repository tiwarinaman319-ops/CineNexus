"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlayCircle, Search, LogOut, Bookmark } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import MobileSearchModal from "./MobileSearchModal";

export default function MobileHeader() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const router = useRouter();

  const handleMobileSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore if guest
    }
    try {
      localStorage.removeItem("cine_guest_session");
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event("auth-state-changed"));
    router.push("/login");
  };

  return (
    <>
      {/* Sticky Mobile Top Header with Safe-Area Support */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 bg-[#06070a]/95 backdrop-blur-2xl border-b border-white/10 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 flex items-center justify-between shadow-xl">
        <Link href="/" className="flex items-center gap-2 text-white font-black text-lg tracking-tight min-h-[40px]">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-rose-500 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.5)]">
            <PlayCircle className="w-4 h-4 text-white" fill="white" />
          </div>
          <div className="flex items-center gap-1">
            <span className="bg-gradient-to-r from-white to-neutral-300 bg-clip-text text-transparent font-black">
              CineNexus
            </span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 font-black">
              AI
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/boards"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 transition-all active:scale-95"
            aria-label="Curated Boards"
          >
            <Bookmark className="w-4 h-4 text-rose-400" />
          </Link>

          <button
            onClick={() => setIsSearchOpen(true)}
            className="min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-neutral-200 transition-all shadow-md active:scale-95"
            aria-label="Open search"
          >
            <Search className="w-3.5 h-3.5 text-purple-400" />
            <span>Search</span>
          </button>

          <button
            onClick={handleMobileSignOut}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-red-500/15 border border-white/10 text-neutral-300 hover:text-red-400 transition-all active:scale-95"
            aria-label="Sign out"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Full-screen Mobile Search Modal */}
      <MobileSearchModal 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
      />
    </>
  );
}
