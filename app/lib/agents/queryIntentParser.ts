import { normalizeMisspelledQuery } from "./fuzzyMatcher";

export interface ParsedSearchIntent {
  rawQuery: string;
  correctedQuery?: string;
  isRecommendation: boolean;
  requestedCount: number;
  mediaTypes: ("movie" | "anime" | "tv")[];
  genres: string[];
  themes: string[];
  keywords: string[];
  cleanSearchTerm: string;
}

const DEFAULT_COUNT = 5;
const MIN_COUNT = 1;
const MAX_COUNT = 15;

const RECOMMENDATION_PATTERNS: RegExp[] = [
  /\brecommend(?:ations?|ing|s)?\b/i,
  /\bsuggest(?:ions?|ing|s)?\b/i,
  /\btop\b/i,
  /\bbest\b/i,
  /\bsimilar\s+to\b/i,
  /\blike\b/i,
  /\b(?:movies?|films?|animes?|series|shows?|k-?dramas?)\s+with\b/i,
  /\bgive\s+me\b/i,
  /\bfind\s+me\b/i,
  /\blooking\s+for\b/i,
];

const NUMBER_WORDS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
};

const MEDIA_TYPE_RULES: Array<{
  type: "movie" | "anime" | "tv";
  patterns: RegExp[];
}> = [
  {
    type: "movie",
    patterns: [/\bmovies?\b/i, /\bfilms?\b/i, /\bcinema\b/i, /\bflicks?\b/i],
  },
  {
    type: "anime",
    patterns: [/\banimes?\b/i, /\bdonghua\b/i, /\bcartoons?\b/i, /\bisekai\b/i, /\bshonen\b/i, /\bseinen\b/i],
  },
  {
    type: "tv",
    patterns: [
      /\bweb\s+series\b/i,
      /\bk-?dramas?\b/i,
      /\bc-?dramas?\b/i,
      /\btv\s+shows?\b/i,
      /\bsitcoms?\b/i,
      /\bmini-?series\b/i,
      /\blimited\s+series\b/i,
      /\btv\b/i,
      /\bseries\b/i,
      /\bshows?\b/i,
    ],
  },
];

const GENRE_RULES: Array<{ label: string; patterns: RegExp[] }> = [
  { label: "Psychological", patterns: [/\bpsychological\b/i, /\bcerebral\b/i] },
  { label: "Thriller", patterns: [/\bthrillers?\b/i, /\bgripping\b/i] },
  { label: "Mystery", patterns: [/\bmyster(?:y|ies)\b/i, /\bwhodunit\b/i] },
  { label: "Sci-Fi", patterns: [/\bsci[\s-]?fi\b/i, /\bscience\s+fiction\b/i, /\bcyberpunk\b/i, /\bdystopian\b/i] },
  { label: "Horror", patterns: [/\bhorror\b/i, /\bscary\b/i, /\bspooky\b/i] },
  { label: "Action", patterns: [/\baction\b/i, /\bfights?\b/i, /\bcombat\b/i] },
  { label: "Drama", patterns: [/\bdramas?\b/i, /\bemotional\b/i] },
  { label: "Romance", patterns: [/\bromance\b/i, /\bromantic\b/i, /\brom-?com\b/i, /\blove\s+story\b/i] },
  { label: "Comedy", patterns: [/\bcomed(?:y|ies)\b/i, /\bfunny\b/i, /\bhilarious\b/i, /\bsitcoms?\b/i, /\brom-?com\b/i] },
  { label: "Fantasy", patterns: [/\bfantasy\b/i, /\bisekai\b/i, /\bmagic(?:al)?\b/i] },
  { label: "Crime", patterns: [/\bcrime\b/i, /\bgangster\b/i, /\bmafia\b/i] },
  { label: "Adventure", patterns: [/\badventure\b/i] },
  { label: "Suspense", patterns: [/\bsuspense(?:ful)?\b/i, /\btense\b/i] },
  { label: "Supernatural", patterns: [/\bsupernatural\b/i, /\bghosts?\b/i, /\bparanormal\b/i] },
  { label: "Sports", patterns: [/\bsports?\b/i] },
  { label: "Slice of Life", patterns: [/\bslice[\s-]+of[\s-]+life\b/i, /\bcozy\b/i, /\bchill\b/i] },
  { label: "Family", patterns: [/\bfamily\b/i, /\bwholesome\b/i, /\bkids?\b/i] },
  { label: "Historical", patterns: [/\bhistorical\b/i, /\bperiod\b/i, /\bwar\b/i] },
];

