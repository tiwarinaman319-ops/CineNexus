"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const REFRESH_INTERVAL_MS = 600_000; // 10 minutes

/**
 * Gently refreshes server-rendered feeds at most once every 10 minutes,
 * and only while the browser tab is actively visible.
 */
export default function AutoRefreshFeed() {
  const router = useRouter();
  const lastRefreshRef = useRef<number>(0);

  useEffect(() => {
    lastRefreshRef.current = Date.now();

    const maybeRefresh = () => {
      if (document.visibilityState !== "visible") return;
      const now = Date.now();
      if (now - lastRefreshRef.current < REFRESH_INTERVAL_MS) return;

      lastRefreshRef.current = now;
      router.refresh();
    };

    const interval = setInterval(maybeRefresh, REFRESH_INTERVAL_MS);
    document.addEventListener("visibilitychange", maybeRefresh);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", maybeRefresh);
    };
  }, [router]);

  return null;
}
