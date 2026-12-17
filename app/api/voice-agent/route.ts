import { NextResponse } from "next/server";
import {
  getLearningSnapshot,
  parseQueryIntent,
  runMovieSearchAgent,
  type InstantSearchResult,
} from "@/app/lib/agents";
import { recordFeedbackSignal } from "@/app/lib/agents/learningLoop";
import { checkRateLimit, getClientIp } from "@/app/lib/rateLimit";
import {
  computeVectorSimilarity,
  stripConversationalFiller,
} from "@/app/lib/agents/fuzzyMatcher";
import { fetchMediaKnowledge } from "@/app/lib/agents/knowledgeLookup";
import {
  evaluateGuardrails,
  inferMaturityRating,
  isAvailabilityQuestion,
  isExplicitSpoilerRequest,
  sanitizeNoSpoilerText,
} from "@/app/lib/agents/guardrails";

const VOICE_AGENT_LIMIT = 40;
const VOICE_AGENT_WINDOW_MS = 60_000;

interface FeedbackInput {
  title: string;
  query?: string;
  liked: boolean;
}

export interface VoiceAgentSuggestion {
  id: string | number;
  title: string;
  href: string;
  poster: string;
  mediaType: "anime" | "movie" | "tv";
  rating: number;
  reason: string;
}

export interface VoiceAgentQuickLink {
  label: string;
  href: string;
  description: string;
}

type VoiceAgentStreamEvent =
  | { type: "status"; step: string; message: string }
  | { type: "chunk"; text: string }
  | { type: "results"; results: VoiceAgentSuggestion[] }
  | { type: "links"; links: VoiceAgentQuickLink[] }
  | {
      type: "done";
      learnedQueries: number;
      topGenres: Array<{ genre: string; score: number }>;
    };

const GENRE_KEYWORDS = [
  "action",
  "adventure",
  "anime",
  "animation",
  "bollywood",
  "comedy",
  "crime",
  "drama",
  "fantasy",
  "hollywood",
  "horror",
  "kdrama",
  "mystery",
  "romance",
  "sci-fi",
  "scifi",
  "series",
  "sports",
  "thriller",
];

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, maxLength);
}

function parseFeedback(raw: unknown): FeedbackInput | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  const title = sanitizeText(obj.title, 160);
  if (!title || typeof obj.liked !== "boolean") return null;
  const query = sanitizeText(obj.query, 120);
  return {
    title,
    query: query || undefined,
    liked: obj.liked,
  };
}

function extractGenreKeywords(text: string): string[] {
  const lower = text.toLowerCase();
  return GENRE_KEYWORDS.filter((genre) => lower.includes(genre));
}

const HINDI_TO_ENGLISH_TERMS: Array<[RegExp, string]> = [
  [/मूवीज़|मूवी|फिल्मों|फिल्में|फिल्म/g, "movie"],
  [/एनीमे|एनिमे/g, "anime"],
  [/वेब\s*सीरीज|सीरीज/g, "series"],
  [/रोमांटिक|रोमांस/g, "romance"],
  [/थ्रिलर/g, "thriller"],
  [/एक्शन/g, "action"],
  [/हॉरर|डरावनी/g, "horror"],
  [/कॉमेडी/g, "comedy"],
  [/साइ-फाई|साइंस\s*फिक्शन/g, "sci-fi"],
  [/मिस्ट्री|रहस्य/g, "mystery"],
  [/बताओ|सुझाओ|सुझाव/g, "recommend"],
  [/कहानी|समझाओ|क्या है|बारे में/g, "explain"],
  [/क्रिकेट/g, "cricket"],
  [/वॉचलिस्ट/g, "watchlist"],
  [/हिंदी में|in hindi|hindi mein|hindi me/gi, ""],
];

function normalizeHindiIntentQuery(text: string): string {
  let out = text;
  for (const [pattern, replacement] of HINDI_TO_ENGLISH_TERMS) {
    out = out.replace(pattern, ` ${replacement} `);
  }
  return out.replace(/\s+/g, " ").trim();
}

