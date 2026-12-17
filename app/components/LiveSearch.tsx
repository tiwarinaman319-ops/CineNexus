"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  Sparkles,
  Star,
  Play,
  ArrowRight,
  Loader2,
  ThumbsUp,
  ThumbsDown
} from "lucide-react";
import {
  InstantSearchResult,
  ParsedSearchIntent,
  RecommendationItem,
  MediaTypeFilter,
} from "../api/search/route";

interface LiveSearchProps {
  placeholder?: string;
  variant?: "sidebar" | "hero" | "modal";
  onSelectResult?: () => void;
  autoFocus?: boolean;
}

export default function LiveSearch({
  placeholder = "Search anime, movies, series...",
  variant = "sidebar",
  onSelectResult,
  autoFocus = false
}: LiveSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<InstantSearchResult[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [intent, setIntent] = useState<ParsedSearchIntent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [mediaTypeFilter, setMediaTypeFilter] = useState<MediaTypeFilter>("all");
  const [votedTitles, setVotedTitles] = useState<Record<string, "up" | "down">>({});

  const sendResultFeedback = (
    e: React.MouseEvent,
    title: string,
    vote: "up" | "down",
    mediaType: "anime" | "movie" | "tv"
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const key = `${mediaType}:${title.toLowerCase()}`;
    setVotedTitles((prev) => ({ ...prev, [key]: vote }));
    fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "result_feedback",
        query: query.trim(),
        title,
        vote,
        mediaType,
      }),
    }).catch(() => {});
  };

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search fetch
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}&mediaType=${mediaTypeFilter}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setResults(data.results || []);
          setRecommendations(data.recommendations || []);
          setIntent(data.intent || null);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name !== "AbortError") {
          console.error("Live search failed:", err);
        }
      } finally {
        setIsLoading(false);
      }
    }, 180); // 180ms debounce for lightning-fast feedback halfway through typing

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, mediaTypeFilter]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        router.push(results[selectedIndex].href);
        setIsOpen(false);
        if (onSelectResult) onSelectResult();
      } else if (query.trim()) {
        router.push(`/search?q=${encodeURIComponent(query.trim())}`);
        setIsOpen(false);
        if (onSelectResult) onSelectResult();
      }
    }
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setRecommendations([]);
    setIntent(null);
    setIsLoading(false);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const isHero = variant === "hero";
  const isModal = variant === "modal";

  return (
    <div ref={containerRef} className={`relative w-full ${isHero ? "max-w-2xl mx-auto" : ""}`}>
      {/* Search Input Box */}
      <div
        className={`relative flex items-center transition-all ${isHero
            ? "bg-[#0a0c14]/90 border border-white/20 rounded-2xl p-2 shadow-[0_0_35px_rgba(168,85,247,0.25)] focus-within:border-purple-500/80 focus-within:shadow-[0_0_40px_rgba(168,85,247,0.4)]"
            : isModal
              ? "bg-neutral-900 border border-white/20 rounded-2xl p-2.5 shadow-xl focus-within:border-purple-500"
              : "bg-white/5 border border-white/10 rounded-xl py-1.5 px-2.5 focus-within:border-purple-500/80 focus-within:ring-1 focus-within:ring-purple-500/50"
          }`}
      >
        {/* Animated Search Icon / Loading indicator */}
        <div className="flex items-center justify-center shrink-0 pl-1 pr-2">
          {isLoading ? (
            <Loader2 className={`${isHero ? "w-5 h-5" : "w-4 h-4"} text-purple-400 animate-spin`} />
          ) : (
            <Search className={`${isHero ? "w-5 h-5 text-purple-400" : "w-3.5 h-3.5 text-neutral-400"} transition-colors`} />
          )}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setSelectedIndex(-1);
            if (val.trim().length < 2) {
              setResults([]);
              setRecommendations([]);
              setIntent(null);
              setIsLoading(false);
            } else {
              setIsLoading(true);
              setIsOpen(true);
            }
          }}
          onFocus={() => {
            if (results.length > 0 || recommendations.length > 0) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`w-full bg-transparent text-white placeholder-neutral-500 focus:outline-none ${isHero ? "text-sm sm:text-base py-1.5" : isModal ? "text-sm py-1" : "text-xs py-1"
            }`}
        />

        {/* Clear Button */}
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors mr-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Search Submit Button for Hero */}
        {isHero && (
          <button
            type="button"
            onClick={() => {
              if (query.trim()) {
                router.push(`/search?q=${encodeURIComponent(query.trim())}`);
                setIsOpen(false);
              }
            }}
            className="shrink-0 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-xs sm:text-sm transition-all shadow-lg flex items-center gap-1.5 ml-1"
          >
            <span>Search</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Floating Instant Search Results Dropdown */}
      {isOpen && (
        <div
          className={`absolute left-0 right-0 z-50 mt-2 bg-[#0a0c13]/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl overflow-hidden transition-all animate-in fade-in slide-in-from-top-2 duration-200 ${isHero ? "max-h-[75vh]" : isModal ? "max-h-[65vh]" : "max-h-[70vh] w-[110%] -left-[5%]"
            }`}
        >
          {/* Status Bar & Strict Media Type Filter */}
          <div className="px-4 py-2 bg-neutral-900/80 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-neutral-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              {isLoading
                ? "Searching catalog..."
                : recommendations.length > 0 && intent?.isRecommendation
                  ? `AI Recommendations for "${query}"`
                  : `Instant Results for "${query}"`}
            </span>
            <div className="flex items-center gap-1">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "anime", label: "Anime" },
                  { id: "movie", label: "Movies" },
                  { id: "tv", label: "Series" },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => {
                    setIsLoading(true);
                    setMediaTypeFilter(pill.id);
                  }}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                    mediaTypeFilter === pill.id
                      ? "bg-purple-600 text-white"
                      : "bg-white/5 text-neutral-400 hover:text-white"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Top Direct Info & YouTube Action Bar */}
          {query.trim().length >= 2 && (
            <div className="px-3 py-2 bg-purple-950/20 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <Link
                href={`/media/dynamic-${encodeURIComponent(query.trim().toLowerCase().replace(/\s+/g, "-"))}`}
                onClick={() => {
                  setIsOpen(false);
                  if (onSelectResult) onSelectResult();
                }}
                className="px-2.5 py-1 rounded-lg bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 font-bold transition-colors"
              >
                Open Info for &ldquo;{query.trim()}&rdquo; →
              </Link>
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(query.trim() + " full official")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 rounded-lg bg-red-600/25 hover:bg-red-600/40 text-red-300 font-bold transition-colors"
              >
                YouTube Search ↗
              </a>
            </div>
          )}

          {/* Results List */}
          <div className="overflow-y-auto max-h-[50vh] divide-y divide-white/5 scrollbar-hide">
            {recommendations.length > 0 && (
              <div className="bg-purple-950/25 border-b border-purple-500/20">
                <div className="px-3.5 py-2 flex items-center justify-between border-b border-white/5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-purple-400" />
                    Recommended For You
                  </span>
                  <span className="text-[10px] text-neutral-400 font-semibold">
                    {recommendations.length} AI picks
                  </span>
                </div>
                <div className="divide-y divide-white/5">
                  {recommendations.map((rec, idx) => (
                    <Link
                      key={`rec-${rec.mediaType}-${rec.id}-${idx}`}
                      href={rec.href}
                      onClick={() => {
                        fetch("/api/feedback", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            type: "search_click",
                            query: query.trim(),
                            title: rec.title,
                          }),
                        }).catch(() => { });
                        setIsOpen(false);
                        if (onSelectResult) onSelectResult();
                      }}
                      className="flex items-center gap-3 p-3 hover:bg-purple-600/15 transition-colors"
                    >
                      <div className="w-10 h-14 rounded-lg overflow-hidden bg-neutral-900 shrink-0 border border-purple-400/25">
                        {rec.poster ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={rec.poster}
                            alt={rec.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[9px] text-neutral-500">
                            {rec.mediaType}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-purple-500/25 text-purple-200 border border-purple-400/30 uppercase">
                            {rec.mediaType === "anime" ? "🎌 ANIME" : rec.mediaType === "tv" ? "📺 SERIES" : "🎬 MOVIE"}
                          </span>
                          <span className="text-[10px] text-neutral-400 font-semibold">
                            {rec.year}
                          </span>
                          {rec.rating > 0 && (
                            <span className="text-[10px] font-bold text-amber-300 flex items-center gap-0.5">
                              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                              {rec.rating}
                            </span>
                          )}
                        </div>
                        <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                          {rec.title}
                        </h4>
                        <p className="text-[10px] text-purple-300 font-medium truncate mt-0.5">
                          {rec.reason}
                        </p>
                      </div>

                      <span className="shrink-0 text-[10px] font-bold text-purple-300 px-2 py-1 rounded-lg bg-purple-500/15 border border-purple-500/30">
                        Pick #{idx + 1}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {results.length === 0 && recommendations.length === 0 && !isLoading && (
              <div className="p-6 text-center">
                <p className="text-xs text-neutral-400">No instant matches found for &quot;{query}&quot;.</p>
                <Link
                  href={`/search?q=${encodeURIComponent(query)}`}
                  onClick={() => {
                    setIsOpen(false);
                    if (onSelectResult) onSelectResult();
                  }}
                  className="mt-3 inline-block px-4 py-1.5 rounded-xl bg-purple-600/20 text-purple-300 border border-purple-500/30 text-xs font-bold hover:bg-purple-600 hover:text-white transition-all"
                >
                  Search Deep Worldwide Database
                </Link>
              </div>
            )}

            {results.map((item, idx) => {
              const isSelected = selectedIndex === idx;
              const voteKey = `${item.type}:${item.title.toLowerCase()}`;
              const currentVote = votedTitles[voteKey];
              return (
                <Link
                  key={`${item.id}-${idx}`}
                  href={item.href}
                  onClick={() => {
                    fetch("/api/feedback", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        type: "search_click",
                        query: query.trim(),
                        title: item.title,
                        mediaType: item.type,
                      }),
                    }).catch(() => { });
                    setIsOpen(false);
                    if (onSelectResult) onSelectResult();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center gap-3.5 p-3 transition-colors ${isSelected ? "bg-purple-600/20 text-white" : "hover:bg-white/5 text-neutral-200"
                    }`}
                >
                  {/* Poster Thumbnail */}
                  <div className="w-12 h-16 rounded-xl overflow-hidden bg-neutral-900 shrink-0 border border-white/10 relative">
                    {item.posterImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.posterImage}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-neutral-600">
                        {item.type}
                      </div>
                    )}
                  </div>

                  {/* Metadata & Title */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {item.type === "anime" ? (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40">
                          🎌 ANIME
                        </span>
                      ) : item.type === "tv" ? (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                          📺 SERIES
                        </span>
                      ) : (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          🎬 MOVIE
                        </span>
                      )}
                      <span className="text-[10px] text-neutral-400 font-semibold">
                        {item.year}
                      </span>
                      {item.rating > 0 && (
                        <span className="text-[10px] font-bold text-amber-300 flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                          {item.rating}
                        </span>
                      )}
                    </div>

                    <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                      {item.title}
                    </h4>

                    {item.originalTitle && (
                      <p className="text-[10px] text-neutral-400 truncate italic">
                        {item.originalTitle}
                      </p>
                    )}

                    {item.overview && (
                      <p className="text-[11px] text-neutral-400 line-clamp-1 mt-0.5">
                        {item.overview}
                      </p>
                    )}
                  </div>

                  {/* Thumbs Feedback + Direct Watch Indicator */}
                  <div className="shrink-0 flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Thumbs up ${item.title}`}
                      onClick={(e) => sendResultFeedback(e, item.title, "up", item.type)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        currentVote === "up"
                          ? "bg-emerald-500/25 border-emerald-400/50 text-emerald-300"
                          : "bg-white/5 border-white/10 text-neutral-400 hover:text-emerald-300 hover:border-emerald-400/40"
                      }`}
                    >
                      <ThumbsUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Thumbs down ${item.title}`}
                      onClick={(e) => sendResultFeedback(e, item.title, "down", item.type)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        currentVote === "down"
                          ? "bg-rose-500/25 border-rose-400/50 text-rose-300"
                          : "bg-white/5 border-white/10 text-neutral-400 hover:text-rose-300 hover:border-rose-400/40"
                      }`}
                    >
                      <ThumbsDown className="w-3 h-3" />
                    </button>
                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-[11px] font-bold text-purple-300 group-hover:bg-purple-600 group-hover:text-white transition-all">
                      <Play className="w-3 h-3 fill-current" />
                      <span className="hidden sm:inline">Watch Free</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Bottom Full Search Link */}
          {query.trim().length >= 2 && (
            <div className="p-2.5 bg-neutral-900/90 border-t border-white/10 text-center">
              <Link
                href={`/search?q=${encodeURIComponent(query.trim())}`}
                onClick={() => {
                  setIsOpen(false);
                  if (onSelectResult) onSelectResult();
                }}
                className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-purple-600/30 border border-white/10 text-xs font-bold text-purple-300 hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <span>View all full results in Search Console</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
