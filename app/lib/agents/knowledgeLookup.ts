import { withCoalescedCache } from "@/app/lib/requestCache";
import { computeVectorSimilarity } from "./fuzzyMatcher";

export interface MediaKnowledgeSummary {
  title: string;
  description: string;
  extract: string;
  poster: string;
  mediaType: "movie" | "anime" | "tv";
  href: string;
}

interface WikiSearchHit {
  title: string;
  snippet?: string;
}

interface WikiSearchResponse {
  query?: {
    search?: WikiSearchHit[];
  };
}

interface WikiSummaryJson {
  title?: string;
  description?: string;
  extract?: string;
  thumbnail?: { source?: string };
  originalimage?: { source?: string };
}

function inferMediaType(desc: string, extract: string): "movie" | "anime" | "tv" {
  const blob = `${desc} ${extract}`.toLowerCase();
  if (/\b(anime|manga|animated series|japanese animated)\b/.test(blob)) {
    return "anime";
  }
  if (/\b(television series|tv series|web series|sitcom|drama series|miniseries)\b/.test(blob)) {
    return "tv";
  }
  return "movie";
}

function isEntertainmentArticle(desc: string, extract: string): boolean {
  const blob = `${desc} ${extract}`.toLowerCase();
  return /\b(film|movie|anime|manga|television|tv series|web series|sitcom|animated|cinema|directed by|starring|season|episode|box office)\b/.test(
    blob
  );
}

async function queryWikipediaSummary(
  pageTitle: string,
  wikiLang: "en" | "hi" = "en"
): Promise<WikiSummaryJson | null> {
  const slug = encodeURIComponent(pageTitle.replace(/\s+/g, "_"));
  const res = await fetch(
    `https://${wikiLang}.wikipedia.org/api/rest_v1/page/summary/${slug}`,
    {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(3500),
    }
  );
  if (!res.ok) return null;
  return (await res.json()) as WikiSummaryJson;
}

async function searchWikipediaEntertainment(
  query: string,
  wikiLang: "en" | "hi" = "en"
): Promise<string[]> {
  const searchTerm =
    wikiLang === "hi"
      ? `${query} फिल्म OR एनीमे OR सीरीज`
      : `${query} film OR movie OR anime OR series`;
  const url = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    searchTerm
  )}&srlimit=5&format=json&origin=*`;

  const res = await fetch(url, { signal: AbortSignal.timeout(3500) });
  if (!res.ok) return [];
  const data = (await res.json()) as WikiSearchResponse;
  return (data.query?.search ?? []).map((h) => h.title).filter(Boolean);
}

async function lookupInWiki(
  q: string,
  wikiLang: "en" | "hi"
): Promise<MediaKnowledgeSummary | null> {
  const directCandidates =
    wikiLang === "hi" ? [`${q} (फ़िल्म)`, q] : [`${q} (film)`, `${q} (TV series)`, q];

  for (const candidate of directCandidates) {
    const summary = await queryWikipediaSummary(candidate, wikiLang).catch(() => null);
    if (
      summary?.extract &&
      summary.title &&
      (wikiLang === "hi" || isEntertainmentArticle(summary.description || "", summary.extract)) &&
      (wikiLang === "hi" ||
        computeVectorSimilarity(q, summary.title.replace(/\s*\([^)]*\)$/, "")) >= 0.45)
    ) {
      const cleanTitle = summary.title.replace(/\s*\([^)]*\)$/, "");
      return {
        title: cleanTitle,
        description: summary.description || (wikiLang === "hi" ? "सिनेमा और मनोरंजन" : "Cinema & Entertainment"),
        extract: summary.extract.slice(0, 320),
        poster: summary.thumbnail?.source || summary.originalimage?.source || "",
        mediaType: inferMediaType(summary.description || "", summary.extract),
        href: `/search?q=${encodeURIComponent(cleanTitle)}`,
      };
    }
  }

  const hits = await searchWikipediaEntertainment(q, wikiLang).catch(() => []);
  for (const hitTitle of hits.slice(0, 3)) {
    const summary = await queryWikipediaSummary(hitTitle, wikiLang).catch(() => null);
    if (
      summary?.extract &&
      summary.title &&
      (wikiLang === "hi" || isEntertainmentArticle(summary.description || "", summary.extract))
    ) {
      const cleanTitle = summary.title.replace(/\s*\([^)]*\)$/, "");
      return {
        title: cleanTitle,
        description: summary.description || (wikiLang === "hi" ? "सिनेमा और मनोरंजन" : "Cinema & Entertainment"),
        extract: summary.extract.slice(0, 320),
        poster: summary.thumbnail?.source || summary.originalimage?.source || "",
        mediaType: inferMediaType(summary.description || "", summary.extract),
        href: `/search?q=${encodeURIComponent(cleanTitle)}`,
      };
    }
  }

  return null;
}

/**
 * Fetches encyclopedic knowledge (plot summary, year/type description, thumbnail)
 * for virtually any movie, anime, or series worldwide via Wikipedia REST API.
 */
export async function fetchMediaKnowledge(
  rawQuery: string,
  preferredLang: "en" | "hi" = "en"
): Promise<MediaKnowledgeSummary | null> {
  const q = rawQuery.trim();
  if (q.length < 2) return null;

  const cacheKey = `wiki-knowledge:${preferredLang}:${q.toLowerCase()}`;
  return withCoalescedCache(cacheKey, 600_000, async () => {
    try {
      if (preferredLang === "hi") {
        const hiResult = await lookupInWiki(q, "hi");
        if (hiResult) return hiResult;
      }
      return await lookupInWiki(q, "en");
    } catch {
      return null;
    }
  });
}