function isHindiPreferred(lang: string, message: string): boolean {
  return (
    lang === "hi-IN" ||
    /[\u0900-\u097F]/.test(message) ||
    /\b(in hindi|hindi mein|hindi me)\b/i.test(message)
  );
}

function isExplanationIntent(message: string): boolean {
  return /\b(explain|tell me about|what is|what's|about|plot|story|summary|summarize|why|describe|ending|meaning|details|review)\b/i.test(
    message
  );
}

function cleanTitleForExplanation(message: string): string {
  return message
    .replace(
      /\b(can you|could you|please|explain|tell me about|what is|what's|about|the plot of|plot of|story of|summary of|summarize|why did you recommend|why|describe|the ending of|ending of|meaning of|details of|review of)\b/gi,
      " "
    )
    .replace(/[^\w\s:'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchTroubleshootingIntent(
  message: string,
  useHindi = false
): { reply: string; links: VoiceAgentQuickLink[] } | null {
  const lower = message.toLowerCase();

  if (
    /(can'?t play|won'?t play|not playing|server not working|video error|stream error|buffering|black screen|player issue|playback|चल नहीं रहा|वीडियो)/i.test(
      lower
    )
  ) {
    return {
      reply: useHindi
        ? "अगर वीडियो चल नहीं रहा है या बफर हो रहा है, तो प्लेयर में ऊपर दिए गए दूसरे सर्वर (जैसे Server 1, Server 2) पर स्विच करें या पेज रीफ्रेश करें।"
        : "If a stream won't play or is buffering, try switching to another server tab in the player (Server 1, Server 2, or Backup), disable any strict ad-blocker on the player frame, or refresh the page. You can also explore other working titles or live feeds below.",
      links: [
        {
          label: "Browse Catalog",
          href: "/browse",
          description: "Pick another anime, movie, or series",
        },
        {
          label: "Live Sports & Cricket",
          href: "/sports",
          description: "Switch to multi-server live sports streams",
        },
      ],
    };
  }

  if (/(cricket|ipl|live match|sports|scorecard|live score|क्रिकेट|मैच)/i.test(lower)) {
    return {
      reply: useHindi
        ? "लाइव क्रिकेट मैच और रियल-टाइम स्कोरकार्ड देखने के लिए Sports Hub खोलें। वहाँ आप अलग-अलग लाइव सर्वर बदल सकते हैं।"
        : "For live cricket, IPL action, and real-time scorecards, open the Sports Hub. If one stream server is busy, you can switch between backup sports servers right on the page.",
      links: [
        {
          label: "Open Sports Hub",
          href: "/sports",
          description: "Live cricket scores and multi-server streams",
        },
        {
          label: "Browse All Titles",
          href: "/browse",
          description: "Return to movies, anime, and series",
        },
      ],
    };
  }

  if (/(watchlist|saved|bookmark|my list|favorites|favourite|वॉचलिस्ट)/i.test(lower)) {
    return {
      reply: useHindi
        ? "आपकी सेव की गई सभी फिल्में, एनीमे और सीरीज Watchlist में हैं। नीचे दिए लिंक से आप सीधे अपनी Watchlist खोल सकते हैं।"
        : "Your saved anime, movies, and series live in your Watchlist. You can jump straight there to resume watching or manage your saved titles, or browse the catalog to add new ones.",
      links: [
        {
          label: "Go to Watchlist",
          href: "/watchlist",
          description: "View and manage your saved titles",
        },
        {
          label: "Browse Catalog",
          href: "/browse",
          description: "Discover more titles to save",
        },
      ],
    };
  }

  if (
    /(login|sign in|signin|logged out|session|password|auth|can'?t log in)/i.test(
      lower
    )
  ) {
    return {
      reply:
        "If you're having trouble signing in, use Google Sign-In or your email credentials on the login page, make sure pop-ups aren't blocked for authentication, and clear stale site data if your session feels stuck.",
      links: [
        {
          label: "Browse Home",
          href: "/browse",
          description: "Return to your authenticated CineNexus home",
        },
      ],
    };
  }

  return null;
}

function extractSearchQuery(
  message: string,
  topGenres: Array<{ genre: string; score: number }>
): string {
  const cleaned = message
    .toLowerCase()
    .replace(
      /\b(can you|could you|please|hey|hi|hello|cinexus|voice agent|recommend me|recommend|suggest me|suggest|find me|find|search for|search|looking for|i want to watch|want to watch|show me|give me|what are the|best|top|good|some|movies like|anime like|series like|shows like|watch)\b/gi,
      " "
    )
    .replace(/[^\w\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (cleaned.length >= 2) {
    return cleaned.slice(0, 120);
  }

  if (topGenres.length > 0) {
    return topGenres[0].genre;
  }

  return message.trim().slice(0, 120);
}

function formatSuggestionReason(
  item: InstantSearchResult,
  topGenres: Array<{ genre: string; score: number }>
): string {
  const parts: string[] = [item.category];
  if (item.year) parts.push(String(item.year));
  if (item.rating) parts.push(`★ ${item.rating}`);

  const matchedGenre = topGenres.find(
    (g) =>
      item.category.toLowerCase().includes(g.genre) ||
      item.overview.toLowerCase().includes(g.genre)
  );

  if (matchedGenre) {
    return `${parts.join(" • ")} — Matches your ${matchedGenre.genre} taste`;
  }

  return parts.join(" • ");
}

function splitIntoChunks(text: string): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 3) {
    const slice = words.slice(i, i + 3).join(" ");
    chunks.push(i + 3 < words.length ? `${slice} ` : slice);
  }
  return chunks.length > 0 ? chunks : [text];
}

function formatForVoiceTTS(text: string): string {
  return text
    .replace(/[*_`#•⚠️]/g, "")
    .replace(/\s*\n+\s*/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function encodeEvent(
  encoder: TextEncoder,
  event: VoiceAgentStreamEvent
): Uint8Array {
  return encoder.encode(`${JSON.stringify(event)}\n`);
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(
    `voice-agent:${ip}`,
    VOICE_AGENT_LIMIT,
    VOICE_AGENT_WINDOW_MS
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 }
    );
  }

  const payload = body as Record<string, unknown>;
  const message = sanitizeText(payload.message, 300);
  const lang = sanitizeText(payload.lang, 16) || "en-IN";
  const useHindi = isHindiPreferred(lang, message);
  const normalizedMessage = normalizeHindiIntentQuery(message) || message;
  const feedback = parseFeedback(payload.feedback);
  const rawContextResults = Array.isArray(payload.contextResults)
    ? payload.contextResults.slice(0, 6)
    : [];
  const contextResults: VoiceAgentSuggestion[] = rawContextResults.filter(
    (r): r is VoiceAgentSuggestion =>
      Boolean(r) &&
      typeof r === "object" &&
      typeof (r as VoiceAgentSuggestion).title === "string" &&
      typeof (r as VoiceAgentSuggestion).href === "string"
  );

  if (!message && !feedback) {
    return NextResponse.json(
      { error: "Please provide a message or feedback payload." },
      { status: 400 }
    );
  }

  if (feedback) {
    if (feedback.liked) {
      recordFeedbackSignal({
        type: "search_click",
        query: feedback.query || message || "voice-recommendation",
        title: feedback.title,
      });
      const genres = extractGenreKeywords(
        `${feedback.query ?? ""} ${feedback.title}`
      );
      if (genres.length > 0) {
        recordFeedbackSignal({ type: "genre_engage", genres });
      }
    }
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: VoiceAgentStreamEvent) => {
        controller.enqueue(encodeEvent(encoder, event));
      };

      try {
        if (!message && feedback) {
          const snapshot = getLearningSnapshot();
          send({
            type: "status",
            step: "learning",
            message: "Updating your taste profile...",
          });
          const ack = useHindi
            ? feedback.liked
              ? `समझ गया — मैं आगे से ${feedback.title} जैसी फिल्मों और एनीमे को प्राथमिकता दूँगा।`
              : `ठीक है — मैं आगे से ${feedback.title} जैसे सुझाव कम दूँगा।`
            : feedback.liked
              ? `Got it — I'll prioritize titles like ${feedback.title} in future recommendations.`
              : `Noted — I'll steer away from ${feedback.title} next time.`;
          for (const chunk of splitIntoChunks(ack)) {
            send({ type: "chunk", text: chunk });
          }
          send({
            type: "done",
            learnedQueries: snapshot.learnedQueries,
            topGenres: snapshot.topGenres,
          });
          return;
        }

        send({
          type: "status",
          step: "analyzing",
          message: useHindi ? "आपका अनुरोध समझ रहा हूँ..." : "Understanding your request...",
        });

        const guardrail = evaluateGuardrails(message, useHindi);
        if (guardrail.handled && guardrail.reply) {
          for (const chunk of splitIntoChunks(guardrail.reply)) {
            send({ type: "chunk", text: chunk });
          }
          if (guardrail.suggestions && guardrail.suggestions.length > 0) {
            send({ type: "results", results: guardrail.suggestions });
          }
          const snapshot = getLearningSnapshot();
          send({
            type: "done",
            learnedQueries: snapshot.learnedQueries,
            topGenres: snapshot.topGenres,
          });
          return;
        }

        const troubleshooting = matchTroubleshootingIntent(normalizedMessage, useHindi);
        if (troubleshooting) {
          for (const chunk of splitIntoChunks(troubleshooting.reply)) {
            send({ type: "chunk", text: chunk });
          }
          send({ type: "links", links: troubleshooting.links });
          const snapshot = getLearningSnapshot();
          send({
            type: "done",
            learnedQueries: snapshot.learnedQueries,
            topGenres: snapshot.topGenres,
          });
          return;
        }

        send({
          type: "status",
          step: "searching",
          message: "Searching anime, movies & series...",
        });

        const snapshot = getLearningSnapshot();
        const allowSpoilers = isExplicitSpoilerRequest(normalizedMessage);
        const askedAvailability = isAvailabilityQuestion(normalizedMessage);
        const wantsExplanation = isExplanationIntent(normalizedMessage);
        const explainTarget = wantsExplanation
          ? cleanTitleForExplanation(normalizedMessage)
          : "";

        // Handle follow-up explanation like "explain the first one" / "why did you recommend these"
        if (
          wantsExplanation &&
          contextResults.length > 0 &&
          (!explainTarget ||
            /\b(these|them|this|that|first|second|third|1st|2nd|3rd|one|above|picks|recommendations)\b/i.test(
              explainTarget
            ))
        ) {
          const ordinalMatch = message.match(/\b(first|1st|one|second|2nd|two|third|3rd|three)\b/i);
          let chosen: VoiceAgentSuggestion[] = contextResults.slice(0, 3);
          if (ordinalMatch) {
            const word = ordinalMatch[1].toLowerCase();
            const idx =
              word.startsWith("second") || word === "2nd" || word === "two"
                ? 1
                : word.startsWith("third") || word === "3rd" || word === "three"
                  ? 2
                  : 0;
            if (contextResults[idx]) {
              chosen = [contextResults[idx]];
            }
          }

          const explained = chosen
            .map(
              (item, i) =>
                `${chosen.length > 1 ? `${i + 1}. ` : ""}${item.title} (${item.mediaType.toUpperCase()}, ★ ${item.rating}): ${item.reason}.`
            )
            .join(" ");

          for (const chunk of splitIntoChunks(explained)) {
            send({ type: "chunk", text: chunk });
          }
          send({ type: "results", results: chosen });
          send({
            type: "done",
            learnedQueries: snapshot.learnedQueries,
            topGenres: snapshot.topGenres,
          });
          return;
        }

        const rawEntity =
          wantsExplanation && explainTarget.length >= 2
            ? explainTarget
            : normalizedMessage;
        const parsedRaw = parseQueryIntent(rawEntity);
        const extractedEntity = !parsedRaw.isRecommendation
          ? stripConversationalFiller(rawEntity) || rawEntity
          : rawEntity;
        const effectiveQuery = extractedEntity;

        const [searchResponse, wikiKnowledge] = await Promise.all([
          runMovieSearchAgent(effectiveQuery, 6),
          wantsExplanation || !parsedRaw.isRecommendation
            ? fetchMediaKnowledge(
                effectiveQuery,
                useHindi ? "hi" : "en"
              ).catch(() => null)
            : Promise.resolve(null),
        ]);
        const searchQuery =
          searchResponse.intent?.cleanSearchTerm ||
          extractSearchQuery(effectiveQuery, snapshot.topGenres);

        const isRecommendationMode =
          !wantsExplanation &&
          searchResponse.recommendations &&
          searchResponse.recommendations.length > 0;

        // Check if top search result actually matches the queried title
        const topResult = searchResponse.results[0];
        const topResultRelevance = topResult
          ? computeVectorSimilarity(
              searchQuery || effectiveQuery,
              topResult.title
            )
          : 0;

        const suggestions: VoiceAgentSuggestion[] = isRecommendationMode
          ? searchResponse.recommendations.map((rec) => ({
              id: rec.id,
              title: rec.title,
              href: rec.href,
              poster: rec.poster,
              mediaType: rec.mediaType,
              rating: rec.rating,
              reason: rec.reason,
            }))
          : searchResponse.results.map((item) => ({
              id: item.id,
              title: item.title,
              href: item.href,
              poster: item.posterImage,
              mediaType: item.type,
              rating: item.rating,
              reason:
                item.overview && item.overview.length > 10
                  ? item.overview
                  : formatSuggestionReason(item, snapshot.topGenres),
            }));

        let replyText: string;
        const spoilerPrefix = allowSpoilers
          ? useHindi
            ? "सावधान, आगे स्पॉइलर है। "
            : "Quick spoiler warning before I tell you. "
          : "";
        const availabilityNote = askedAvailability
          ? useHindi
            ? " स्ट्रीमिंग डिटेल्स बदलती रहती हैं, इसलिए कृपया सीधे ऐप में चेक करें।"
            : " I don't have the exact streaming details for that right now, so it's best to check the app directly."
          : "";

        if (
          !isRecommendationMode &&
          wikiKnowledge &&
          (wantsExplanation || topResultRelevance < 0.55 || !topResult)
        ) {
          const cleanExtract = allowSpoilers
            ? wikiKnowledge.extract
            : sanitizeNoSpoilerText(wikiKnowledge.extract);
          const shortExtract = cleanExtract.split(/(?<=[.।!?])\s+/).slice(0, 2).join(" ");
          replyText = useHindi
            ? `${spoilerPrefix}हाँ, ${wikiKnowledge.title} के बारे में बताता हूँ। ${shortExtract}${availabilityNote} क्या आप इसे देखना चाहेंगे या ऐसी ही और फिल्में सुनना चाहेंगे?`
            : `${spoilerPrefix}Sure thing! ${wikiKnowledge.title} is ${wikiKnowledge.description.toLowerCase()}. ${shortExtract}${availabilityNote} Would you like to watch it or hear similar picks?`;
          const matchedCatalog =
            topResult && topResultRelevance >= 0.55 ? topResult : null;
          suggestions.splice(0, suggestions.length, {
            id: matchedCatalog ? matchedCatalog.id : `wiki-${wikiKnowledge.title}`,
            title: wikiKnowledge.title,
            href: matchedCatalog ? matchedCatalog.href : wikiKnowledge.href,
            poster:
              (matchedCatalog && matchedCatalog.posterImage) ||
              wikiKnowledge.poster,
            mediaType: matchedCatalog
              ? matchedCatalog.type
              : wikiKnowledge.mediaType,
            rating: matchedCatalog ? matchedCatalog.rating : 8.2,
            reason: shortExtract,
          });
        } else if (wantsExplanation && topResult && topResultRelevance >= 0.45) {
          const rawOverview = topResult.overview
            ? topResult.overview.replace(/\.\.\.$/, "")
            : `${topResult.category} ${topResult.type}`;
          const safeOverview = allowSpoilers
            ? rawOverview
            : sanitizeNoSpoilerText(rawOverview);
          const shortOverview = safeOverview.split(/(?<=[.।!?])\s+/).slice(0, 2).join(" ");
          const maturity = inferMaturityRating([topResult.category]);
          replyText = useHindi
            ? `${spoilerPrefix}${topResult.title} ${topResult.year} की एक बढ़िया ${topResult.category} है और यह ${maturity} रेटेड है। ${shortOverview}${availabilityNote} क्या आप इसके जैसी और फिल्में देखना चाहेंगे?`
            : `${spoilerPrefix}Great choice! ${topResult.title} is a ${topResult.year} ${topResult.category} rated ${maturity}. ${shortOverview}${availabilityNote} Want to watch it or hear similar recommendations?`;
          const rest = suggestions.filter(
            (s) => s.title.toLowerCase() !== topResult.title.toLowerCase()
          );
          suggestions.splice(
            0,
            suggestions.length,
            {
              id: topResult.id,
              title: topResult.title,
              href: topResult.href,
              poster: topResult.posterImage,
              mediaType: topResult.type,
              rating: topResult.rating,
              reason: shortOverview,
            },
            ...rest.slice(0, 3)
          );
        } else if (suggestions.length > 0 && (isRecommendationMode || topResultRelevance >= 0.45)) {
          const topNames = suggestions
            .slice(0, 3)
            .map((s) => s.title)
            .join(", ");
          const leadReason = sanitizeNoSpoilerText(suggestions[0].reason);
          replyText = useHindi
            ? `${spoilerPrefix}आपकी पसंद के हिसाब से आप ${topNames} देख सकते हैं। इनमें ${suggestions[0].title} खास है क्योंकि यह ${leadReason}। क्या इनमें से किसी के बारे में और जानना चाहेंगे?`
            : `${spoilerPrefix}Got it! For ${searchQuery}, you'll enjoy ${topNames}. ${suggestions[0].title} stands out for its ${leadReason.toLowerCase()}.${availabilityNote} Want more details on any of these or another genre?`;
        } else {
          suggestions.length = 0;
          replyText = useHindi
            ? `मुझे अभी "${searchQuery}" की सटीक जानकारी नहीं मिली। क्या आप पूरा नाम बता सकते हैं या कोई पसंदीदा मूड या भाषा चुनना चाहेंगे?`
            : `I don't have the exact details for "${searchQuery}" right now. Could you share the full title, or tell me what mood or language you're in for tonight?`;
        }

        const spokenReply = formatForVoiceTTS(replyText);
        for (const chunk of splitIntoChunks(spokenReply)) {
          send({ type: "chunk", text: chunk });
        }

        if (suggestions.length > 0) {
          send({ type: "results", results: suggestions });
        } else {
          send({
            type: "links",
            links: [
              {
                label: "Browse Catalog",
                href: "/browse",
                description: "Explore trending anime, movies, and series",
              },
            ],
          });
        }

        const updatedSnapshot = getLearningSnapshot();
        send({
          type: "done",
          learnedQueries: updatedSnapshot.learnedQueries,
          topGenres: updatedSnapshot.topGenres,
        });
      } catch (error) {
        console.error("Voice agent stream error:", error);
        send({
          type: "chunk",
          text: "Sorry, I hit a snag while processing that. Please try again in a moment.",
        });
        const snapshot = getLearningSnapshot();
        send({
          type: "done",
          learnedQueries: snapshot.learnedQueries,
          topGenres: snapshot.topGenres,
        });
      } finally {
        try {
          controller.close();
        } catch {
          // already closed
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
