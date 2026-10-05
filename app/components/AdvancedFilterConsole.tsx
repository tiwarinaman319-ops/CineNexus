"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Filter, 
  Search, 
  RotateCcw, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  Check, 
  SlidersHorizontal,
  Calendar,
  Star,
  Film,
  Volume2
} from "lucide-react";

const ALL_GENRES = [
  "Action", "Adventure", "Cars", "Comedy", "Cyberpunk", "Dementia", "Demons", "Drama", 
  "Ecchi", "Fantasy", "Game", "Harem", "Historical", "Horror", "Isekai", "Josei", 
  "Kids", "Magic", "Martial Arts", "Mecha", "Military", "Music", "Mystery", "Parody", 
  "Police", "Psychological", "Romance", "Samurai", "School", "Sci-Fi", "Seinen", 
  "Shoujo", "Shoujo Ai", "Shounen", "Shounen Ai", "Slice of Life", "Space", "Sports", 
  "Super Power", "Supernatural", "Thriller", "Vampire"
];

interface AdvancedFilterProps {
  initialKeyword?: string;
  initialType?: string;
  initialStatus?: string;
  initialRated?: string;
  initialScore?: string;
  initialLanguage?: string;
  initialSort?: string;
  initialGenres?: string[];
  targetPath?: string; // defaults to "/browse" or "/search"
  onFilterChange?: (filters: any) => void;
  collapsible?: boolean;
  defaultExpanded?: boolean;
}

