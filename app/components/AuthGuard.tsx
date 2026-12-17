"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../lib/firebase";
import Sidebar from "./Sidebar";
import MobileHeader from "./MobileHeader";
import Footer from "./Footer";
import VoiceAgentWidget from "./VoiceAgentWidget";

export default function AuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/login";

  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (isLoginPage) return;

    const checkAuth = (hasFirebaseUser: boolean) => {
      if (hasFirebaseUser) {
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
      <div className="min-h-screen w-full bg-[#07090f] flex flex-col items-center justify-center gap-4 text-white">
        <div className="w-14 h-14 rounded-2xl overflow-hidden border border-cyan-400/30 bg-[#0d1017] shadow-[0_0_30px_rgba(34,211,238,0.3)] animate-pulse">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/cinenexus-icon.png" alt="CineNexus" className="w-full h-full object-cover" />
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
      <div className="flex w-full">
        {/* Desktop & Smart TV Spacer aligned with Sidebar width */}
        <div className="hidden md:block w-64 2xl:w-72 shrink-0"></div>

        <main className="flex-1 min-w-0 flex flex-col min-h-screen pt-16 md:pt-0 pb-20 md:pb-0">
          <div className="flex-1">{children}</div>
          <Footer />
        </main>
      </div>
      <VoiceAgentWidget />
    </>
  );
}