const THEME_RULES: Array<{ label: string; patterns: RegExp[] }> = [
  {
    label: "unexpected ending",
    patterns: [
      /\bunexpected\s+endings?\b/i,
      /\bplot\s+twists?\b/i,
      /\btwist\s+endings?\b/i,
      /\bmind-?bending\b/i,
      /\bshocking\s+endings?\b/i,
    ],
  },
  {
    label: "time loop",
    patterns: [/\btime\s+loops?\b/i, /\btime\s+travel\b/i],
  },
  { label: "revenge", patterns: [/\brevenge\b/i, /\bvengeance\b/i] },
  { label: "survival", patterns: [/\bsurvival\b/i] },
  { label: "detective", patterns: [/\bdetectives?\b/i, /\binvestigation\b/i] },
  { label: "dark", patterns: [/\bdark\b/i, /\bgritty\b/i, /\bbleak\b/i] },
  { label: "heist", patterns: [/\bheists?\b/i, /\brobbery\b/i] },
  { label: "underdog", patterns: [/\bunderdog\b/i, /\bmotivational\b/i, /\binspirational\b/i] },
  { label: "anti-hero", patterns: [/\banti-?hero(?:es)?\b/i] },
  { label: "fast paced", patterns: [/\bfast[-\s]+paced\b/i, /\bintense\b/i, /\baction[-\s]+packed\b/i] },
  { label: "slow burn", patterns: [/\bslow[-\s]+burn\b/i] },
  {
    label: "feel-good",
    patterns: [/\bfeel[-\s]?good\b/i, /\bwholesome\b/i, /\buplifting\b/i, /\bcozy\b/i, /\blighthearted\b/i, /\bcomfort\b/i],
  },
  {
    label: "emotional",
    patterns: [/\bemotional\b/i, /\bsad\b/i, /\btearjerker\b/i, /\bheartbreaking\b/i, /\bcry\b/i],
  },
  {
    label: "nostalgic",
    patterns: [/\bnostalgic\b/i, /\bchildhood\b/i, /\bclassic\b/i],
  },
];

const FILLER_PHRASES: RegExp[] = [
  /\bsimilar\s+to\b/gi,
  /\blooking\s+for\b/gi,
  /\bgive\s+me\b/gi,
  /\bfind\s+me\b/gi,
  /\bshow\s+me\b/gi,
  /\ba\s+few\b/gi,
  /\bweb\s+series\b/gi,
  /\btv\s+shows?\b/gi,
];

const FILLER_WORDS = new Set<string>([
  "recommend",
  "recommendation",
  "recommendations",
  "suggest",
  "suggestion",
  "suggestions",
  "top",
  "best",
  "please",
  "pls",
  "me",
  "my",
  "i",
  "you",
  "a",
  "an",
  "the",
  "and",
  "or",
  "with",
  "for",
  "of",
  "to",
  "in",
  "like",
  "some",
  "any",
  "something",
  "good",
  "great",
  "want",
  "need",
  "find",
  "give",
  "movie",
  "movies",
  "film",
  "films",
  "cinema",
  "anime",
  "animes",
  "donghua",
  "series",
  "show",
  "shows",
  "kdrama",
  "kdramas",
  "k-drama",
  "k-dramas",
  "tv",
  "titles",
  "picks",
  "watch",
  "about",
]);

function clampCount(value: number): number {
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, value));
}

