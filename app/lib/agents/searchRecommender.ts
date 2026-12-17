import { ParsedSearchIntent } from "./queryIntentParser";
import {
  COMPREHENSIVE_GLOBAL_CATALOG,
  GlobalMediaItem,
  searchGlobalMedia,
} from "@/app/lib/tmdb";
import { searchAnime } from "@/app/lib/anilist";
import { getSearchBoost } from "./learningLoop";
import { computeVectorSimilarity, expandQueryAliases } from "./fuzzyMatcher";

export interface RecommendationItem {
  id: string | number;
  title: string;
  mediaType: "movie" | "anime" | "tv";
  href: string;
  poster: string;
  year: number | string;
  rating: number;
  genres: string[];
  matchScore: number;
  reason: string;
}

interface CuratedSemanticEntry {
  id: string | number;
  title: string;
  mediaType: "movie" | "anime" | "tv";
  year: number;
  rating: number;
  poster: string;
  genres: string[];
  themes: string[];
  keywords: string[];
  tagline: string;
}

interface CandidateRecord {
  id: string | number;
  title: string;
  mediaType: "movie" | "anime" | "tv";
  href: string;
  poster: string;
  year: number | string;
  rating: number;
  genres: string[];
  themes: string[];
  keywords: string[];
  tagline?: string;
}

interface AniListCandidate {
  id: number;
  title?: { english?: string | null; romaji?: string | null };
  seasonYear?: number | null;
  startDate?: { year?: number | null };
  averageScore?: number | null;
  coverImage?: { extraLarge?: string | null; large?: string | null; medium?: string | null };
  genres?: string[];
  description?: string | null;
}

const FALLBACK_MOVIE_POSTER =
  "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=780&q=80";
const FALLBACK_ANIME_POSTER =
  "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=780&q=80";

