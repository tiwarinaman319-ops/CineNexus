"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { AlertCircle, ExternalLink } from "lucide-react";

const ReactPlayer = dynamic(() => import("react-player"), {
  ssr: false,
  loading: () => <div className="aspect-video w-full animate-pulse rounded-2xl bg-neutral-800" />,
});

type VideoPlayerProps = {
  videoId: string;
  provider?: string;
};

export default function VideoPlayer({ videoId, provider = "youtube" }: VideoPlayerProps) {
  const [embedBlocked, setEmbedBlocked] = useState(false);

  const url =
    provider === "youtube"
      ? `https://www.youtube.com/watch?v=${videoId}`
      : provider === "vimeo"
        ? `https://vimeo.com/${videoId}`
        : videoId;

  if (embedBlocked) {
    return (
      <div className="aspect-video w-full rounded-2xl border border-neutral-800 bg-neutral-950 flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-8 h-8 text-amber-400 mb-2" />
        <p className="text-sm font-bold text-white">
          YouTube Embedding Disabled by Uploader
        </p>
        <p className="text-xs text-neutral-400 mt-1 max-w-md">
          The video owner restricted embedding (YouTube Error 150). Use the OmniStream Player below or open the trailer directly.
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
        >
          <span>Watch Trailer on YouTube</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950">
      <ReactPlayer
        src={url}
        width="100%"
        height="100%"
        className="aspect-video w-full"
        controls
        playsInline
        onError={() => setEmbedBlocked(true)}
      />
    </div>
  );
}
