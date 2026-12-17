/**
 * Lightweight character n-gram cosine vector + normalized Levenshtein similarity
 * for typo-tolerant search and intent prediction.
 */

const INTENT_VOCABULARY: string[] = [
  // Media types
  "movie",
  "movies",
  "film",
  "anime",
  "animes",
  "series",
  "kdrama",
  "donghua",
  // Genres
  "psychological",
  "thriller",
  "mystery",
  "sci-fi",
  "horror",
  "action",
  "drama",
  "romance",
  "romantic",
  "comedy",
  "fantasy",
  "crime",
  "adventure",
  "suspense",
  // Themes & recommendation cues
  "recommend",
  "suggest",
  "unexpected",
  "ending",
  "endings",
  "twist",
  "twists",
  "mind-bending",
  "revenge",
  "survival",
  "detective",
  "heist",
  "underdog",
  "anti-hero",
  "explain",
];

function buildBigrams(text: string): Map<string, number> {
  const normalized = ` ${text.toLowerCase().replace(/[^a-z0-9]/g, "")} `;
  const map = new Map<string, number>();
  for (let i = 0; i < normalized.length - 1; i += 1) {
    const gram = normalized.slice(i, i + 2);
    map.set(gram, (map.get(gram) || 0) + 1);
  }
  return map;
}

export function bigramCosineSimilarity(a: string, b: string): number {
  const cleanA = a.toLowerCase().replace(/[^a-z0-9]/g, "");
  const cleanB = b.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!cleanA || !cleanB) return 0;
  if (cleanA === cleanB) return 1;

  const vecA = buildBigrams(cleanA);
  const vecB = buildBigrams(cleanB);

  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (const [gram, countA] of vecA.entries()) {
    magA += countA * countA;
    const countB = vecB.get(gram) || 0;
    dot += countA * countB;
  }
  for (const countB of vecB.values()) {
    magB += countB * countB;
  }

  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  let curr = new Array<number>(n + 1);

  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,
        curr[j - 1] + 1,
        prev[j - 1] + cost
      );
    }
    const temp = prev;
    prev = curr;
    curr = temp;
  }

  return prev[n];
}

export function computeVectorSimilarity(a: string, b: string): number {
  const cleanA = a.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
  const cleanB = b.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
  if (!cleanA || !cleanB) return 0;
  if (cleanA === cleanB) return 1;
  if (cleanB.includes(cleanA) || cleanA.includes(cleanB)) {
    const ratio =
      Math.min(cleanA.length, cleanB.length) /
      Math.max(cleanA.length, cleanB.length);
    return Math.max(0.72, ratio);
  }

  const cosine = bigramCosineSimilarity(cleanA, cleanB);
  const maxLen = Math.max(cleanA.length, cleanB.length);
  const editSim = maxLen > 0 ? 1 - levenshteinDistance(cleanA, cleanB) / maxLen : 0;

  // Phonetic consonant-skeleton similarity helps with speech-to-text mishearings
  const skelA = cleanA.replace(/[aeiou\s]/g, "");
  const skelB = cleanB.replace(/[aeiou\s]/g, "");
  const skelMax = Math.max(skelA.length, skelB.length);
  const phoneticSim =
    skelMax >= 3 ? 1 - levenshteinDistance(skelA, skelB) / skelMax : 0;

  return 0.5 * cosine + 0.3 * Math.max(0, editSim) + 0.2 * Math.max(0, phoneticSim);
}

const PHONETIC_SPEECH_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\b(?:yeah|kagura|ka guya|kaguya)\s+(?:sama|summer)\b/gi, "Kaguya-sama"],
  [/\b(?:dora\s*a?\s*mon|door\s*a?\s*mon|doremon|doramon|doreamon)\b/gi, "Doraemon"],
  [/\b(?:shin\s*chan|sin\s*chan|chin\s*chan)\b/gi, "Shin-chan"],
  [/\b(?:steins\s*gate|stains\s*gate|stein\s*gate)\b/gi, "Steins;Gate"],
  [/\b(?:attack\s+on\s+tight|attack\s+on\s+titan)\b/gi, "Attack on Titan"],
  [/\b(?:solo\s+level\s*ing|solo\s+labelling)\b/gi, "Solo Leveling"],
  [/\b(?:jujutsu\s+kaisen|jujustu\s+kaisen|juju\s+kaisen)\b/gi, "Jujutsu Kaisen"],
  [/\b(?:demon\s+slayer|daemon\s+slayer)\b/gi, "Demon Slayer"],
  [/\b(?:death\s+note|dead\s+note)\b/gi, "Death Note"],
  [/\b(?:one\s+piece|one\s+peace)\b/gi, "One Piece"],
  [/\bpathan\b/gi, "Pathaan"],
  [/\bjavaan\b/gi, "Jawan"],
  [/\bstranger\s+thing\b/gi, "Stranger Things"],
  [/\bbahu\s*bali\b/gi, "Baahubali"],
  [/\bmirza\s*pur\b/gi, "Mirzapur"],
];