function extractRequestedCount(
  query: string,
  isRecommendation: boolean,
  hasIntentSignal: boolean
): { count: number; matchedToken: string | null } {
  if (/\ba\s+few\b/i.test(query)) {
    return { count: 3, matchedToken: "a few" };
  }

  // Prefer digits in explicit recommendation/count context so title numbers
  // like "Blade Runner 2049" or "Mob Psycho 100" are preserved.
  const contextualDigitMatch =
    query.match(
      /\b(?:top|best|recommend(?:ations?|s)?|suggest(?:ions?)?|give\s+me|find\s+me|show\s+me|looking\s+for)\s+(\d+)\b/i
    ) ||
    query.match(
      /\b(\d+)\s+(?:[\w-]+\s+){0,2}(?:movies?|films?|cinema|animes?|donghua|series|shows?|k-?dramas?|tv|recommendations?|suggestions?|titles?|picks?)\b/i
    );

  if (contextualDigitMatch) {
    const parsed = Number.parseInt(contextualDigitMatch[1], 10);
    if (!Number.isNaN(parsed)) {
      return { count: clampCount(parsed), matchedToken: contextualDigitMatch[1] };
    }
  }

  if (hasIntentSignal) {
    const signalDigitMatch = query.match(/\b(\d+)\b/);
    if (signalDigitMatch) {
      const parsed = Number.parseInt(signalDigitMatch[1], 10);
      const isLikelyYear = parsed >= 1900 && parsed <= 2099;
      if (!Number.isNaN(parsed) && !isLikelyYear) {
        return { count: clampCount(parsed), matchedToken: signalDigitMatch[1] };
      }
    }
  }

  // Check number words ("one".."fifteen"). Guard "one" (and title words when
  // no intent signal is present) so titles like "One Piece" stay intact.
  for (const [word, value] of Object.entries(NUMBER_WORDS)) {
    const wordRegex = new RegExp(`\\b${word}\\b`, "i");
    if (!wordRegex.test(query)) {
      continue;
    }

    if (word === "one") {
      const hasOneCountContext =
        isRecommendation ||
        /\bone\s+(?:[\w-]+\s+){0,2}(?:movie|film|anime|series|show|k-?drama|recommendation|suggestion|title|pick)\b/i.test(
          query
        );
      if (!hasOneCountContext) {
        continue;
      }
    } else if (!hasIntentSignal) {
      continue;
    }

    return { count: clampCount(value), matchedToken: word };
  }

  return { count: DEFAULT_COUNT, matchedToken: null };
}

function stripEdgePunctuation(token: string): string {
  return token.replace(/^[^\w]+|[^\w]+$/g, "");
}

function buildCleanSearchTerm(
  query: string,
  matchedCountToken: string | null
): string {
  let cleaned = query;

  for (const phrasePattern of FILLER_PHRASES) {
    cleaned = cleaned.replace(phrasePattern, " ");
  }

  if (matchedCountToken) {
    const escaped = matchedCountToken.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    cleaned = cleaned.replace(new RegExp(`\\b${escaped}\\b`, "gi"), " ");
  }

  const keptTokens: string[] = [];
  for (const rawToken of cleaned.split(/\s+/)) {
    const token = stripEdgePunctuation(rawToken);
    if (!token) {
      continue;
    }

    const lower = token.toLowerCase();
    if (FILLER_WORDS.has(lower)) {
      continue;
    }

    keptTokens.push(token);
  }

  return keptTokens.join(" ");
}

/**
 * Parses a natural-language search or recommendation query into structured
 * intent signals (recommendation mode, count, media types, genres, themes,
 * keywords, and cleaned search term).
 */
export function parseQueryIntent(query: string): ParsedSearchIntent {
  const safeQuery = typeof query === "string" ? query : "";
  const trimmed = safeQuery.trim();

  if (!trimmed) {
    return {
      rawQuery: safeQuery,
      isRecommendation: false,
      requestedCount: DEFAULT_COUNT,
      mediaTypes: [],
      genres: [],
      themes: [],
      keywords: [],
      cleanSearchTerm: "",
    };
  }

  const { normalized: correctedText, hadCorrections } =
    normalizeMisspelledQuery(trimmed);
  const workingQuery = hadCorrections ? correctedText : trimmed;

  const isRecommendation = RECOMMENDATION_PATTERNS.some((pattern) =>
    pattern.test(workingQuery)
  );

  const mediaTypes: ("movie" | "anime" | "tv")[] = [];
  for (const rule of MEDIA_TYPE_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(workingQuery))) {
      mediaTypes.push(rule.type);
    }
  }

  const genres: string[] = [];
  for (const rule of GENRE_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(workingQuery))) {
      genres.push(rule.label);
    }
  }

  const themes: string[] = [];
  for (const rule of THEME_RULES) {
    if (rule.patterns.some((pattern) => pattern.test(workingQuery))) {
      themes.push(rule.label);
    }
  }

  const hasIntentSignal =
    isRecommendation ||
    mediaTypes.length > 0 ||
    genres.length > 0 ||
    themes.length > 0;

  const { count: requestedCount, matchedToken } = extractRequestedCount(
    workingQuery,
    isRecommendation,
    hasIntentSignal
  );

  const cleanSearchTerm = buildCleanSearchTerm(workingQuery, matchedToken);

  const keywordSet = new Set<string>();
  for (const token of cleanSearchTerm.split(/\s+/)) {
    const normalized = token.toLowerCase();
    if (normalized) {
      keywordSet.add(normalized);
    }
  }

  return {
    rawQuery: safeQuery,
    correctedQuery: hadCorrections ? correctedText : undefined,
    isRecommendation,
    requestedCount,
    mediaTypes,
    genres,
    themes,
    keywords: Array.from(keywordSet),
    cleanSearchTerm,
  };
}
