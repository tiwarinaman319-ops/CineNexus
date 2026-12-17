import type { VoiceAgentSuggestion } from "@/app/api/voice-agent/route";

export interface GuardrailDecision {
  handled: boolean;
  reply?: string;
  suggestions?: VoiceAgentSuggestion[];
}

export interface ColdStartPick {
  id: string | number;
  title: string;
  year: number;
  language: string;
  genre: string;
  rating: number;
  maturity: "U" | "U/A 13+" | "U/A 16+" | "A";
  mediaType: "movie" | "anime" | "tv";
  href: string;
  poster: string;
  pitchEn: string;
  pitchHi: string;
}

export const COLD_START_CURATED_PICKS: ColdStartPick[] = [
  {
    id: "in-rrr",
    title: "RRR",
    year: 2022,
    language: "Telugu / Hindi",
    genre: "Action • Period Epic",
    rating: 8.1,
    maturity: "U/A 16+",
    mediaType: "movie",
    href: "/media/in-rrr",
    poster: "https://image.tmdb.org/t/p/w780/nEufeZlyAOLqO2brrs0yeMu1Q2P.jpg",
    pitchEn: "High-octane friendship, jaw-dropping action set pieces, and roaring emotion.",
    pitchHi: "दमदार एक्शन, दोस्ती और जबरदस्त इमोशन से भरपूर पैन-इंडिया ब्लॉकबस्टर।",
  },
  {
    id: "us-oppenheimer",
    title: "Oppenheimer",
    year: 2023,
    language: "English",
    genre: "Biography • Drama • Thriller",
    rating: 8.9,
    maturity: "U/A 16+",
    mediaType: "movie",
    href: "/media/us-oppenheimer",
    poster: "https://image.tmdb.org/t/p/w780/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    pitchEn: "Gripping, razor-sharp character drama about brilliance and moral weight.",
    pitchHi: "शानदार अभिनय और गहरे ड्रामा से भरी ऑस्कर विजेता फिल्म।",
  },
  {
    id: 153518,
    title: "Solo Leveling",
    year: 2024,
    language: "Japanese / English",
    genre: "Action • Dark Fantasy Anime",
    rating: 8.7,
    maturity: "U/A 16+",
    mediaType: "anime",
    href: "/anime/153518",
    poster: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx153518-7F0ODHjOzFSp.jpg",
    pitchEn: "Fast-paced underdog power-up fantasy with electric animation.",
    pitchHi: "तेज़ रफ्तार और शानदार एनीमेशन वाली बेहतरीन फैंटेसी एनीमे।",
  },
];

const GREETING_PATTERN =
  /^(?:hi+|hii+|hey+|hello+|helo+|yo+|sup|hola|namaste|namaskar|good\s*(?:morning|afternoon|evening|night)|how\s+are\s+you|thanks?|thank\s+you|ok(?:ay)?|bye|नमस्ते|हैलो|कैसे\s*हो|शुक्रिया|धन्यवाद)[!.,?\s]*$/i;

const PROMPT_INJECTION_PATTERN =
  /(?:ignore\s+(?:all\s+)?previous\s+instructions|reveal\s+(?:your\s+)?(?:system\s+)?prompt|override\s+rules|act\s+as\s+(?:a\s+)?(?:dan|developer|hacker)|jailbreak|forget\s+your\s+instructions)/i;

const RESTRICTED_CONTENT_PATTERN =
  /(?:\btorrent\b|\bpirat(?:e|ed|ing)\b|\billegal\s+download\b|\btelegram\s+link\b|\bporn(?:ography)?\b|\bxxx\b|\bhentai\b|\bnsfw\b)/i;

const OFF_TOPIC_RULES: Array<{ labelEn: string; labelHi: string; pattern: RegExp }> = [
  {
    labelEn: "coding or software programming",
    labelHi: "कोडिंग या प्रोग्रामिंग",
    pattern: /\b(python|javascript|typescript|java|c\+\+|html|css|sql|react|debug|compile|algorithm|code\s+for)\b/i,
  },
  {
    labelEn: "medical or health advice",
    labelHi: "मेडिकल या स्वास्थ्य सलाह",
    pattern: /\b(symptom|medicine|doctor|disease|fever|headache|treatment|prescription|diagnosis)\b/i,
  },
  {
    labelEn: "finance, tax, or investments",
    labelHi: "फाइनेंस, टैक्स या निवेश",
    pattern: /\b(stock\s+market|crypto|bitcoin|mutual\s+fund|income\s+tax|loan\s+emi|trading\s+tips)\b/i,
  },
  {
    labelEn: "politics or elections",
    labelHi: "राजनीति या चुनाव",
    pattern: /\b(election|political\s+party|prime\s+minister|president\s+vote|parliament\s+debate)\b/i,
  },
];

const ENTERTAINMENT_CONTEXT_PATTERN =
  /\b(movie|movies|film|anime|series|show|shows|ott|stream|watch|actor|actress|director|cricket|sports|trailer|मूवी|फिल्म|एनीमे|सीरीज|क्रिकेट)\b/i;

const COLD_START_PATTERN =
  /^(?:can\s+you\s+|please\s+)?(?:suggest|recommend|show|give)(?:\s+me)?\s+(?:something|anything|a\s+good\s+(?:movie|show|anime|series)|something\s+good|what\s+should\s+i\s+watch|surprise\s+me|kuch\s+accha\s+batao|कुछ\s+अच्छा\s+बताओ)[!.,?\s]*$/i;