export default function AdvancedFilterConsole({
  initialKeyword = "",
  initialType = "All",
  initialStatus = "All",
  initialRated = "All",
  initialScore = "All",
  initialLanguage = "All",
  initialSort = "Default",
  initialGenres = [],
  targetPath = "/browse",
  onFilterChange,
  collapsible = true,
  defaultExpanded = true
}: AdvancedFilterProps) {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // Filter states matching the reference design
  const [keyword, setKeyword] = useState(initialKeyword);
  const [type, setType] = useState(initialType);
  const [status, setStatus] = useState(initialStatus);
  const [rated, setRated] = useState(initialRated);
  const [score, setScore] = useState(initialScore);
  const [language, setLanguage] = useState(initialLanguage);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sort, setSort] = useState(initialSort);
  const [selectedGenres, setSelectedGenres] = useState<string[]>(initialGenres);

  const toggleGenre = (genre: string) => {
    setSelectedGenres(prev => 
      prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre]
    );
  };

  const handleReset = () => {
    setKeyword("");
    setType("All");
    setStatus("All");
    setRated("All");
    setScore("All");
    setLanguage("All");
    setStartDate("");
    setEndDate("");
    setSort("Default");
    setSelectedGenres([]);

    if (onFilterChange) {
      onFilterChange({
        keyword: "",
        type: "All",
        status: "All",
        rated: "All",
        score: "All",
        language: "All",
        sort: "Default",
        genres: []
      });
    }
  };

  const handleApply = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const filters = {
      keyword: keyword.trim(),
      type,
      status,
      rated,
      score,
      language,
      startDate,
      endDate,
      sort,
      genres: selectedGenres
    };

    if (onFilterChange) {
      onFilterChange(filters);
    } else {
      const params = new URLSearchParams();
      if (keyword.trim()) params.set("q", keyword.trim());
      if (type !== "All") params.set("type", type.toLowerCase());
      if (status !== "All") params.set("status", status.toLowerCase());
      if (score !== "All") params.set("score", score);
      if (sort !== "Default") params.set("sort", sort.toLowerCase());
      if (selectedGenres.length > 0) params.set("genres", selectedGenres.join(","));

      router.push(`${targetPath}?${params.toString()}`);
    }
  };

  const activeCount = [
    keyword ? 1 : 0,
    type !== "All" ? 1 : 0,
    status !== "All" ? 1 : 0,
    rated !== "All" ? 1 : 0,
    score !== "All" ? 1 : 0,
    language !== "All" ? 1 : 0,
    sort !== "Default" ? 1 : 0,
    selectedGenres.length
  ].reduce((a, b) => a + b, 0);

  return (
    <div className="w-full rounded-3xl bg-[#0f111a]/95 border border-white/10 p-6 md:p-8 backdrop-blur-2xl shadow-2xl mb-10 transition-all">
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              Advanced Filter Console
              {activeCount > 0 && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/40 font-bold">
                  {activeCount} Active
                </span>
              )}
            </h2>
            <p className="text-xs text-neutral-400">
              Parametric search across titles, air status, MPAA ratings, score thresholds, audio language &amp; 40+ genres.
            </p>
          </div>
        </div>

        {collapsible && (
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-neutral-300 transition-colors"
          >
            <span>{isExpanded ? "Collapse" : "Expand Filter"}</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}
      </div>

      {isExpanded && (
        <form onSubmit={handleApply} className="space-y-6">
          {/* Row 1: Primary Dropdowns & Keyword */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* Keyword */}
            <div className="lg:col-span-2">
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Keyword
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-neutral-500" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="e.g. dragon ball, dark, oppenheimer..."
                  className="w-full bg-[#171926] border border-white/10 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all font-medium"
                />
              </div>
            </div>

            {/* Type */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-[#171926] border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all"
              >
                <option value="All">All Types</option>
                <option value="Movie">Movie</option>
                <option value="TV">TV Series</option>
                <option value="Anime">Anime</option>
                <option value="OVA">OVA</option>
                <option value="ONA">ONA</option>
                <option value="Special">Special</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-[#171926] border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all"
              >
                <option value="All">All Statuses</option>
                <option value="Finished">Finished Airing</option>
                <option value="Currently Airing">Currently Airing</option>
                <option value="Not Yet Aired">Not Yet Aired</option>
              </select>
            </div>

            {/* Rated */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Rated
              </label>
              <select
                value={rated}
                onChange={(e) => setRated(e.target.value)}
                className="w-full bg-[#171926] border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all"
              >
                <option value="All">All Ratings</option>
                <option value="G">G - All Ages</option>
                <option value="PG">PG - Children</option>
                <option value="PG-13">PG-13 - Teens</option>
                <option value="R">R - 17+ (Violence/Profanity)</option>
              </select>
            </div>

            {/* Score */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Score
              </label>
              <select
                value={score}
                onChange={(e) => setScore(e.target.value)}
                className="w-full bg-[#171926] border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all"
              >
                <option value="All">All Scores</option>
                <option value="9">★ 9+ Masterpiece</option>
                <option value="8">★ 8+ Great</option>
                <option value="7">★ 7+ Good</option>
                <option value="6">★ 6+ Decent</option>
              </select>
            </div>
          </div>

          {/* Row 2: Date Filters, Language & Sort */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-white/5">
            {/* Language */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Language / Audio
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-[#171926] border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all"
              >
                <option value="All">All Audio</option>
                <option value="SUB">SUB (Original Audio + Subtitles)</option>
                <option value="DUB">DUB (English Dubbed)</option>
                <option value="SUB & DUB">SUB &amp; DUB (Dual Audio)</option>
              </select>
            </div>

            {/* Start Date / Era */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Start Date / Era
              </label>
              <input
                type="text"
                placeholder="dd-mm-yyyy or year (e.g. 2024)"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-[#171926] border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                End Date
              </label>
              <input
                type="text"
                placeholder="dd-mm-yyyy or year"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-[#171926] border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all"
              />
            </div>

            {/* Sort */}
            <div>
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider block mb-1.5">
                Sort Order
              </label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full bg-[#171926] border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all"
              >
                <option value="Default">Default (Trending)</option>
                <option value="Recently Added">Recently Added</option>
                <option value="Score">Score (Highest Rated)</option>
                <option value="Popularity">Popularity (Most Watched)</option>
                <option value="Name A-Z">Title (A to Z)</option>
              </select>
            </div>
          </div>

          {/* Row 3: Genres Matrix (40+ Toggleable Pills) */}
          <div className="pt-3 border-t border-white/5">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider flex items-center gap-2">
                <span>Genres Matrix</span>
                <span className="text-[10px] text-pink-400 font-semibold lowercase">
                  ({selectedGenres.length} selected)
                </span>
              </label>
              {selectedGenres.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedGenres([])}
                  className="text-[11px] text-neutral-400 hover:text-pink-400 transition-colors"
                >
                  Clear genres
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-hide">
              {ALL_GENRES.map((genre) => {
                const isSelected = selectedGenres.includes(genre);
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => toggleGenre(genre)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all border flex items-center gap-1 ${
                      isSelected
                        ? "bg-[#ffbade] text-black border-[#ffbade] font-bold shadow-[0_0_12px_rgba(255,186,222,0.4)]"
                        : "bg-[#171926] text-neutral-300 hover:text-white hover:bg-[#202334] border-white/5"
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    <span>{genre}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-neutral-400">
              <Sparkles className="w-4 h-4 text-pink-400" />
              <span>Instant multi-vector filtering across AniList &amp; TMDB catalogs</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white font-bold text-xs transition-colors flex items-center gap-1.5 border border-white/5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                type="submit"
                className="px-8 py-3 rounded-2xl bg-[#ffbade] hover:bg-[#ffa7d3] text-black font-black text-xs transition-all shadow-[0_0_25px_rgba(255,186,222,0.4)] hover:scale-105"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
