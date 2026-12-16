"use client";

import { useEffect, useState } from "react";
import { auth, db } from "../lib/firebase";
import { collection, getDocs, query, orderBy, doc, deleteDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import Link from "next/link";
import { Bookmark, PlayCircle, Trash2, Sparkles, Film, ArrowRight, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

type SavedItem = {
  animeId: string;
  title: string;
  image: string;
  addedAt: string;
};

const SAMPLE_STARTER_ITEMS: SavedItem[] = [
  {
    animeId: "16498",
    title: "Attack on Titan (Shingeki no Kyojin)",
    image: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx16498-73IhOXpJZiDY.png",
    addedAt: new Date().toISOString()
  },
  {
    animeId: "hollywood-oppenheimer",
    title: "Oppenheimer",
    image: "https://image.tmdb.org/t/p/w780/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    addedAt: new Date().toISOString()
  },
  {
    animeId: "kr-squid-game",
    title: "Squid Game (오징어 게임)",
    image: "https://image.tmdb.org/t/p/w780/dDlGjY5q4U667nLom8zZ6qP4xG.jpg",
    addedAt: new Date().toISOString()
  }
];

export default function WatchlistPage() {
  const [user, setUser] = useState<any>(null);
  const [watchlist, setWatchlist] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [storageSource, setStorageSource] = useState<"cloud" | "local">("local");

  const loadFromLocalStorage = () => {
    try {
      const local = localStorage.getItem("anime_watchlist");
      if (local) {
        const parsed = JSON.parse(local);
        setWatchlist(parsed);
      } else {
        setWatchlist([]);
      }
    } catch {
      setWatchlist([]);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const q = query(collection(db, "users", currentUser.uid, "watchlist"), orderBy("addedAt", "desc"));
          const querySnapshot = await getDocs(q);
          const items: SavedItem[] = [];
          querySnapshot.forEach((doc) => {
            items.push(doc.data() as SavedItem);
          });
          if (items.length > 0) {
            setWatchlist(items);
            setStorageSource("cloud");
          } else {
            // Fall back to local items if firestore has none
            loadFromLocalStorage();
            setStorageSource("local");
          }
        } catch {
          loadFromLocalStorage();
          setStorageSource("local");
        }
      } else {
        loadFromLocalStorage();
        setStorageSource("local");
      }
      setLoading(false);
    });

    const handleUpdate = () => {
      if (!auth.currentUser) {
        loadFromLocalStorage();
      }
    };
    window.addEventListener("watchlist-updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    return () => {
      unsubscribe();
      window.removeEventListener("watchlist-updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const handleRemove = async (animeId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (user && storageSource === "cloud") {
      try {
        const docRef = doc(db, "users", user.uid, "watchlist", animeId);
        await deleteDoc(docRef);
      } catch (err) {
        console.warn("Failed to delete from Firestore:", err);
      }
    }

    setWatchlist((prev) => prev.filter((i) => String(i.animeId) !== String(animeId)));

    try {
      const local = localStorage.getItem("anime_watchlist");
      if (local) {
        const items: SavedItem[] = JSON.parse(local).filter(
          (i: SavedItem) => String(i.animeId) !== String(animeId)
        );
        localStorage.setItem("anime_watchlist", JSON.stringify(items));
      }
      window.dispatchEvent(new Event("watchlist-updated"));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddDemoItems = () => {
    try {
      localStorage.setItem("anime_watchlist", JSON.stringify(SAMPLE_STARTER_ITEMS));
      setWatchlist(SAMPLE_STARTER_ITEMS);
      window.dispatchEvent(new Event("watchlist-updated"));
    } catch (e) {
      console.error(e);
    }
  };

  const getItemLink = (id: string) => {
    // If pure number, it's AniList ID
    if (/^\d+$/.test(id)) {
      return `/anime/${id}`;
    }
    return `/media/${id}`;
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050505] text-white p-8 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050505] text-white p-6 md:p-12 pb-24">
      <div className="max-w-7xl mx-auto">
        {/* Header & Status Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
                <Bookmark className="w-5 h-5" />
              </div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight">My Watchlist</h1>
            </div>
            <p className="text-sm text-neutral-400">
              Personalized queue across Japanese Anime, Global Cinema, K-Dramas & Hollywood TV.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-neutral-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {user ? `Synced with ${user.email || "Account"}` : "Guest Mode (Local Storage Active)"}
            </span>

            {!user && (
              <Link 
                href="/login" 
                className="text-xs px-4 py-1.5 bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 border border-purple-500/40 rounded-full font-bold transition-all"
              >
                Sign In to Cloud Sync
              </Link>
            )}
          </div>
        </div>

        {/* Empty State */}
        {watchlist.length === 0 ? (
          <div className="text-center py-16 px-6 bg-gradient-to-b from-white/5 to-transparent border border-white/10 rounded-3xl max-w-2xl mx-auto shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-neutral-900 border border-white/10 flex items-center justify-center mx-auto mb-6 text-neutral-500">
              <Bookmark className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-white mb-2">Your Watchlist is Ready</h2>
            <p className="text-neutral-400 text-sm mb-6 max-w-md mx-auto">
              Save any anime, movie, or international series with a single tap. Your saved queue updates live across this browser.
            </p>
            
            <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
              <button
                onClick={handleAddDemoItems}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)] flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" /> Load 3 Starter Hits
              </button>
              <Link
                href="/browse"
                className="px-6 py-3 bg-white/10 hover:bg-white/15 text-white font-bold rounded-xl text-xs transition-all border border-white/10"
              >
                Browse Global Catalog
              </Link>
            </div>

            <div className="pt-6 border-t border-white/5 grid grid-cols-3 gap-3 text-left">
              <Link href="/anime" className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                <span className="text-xs font-bold text-purple-400 block mb-1">Anime Hub →</span>
                <span className="text-[11px] text-neutral-400">Trending &amp; Nostalgia</span>
              </Link>
              <Link href="/movies" className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                <span className="text-xs font-bold text-amber-400 block mb-1">Cinema Hub →</span>
                <span className="text-[11px] text-neutral-400">Hollywood &amp; Global</span>
              </Link>
              <Link href="/series" className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                <span className="text-xs font-bold text-cyan-400 block mb-1">Series Hub →</span>
                <span className="text-[11px] text-neutral-400">K-Drama &amp; Dark</span>
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                {watchlist.length} {watchlist.length === 1 ? "Title" : "Titles"} In Your Queue
              </span>
              <button
                onClick={() => {
                  if (confirm("Are you sure you want to clear your local watchlist?")) {
                    localStorage.removeItem("anime_watchlist");
                    setWatchlist([]);
                    window.dispatchEvent(new Event("watchlist-updated"));
                  }
                }}
                className="text-xs text-neutral-500 hover:text-red-400 transition-colors"
              >
                Clear All
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-5">
              {watchlist.map((item, index) => {
                const targetLink = getItemLink(item.animeId);
                return (
                  <motion.div
                    key={item.animeId}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.04 }}
                    className="group relative flex flex-col"
                  >
                    <div className="relative aspect-[2/3] rounded-2xl overflow-hidden mb-3 border border-white/10 group-hover:border-purple-500/50 transition-colors bg-neutral-900 shadow-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                      {/* Remove Button */}
                      <button
                        onClick={(e) => handleRemove(item.animeId, e)}
                        title="Remove from watchlist"
                        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 border border-white/20 text-neutral-400 hover:text-red-400 hover:bg-black/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      {/* Play Hover Overlay */}
                      <Link
                        href={targetLink}
                        className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      >
                        <div className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <PlayCircle className="w-6 h-6" />
                        </div>
                      </Link>
                    </div>

                    <Link href={targetLink} className="block group">
                      <h3 className="font-bold text-white text-xs line-clamp-2 group-hover:text-purple-400 transition-colors leading-snug">
                        {item.title}
                      </h3>
                      <span className="text-[10px] text-neutral-500 block mt-1">
                        Added {new Date(item.addedAt).toLocaleDateString()}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