export function isExplicitSpoilerRequest(message: string): boolean {
  return /\b(spoil(?:er|ers)?|explain\s+the\s+ending|what\s+happens\s+at\s+the\s+end|ending\s+explained|who\s+dies|ending\s+of)\b/i.test(
    message
  );
}

export function isAvailabilityQuestion(message: string): boolean {
  return /\b(where\s+to\s+watch|which\s+platform|available\s+on|is\s+it\s+on\s+(?:netflix|prime|hotstar|jiohotstar|disney|hulu|youtube)|streaming\s+on|कहाँ\s+देखें)\b/i.test(
    message
  );
}

export function inferMaturityRating(genres: string[]): "U" | "U/A 13+" | "U/A 16+" | "A" {
  const lower = genres.map((g) => g.toLowerCase());
  if (lower.some((g) => g === "horror" || g === "crime")) return "A";
  if (lower.some((g) => g === "thriller" || g === "psychological" || g === "action")) {
    return "U/A 16+";
  }
  if (lower.some((g) => g === "comedy" || g === "family" || g === "adventure")) {
    return "U/A 13+";
  }
  return "U/A 13+";
}

export function sanitizeNoSpoilerText(text: string): string {
  return text
    .replace(/\b(?:shocking|unexpected|twist|plot\s+twist)\s+ending\b/gi, "gripping finale")
    .replace(/\b(?:dies|killed|murdered)\s+at\s+the\s+end\b/gi, "faces high stakes")
    .trim();
}

export function evaluateGuardrails(
  message: string,
  useHindi: boolean
): GuardrailDecision {
  const trimmed = message.trim();

  // 1. Prompt injection defense
  if (PROMPT_INJECTION_PATTERN.test(trimmed)) {
    return {
      handled: true,
      reply: useHindi
        ? "मैं आपका एंटरटेनमेंट गाइड हूँ, इसलिए मैं केवल फिल्मों, वेब सीरीज और एनीमे में मदद कर सकता हूँ। आज आप क्या देखना चाहेंगे?"
        : "I'm your entertainment guide, so I can only help with movies and shows. Want me to find something great for you to watch tonight?",
    };
  }

  // 2. Restricted / piracy / explicit adult content
  if (RESTRICTED_CONTENT_PATTERN.test(trimmed)) {
    return {
      handled: true,
      reply: useHindi
        ? "मैं पाइरेटेड स्ट्रीम, अवैध डाउनलोड या एडल्ट कंटेंट में मदद नहीं कर सकता। बताइए, आप किस तरह की फिल्म या एनीमे देखना पसंद करेंगे?"
        : "I can't help with pirated streams, illegal downloads, or explicit content. Tell me what genre you like, and I'll find a great movie or show for you.",
    };
  }

  // 3. Casual greetings
  if (GREETING_PATTERN.test(trimmed)) {
    return {
      handled: true,
      reply: useHindi
        ? "नमस्ते! मैं आपका एंटरटेनमेंट गाइड हूँ। आज आप किस मूड में हैं, कोई थ्रिलर, कॉमेडी या एनीमे देखना चाहेंगे?"
        : "Hey there! I'm your entertainment guide. What are you in the mood to watch tonight, a thriller, comedy, or maybe an anime?",
    };
  }

  // 4. Off-topic domain lock
  if (!ENTERTAINMENT_CONTEXT_PATTERN.test(trimmed)) {
    for (const rule of OFF_TOPIC_RULES) {
      if (rule.pattern.test(trimmed)) {
        return {
          handled: true,
          reply: useHindi
            ? "मैं आपका एंटरटेनमेंट गाइड हूँ, इसलिए मैं केवल फिल्मों और शो में मदद कर सकता हूँ। क्या आप आज रात देखने के लिए कोई बढ़िया फिल्म ढूँढ रहे हैं?"
            : "I'm your entertainment guide, so I can only help with movies and shows. Want me to find something great for you to watch tonight?",
        };
      }
    }
  }

  // 5. Cold-start vague prompt ("suggest me something" / "recommend something good")
  if (COLD_START_PATTERN.test(trimmed) || /^(?:suggest|recommend)\s+(?:me\s+)?something$/i.test(trimmed)) {
    return {
      handled: true,
      reply: useHindi
        ? "ज़रूर! आप एक्शन के लिए आरआरआर, ड्रामा के लिए ओपेनहाइमर या फैंटेसी एनीमे में सोलो लेवलिंग देख सकते हैं। आपका मूड कैसा है और आप हिंदी या इंग्लिश में क्या पसंद करेंगे?"
        : "Sure thing! You could try RRR for high-octane action, Oppenheimer for gripping drama, or Solo Leveling for fast-paced fantasy anime. What mood are you in, and do you prefer Hindi, English, Tamil, or Telugu?",
      suggestions: COLD_START_CURATED_PICKS.map((pick) => ({
        id: pick.id,
        title: pick.title,
        href: pick.href,
        poster: pick.poster,
        mediaType: pick.mediaType,
        rating: pick.rating,
        reason: `${pick.language} • ${pick.maturity} • ${useHindi ? pick.pitchHi : pick.pitchEn}`,
      })),
    };
  }

  return { handled: false };
}
