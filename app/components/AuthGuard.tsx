"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebase";
import Sidebar from "./Sidebar";
import MobileHeader from "./MobileHeader";
import DevelopingPhaseModal from "./DevelopingPhaseModal";
import { PlayCircle } from "lucide-react";

export default function AuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/login";

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (isLoginPage) return;

    const checkAuth = (hasFirebaseUser: boolean) => {
      let hasGuestSession = false;
      try {
        hasGuestSession = Boolean(localStorage.getItem("cine_guest_session"));
      } catch {
        hasGuestSession = false;
      }

      if (hasFirebaseUser || hasGuestSession) {
        setAuthorized(true);
        setChecking(false);
      } else {
        setAuthorized(false);
        setChecking(false);
        router.replace("/login");
      }
    };

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      checkAuth(Boolean(currentUser));
    });

    const handleAuthChange = () => {
      checkAuth(Boolean(auth.currentUser));
    };

    window.addEventListener("auth-state-changed", handleAuthChange);
    window.addEventListener("storage", handleAuthChange);

    return () => {
      unsubscribe();
      window.removeEventListener("auth-state-changed", handleAuthChange);
      window.removeEventListener("storage", handleAuthChange);
    };
  }, [isLoginPage, router]);

  if (isLoginPage) {
    return <main className="flex-1 min-w-0 flex flex-col min-h-screen">{children}</main>;
  }

  if (checking || !authorized) {
    return (
      <div className="min-h-screen w-full bg-[#050608] flex flex-col items-center justify-center gap-4 text-white">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-rose-500 flex items-center justify-center shadow-[0_0_30px_rgba(168,85,247,0.4)] animate-pulse">
          <PlayCircle className="w-6 h-6 text-white" fill="white" />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-neutral-400">
          Verifying CineNexus Session...
        </p>
      </div>
    );
  }

  return (
    <>
      <MobileHeader />
      <Sidebar />
      <DevelopingPhaseModal />
      <div className="flex w-full">
        {/* Desktop & Smart TV Spacer aligned with Sidebar width */}
        <div className="hidden md:block w-64 2xl:w-72 shrink-0"></div>

        <main className="flex-1 min-w-0 flex flex-col min-h-screen pt-16 md:pt-0 pb-20 md:pb-0">
          {children}
        </main>
      </div>
    </>
  );
}
