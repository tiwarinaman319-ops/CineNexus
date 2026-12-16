"use client";

import { useState, useEffect } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { auth, db } from "../lib/firebase";
import { doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";

type SavedItem = {
  animeId: string;
  title: string;
  image: string;
  addedAt: string;
};

type Props = {
  animeId: string;
  title: string;
  image: string;
};

export default function WatchlistButton({ animeId, title, image }: Props) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Sync initial state from Firebase or LocalStorage
  useEffect(() => {
    const checkSaved = async (currentUser: FirebaseUser | null) => {
      if (currentUser) {
        try {
          const docRef = doc(db, "users", currentUser.uid, "watchlist", animeId);
          const docSnap = await getDoc(docRef);
          setIsSaved(docSnap.exists());
        } catch {
          // If Firestore fails (e.g. mock credentials), check localStorage
          checkLocal();
        }
      } else {
        checkLocal();
      }
      setLoading(false);
    };

    const checkLocal = () => {
      try {
        const local = localStorage.getItem("anime_watchlist");
        if (local) {
          const items: SavedItem[] = JSON.parse(local);
          setIsSaved(items.some((i) => String(i.animeId) === String(animeId)));
        } else {
          setIsSaved(false);
        }
      } catch {
        setIsSaved(false);
      }
    };

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      checkSaved(currentUser);
    });

    // Listen for cross-component watchlist updates
    const handleStorageChange = () => checkLocal();
    window.addEventListener("watchlist-updated", handleStorageChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      unsubscribe();
      window.removeEventListener("watchlist-updated", handleStorageChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [animeId]);

  const toggleWatchlist = async () => {
    setLoading(true);

    if (user) {
      try {
        const docRef = doc(db, "users", user.uid, "watchlist", animeId);
        if (isSaved) {
          await deleteDoc(docRef);
          setIsSaved(false);
        } else {
          await setDoc(docRef, {
            animeId,
            title,
            image,
            addedAt: new Date().toISOString()
          });
          setIsSaved(true);
        }
        setLoading(false);
        return;
      } catch (error) {
        console.warn("Firestore save failed, falling back to local storage:", error);
      }
    }

    // Guest / LocalStorage Mode
    try {
      const local = localStorage.getItem("anime_watchlist");
      let items: SavedItem[] = local ? JSON.parse(local) : [];
      if (isSaved) {
        items = items.filter((i) => String(i.animeId) !== String(animeId));
        setIsSaved(false);
      } else {
        items.unshift({
          animeId,
          title,
          image,
          addedAt: new Date().toISOString()
        });
        setIsSaved(true);
      }
      localStorage.setItem("anime_watchlist", JSON.stringify(items));
      window.dispatchEvent(new Event("watchlist-updated"));
    } catch (e) {
      console.error("Local storage error:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggleWatchlist}
      disabled={loading}
      className={`px-6 py-3 rounded-full font-bold flex items-center gap-2 transition-all border ${
        isSaved
          ? "bg-purple-600 text-white border-purple-500 hover:bg-purple-700 shadow-[0_0_20px_rgba(168,85,247,0.3)]"
          : "bg-white/5 text-white border-white/10 hover:bg-white/10"
      } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {isSaved ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
      {isSaved ? "Saved to Watchlist" : "Add to Watchlist"}
    </button>
  );
}
