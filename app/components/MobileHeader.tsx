"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search, LogOut, Menu, X, Trophy } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { WATCH_LINKS, DISCOVER_LINKS, LIBRARY_LINKS } from "../lib/navigation";
import MobileSearchModal from "./MobileSearchModal";

export default function MobileHeader() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const handleMobileSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event("auth-state-changed"));
    router.push("/login");
  };

  const mobileGroups = [
    { title: "Watch", links: WATCH_LINKS },
    { title: "Discover & AI", links: DISCOVER_LINKS },
    { title: "My Library", links: LIBRARY_LINKS },
  ];

  return (
    <>
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 bg-[#06070a]/95 backdrop-blur-2xl border-b border-white/10 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 flex items-center justify-between shadow-xl">
        <Link href="/" className="flex items-center gap-2 text-white font-black text-lg tracking-tight min-h-[40px]">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-cyan-400/30 bg-[#0d1017] shadow-[0_0_15px_rgba(34,211,238,0.3)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/cinenexus-icon.png" alt="CineNexus" className="w-full h-full object-cover" />
          </div>
          <div className="flex items-center gap-1">
            <span className="bg-gradient-to-r from-white via-cyan-100 to-pink-200 bg-clip-text text-transparent font-black">
              CineNexus
            </span>
            <span className="text-[9px] px-1 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 font-black">
              AI
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1.5">
          <Link
            href="/sports"
            className="min-h-[40px] px-2.5 flex items-center gap-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-bold text-emerald-300 transition-all active:scale-95"
            aria-label="Live Cricket & Sports"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Cricket</span>
          </Link>

          <button
            onClick={() => setIsSearchOpen(true)}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-neutral-200 transition-all shadow-md active:scale-95"
            aria-label="Open search"
          >
            <Search className="w-4 h-4 text-purple-400" />
          </button>

          <button
            onClick={() => setIsMenuOpen(true)}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-200 transition-all active:scale-95"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </header>

      {isMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-[#090a0f] border-r border-white/10 p-5 flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <span className="text-base font-black text-white">Menu</span>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/5 text-neutral-300"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {mobileGroups.map((group) => (
              <div key={group.title} className="mb-5">
                <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-2 px-2">
                  {group.title}
                </p>
                <div className="space-y-1">
                  {group.links.map((link) => {
                    const isActive =
                      pathname === link.href ||
                      (link.href !== "/" && pathname.startsWith(link.href));
                    return (
                      <Link
                        key={link.name}
                        href={link.href}
                        onClick={() => setIsMenuOpen(false)}
                        className={`min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-xs ${
                          isActive
                            ? "bg-purple-600/20 text-white border border-purple-500/30 font-bold"
                            : "text-neutral-300 hover:bg-white/5"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <link.icon className="w-4 h-4" />
                          <span>{link.name}</span>
                        </span>
                        {link.tag && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-purple-300">
                            {link.tag}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="mt-auto pt-4 border-t border-white/10">
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  handleMobileSignOut();
                }}
                className="min-h-[44px] w-full flex items-center justify-center gap-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-xs font-bold text-red-300"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      <MobileSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
