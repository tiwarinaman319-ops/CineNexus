"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
} from "lucide-react";

const CORE_GENRES = [
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Thriller",
];

const REGION_OPTIONS = [
  { value: "all", label: "All Regions" },
  { value: "american", label: "Hollywood / US" },
  { value: "indian", label: "India / Bollywood" },
  { value: "korean", label: "South Korea" },
  { value: "chinese", label: "China / Donghua" },
  { value: "japanese", label: "Japan / Anime" },
  { value: "german", label: "Germany" },
  { value: "spanish", label: "Spain & Europe" },
];

export interface FilterValues {
  keyword: string;
  type: string;
  region: string;
  score: string;
  sort: string;
  genres: string[];
}

interface AdvancedFilterProps {
  initialKeyword?: string;
  initialType?: string;
  initialRegion?: string;
  initialScore?: string;
  initialSort?: string;
  initialGenres?: string[];
  targetPath?: string;
  onFilterChange?: (filters: FilterValues) => void;
  collapsible?: boolean;
  defaultExpanded?: boolean;
}

export default function AdvancedFilterConsole({
  initialKeyword = "",
  initialType = "All",
  initialRegion = "all",
  initialScore = "All",
  initialSort = "Default",
  initialGenres = [],
  targetPath = "/browse",
  onFilterChange,
  collapsible = true,
  defaultExpanded = true,
}: AdvancedFilterProps) {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const [keyword, setKeyword] = useState(initialKeyword);
  const [type, setType] = useState(initialType);
  const [region, setRegion] = useState(initialRegion);
  const [score, setScore] = useState(initialScore);
  const [sort, setSort] = useState(initialSort);
  const [selectedGenres, setSelectedGenres] = useState<string[]>(initialGenres);

  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleReset = () => {
    setKeyword("");
    setType("All");
    setRegion("all");
    setScore("All");
    setSort("Default");
    setSelectedGenres([]);

    if (onFilterChange) {
      onFilterChange({
        keyword: "",
        type: "All",
        region: "all",
        score: "All",
        sort: "Default",
        genres: [],
      });
    } else {
      router.push(targetPath);
    }
  };

  const handleApply = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const filters: FilterValues = {
      keyword: keyword.trim(),
      type,
      region,
      score,
      sort,
      genres: selectedGenres,
    };

    if (onFilterChange) {
      onFilterChange(filters);
    } else {
      const params = new URLSearchParams();
      if (filters.keyword) params.set("q", filters.keyword);
      if (type !== "All") params.set("type", type.toLowerCase());
      if (region !== "all") params.set("region", region);
      if (score !== "All") params.set("score", score);
      if (sort !== "Default") params.set("sort", sort.toLowerCase());
      if (selectedGenres.length > 0) params.set("genres", selectedGenres.join(","));

      const qs = params.toString();
      router.push(qs ? `${targetPath}?${qs}` : targetPath);
    }
  };

  const activeCount = [
    keyword ? 1 : 0,
    type !== "All" ? 1 : 0,
    region !== "all" ? 1 : 0,
    score !== "All" ? 1 : 0,
    sort !== "Default" ? 1 : 0,
    selectedGenres.length,
  ].reduce((a, b) => a + b, 0);

  return (
    <div className="w-full rounded-3xl bg-[#0f111a]/95 border border-white/10 p-5 md:p-7 backdrop-blur-2xl shadow-2xl mb-8 transition-all">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => collapsible && setIsExpanded(!isExpanded)}
          className="flex items-center gap-3 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm md:text-base font-black text-white flex items-center gap-2">
              <span>Filter Catalog</span>
              {activeCount > 0 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/25 text-purple-200 border border-purple-500/40">
                  {activeCount} active
                </span>
              )}
            </h2>
            <p className="text-xs text-neutral-400">
              Narrow down by title, format, region, minimum rating, and genres.
            </p>
          </div>
        </button>

        {collapsible && (
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-neutral-300 flex items-center gap-1.5"
          >
            <span>{isExpanded ? "Hide" : "Show"}</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}
      </div>

      {isExpanded && (
        <form onSubmit={handleApply} className="mt-5 pt-5 border-t border-white/10 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {/* Keyword */}
            <div className="sm:col-span-2 lg:col-span-1">
              <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
                Keyword
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Title, actor, theme..."
                  className="w-full min-h-[42px] bg-[#171926] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            {/* Format */}
            <div>
              <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
                Format
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full min-h-[42px] bg-[#171926] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="All">All Formats</option>
                <option value="Movie">Movies</option>
                <option value="TV">TV Series</option>
              </select>
            </div>

            {/* Region */}
            <div>
              <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
                Region
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full min-h-[42px] bg-[#171926] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                {REGION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Rating */}
            <div>
              <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
                Min Rating
              </label>
              <select
                value={score}
                onChange={(e) => setScore(e.target.value)}
                className="w-full min-h-[42px] bg-[#171926] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="All">Any Rating</option>
                <option value="7.0">7.0+ Good</option>
                <option value="8.0">8.0+ Great</option>
                <option value="8.5">8.5+ Acclaimed</option>
                <option value="9.0">9.0+ Masterpiece</option>
              </select>
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">
                Sort By
              </label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full min-h-[42px] bg-[#171926] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="Default">Default</option>
                <option value="Score">Highest Rated</option>
                <option value="Recently Added">Newest First</option>
                <option value="Name A-Z">Title A–Z</option>
              </select>
            </div>
          </div>

          {/* Clean Genre Pills */}
          <div>
            <label className="block text-[11px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
              Genres
            </label>
            <div className="flex flex-wrap gap-2">
              {CORE_GENRES.map((genre) => {
                const active = selectedGenres.includes(genre);
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => toggleGenre(genre)}
                    className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold border transition-all ${
                      active
                        ? "bg-purple-600 text-white border-purple-400 shadow-sm shadow-purple-600/30"
                        : "bg-white/5 text-neutral-300 border-white/10 hover:bg-white/10"
                    }`}
                  >
                    {genre}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-neutral-300 flex items-center gap-2 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold shadow-lg shadow-purple-600/25 transition-all"
            >
              Apply Filters
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