const CURATED_SEMANTIC_INDEX: CuratedSemanticEntry[] = [
  // Movies
  {
    id: "dynamic-shutter-island",
    title: "Shutter Island",
    mediaType: "movie",
    year: 2010,
    rating: 8.2,
    poster: "https://image.tmdb.org/t/p/w780/nrmXQ0zcZUL8jFLrakWc90IR8z9.jpg",
    genres: ["Psychological", "Thriller", "Mystery", "Drama"],
    themes: ["unexpected ending", "plot twist", "mind-bending", "detective", "dark"],
    keywords: ["asylum", "delusion", "twist", "marshall", "island", "scorsese", "dicaprio"],
    tagline: "Shocking Plot Twist Ending",
  },
  {
    id: "dynamic-inception",
    title: "Inception",
    mediaType: "movie",
    year: 2010,
    rating: 8.8,
    poster: "https://image.tmdb.org/t/p/w780/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    genres: ["Sci-Fi", "Action", "Thriller", "Mystery"],
    themes: ["unexpected ending", "mind-bending", "heist", "plot twist"],
    keywords: ["dreams", "subconscious", "totem", "nolan", "heist", "ambiguous ending"],
    tagline: "Mind-Bending Dream Heist & Ambiguous Ending",
  },
  {
    id: "dynamic-memento",
    title: "Memento",
    mediaType: "movie",
    year: 2000,
    rating: 8.4,
    poster: "https://image.tmdb.org/t/p/w780/yuNs09hvpHVU1cBTCAk9zxsL2oW.jpg",
    genres: ["Psychological", "Mystery", "Thriller"],
    themes: ["unexpected ending", "plot twist", "revenge", "mind-bending", "dark"],
    keywords: ["amnesia", "nonlinear", "polaroid", "nolan", "memory", "twist"],
    tagline: "Reverse-Chronology Plot Twist",
  },
  {
    id: "dynamic-fight-club",
    title: "Fight Club",
    mediaType: "movie",
    year: 1999,
    rating: 8.8,
    poster: "https://image.tmdb.org/t/p/w780/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
    genres: ["Psychological", "Drama", "Thriller"],
    themes: ["unexpected ending", "plot twist", "dark", "anti-hero", "mind-bending"],
    keywords: ["identity", "alter ego", "tyler durden", "fincher", "anarchy"],
    tagline: "Iconic Psychological Identity Twist",
  },
  {
    id: "dynamic-oldboy",
    title: "Oldboy",
    mediaType: "movie",
    year: 2003,
    rating: 8.4,
    poster: "https://image.tmdb.org/t/p/w780/pWDtjs568ZfOTMbURQBYuT4Qxka.jpg",
    genres: ["Thriller", "Mystery", "Action", "Drama"],
    themes: ["unexpected ending", "revenge", "plot twist", "dark", "psychological"],
    keywords: ["imprisonment", "korean", "vengeance", "corridor", "shocking"],
    tagline: "Devastating Revenge Twist",
  },
  {
    id: "dynamic-parasite",
    title: "Parasite",
    mediaType: "movie",
    year: 2019,
    rating: 8.5,
    poster: "https://image.tmdb.org/t/p/w780/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    genres: ["Thriller", "Drama", "Comedy", "Suspense"],
    themes: ["unexpected ending", "plot twist", "dark", "slow burn"],
    keywords: ["class", "korean", "bong joon ho", "basement", "satire"],
    tagline: "Genre-Bending Social Thriller Twist",
  },
  {
    id: "dynamic-se7en",
    title: "Se7en",
    mediaType: "movie",
    year: 1995,
    rating: 8.6,
    poster: "https://image.tmdb.org/t/p/w780/6yoghtyTpznpBik8EngEmJskVUO.jpg",
    genres: ["Crime", "Mystery", "Thriller", "Psychological"],
    themes: ["unexpected ending", "detective", "dark", "plot twist"],
    keywords: ["serial killer", "seven deadly sins", "fincher", "box", "noir"],
    tagline: "Unforgettable Dark Detective Finale",
  },
  {
    id: "dynamic-the-prestige",
    title: "The Prestige",
    mediaType: "movie",
    year: 2006,
    rating: 8.5,
    poster: "https://image.tmdb.org/t/p/w780/bdN3gXuIZYaJP7ftKK2sU0nPtEA.jpg",
    genres: ["Mystery", "Thriller", "Sci-Fi", "Drama"],
    themes: ["unexpected ending", "plot twist", "revenge", "mind-bending", "dark"],
    keywords: ["magicians", "rivalry", "illusion", "nolan", "twin", "clone"],
    tagline: "Masterclass Double-Twist Ending",
  },
  {
    id: "dynamic-gone-girl",
    title: "Gone Girl",
    mediaType: "movie",
    year: 2014,
    rating: 8.1,
    poster: "https://image.tmdb.org/t/p/w780/lv5xShV6a4aO3vL2bT0D9wO2wS1.jpg",
    genres: ["Mystery", "Thriller", "Psychological", "Drama"],
    themes: ["unexpected ending", "plot twist", "dark", "anti-hero"],
    keywords: ["disappearance", "marriage", "manipulation", "fincher", "diary"],
    tagline: "Chilling Mid-Film & Final Twist",
  },
  {
    id: "dynamic-andhadhun",
    title: "Andhadhun",
    mediaType: "movie",
    year: 2018,
    rating: 8.2,
    poster: "https://image.tmdb.org/t/p/w780/dy3K6hNvwE05siGgiLCRHmk186P.jpg",
    genres: ["Thriller", "Crime", "Mystery", "Comedy"],
    themes: ["unexpected ending", "plot twist", "dark", "fast paced"],
    keywords: ["indian", "bollywood", "pianist", "blind", "murder", "ambiguous"],
    tagline: "Razor-Sharp Indian Black-Comedy Twist",
  },
  {
    id: "dynamic-drishyam",
    title: "Drishyam",
    mediaType: "movie",
    year: 2015,
    rating: 8.2,
    poster: "https://image.tmdb.org/t/p/w780/3P5rC3X6bR7f2oV8qQ5xH3m7J7U.jpg",
    genres: ["Crime", "Drama", "Thriller", "Mystery", "Suspense"],
    themes: ["unexpected ending", "plot twist", "detective", "underdog"],
    keywords: ["indian", "alibi", "cover-up", "family", "interrogation"],
    tagline: "Brilliant Alibi & Final Reveal",
  },
  {
    id: "dynamic-tumbbad",
    title: "Tumbbad",
    mediaType: "movie",
    year: 2018,
    rating: 8.2,
    poster: "https://image.tmdb.org/t/p/w780/6xM9kX2aQ5wR8N3sU5zN3oJ5aB1.jpg",
    genres: ["Horror", "Fantasy", "Mystery", "Drama"],
    themes: ["dark", "unexpected ending", "slow burn", "anti-hero"],
    keywords: ["indian", "folklore", "greed", "curse", "mythology", "hastara"],
    tagline: "Atmospheric Folk-Horror Moral Twist",
  },
  {
    id: "dynamic-kahaani",
    title: "Kahaani",
    mediaType: "movie",
    year: 2012,
    rating: 8.1,
    poster: "https://image.tmdb.org/t/p/w780/8F6H9X7zG3yB9kK3M6oZ1qC1w2A.jpg",
    genres: ["Mystery", "Thriller", "Suspense"],
    themes: ["unexpected ending", "plot twist", "revenge", "detective"],
    keywords: ["indian", "kolkata", "missing husband", "durga puja", "vidya balan"],
    tagline: "Jaw-Dropping Climax Reveal",
  },

  // Anime
  {
    id: 1535,
    title: "Death Note",
    mediaType: "anime",
    year: 2006,
    rating: 8.6,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx1535-lawCwhzhi96X.jpg",
    genres: ["Psychological", "Thriller", "Mystery", "Drama"],
    themes: ["detective", "dark", "anti-hero", "unexpected ending", "mind-bending"],
    keywords: ["light yagami", "shinigami", "cat and mouse", "kira", "genius"],
    tagline: "Cat-and-Mouse Psychological Thriller",
  },
  {
    id: 9253,
    title: "Steins;Gate",
    mediaType: "anime",
    year: 2011,
    rating: 9.0,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx9253-7pdcYYMdmQxT.jpg",
    genres: ["Sci-Fi", "Thriller", "Psychological", "Drama"],
    themes: ["time loop", "unexpected ending", "plot twist", "mind-bending"],
    keywords: ["time travel", "okabe", "cern", "d-mail", "worldline"],
    tagline: "Time-Loop Sci-Fi With Mind-Bending Twists",
  },
  {
    id: 19,
    title: "Monster",
    mediaType: "anime",
    year: 2004,
    rating: 8.9,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx19-gtmcVEQjyQ7A.jpg",
    genres: ["Psychological", "Mystery", "Thriller", "Crime", "Drama"],
    themes: ["detective", "dark", "slow burn", "unexpected ending"],
    keywords: ["johan liebert", "tenma", "germany", "serial killer", "philosophy"],
    tagline: "Masterpiece Dark Psychological Mystery",
  },
  {
    id: 1575,
    title: "Code Geass: Lelouch of the Rebellion",
    mediaType: "anime",
    year: 2006,
    rating: 8.7,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx1575-Zsvn6600S2iS.jpg",
    genres: ["Action", "Drama", "Sci-Fi", "Thriller"],
    themes: ["unexpected ending", "anti-hero", "revenge", "plot twist"],
    keywords: ["lelouch", "zero requiem", "mecha", "strategy", "rebellion"],
    tagline: "Legendary Zero Requiem Twist Ending",
  },
  {
    id: 16498,
    title: "Attack on Titan",
    mediaType: "anime",
    year: 2013,
    rating: 8.8,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx16498-73IhOXpJZiMF.jpg",
    genres: ["Action", "Drama", "Fantasy", "Mystery", "Thriller"],
    themes: ["unexpected ending", "plot twist", "survival", "dark", "revenge"],
    keywords: ["eren", "titans", "walls", "basement", "freedom", "war"],
    tagline: "Relentless Plot Twists & Survival Mystery",
  },
  {
    id: 437,
    title: "Perfect Blue",
    mediaType: "anime",
    year: 1998,
    rating: 8.5,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx437-9w4Y0R0409Q0.jpg",
    genres: ["Psychological", "Thriller", "Horror", "Drama"],
    themes: ["unexpected ending", "plot twist", "mind-bending", "dark"],
    keywords: ["satoshi kon", "idol", "reality", "hallucination", "stalker"],
    tagline: "Shattering Reality & Psychological Twist",
  },
  {
    id: 13601,
    title: "Psycho-Pass",
    mediaType: "anime",
    year: 2012,
    rating: 8.3,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx13601-i1t1jN8qQ082.jpg",
    genres: ["Sci-Fi", "Psychological", "Thriller", "Crime", "Action"],
    themes: ["detective", "dark", "anti-hero", "plot twist"],
    keywords: ["sibyl system", "cyberpunk", "kogami", "makishima", "dystopia"],
    tagline: "Cyberpunk Detective & Dystopian Twist",
  },
  {
    id: 21234,
    title: "Erased",
    mediaType: "anime",
    year: 2016,
    rating: 8.2,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx21234-v2P5jZ5uB3sZ.jpg",
    genres: ["Mystery", "Psychological", "Thriller", "Drama"],
    themes: ["time loop", "detective", "unexpected ending", "suspense"],
    keywords: ["revival", "childhood", "kidnapping", "satoru", "mystery"],
    tagline: "Time-Travel Murder Mystery & Twist",
  },

  // Prestige TV Series
  {
    id: "dynamic-dark",
    title: "Dark",
    mediaType: "tv",
    year: 2017,
    rating: 8.8,
    poster: "https://image.tmdb.org/t/p/w780/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
    genres: ["Sci-Fi", "Mystery", "Thriller", "Drama"],
    themes: ["time loop", "unexpected ending", "mind-bending", "dark", "plot twist"],
    keywords: ["german", "winden", "time travel", "paradox", "cave", "cycle"],
    tagline: "Labyrinthine Time-Loop Mystery",
  },
  {
    id: "dynamic-breaking-bad",
    title: "Breaking Bad",
    mediaType: "tv",
    year: 2008,
    rating: 9.5,
    poster: "https://image.tmdb.org/t/p/w780/ggFHVNu6YYI5L9pCfOacjizRGt.jpg",
    genres: ["Crime", "Drama", "Thriller"],
    themes: ["anti-hero", "dark", "slow burn", "unexpected ending"],
    keywords: ["walter white", "heisenberg", "cartel", "chemistry", "transformation"],
    tagline: "Unmatched Anti-Hero Crime Descent",
  },
  {
    id: "dynamic-mr-robot",
    title: "Mr. Robot",
    mediaType: "tv",
    year: 2015,
    rating: 8.5,
    poster: "https://image.tmdb.org/t/p/w780/oKIBhzZzDX07SoE2bOLhq2EE8rf.jpg",
    genres: ["Psychological", "Thriller", "Crime", "Drama"],
    themes: ["unexpected ending", "plot twist", "mind-bending", "dark", "anti-hero"],
    keywords: ["hacker", "elliot", "fsociety", "dissociation", "cyber"],
    tagline: "Mind-Bending Psychological Hacker Twist",
  },
  // Sci-Fi Movies
  {
    id: "dynamic-interstellar",
    title: "Interstellar",
    mediaType: "movie",
    year: 2014,
    rating: 8.7,
    poster: "https://image.tmdb.org/t/p/w780/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    genres: ["Sci-Fi", "Drama", "Adventure"],
    themes: ["time loop", "mind-bending", "unexpected ending", "slow burn"],
    keywords: ["black hole", "space", "wormhole", "nolan", "relativity", "tesseract"],
    tagline: "Epic Space-Time Odyssey & Emotional Twist",
  },
  {
    id: "dynamic-blade-runner-2049",
    title: "Blade Runner 2049",
    mediaType: "movie",
    year: 2017,
    rating: 8.0,
    poster: "https://image.tmdb.org/t/p/w780/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg",
    genres: ["Sci-Fi", "Drama", "Mystery", "Thriller"],
    themes: ["detective", "dark", "unexpected ending", "slow burn"],
    keywords: ["replicant", "cyberpunk", "villeneuve", "memory", "neon", "ai"],
    tagline: "Visually Stunning Cyberpunk Sci-Fi Mystery",
  },
  {
    id: "dynamic-the-matrix",
    title: "The Matrix",
    mediaType: "movie",
    year: 1999,
    rating: 8.7,
    poster: "https://image.tmdb.org/t/p/w780/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
    genres: ["Sci-Fi", "Action"],
    themes: ["mind-bending", "plot twist", "underdog"],
    keywords: ["simulation", "neo", "red pill", "cyberpunk", "virtual reality"],
    tagline: "Genre-Defining Simulation Sci-Fi Action",
  },
  {
    id: "dynamic-arrival",
    title: "Arrival",
    mediaType: "movie",
    year: 2016,
    rating: 7.9,
    poster: "https://image.tmdb.org/t/p/w780/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg",
    genres: ["Sci-Fi", "Drama", "Mystery"],
    themes: ["unexpected ending", "plot twist", "mind-bending", "time loop"],
    keywords: ["aliens", "linguistics", "villeneuve", "time perception", "first contact"],
    tagline: "Brilliant Linguistic Time-Perception Twist",
  },
  {
    id: "dynamic-ex-machina",
    title: "Ex Machina",
    mediaType: "movie",
    year: 2014,
    rating: 7.7,
    poster: "https://image.tmdb.org/t/p/w780/dmJW8IAKHKxFNiUnoDR7JfsK7Rp.jpg",
    genres: ["Sci-Fi", "Thriller", "Drama", "Psychological"],
    themes: ["unexpected ending", "plot twist", "dark", "mind-bending"],
    keywords: ["ai", "turing test", "robot", "ava", "consciousness", "manipulation"],
    tagline: "Chilling AI Turing-Test Psychological Twist",
  },
  {
    id: "dynamic-edge-of-tomorrow",
    title: "Edge of Tomorrow",
    mediaType: "movie",
    year: 2014,
    rating: 7.9,
    poster: "https://image.tmdb.org/t/p/w780/xjw5trHV7M21Q1uZ7jT0b7x1c1l.jpg",
    genres: ["Sci-Fi", "Action"],
    themes: ["time loop", "fast paced", "survival"],
    keywords: ["alien invasion", "time reset", "exo-suit", "tom cruise"],
    tagline: "High-Octane Sci-Fi Time-Loop Action",
  },
  // Romance Anime
  {
    id: 21519,
    title: "Your Name.",
    mediaType: "anime",
    year: 2016,
    rating: 8.8,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx21519-X390k6vA0y6U.jpg",
    genres: ["Romance", "Drama", "Fantasy"],
    themes: ["unexpected ending", "plot twist", "time loop"],
    keywords: ["body swap", "comet", "makoto shinkai", "mitsuha", "taki", "emotional"],
    tagline: "Breathtaking Time-Crossed Romance",
  },
  {
    id: 101921,
    title: "Kaguya-sama: Love Is War",
    mediaType: "anime",
    year: 2019,
    rating: 8.6,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx101921-V3vD6d2l2X7J.jpg",
    genres: ["Romance", "Comedy", "Psychological"],
    themes: ["fast paced"],
    keywords: ["student council", "mind games", "romcom", "confession", "school"],
    tagline: "Witty Psychological Rom-Com",
  },
  {
    id: 124080,
    title: "Horimiya",
    mediaType: "anime",
    year: 2021,
    rating: 8.2,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx124080-h8EHMBRP1o1i.jpg",
    genres: ["Romance", "Comedy", "Drama"],
    themes: ["slow burn"],
    keywords: ["high school", "slice of life", "wholesome", "couple", "sweet"],
    tagline: "Wholesome & Modern High-School Romance",
  },
  {
    id: 20954,
    title: "A Silent Voice",
    mediaType: "anime",
    year: 2016,
    rating: 8.9,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx20954-UMb6Kl7T83gD.jpg",
    genres: ["Romance", "Drama"],
    themes: ["slow burn"],
    keywords: ["redemption", "deaf", "bullying", "kyoani", "emotional", "healing"],
    tagline: "Deeply Moving Drama & Redemption",
  },
  {
    id: 4224,
    title: "Toradora!",
    mediaType: "anime",
    year: 2008,
    rating: 8.1,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx4224-3k87W3V6s34m.jpg",
    genres: ["Romance", "Comedy", "Drama"],
    themes: ["slow burn"],
    keywords: ["taiga", "ryuuji", "tsundere", "romcom", "school", "classic"],
    tagline: "Beloved Classic School Rom-Com",
  },
  {
    id: 105334,
    title: "Fruits Basket",
    mediaType: "anime",
    year: 2019,
    rating: 8.6,
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx105334-103h1H8vA5n8.jpg",
    genres: ["Romance", "Drama", "Fantasy"],
    themes: ["slow burn", "dark"],
    keywords: ["zodiac", "curse", "tohru", "healing", "family", "emotional"],
    tagline: "Heartfelt Romantic Fantasy Drama",
  },
];

function normalizeKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function buildCatalogLookup(): Map<string, GlobalMediaItem> {
  const map = new Map<string, GlobalMediaItem>();
  for (const item of COMPREHENSIVE_GLOBAL_CATALOG) {
    const key = normalizeKey(item.title);
    if (!map.has(key)) {
      map.set(key, item);
    }
  }
  return map;
}

function inferThemesFromCatalog(item: GlobalMediaItem): string[] {
  const blob = `${item.overview} ${(item.tropes || []).join(" ")} ${item.tone || ""} ${item.pacing || ""}`.toLowerCase();
  const themes: string[] = [];

  if (/\btwist\b|\bunexpected\b|\bmind-?bending\b|\bshocking\b|\bmind\b/.test(blob)) {
    themes.push("unexpected ending", "plot twist", "mind-bending");
  }
  if (/\btime\s*loop\b|\btime\s*travel\b|\btimeline\b|\bparadox\b/.test(blob)) {
    themes.push("time loop");
  }
  if (/\brevenge\b|\bvengeance\b/.test(blob)) themes.push("revenge");
  if (/\bsurvival\b|\bsurvive\b/.test(blob)) themes.push("survival");
  if (/\bdetective\b|\binvestigat\b|\bmurder\b/.test(blob)) themes.push("detective");
  if (/\bdark\b|\bgritty\b|\bnoir\b/.test(blob)) themes.push("dark");
  if (/\bheist\b/.test(blob)) themes.push("heist");
  if (/\banti-?hero\b/.test(blob)) themes.push("anti-hero");
  if (/\bunderdog\b/.test(blob)) themes.push("underdog");
  if (/\bfast-?paced\b|\bintense\b|\badrenaline\b/.test(blob)) themes.push("fast paced");
  if (/\bslow-?burn\b/.test(blob)) themes.push("slow burn");
  if (/\bfeel-?good\b|\bwholesome\b|\buplifting\b|\bheartwarming\b|\bcomedy\b|\bcozy\b/.test(blob)) {
    themes.push("feel-good");
  }
  if (/\bemotional\b|\btearjerker\b|\bheartbreaking\b|\btragic\b|\bsad\b/.test(blob)) {
    themes.push("emotional");
  }
  if (/\bnostalgic\b|\bchildhood\b|\bclassic\b/.test(blob)) {
    themes.push("nostalgic");
  }

  return Array.from(new Set(themes));
}

