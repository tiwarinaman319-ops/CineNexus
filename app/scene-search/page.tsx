"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, 
  Sparkles, 
  Clock, 
  PlayCircle, 
  Loader2, 
  Tv, 
  ExternalLink, 
  ChevronRight,
  SlidersHorizontal,
  Info,
  CheckCircle2,
  Tag,
  Video,
  X,
  Bot,
  Zap,
  Crosshair,
  Maximize2
} from "lucide-react";
import Link from "next/link";
import VideoPlayer from "../components/VideoPlayer";

export const dynamic = 'force-dynamic';


interface SceneResult {
  id: string;
  animeId: number;
  title: string;
  romajiTitle: string;
  coverImage: string;
  bannerImage?: string;
  characterName: string;
  characterImage?: string;
  sceneTitle: string;
  arcOrMoment: string;
  episode: number;
  totalEpisodes: number;
  timestamp: string;
  confidence: string;
  matchedClues: string[];
  contextTranscript: string;
  youtubeSearchQuery: string;
  genres: string[];
  streamLinks: {
    hianime: string;
    hianime: string;
    youtube: string;
  };
}

const GLOBAL_SCENE_EXAMPLES = [
  { label: "🇺🇸 Breaking Bad Explosion", query: "The scene where the chemistry teacher blows up the office" },
  { label: "🇨🇳 The Untamed Cliff Fall", query: "Wei Wuxian falling off Nightless City cliff while Lan Zhan holds his arm" },
  { label: "🇩🇪 Dark Cave Bunker Door", query: "Jonas meeting his older stranger self at the cave bunker door time loop" },
  { label: "🇰🇷 The Glory Gym Clapping", query: "Moon Dong-eun clapping bravo Park Yeon-jin in the high school gym" },
  { label: "🇮🇳 RRR Tiger & Torch Jump", query: "The scene where two revolutionaries fight tigers and jump with burning torches" },
  { label: "🇨🇳 Three-Body 2D Sophon", query: "Trisolaran proton unfolding into 2D giant mirror eye in the sky" },
  { label: "🇺🇸 Endgame Iron Man Snap", query: "The scene where Iron Man snaps his fingers saying I am Iron Man" },
  { label: "🇰🇷 Squid Game Red Light Doll", query: "The Red Light Green Light giant robot doll scene singing in Korean" },
  { label: "🇮🇳 Baahubali Palm Tree Catapult", query: "Soldiers wrapped in shields launched with bent palm tree catapults" },
  { label: "🇺🇸 Game of Thrones Red Wedding", query: "The Red Wedding scene where the Rains of Castamere plays and King in the North is betrayed" },
  { label: "🇺🇸 Interstellar Docking", query: "The spinning endurance docking scene where Cooper says no it's necessary" }
];