export const KNOWN_VOICE_TITLES: string[] = [
  "Pathaan",
  "Jawan",
  "Baahubali",
  "Mirzapur",
  "Stranger Things",
  "Doraemon",
  "Kaguya-sama",
  "Shin-chan",
  "Attack on Titan",
  "Solo Leveling",
  "Demon Slayer",
  "Jujutsu Kaisen",
  "Steins;Gate",
  "Death Note",
  "One Piece",
  "Naruto",
  "Bleach",
  "Dragon Ball Z",
  "Monster",
  "Code Geass",
  "Horimiya",
  "Your Name",
  "A Silent Voice",
  "Shutter Island",
  "Inception",
  "Interstellar",
  "Oppenheimer",
  "Breaking Bad",
  "Dark",
  "RRR",
  "Parasite",
  "Oldboy",
];

/**
 * Strips conversational ASR framing phrases so "you know pathan movie"
 * resolves cleanly to "Pathaan".
 */
export function stripConversationalFiller(raw: string): string {
  let cleaned = raw
    .replace(
      /\b(?:you\s+know|have\s+you\s+seen|do\s+you\s+know|tell\s+me\s+about|what\s+about|movie\s+called|show\s+called|anime\s+called|search\s+for|i\s+want\s+to\s+watch|can\s+you\s+explain|please\s+explain|explain|about)\b/gi,
      " "
    )
    .replace(/\b(?:movie|film|series|show|anime)\b/gi, " ")
    .replace(/[?!.,]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  for (const [pattern, replacement] of PHONETIC_SPEECH_REPLACEMENTS) {
    cleaned = cleaned.replace(pattern, replacement);
  }
  return cleaned;
}

/**
 * Picks the highest-probability speech alternative using phonetic replacements
 * and phrase-level vector similarity against known anime/movie titles.
 */
export function resolveBestSpeechTranscript(alternatives: string[]): string {
  const cleanedAlts = alternatives
    .map((alt) => alt.trim())
    .filter(Boolean);
  if (cleanedAlts.length === 0) return "";

  let bestCandidate = cleanedAlts[0];
  let bestScore = 0;

  for (const rawAlt of cleanedAlts) {
    let candidate = rawAlt;
    for (const [pattern, replacement] of PHONETIC_SPEECH_REPLACEMENTS) {
      candidate = candidate.replace(pattern, replacement);
    }
    if (candidate !== rawAlt) {
      return candidate;
    }

    // Check full transcript AND trailing 1-3 word title phrases
    const words = candidate.split(/\s+/).filter(Boolean);
    const windows: string[] = [candidate];
    for (let size = 1; size <= Math.min(3, words.length); size += 1) {
      windows.push(words.slice(-size).join(" "));
    }

    for (const win of windows) {
      for (const title of KNOWN_VOICE_TITLES) {
        const sim = computeVectorSimilarity(win, title);
        if (sim > bestScore) {
          bestScore = sim;
          if (sim >= 0.72) {
            bestCandidate =
              win === candidate ? title : candidate.replace(win, title);
          }
        }
      }
    }
  }

  return bestCandidate;
}

/**
 * Corrects misspelled intent tokens (genres, media types, themes) using
 * vector + edit-distance similarity against INTENT_VOCABULARY.
 */
export function normalizeMisspelledQuery(query: string): {
  normalized: string;
  hadCorrections: boolean;
} {
  const tokens = query.split(/\s+/).filter(Boolean);
  let hadCorrections = false;

  const corrected = tokens.map((token) => {
    const stripped = token.toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (stripped.length < 4 || /^\d+$/.test(stripped)) {
      return token;
    }
    if (INTENT_VOCABULARY.includes(stripped)) {
      return token;
    }

    let bestWord = "";
    let bestScore = 0;

    for (const vocab of INTENT_VOCABULARY) {
      const sim = computeVectorSimilarity(stripped, vocab);
      if (sim > bestScore) {
        bestScore = sim;
        bestWord = vocab;
      }
    }

    if (bestWord && bestScore >= 0.72) {
      hadCorrections = true;
      return bestWord;
    }
    return token;
  });

  return {
    normalized: corrected.join(" "),
    hadCorrections,
  };
}