function scoreCandidate(
  candidate: CandidateRecord,
  intent: ParsedSearchIntent
): { score: number; matchedGenres: string[]; matchedThemes: string[] } {
  let score = 0;

  // 1. Media type alignment
  if (intent.mediaTypes.length > 0) {
    if (intent.mediaTypes.includes(candidate.mediaType)) {
      score += 80;
    } else {
      score -= 200;
    }
  }

  // 2. Genre overlap
  const candidateGenresLower = new Set(candidate.genres.map((g) => g.toLowerCase()));
  const matchedGenres: string[] = [];
  for (const genre of intent.genres) {
    if (candidateGenresLower.has(genre.toLowerCase())) {
      matchedGenres.push(genre);
      score += 50;
    }
  }
  if (intent.genres.length > 0 && matchedGenres.length === 0) {
    score -= 120;
  }

  // 3. Theme overlap
  const candidateThemesLower = new Set(candidate.themes.map((t) => t.toLowerCase()));
  const matchedThemes: string[] = [];
  for (const theme of intent.themes) {
    if (candidateThemesLower.has(theme.toLowerCase())) {
      matchedThemes.push(theme);
      score += 28;
    } else if (
      theme === "unexpected ending" &&
      (candidateThemesLower.has("plot twist") || candidateThemesLower.has("mind-bending"))
    ) {
      matchedThemes.push("plot twist");
      score += 24;
    }
  }

  // 4. Keyword overlap + vector similarity for misspelled titles
  const searchBlob = `${candidate.title} ${candidate.genres.join(" ")} ${candidate.themes.join(" ")} ${candidate.keywords.join(" ")}`.toLowerCase();
  for (const kw of intent.keywords) {
    if (kw.length >= 2 && searchBlob.includes(kw)) {
      score += 12;
    }
  }

  const titleQuery = intent.cleanSearchTerm || intent.rawQuery;
  const titleSimilarity = computeVectorSimilarity(titleQuery, candidate.title);
  if (titleSimilarity >= 0.45) {
    score += titleSimilarity * 130;
  }

  // 5. Rating quality + learning loop boost
  score += (candidate.rating || 7.5) * 2.5;
  score += getSearchBoost(intent.rawQuery, candidate.title, candidate.genres);

  return { score, matchedGenres, matchedThemes };
}

