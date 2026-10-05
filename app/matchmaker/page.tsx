"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  SlidersHorizontal, 
  Zap, 
  Flame, 
  Heart, 
  Skull, 
  Brain, 
  Crown, 
  ShieldAlert, 
  Users, 
  Sparkles, 
  RotateCcw, 
  CheckCircle2, 
  Tv, 
  Film, 
  Globe, 
  Play, 
  Star, 
  Loader2, 
  ChevronRight,
  TrendingUp
} from "lucide-react";
import Link from "next/link";

interface MatchResult {
  id: string | number;
  title: string;
  category: "hollywood" | "bollywood" | "kdrama" | "series" | "animation";
  coverImage: string;
  bannerImage: string | null;
  releaseYear: number | string;
  rating: number;
  description: string;
  matchScore: number;
  topMatchedTropes: string[];
  attributes: {
    pacing: number;
    action: number;
    romance: number;
    tone: number;
    intellect: number;
    chosenOne: number;
    antiHero: number;
    foundFamily: number;
  };
  genres: string[];
}

interface PresetPersona {
  name: string;
  tagline: string;
  icon: any;
  color: string;
  values: {
    pacing: number;
    action: number;
    romance: number;
    tone: number;
    intellect: number;
    chosenOne: number;
    antiHero: number;
    foundFamily: number;
  };
}

const PRESET_PERSONAS: PresetPersona[] = [
  {
    name: "Mass Adrenaline Spectacle",
    tagline: "Breakneck pacing, roaring stunts, zero chosen-one clichés",
    icon: Flame,
    color: "from-amber-500 to-rose-600",
    values: { pacing: 95, action: 98, romance: 20, tone: 55, intellect: 50, chosenOne: 0, antiHero: 40, foundFamily: 95 }
  },
  {
    name: "Heisenberg Grimdark",
    tagline: "Ruthless anti-heroes, moral degradation & high-stakes chess",
    icon: Skull,
    color: "from-emerald-500 to-neutral-700",
    values: { pacing: 75, action: 60, romance: 10, tone: 95, intellect: 95, chosenOne: 0, antiHero: 100, foundFamily: 30 }
  },
  {
    name: "Mind-Bending 4D Paradox",
    tagline: "Time loops, cerebral mysteries, cosmic quantum dread",
    icon: Brain,
    color: "from-indigo-500 to-purple-600",
    values: { pacing: 65, action: 40, romance: 30, tone: 90, intellect: 100, chosenOne: 0, antiHero: 60, foundFamily: 30 }
  },
  {
    name: "Epic Dynasty Bloodbath",
    tagline: "Court betrayals, royal massacres & dragons",
    icon: Crown,
    color: "from-rose-500 to-amber-600",
    values: { pacing: 85, action: 88, romance: 45, tone: 90, intellect: 85, chosenOne: 30, antiHero: 85, foundFamily: 60 }
  },
  {
    name: "Forbidden K-Romance",
    tagline: "Tearful border crossings, enemies-to-lovers & loyalty",
    icon: Heart,
    color: "from-pink-500 to-rose-400",
    values: { pacing: 65, action: 40, romance: 100, tone: 35, intellect: 50, chosenOne: 0, antiHero: 20, foundFamily: 90 }
  }
];

