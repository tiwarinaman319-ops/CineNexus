"use client";

import { useState, useEffect } from "react";
import { Heart } from "lucide-react";
import { auth, db } from "../lib/firebase";
import { doc, getDoc, setDoc, deleteDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

type Props = {
  animeId: string;
  title: string;
  image: string;
};

export default function FavoriteButton({ animeId, title, image }: Props) {
  const [user, setUser] = useState<any>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Sync initial state from Firebase or LocalStorage
  useEffect(() => {
    const checkSaved = async (currentUser: any) => {
      if (currentUser) {
        try {
          const docRef = doc(db, "users", currentUser.uid, "boards", animeId);
          const docSnap = await getDoc(docRef);
          setIsSaved(docSnap.exists());
        } catch {
          checkLocal();
        }
      } else {
        checkLocal();
      }
      setLoading(false);
    };

    const checkLocal = () => {
      try {
        const local = localStorage.getItem("anime_favorites");
        if (local) {
          const items = JSON.parse(local);
          setIsSaved(items.some((i: any) => String(i.animeId) === String(animeId)));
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

    const handleStorageChange = () => checkLocal();
    window.addEventListener("favorites-updated", handleStorageChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      unsubscribe();
      window.removeEventListener("favorites-updated", handleStorageChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [animeId]);

  const toggleFavorite = async () => {
    setLoading(true);

    if (user) {
      try {
        const docRef = doc(db, "users", user.uid, "boards", animeId);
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
      const local = localStorage.getItem("anime_favorites");
      let items: any[] = local ? JSON.parse(local) : [];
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
      localStorage.setItem("anime_favorites", JSON.stringify(items));
      window.dispatchEvent(new Event("favorites-updated"));
    } catch (e) {
      console.error("Local storage error:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggleFavorite}
      disabled={loading}
      className={`px-6 py-3 rounded-full font-bold flex items-center gap-2 transition-all border ${
        isSaved
          ? "bg-rose-600 text-white border-rose-500 hover:bg-rose-700 shadow-[0_0_20px_rgba(244,63,94,0.3)]"
          : "bg-white/5 text-white border-white/10 hover:bg-white/10"
      } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      <Heart className={`w-5 h-5 ${isSaved ? "fill-white" : ""}`} />
      {isSaved ? "Saved to Board" : "Add to Board"}
    </button>
  );
}