function buildMatchReason(
  candidate: CandidateRecord,
  matchedGenres: string[],
  matchedThemes: string[]
): string {
  const genrePart =
    matchedGenres.length > 0
      ? matchedGenres.slice(0, 2).join(" ")
      : candidate.genres.slice(0, 2).join(" ");

  if (candidate.tagline) {
    return genrePart ? `${genrePart} • ${candidate.tagline}` : candidate.tagline;
  }

  if (matchedThemes.length > 0) {
    const formattedThemes = matchedThemes
      .slice(0, 2)
      .map((t) => t.replace(/\b\w/g, (c) => c.toUpperCase()))
      .join(" & ");
    return genrePart ? `${genrePart} • ${formattedThemes}` : formattedThemes;
  }

  return genrePart ? `${genrePart} Pick` : "Curated Semantic Match";
}

function selectBalancedRecommendations(
  scored: Array<{
    item: RecommendationItem;
    isRequestedType: boolean;
    hasGenreMatch: boolean;
  }>,
  intent: ParsedSearchIntent
): RecommendationItem[] {
  const targetCount = intent.requestedCount;
  if (targetCount <= 0 || scored.length === 0) return [];

  // Strictly enforce requested mediaTypes when specified (never mix TV/Anime into "movies" or vice versa)
  const typeFiltered =
    intent.mediaTypes.length > 0
      ? scored.filter((s) => s.isRequestedType)
      : scored;

  // Strongly prefer candidates that actually match requested genres when genres were specified
  const genreMatched =
    intent.genres.length > 0
      ? typeFiltered.filter((s) => s.hasGenreMatch)
      : typeFiltered;

  const eligible = genreMatched.length > 0 ? genreMatched : typeFiltered;
  if (eligible.length === 0) return [];

  const requestedTypes = intent.mediaTypes;
  if (requestedTypes.length <= 1) {
    return eligible.slice(0, targetCount).map((entry) => entry.item);
  }

  // Multiple media types requested (e.g. "movies or animes"): round-robin for balanced mix
  const buckets = new Map<"movie" | "anime" | "tv", RecommendationItem[]>();
  for (const type of requestedTypes) {
    buckets.set(type, []);
  }
  const leftovers: RecommendationItem[] = [];

  for (const entry of eligible) {
    const bucket = buckets.get(entry.item.mediaType);
    if (bucket) {
      bucket.push(entry.item);
    } else {
      leftovers.push(entry.item);
    }
  }

  const picked: RecommendationItem[] = [];
  const pickedKeys = new Set<string>();

  let addedInRound = true;
  while (picked.length < targetCount && addedInRound) {
    addedInRound = false;
    for (const type of requestedTypes) {
      if (picked.length >= targetCount) break;
      const bucket = buckets.get(type);
      if (bucket && bucket.length > 0) {
        const nextItem = bucket.shift()!;
        const key = normalizeKey(nextItem.title);
        if (!pickedKeys.has(key)) {
          pickedKeys.add(key);
          picked.push(nextItem);
          addedInRound = true;
        }
      }
    }
  }

  if (picked.length < targetCount) {
    for (const item of leftovers) {
      if (picked.length >= targetCount) break;
      const key = normalizeKey(item.title);
      if (!pickedKeys.has(key)) {
        pickedKeys.add(key);
        picked.push(item);
      }
    }
  }

  return picked;
}