export default function MatchmakerPage() {
  // Sliders state
  const [pacing, setPacing] = useState(80);
  const [action, setAction] = useState(90);
  const [romance, setRomance] = useState(15);
  const [tone, setTone] = useState(70);
  const [intellect, setIntellect] = useState(75);
  const [chosenOne, setChosenOne] = useState(0); // 0% Chosen One trope
  const [antiHero, setAntiHero] = useState(80);
  const [foundFamily, setFoundFamily] = useState(75);

  const [categoryFilter, setCategoryFilter] = useState("all");
  const [results, setResults] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const fetchMatches = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/matchmaker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pacing,
          action,
          romance,
          tone,
          intellect,
          chosenOne,
          antiHero,
          foundFamily,
          categoryFilter
        })
      });

      const data = await res.json();
      if (data.success && data.results) {
        setResults(data.results);
      }
    } catch (err) {
      console.error("Matchmaker fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [pacing, action, romance, tone, intellect, chosenOne, antiHero, foundFamily, categoryFilter]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const applyPreset = (preset: PresetPersona) => {
    setActivePreset(preset.name);
    setPacing(preset.values.pacing);
    setAction(preset.values.action);
    setRomance(preset.values.romance);
    setTone(preset.values.tone);
    setIntellect(preset.values.intellect);
    setChosenOne(preset.values.chosenOne);
    setAntiHero(preset.values.antiHero);
    setFoundFamily(preset.values.foundFamily);
  };

  const resetSliders = () => {
    setActivePreset(null);
    setPacing(50);
    setAction(50);
    setRomance(50);
    setTone(50);
    setIntellect(50);
    setChosenOne(50);
    setAntiHero(50);
    setFoundFamily(50);
  };

  return (
    <main className="min-h-screen bg-[#06070a] text-white p-6 md:p-10 pb-24 relative overflow-x-hidden flex flex-col">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-[20%] w-[55vw] h-[55vw] bg-purple-600/10 blur-[180px] rounded-full" />
        <div className="absolute bottom-[20%] right-[10%] w-[45vw] h-[45vw] bg-indigo-600/10 blur-[180px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto w-full relative z-10 flex-1 flex flex-col">
        
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold mb-3 shadow-[0_0_20px_rgba(168,85,247,0.15)]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-purple-400" />
              Core Capability 4 • Algorithmic Trope & Pacing Matchmaker
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white">
              Mathematical <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">Trope Matrix.</span>
            </h1>
            <p className="text-neutral-400 text-xs md:text-sm mt-1 max-w-2xl leading-relaxed">
              Ditch generic genres. Dial in exact percentages for Pacing, Romance, Action, and anti-hero morality across TMDB global cinema and web series.
            </p>
          </div>

          <button
            onClick={resetSliders}
            className="self-start lg:self-auto flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-neutral-300 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Neutral (50%)
          </button>
        </div>

        {/* Quick Dial Presets */}
        <div className="mb-8">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-400 mb-2.5">
            Instant Persona Archetypes:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {PRESET_PERSONAS.map((preset) => {
              const isActive = activePreset === preset.name;
              return (
                <button
                  key={preset.name}
                  onClick={() => applyPreset(preset)}
                  className={`p-3 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between ${
                    isActive 
                      ? "bg-gradient-to-br from-purple-950/60 to-neutral-900 border-purple-500/60 shadow-lg shadow-purple-500/20 scale-[1.02]" 
                      : "bg-white/5 border-white/10 hover:border-white/20 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${preset.color} flex items-center justify-center text-white`}>
                      <preset.icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-bold text-white line-clamp-1">{preset.name}</span>
                  </div>
                  <p className="text-[10px] text-neutral-400 line-clamp-1">{preset.tagline}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <span className="text-xs font-bold text-neutral-400 mr-2">Region Filter:</span>
          {[
            { id: "all", label: "🌐 All Global Media" },
            { id: "american", label: "🇺🇸 American / Hollywood" },
            { id: "chinese", label: "🇨🇳 Chinese (C-Drama / Donghua)" },
            { id: "korean", label: "🇰🇷 South Korean (K-Drama)" },
            { id: "german", label: "🇩🇪 German (Cinema & Series)" },
            { id: "indian", label: "🇮🇳 Indian (Bollywood & Desi)" },
            { id: "spanish", label: "🇪🇸 Spanish Sagas" },
            { id: "animation", label: "🎨 Global Animation" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                categoryFilter === cat.id 
                  ? "bg-purple-600 text-white shadow-md shadow-purple-600/30" 
                  : "bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10 border border-white/5"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Sliders Workspace & Ranked Match Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Glassmorphic Sliders Panel */}
          <div className="lg:col-span-5 p-6 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-2xl shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-purple-300 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-purple-400" />
                Multi-Variable Weight Matrix
              </h3>
              <span className="text-[10px] text-neutral-400 font-mono">Weighted Distance</span>
            </div>

            {/* Slider 1: Pacing */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  Narrative Pacing
                </span>
                <span className="text-amber-400 font-black">{pacing}% {pacing >= 75 ? "(Breakneck)" : pacing <= 35 ? "(Slow-Burn)" : "(Balanced)"}</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={pacing}
                onChange={(e) => setPacing(Number(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-neutral-500">
                <span>0% Atmospheric Slow-Burn</span>
                <span>100% Non-Stop Adrenaline</span>
              </div>
            </div>

            {/* Slider 2: Action & Spectacle */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <Flame className="w-3.5 h-3.5 text-rose-400" />
                  Action & Stunts
                </span>
                <span className="text-rose-400 font-black">{action}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={action}
                onChange={(e) => setAction(Number(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
              <div className="flex justify-between text-[10px] text-neutral-500">
                <span>0% Dialogue / Drama</span>
                <span>100% IMAX Carnage</span>
              </div>
            </div>

            {/* Slider 3: Romance & Passion */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <Heart className="w-3.5 h-3.5 text-pink-400" />
                  Romance & Passion
                </span>
                <span className="text-pink-400 font-black">{romance}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={romance}
                onChange={(e) => setRomance(Number(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-pink-500"
              />
              <div className="flex justify-between text-[10px] text-neutral-500">
                <span>0% Zero Romance</span>
                <span>100% Epic Love Affair</span>
              </div>
            </div>

            {/* Slider 4: Dark vs Whimsical Tone */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <Skull className="w-3.5 h-3.5 text-red-400" />
                  Dark vs. Whimsical Tone
                </span>
                <span className="text-red-400 font-black">{tone}% {tone >= 75 ? "(Grimdark)" : tone <= 30 ? "(Whimsical)" : "(Balanced)"}</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={tone}
                onChange={(e) => setTone(Number(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-red-500"
              />
              <div className="flex justify-between text-[10px] text-neutral-500">
                <span>0% Whimsical / Warm</span>
                <span>100% Nihilistic / Brutal</span>
              </div>
            </div>

            {/* Slider 5: Mind-Bending Intellect */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <Brain className="w-3.5 h-3.5 text-cyan-400" />
                  Mind-Bending Complexity
                </span>
                <span className="text-cyan-400 font-black">{intellect}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={intellect}
                onChange={(e) => setIntellect(Number(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <div className="flex justify-between text-[10px] text-neutral-500">
                <span>0% Straightforward</span>
                <span>100% 4D Mind Games / Loops</span>
              </div>
            </div>

            {/* Slider 6: Chosen One Trope (Subverted vs Prophesied) */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <Crown className="w-3.5 h-3.5 text-purple-400" />
                  &ldquo;Chosen One&rdquo; Trope
                </span>
                <span className="text-purple-400 font-black">{chosenOne}% {chosenOne <= 20 ? "(Subverted / 0%)" : "(Savior)"}</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={chosenOne}
                onChange={(e) => setChosenOne(Number(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between text-[10px] text-neutral-500">
                <span>0% Anti-Chosen / Subverted</span>
                <span>100% Prophesied Messiah</span>
              </div>
            </div>

            {/* Slider 7: Anti-Hero Morality */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <ShieldAlert className="w-3.5 h-3.5 text-emerald-400" />
                  Anti-Hero Morality
                </span>
                <span className="text-emerald-400 font-black">{antiHero}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={antiHero}
                onChange={(e) => setAntiHero(Number(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-neutral-500">
                <span>0% Pure Paragon</span>
                <span>100% Morally Grey / Villain Protagonist</span>
              </div>
            </div>

            {/* Slider 8: Found Family */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5 text-neutral-300">
                  <Users className="w-3.5 h-3.5 text-blue-400" />
                  Found Family & Brotherhood
                </span>
                <span className="text-blue-400 font-black">{foundFamily}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={foundFamily}
                onChange={(e) => setFoundFamily(Number(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-neutral-500">
                <span>0% Lone Wolf</span>
                <span>100% Unbreakable Brotherhood</span>
              </div>
            </div>

          </div>

          {/* Results Feed */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">
                  Ranked Algorithmic Matches
                </h3>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold">
                  {results.length} Candidates Scored
                </span>
              </div>

              {loading && (
                <div className="flex items-center gap-1.5 text-xs text-purple-400">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Calculating Distance...
                </div>
              )}
            </div>

            <div className="space-y-4">
              {results.map((res, idx) => (
                <motion.div
                  key={res.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-5 rounded-3xl bg-neutral-900/80 border border-white/10 hover:border-purple-500/40 transition-all duration-300 backdrop-blur-xl shadow-xl flex flex-col sm:flex-row gap-5 items-start group"
                >
                  {/* Poster Thumbnail */}
                  <div className="w-24 sm:w-28 shrink-0 aspect-[2/3] rounded-2xl overflow-hidden bg-neutral-950 border border-white/10 relative shadow-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={res.coverImage} 
                      alt={res.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-1.5 right-1.5 flex items-center gap-0.5 bg-black/80 backdrop-blur-md px-1.5 py-0.5 rounded-md text-[10px] font-bold text-amber-300">
                      <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                      {res.rating}
                    </div>
                  </div>

                  {/* Details & Match Meter */}
                  <div className="flex-1 space-y-2.5">
                    
                    {/* Top Row: Category + Match Percentage */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-white/10 text-neutral-300">
                        {res.category} • {res.releaseYear}
                      </span>

                      {/* Percentage Badge */}
                      <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/40">
                        <TrendingUp className="w-3.5 h-3.5 text-purple-400" />
                        <span className="text-xs font-black text-white">
                          {res.matchScore}% Match
                        </span>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-lg md:text-xl font-black text-white group-hover:text-purple-300 transition-colors">
                        {res.title}
                      </h4>
                      <p className="text-xs text-neutral-400 line-clamp-2 mt-1 leading-relaxed">
                        {res.description}
                      </p>
                    </div>

                    {/* Matched Tropes Pills */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {res.topMatchedTropes.map((trope, tIdx) => (
                        <span key={tIdx} className="text-[10px] px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/20 font-semibold">
                          #{trope}
                        </span>
                      ))}
                    </div>

                    {/* Action Links */}
                    <div className="pt-2 flex items-center gap-3">
                      <Link
                        href={`/media/${res.id}`}
                        className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
                      >
                        <Play className="w-3 h-3 fill-white" />
                        Stream / Dossier
                      </Link>

                      <Link
                        href={`/scene-search?q=${encodeURIComponent(res.title)}`}
                        className="text-xs text-neutral-400 hover:text-white font-medium flex items-center gap-1 transition-colors"
                      >
                        Search Scenes →
                      </Link>
                    </div>

                  </div>
                </motion.div>
              ))}
            </div>

          </div>

        </div>

      </div>
    </main>
  );
}
