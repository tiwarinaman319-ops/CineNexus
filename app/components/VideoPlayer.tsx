"use client";

import dynamic from "next/dynamic";

const ReactPlayer = dynamic(() => import("react-player"), {
  ssr: false,
  loading: () => <div className="aspect-video w-full animate-pulse rounded-2xl bg-neutral-800" />,
});

type VideoPlayerProps = {
  videoId: string;
  provider?: string;
};

export default function VideoPlayer({ videoId, provider = "youtube" }: VideoPlayerProps) {
  const url =
    provider === "youtube"
      ? `https://www.youtube.com/watch?v=${videoId}`
      : provider === "vimeo"
        ? `https://vimeo.com/${videoId}`
        : videoId;

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950">
      <ReactPlayer
        src={url}
        width="100%"
        height="100%"
        className="aspect-video w-full"
        controls
        playsInline
      />
    </div>
  );
}