"use client";

import { useEffect, useState } from "react";

const FAKE_HASH_PATTERN =
  /1b2c3d4|1m0n2o3|2m0n3o4|a9b0c1d2|6g7h8i|u6e7f8|q5r6s7|7q8n9p0|c7k8k9|6d8o5p0|L3Q7r7|alphacoders\.com|images\.unsplash\.com/i;

interface MediaPosterProps {
  src: string;
  alt: string;
  title: string;
  mediaType?: "movie" | "tv" | "anime";
  className?: string;
}

export default function MediaPoster({
  src,
  alt,
  title,
  mediaType = "movie",
  className = "object-cover w-full h-full",
}: MediaPosterProps) {
  const isSuspect = !src || FAKE_HASH_PATTERN.test(src);
  const [resolvedSrc, setResolvedSrc] = useState<string>(isSuspect ? "" : src);
  const [attemptedLookup, setAttemptedLookup] = useState<boolean>(false);

  const fetchRealPoster = () => {
    if (attemptedLookup) return;
    setAttemptedLookup(true);

    fetch(
      `/api/poster?title=${encodeURIComponent(title)}&type=${encodeURIComponent(mediaType)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.posterUrl) {
          setResolvedSrc(data.posterUrl);
        }
      })
      .catch(() => {
        // leave fallback placeholder
      });
  };

  useEffect(() => {
    if (isSuspect && !attemptedLookup) {
      Promise.resolve().then(() => fetchRealPoster());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, title]);

  if (!resolvedSrc) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-purple-950/60 via-neutral-900 to-neutral-950 flex flex-col items-center justify-center p-4 text-center ${
          !attemptedLookup ? "animate-pulse" : ""
        }`}
      >
        <span className="text-xs font-black text-neutral-300 line-clamp-3">{title}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolvedSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (!attemptedLookup) {
          setResolvedSrc("");
          fetchRealPoster();
        } else {
          setResolvedSrc("");
        }
      }}
    />
  );
}
