"use client";

import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { Play, AlertCircle } from "lucide-react";

interface NativeVideoPlayerProps {
  title: string;
}

export default function NativeVideoPlayer({ title }: NativeVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [streamUrl, setStreamUrl] = useState("");
  const [activeUrl, setActiveUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeUrl) return;

    let hls: Hls | null = null;

    if (activeUrl.toLowerCase().includes(".m3u8")) {
      if (Hls.isSupported()) {
        hls = new Hls({ enableWorker: true });
        hls.loadSource(activeUrl);
        hls.attachMedia(video);
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            setError("Failed to load HLS (.m3u8) stream. Check CORS or stream URL.");
          }
        });
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = activeUrl;
      } else {
        setError("HLS playback is not supported in this browser.");
      }
    } else {
      video.src = activeUrl;
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, [activeUrl]);

  const handleLoad = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const trimmed = streamUrl.trim();
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        setError("Only http:// or https:// stream URLs are supported.");
        return;
      }
      setActiveUrl(parsed.toString());
    } catch {
      setError("Enter a valid .m3u8, .mp4, or .webm stream URL.");
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-neutral-950 p-4 justify-between">
      {activeUrl ? (
        <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden bg-black">
          <video
            ref={videoRef}
            controls
            playsInline
            aria-label={title}
            className="w-full h-full object-contain"
            onError={() => setError("Could not play this video URL. Ensure it allows CORS / direct playback.")}
          />
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 mb-3">
            <Play className="w-6 h-6" />
          </div>
          <p className="text-sm font-black text-white">
            CineNexus Native Player (Zero Ads • Zero Redirects)
          </p>
          <p className="text-xs text-neutral-400 mt-1 max-w-md">
            Plays direct <code className="text-purple-300">.m3u8</code> (HLS) or <code className="text-purple-300">.mp4</code> streams natively inside your own site using <code className="text-purple-300">hls.js</code>—no third-party iframes.
          </p>
        </div>
      )}

      {error && (
        <div className="mt-2 px-3 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleLoad} className="mt-3 flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          value={streamUrl}
          onChange={(e) => setStreamUrl(e.target.value)}
          placeholder="Paste direct .m3u8 or .mp4 stream URL..."
          className="flex-1 px-3 py-2 rounded-xl bg-black/70 border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shrink-0 transition-colors"
        >
          Play on Site
        </button>
      </form>
    </div>
  );
}
