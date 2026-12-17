"use client";

import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import {
  Play,
  AlertCircle,
  Upload,
  Captions,
  PictureInPicture2,
  Gauge,
  Film,
  X,
} from "lucide-react";

interface NativeVideoPlayerProps {
  title: string;
  youtubeId?: string;
  onProgress?: (currentTime: number, duration: number) => void;
}

interface DiscoveredStream {
  title: string;
  url: string;
  source: string;
}

function convertSrtToVtt(srtText: string): string {
  const normalized = srtText.replace(/\r+/g, "");
  const converted = normalized.replace(
    /(\d{2}:\d{2}:\d{2}),(\d{3})/g,
    "$1.$2"
  );
  return `WEBVTT\n\n${converted}`;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

export default function NativeVideoPlayer({
  title,
  youtubeId,
  onProgress,
}: NativeVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const subInputRef = useRef<HTMLInputElement | null>(null);

  const [streamUrl, setStreamUrl] = useState("");
  const [activeUrl, setActiveUrl] = useState("");
  const [activeLabel, setActiveLabel] = useState("");
  const [subtitleUrl, setSubtitleUrl] = useState<string>("");
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [showUrlInput, setShowUrlInput] = useState<boolean>(false);
  const [showTrailer, setShowTrailer] = useState<boolean>(false);
  const [discoveredStreams, setDiscoveredStreams] = useState<DiscoveredStream[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!title) return;
    let cancelled = false;
    fetch(`/api/native-streams?q=${encodeURIComponent(title)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { streams?: DiscoveredStream[] } | null) => {
        if (!cancelled && data?.streams && data.streams.length > 0) {
          setDiscoveredStreams(data.streams);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [title]);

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

    video.playbackRate = playbackSpeed;

    const handleTimeUpdate = () => {
      if (onProgress && video.currentTime > 0) {
        onProgress(video.currentTime, video.duration || 0);
      }
    };
    video.addEventListener("timeupdate", handleTimeUpdate);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      if (hls) {
        hls.destroy();
      }
    };
  }, [activeUrl, onProgress, playbackSpeed]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  const handleLoadUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const trimmed = streamUrl.trim();
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        setError("Only http:// or https:// stream URLs are supported.");
        return;
      }
      setShowTrailer(false);
      setActiveLabel("Direct Stream");
      setActiveUrl(parsed.toString());
    } catch {
      setError("Enter a valid .m3u8, .mp4, or .webm stream URL.");
    }
  };

  const handleLocalFile = (file: File | undefined) => {
    if (!file) return;
    setError("");
    setShowTrailer(false);
    const objectUrl = URL.createObjectURL(file);
    setActiveLabel(file.name);
    setActiveUrl(objectUrl);
  };

  const handleSubtitleFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const vtt = file.name.toLowerCase().endsWith(".srt")
      ? convertSrtToVtt(text)
      : text;
    const blob = new Blob([vtt], { type: "text/vtt" });
    setSubtitleUrl(URL.createObjectURL(blob));
  };

  const handlePictureInPicture = async () => {
    const video = videoRef.current;
    if (!video || typeof document === "undefined") return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (video.requestPictureInPicture) {
        await video.requestPictureInPicture();
      }
    } catch {
      // ignore unsupported PiP state
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      {showTrailer && youtubeId ? (
        <div className="relative flex-1 min-h-[260px] bg-black rounded-2xl overflow-hidden border border-white/10">
          <iframe
            src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`}
            title={`${title} Official Preview`}
            className="w-full h-full border-0"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
          <button
            type="button"
            onClick={() => setShowTrailer(false)}
            className="absolute top-3 right-3 p-1.5 rounded-full bg-black/75 border border-white/15 text-white hover:bg-black cursor-pointer"
            aria-label="Close trailer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : activeUrl ? (
        <div className="flex-1 flex flex-col gap-2">
          <div className="relative flex-1 min-h-[240px] bg-black rounded-2xl overflow-hidden border border-white/10">
            <video
              ref={videoRef}
              controls
              playsInline
              autoPlay
              className="w-full h-full object-contain"
              aria-label={title}
            >
              {subtitleUrl && (
                <track
                  kind="subtitles"
                  src={subtitleUrl}
                  srcLang="en"
                  label="Custom Subtitles"
                  default
                />
              )}
            </video>
          </div>

          {/* Pro Native Player Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-[11px]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-bold text-cyan-300 truncate max-w-[180px]">
                {activeLabel || title}
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveUrl("");
                  setActiveLabel("");
                }}
                className="text-neutral-400 hover:text-white underline cursor-pointer"
              >
                Change
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-neutral-400 mr-1">
                <Gauge className="w-3.5 h-3.5 text-purple-400" />
                Speed:
              </span>
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-0.5 rounded-md font-bold cursor-pointer transition-colors ${
                    playbackSpeed === spd
                      ? "bg-purple-600 text-white"
                      : "bg-white/5 text-neutral-300 hover:bg-white/10"
                  }`}
                >
                  {spd}x
                </button>
              ))}

              <button
                type="button"
                onClick={() => subInputRef.current?.click()}
                className="ml-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-200 font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Captions className="w-3.5 h-3.5 text-cyan-300" />
                <span>{subtitleUrl ? "Subtitles Loaded" : "Add .SRT/.VTT"}</span>
              </button>

              <button
                type="button"
                onClick={() => void handlePictureInPicture()}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-200 font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <PictureInPicture2 className="w-3.5 h-3.5 text-pink-300" />
                <span>PiP</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleLocalFile(e.dataTransfer.files?.[0]);
          }}
          className="flex-1 rounded-2xl bg-neutral-950/90 border border-dashed border-white/15 hover:border-cyan-400/50 transition-colors flex flex-col items-center justify-center p-5 text-center"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-pink-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-300 mb-3">
            <Play className="w-5 h-5" />
          </div>
          <p className="text-sm font-black text-white">
            CineNexus Native Player — Zero Ads &amp; Subtitles Ready
          </p>
          <p className="text-xs text-neutral-400 mt-1 max-w-md">
            Drop or open a local video file (.mp4, .mkv, .webm) with custom .srt/.vtt subtitles, or play a direct stream with speed &amp; PiP controls.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 text-white text-xs font-black inline-flex items-center gap-1.5 shadow-lg cursor-pointer hover:opacity-95"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Open Video File</span>
            </button>

            <button
              type="button"
              onClick={() => setShowUrlInput((prev) => !prev)}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-200 text-xs font-bold cursor-pointer"
            >
              {showUrlInput ? "Hide URL Input" : "Stream .m3u8 / .mp4 URL"}
            </button>

            {youtubeId && (
              <button
                type="button"
                onClick={() => setShowTrailer(true)}
                className="px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Play Official Preview</span>
              </button>
            )}
          </div>

          {discoveredStreams.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {discoveredStreams.map((stream) => (
                <button
                  key={stream.url}
                  type="button"
                  onClick={() => {
                    setError("");
                    setActiveLabel(`${stream.title} (${stream.source})`);
                    setActiveUrl(stream.url);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-200 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Play Free MP4: {stream.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Hidden File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,.mkv,.mp4,.webm,.mov"
        onChange={(e) => handleLocalFile(e.target.files?.[0])}
        className="hidden"
      />
      <input
        ref={subInputRef}
        type="file"
        accept=".vtt,.srt,text/vtt"
        onChange={(e) => void handleSubtitleFile(e.target.files?.[0])}
        className="hidden"
      />

      {error && (
        <div className="mt-2 px-3 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {showUrlInput && !activeUrl && !showTrailer && (
        <form onSubmit={handleLoadUrl} className="mt-3 flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={streamUrl}
            onChange={(e) => setStreamUrl(e.target.value)}
            placeholder="Paste direct .m3u8 or .mp4 stream URL..."
            className="flex-1 px-3 py-2 rounded-xl bg-black/70 border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shrink-0 transition-colors cursor-pointer"
          >
            Play on Site
          </button>
        </form>
      )}
    </div>
  );
}