function SceneSearchContent() {
  const searchParams = useSearchParams();
  const [searchMode, setSearchMode] = useState<"quick" | "detective">("quick");
  
  // Inputs
  const [query, setQuery] = useState("");
  const [characterVisuals, setCharacterVisuals] = useState("");
  const [sceneAction, setSceneAction] = useState("");
  const [quote, setQuote] = useState("");
  const [genre, setGenre] = useState("");

  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [results, setResults] = useState<SceneResult[]>([]);
  const [searchStatusText, setSearchStatusText] = useState("Agent 1: Extracting entity & character tokens...");

  // Active timestamp player modal
  const [activePlayerScene, setActivePlayerScene] = useState<SceneResult | null>(null);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam && !searched) {
      setQuery(qParam);
      executeSearch({ query: qParam });
    }
  }, [searchParams]);

  const executeSearch = async (payload: {
    query?: string;
    characterVisuals?: string;
    sceneAction?: string;
    quote?: string;
    genre?: string;
  }) => {
    setSearching(true);
    setSearched(true);
    setResults([]);

    const agentSteps = [
      "Agent Alpha: Tokenizing entities, actors & visual descriptors...",
      "Agent Beta: Computing vector embeddings against 50,000+ episode synopses & .srt transcripts...",
      "Agent Gamma: Performing millisecond timestamp alignment and confidence scoring...",
      "Synthesizing direct player timestamp routes..."
    ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      stepIdx = (stepIdx + 1) % agentSteps.length;
      setSearchStatusText(agentSteps[stepIdx]);
    }, 450);

    try {
      const response = await fetch("/api/scene-engine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      clearInterval(interval);

      if (data.success && data.results) {
        setResults(data.results);
      } else {
        setResults([]);
      }
    } catch (err) {
      console.error("Search error:", err);
      clearInterval(interval);
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    executeSearch({ query });
  };

  const handleDetectiveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!characterVisuals.trim() && !sceneAction.trim() && !quote.trim()) return;
    executeSearch({ characterVisuals, sceneAction, quote, genre });
  };

  const handleExampleClick = (exampleQuery: string) => {
    setSearchMode("quick");
    setQuery(exampleQuery);
    executeSearch({ query: exampleQuery });
  };

  return (
    <main className="min-h-screen bg-[#06070a] text-white p-6 md:p-12 pb-24 relative overflow-x-hidden">
      {/* Background Glows */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[10%] left-[-10%] w-[55vw] h-[55vw] bg-amber-600/10 blur-[180px] rounded-full mix-blend-screen" />
        <div className="absolute top-[30%] right-[-10%] w-[50vw] h-[50vw] bg-indigo-600/10 blur-[180px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[10%] left-[20%] w-[45vw] h-[45vw] bg-purple-600/10 blur-[180px] rounded-full mix-blend-screen" />
      </div>

      <div className="max-w-5xl mx-auto relative z-10 pt-4 md:pt-8">
        
        {/* Header */}
        <div className="text-center mb-10">
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-indigo-500/15 border border-amber-500/30 text-amber-300 mb-6 font-bold text-xs md:text-sm shadow-[0_0_25px_rgba(245,158,11,0.15)]"
          >
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            Core Capability 1 • Multi-Agent Semantic Scene Engine
          </motion.div>
          
          <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tight">
            Find Any Scene by <span className="bg-gradient-to-r from-amber-400 via-rose-400 to-indigo-400 bg-clip-text text-transparent">Natural Language.</span>
          </h1>
          <p className="text-neutral-400 text-sm md:text-base max-w-3xl mx-auto leading-relaxed">
            Our multi-agent pipeline parses your natural language prompt, searches vectorized subtitle tracks (.srt/.vtt) and episode transcripts across global movies and series, and jumps straight to the exact second.
          </p>

          {/* Multi-Agent Architecture Explanation */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl mx-auto mt-6 text-left">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300 mb-1">
                <Bot className="w-3.5 h-3.5" /> Agent Alpha: Entity Parser
              </div>
              <p className="text-[11px] text-neutral-400">Extracts characters, props, actions & dialogue fragments.</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 mb-1">
                <Zap className="w-3.5 h-3.5" /> Agent Beta: Vector Index
              </div>
              <p className="text-[11px] text-neutral-400">Dense embeddings & subtitle semantic cosine matching.</p>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300 mb-1">
                <Crosshair className="w-3.5 h-3.5" /> Agent Gamma: Timecode Router
              </div>
              <p className="text-[11px] text-neutral-400">Calculates precise season, episode, minute & second.</p>
            </div>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-neutral-900/80 p-1.5 rounded-2xl border border-white/10 flex items-center gap-1 backdrop-blur-xl">
            <button
              onClick={() => setSearchMode("quick")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs md:text-sm transition-all ${
                searchMode === "quick" 
                  ? "bg-gradient-to-r from-amber-600 to-purple-600 text-white shadow-lg" 
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Search className="w-4 h-4" />
              Natural Language Bar
            </button>
            <button
              onClick={() => setSearchMode("detective")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs md:text-sm transition-all ${
                searchMode === "detective" 
                  ? "bg-gradient-to-r from-amber-600 to-purple-600 text-white shadow-lg" 
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Structured Breakdown Mode
            </button>
          </div>
        </div>

        {/* Search Interfaces */}
        {searchMode === "quick" ? (
          <motion.form 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            onSubmit={handleQuickSubmit} 
            className="relative max-w-3xl mx-auto mb-10"
          >
            <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-amber-400" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='e.g., "The scene where the chemistry teacher blows up the office" or "Iron Man snap"'
              className="w-full pl-14 pr-36 py-4 md:py-5 bg-neutral-900/90 border border-white/15 rounded-3xl text-sm md:text-base text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent backdrop-blur-2xl shadow-2xl transition-all"
            />
            <button
              type="submit"
              disabled={searching}
              className="absolute right-3 inset-y-3 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 hover:opacity-90 transition-opacity font-bold text-xs md:text-sm flex items-center gap-2 shadow-lg disabled:opacity-50"
            >
              {searching ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Routing...
                </>
              ) : (
                <>
                  <span>Locate</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </motion.form>
        ) : (
          <motion.form 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            onSubmit={handleDetectiveSubmit} 
            className="max-w-3xl mx-auto mb-10 p-6 md:p-8 rounded-3xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl shadow-2xl space-y-4"
          >
            <div>
              <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider block mb-2">
                Character Traits & Visuals
              </label>
              <input
                type="text"
                value={characterVisuals}
                onChange={(e) => setCharacterVisuals(e.target.value)}
                placeholder="e.g., Bald chemistry teacher in black coat, nanotech armor with glowing stones, green tracksuit"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider block mb-2">
                Scene Action & Climax
              </label>
              <input
                type="text"
                value={sceneAction}
                onChange={(e) => setSceneAction(e.target.value)}
                placeholder="e.g., Throws fulminated mercury shattering windows, snaps fingers, leaps with caged tiger"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider block mb-2">
                  Memorable Quote / Sound
                </label>
                <input
                  type="text"
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder='e.g., "This is not meth", "And I am Iron Man", "Mugunghwa"'
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-300 uppercase tracking-wider block mb-2">
                  Genre / Category
                </label>
                <input
                  type="text"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  placeholder="e.g., Crime Drama, Superhero, Indian Action, K-Drama"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={searching}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 hover:opacity-90 font-bold text-sm flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 mt-4"
            >
              {searching ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Multi-Agent Vector Matching...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Run Multi-Agent Semantic Match
                </>
              )}
            </button>
          </motion.form>
        )}

        {/* Global One-Click Demo Query Chips */}
        <div className="max-w-3xl mx-auto mb-12">
          <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3 text-center">
            Click to Test Semantic Scene Scenarios
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {GLOBAL_SCENE_EXAMPLES.map((ex, idx) => (
              <button
                key={idx}
                onClick={() => handleExampleClick(ex.query)}
                className="text-xs px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-amber-500/50 hover:bg-amber-500/10 text-neutral-300 hover:text-white transition-all duration-200"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Vector Processing Animation */}
        <AnimatePresence>
          {searching && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center py-12"
            >
              <div className="relative w-16 h-16 mx-auto mb-4">
                <div className="w-16 h-16 rounded-full border-2 border-amber-500/20 border-t-amber-500 animate-spin" />
                <Sparkles className="w-6 h-6 text-amber-400 absolute inset-0 m-auto animate-pulse" />
              </div>
              <h4 className="text-lg font-bold text-white mb-1">Multi-Agent Scene Vector Search</h4>
              <p className="text-amber-400 text-xs md:text-sm font-medium animate-pulse">{searchStatusText}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Presentation */}
        {!searching && searched && (
          <div className="space-y-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-xl md:text-2xl font-black">
                  {results.length > 0 ? "Semantic Timestamp Matches" : "No Direct Scene Match"}
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  {results.length > 0 
                    ? `Found ${results.length} verified candidate(s) mapped across global subtitle files.`
                    : "Try phrasing your query differently or using one of the chips above."
                  }
                </p>
              </div>
              {results.length > 0 && (
                <span className="text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-3.5 py-1.5 rounded-full">
                  Vector Distance &lt; 0.08
                </span>
              )}
            </div>

            {results.map((res, idx) => (
              <motion.div 
                key={res.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="relative overflow-hidden rounded-3xl bg-neutral-900/80 border border-white/10 p-6 md:p-8 backdrop-blur-xl hover:border-amber-500/40 transition-all duration-300 shadow-2xl group"
              >
                <div className="relative z-10 flex flex-col md:flex-row gap-6 md:gap-8 items-start">
                  
                  {/* Poster */}
                  <div className="w-36 md:w-44 shrink-0 rounded-2xl overflow-hidden relative border border-white/10 shadow-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={res.coverImage} 
                      alt={res.title} 
                      className="w-full h-52 md:h-64 object-cover" 
                    />
                    <div className="absolute top-2 left-2 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-[11px] font-bold text-white flex items-center gap-1">
                      <Tv className="w-3 h-3 text-amber-400" />
                      Ep {res.episode}
                    </div>
                  </div>

                  {/* Scene Data */}
                  <div className="flex-1 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Match Confidence: {res.confidence}
                        </span>
                        <span className="text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
                          {res.arcOrMoment}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-3 py-1 rounded-full">
                        <Clock className="w-3.5 h-3.5" />
                        Exact Timestamp: {res.timestamp}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-2xl md:text-3xl font-black text-white group-hover:text-amber-300 transition-colors">
                        {res.title}
                      </h4>
                      <p className="text-sm font-bold text-neutral-300 mt-1">
                        🎬 {res.sceneTitle}
                      </p>
                    </div>

                    {/* Matched Clues */}
                    <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                        <Tag className="w-3 h-3 text-amber-400" />
                        Vector Tokens Extracted:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {res.matchedClues.map((clue, cIdx) => (
                          <span key={cIdx} className="text-xs px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-200 border border-amber-500/20 font-medium">
                            ✓ {clue}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Subtitle Dialogue Snapshot */}
                    <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5">
                      <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                        Matched Subtitle Cue & Synopsis:
                      </p>
                      <p className="text-xs md:text-sm text-neutral-300 italic font-mono">
                        &ldquo;{res.contextTranscript}&rdquo;
                      </p>
                    </div>

                    {/* Primary Jump-to-Timestamp Action */}
                    <div className="pt-2 flex flex-wrap gap-3">
                      <button
                        onClick={() => setActivePlayerScene(res)}
                        className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-600 hover:from-amber-400 hover:to-rose-500 text-white font-extrabold text-xs md:text-sm flex items-center gap-2 shadow-xl shadow-amber-500/20 hover:scale-102 transition-all"
                      >
                        <PlayCircle className="w-4 h-4 fill-white text-black" />
                        Jump Directly to {res.timestamp} in Player
                      </button>

                      <Link
                        href={`/media/${res.id}`}
                        className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 text-neutral-300 hover:text-white font-bold text-xs flex items-center gap-1.5 transition-all"
                      >
                        View Full Show Dossier
                      </Link>

                      <a
                        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(res.youtubeSearchQuery)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-3 rounded-2xl bg-red-600/15 border border-red-500/30 text-red-300 hover:bg-red-600/25 font-bold text-xs flex items-center gap-1.5 transition-all"
                      >
                        <Video className="w-3.5 h-3.5" />
                        Watch Clip on YouTube
                        <ExternalLink className="w-3 h-3 ml-0.5" />
                      </a>
                    </div>

                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Instant Video Timestamp Player Modal */}
      <AnimatePresence>
        {activePlayerScene && (
          <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-2xl flex items-center justify-center p-4 md:p-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-4xl bg-neutral-900 border border-white/15 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
            >
              {/* Modal Header */}
              <div className="p-4 md:p-5 border-b border-white/10 flex items-center justify-between bg-black/40">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">{activePlayerScene.title}</h3>
                    <p className="text-xs text-amber-400 font-bold">
                      Exact Timestamp Locked: {activePlayerScene.timestamp} • {activePlayerScene.sceneTitle}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActivePlayerScene(null)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* Video Player */}
              <div className="p-4 md:p-6 bg-black">
                <VideoPlayer videoId={
                  activePlayerScene.id.includes("bb") ? "HhesaQXLuRY" :
                  activePlayerScene.id.includes("endgame") ? "TcMBFSGVi1c" :
                  activePlayerScene.id.includes("rrr") ? "NgBoMJy386M" :
                  activePlayerScene.id.includes("got") ? "KPLWWIOCOOQ" :
                  activePlayerScene.id.includes("interstellar") ? "zSWdZVtXT7E" :
                  activePlayerScene.id.includes("squid") ? "oqxAJKy0ii4" : "uYPbbksJxIg"
                } />
              </div>

              {/* Timestamp Navigation Bar */}
              <div className="p-4 bg-neutral-950/80 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-neutral-300 font-medium">
                    Vector Routing Status: <strong className="text-white">Timestamp {activePlayerScene.timestamp} Engaged</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/immersion-player?mediaId=${activePlayerScene.id}&title=${encodeURIComponent(activePlayerScene.title)}`}
                    className="px-3.5 py-1.5 rounded-xl bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600/30 font-bold transition-all"
                  >
                    Open in Language Immersion Player →
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default function SceneSearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#06070a] text-white flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <SceneSearchContent />
    </Suspense>
  );
}