/**
 * Search Recommender Agent:
 * Combines a curated semantic index with CineNexus global catalog and live AniList/TMDB
 * search results to return exact-count, type-balanced recommendations with match reasons.
 */
export async function runSearchRecommender(
  intent: ParsedSearchIntent
): Promise<RecommendationItem[]> {
  const catalogByTitle = buildCatalogLookup();
  const candidatesByKey = new Map<string, CandidateRecord>();

  // 1. Seed from curated semantic index (enriched with real catalog IDs when present)
  for (const entry of CURATED_SEMANTIC_INDEX) {
    const key = normalizeKey(entry.title);
    const catalogMatch = catalogByTitle.get(key);
    const id = catalogMatch ? catalogMatch.id : entry.id;
    const href =
      entry.mediaType === "anime" ? `/anime/${id}` : `/media/${id}`;

    candidatesByKey.set(key, {
      id,
      title: entry.title,
      mediaType: entry.mediaType,
      href,
      poster: catalogMatch?.posterImage || entry.poster,
      year: catalogMatch?.releaseYear || entry.year,
      rating: catalogMatch?.rating || entry.rating,
      genres: Array.from(new Set([...entry.genres, ...(catalogMatch?.genres || [])])),
      themes: entry.themes,
      keywords: entry.keywords,
      tagline: entry.tagline,
    });
  }

  // 2. Add full global catalog items
  for (const item of COMPREHENSIVE_GLOBAL_CATALOG) {
    const key = normalizeKey(item.title);
    if (candidatesByKey.has(key)) continue;

    const mediaType: "movie" | "tv" = item.mediaType === "tv" ? "tv" : "movie";
    candidatesByKey.set(key, {
      id: item.id,
      title: item.title,
      mediaType,
      href: `/media/${item.id}`,
      poster: item.posterImage || item.backdropImage || FALLBACK_MOVIE_POSTER,
      year: item.releaseYear,
      rating: item.rating || 8.0,
      genres: item.genres || [],
      themes: inferThemesFromCatalog(item),
      keywords: [
        ...(item.tropes || []).map((t) => t.toLowerCase()),
        item.countryName.toLowerCase(),
        item.overview.toLowerCase(),
      ],
    });
  }

  // 3. Supplement with live AniList + Global search matching intent
  const rawLiveQuery =
    intent.cleanSearchTerm ||
    [...intent.genres, ...intent.themes].slice(0, 3).join(" ");
  const expandedAliases = expandQueryAliases(rawLiveQuery);
  const liveQuery = expandedAliases[1] || expandedAliases[0] || rawLiveQuery;

  if (liveQuery.trim().length >= 2) {
    const wantAnime =
      intent.mediaTypes.length === 0 || intent.mediaTypes.includes("anime");
    const wantGlobal =
      intent.mediaTypes.length === 0 ||
      intent.mediaTypes.includes("movie") ||
      intent.mediaTypes.includes("tv");

    const [liveAnime, liveGlobal] = await Promise.all([
      wantAnime ? searchAnime(liveQuery).catch(() => []) : Promise.resolve([]),
      wantGlobal
        ? searchGlobalMedia(liveQuery).catch(() => [])
        : Promise.resolve([]),
    ]);

    if (Array.isArray(liveAnime)) {
      for (const raw of (liveAnime as AniListCandidate[]).slice(0, 12)) {
        const title = raw.title?.english || raw.title?.romaji;
        if (!title) continue;
        const key = normalizeKey(title);
        if (candidatesByKey.has(key)) continue;

        const cleanDesc = raw.description
          ? raw.description.replace(/<[^>]*>/g, " ").toLowerCase()
          : "";
        candidatesByKey.set(key, {
          id: raw.id,
          title,
          mediaType: "anime",
          href: `/anime/${raw.id}`,
          poster:
            raw.coverImage?.extraLarge ||
            raw.coverImage?.large ||
            raw.coverImage?.medium ||
            FALLBACK_ANIME_POSTER,
          year: raw.seasonYear || raw.startDate?.year || "Anime",
          rating: raw.averageScore
            ? Number((raw.averageScore / 10).toFixed(1))
            : 8.0,
          genres: raw.genres || ["Anime"],
          themes: cleanDesc.includes("twist") ? ["unexpected ending", "plot twist"] : [],
          keywords: [cleanDesc],
        });
      }
    }

    if (Array.isArray(liveGlobal)) {
      for (const raw of (liveGlobal as GlobalMediaItem[]).slice(0, 12)) {
        if (!raw.title) continue;
        const key = normalizeKey(raw.title);
        if (candidatesByKey.has(key)) continue;

        const mediaType: "movie" | "tv" = raw.mediaType === "tv" ? "tv" : "movie";
        candidatesByKey.set(key, {
          id: raw.id,
          title: raw.title,
          mediaType,
          href: `/media/${raw.id}`,
          poster: raw.posterImage || raw.backdropImage || FALLBACK_MOVIE_POSTER,
          year: raw.releaseYear || "2024",
          rating: raw.rating || 8.0,
          genres: raw.genres || [],
          themes: inferThemesFromCatalog(raw),
          keywords: [raw.overview?.toLowerCase() || ""],
        });
      }
    }
  }

  // 4. Score every candidate
  const scored: Array<{
    item: RecommendationItem;
    isRequestedType: boolean;
    hasGenreMatch: boolean;
  }> = [];
  for (const candidate of candidatesByKey.values()) {
    const { score, matchedGenres, matchedThemes } = scoreCandidate(candidate, intent);
    const isRequestedType =
      intent.mediaTypes.length === 0 ||
      intent.mediaTypes.includes(candidate.mediaType);
    const hasGenreMatch =
      intent.genres.length === 0 || matchedGenres.length > 0;

    scored.push({
      isRequestedType,
      hasGenreMatch,
      item: {
        id: candidate.id,
        title: candidate.title,
        mediaType: candidate.mediaType,
        href: candidate.href,
        poster: candidate.poster,
        year: candidate.year,
        rating: candidate.rating,
        genres: candidate.genres.slice(0, 4),
        matchScore: Math.round(score * 10) / 10,
        reason: buildMatchReason(candidate, matchedGenres, matchedThemes),
      },
    });
  }

  scored.sort((a, b) => b.item.matchScore - a.item.matchScore);

  return selectBalancedRecommendations(scored, intent);
}
