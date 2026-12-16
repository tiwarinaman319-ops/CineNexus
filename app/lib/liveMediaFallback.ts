import type { InstantSearchResult } from "@/app/lib/agents/movieSearchAgent";
import type { GlobalMediaItem } from "@/app/lib/tmdb";

interface ITunesMovieResult {
  trackId: number;
  trackName?: string;
  releaseDate?: string;
  artworkUrl100?: string;
  primaryGenreName?: string;
  longDescription?: string;
  shortDescription?: string;
  country?: string;
  artistName?: string;
}

interface TVMazeSearchItem {
  show: {
    id: number;
    name: string;
    premiered?: string | null;
    language?: string | null;
    rating?: { average?: number | null };
    image?: { medium?: string; original?: string } | null;
    summary?: string | null;
    genres?: string[];
    network?: { country?: { name?: string; code?: string } } | null;
    _embedded?: {
      cast?: Array<{
        person?: { name?: string; image?: { medium?: string } };
        character?: { name?: string };
      }>;
    };
  };
}

interface WikiSummaryResponse {
  title?: string;
  description?: string;
  extract?: string;
  thumbnail?: { source?: string };
  originalimage?: { source?: string };
}

function mapITunesToGlobal(m: ITunesMovieResult): GlobalMediaItem {
  const poster = m.artworkUrl100 ? m.artworkUrl100.replace("100x100bb", "600x600bb") : "";
  const backdrop = m.artworkUrl100 ? m.artworkUrl100.replace("100x100bb", "1200x1200bb") : poster;
  const year = m.releaseDate ? m.releaseDate.slice(0, 4) : "Movie";
  const isIndian = m.country === "IND";

  return {
    id: `itunes-${m.trackId}`,
    title: m.trackName || "Untitled Movie",
    mediaType: "movie",
    category: isIndian ? "indian" : "american",
    countryName: isIndian ? "India" : "Global Cinema",
    countryFlag: isIndian ? "🇮🇳" : "🎬",
    overview:
      m.longDescription ||
      m.shortDescription ||
      `Feature film directed by ${m.artistName || "acclaimed filmmakers"}.`,
    releaseYear: year,
    rating: 8.1,
    posterImage: poster,
    backdropImage: backdrop,
    genres: m.primaryGenreName ? [m.primaryGenreName, "Cinema"] : ["Cinema", "Drama"],
    tropes: ["Live Global Catalog"],
    pacing: "Moderate",
    tone: "Epic & Grand",
    originCountry: isIndian ? "IN" : "US",
    language: isIndian ? "Hindi / Regional" : "English",
    cast: m.artistName ? [{ name: m.artistName, character: "Director" }] : [],
  };
}

function mapTVMazeToGlobal(show: TVMazeSearchItem["show"]): GlobalMediaItem {
  const cleanSummary = show.summary ? show.summary.replace(/<[^>]*>/g, "").trim() : "";
  const countryCode = show.network?.country?.code || "US";
  const countryName = show.network?.country?.name || "International";

  let category: GlobalMediaItem["category"] = "international";
  let flag = "🌐";
  if (countryCode === "US" || countryCode === "GB") {
    category = "american";
    flag = "🇺🇸";
  } else if (countryCode === "KR") {
    category = "korean";
    flag = "🇰🇷";
  } else if (countryCode === "JP") {
    category = "japanese";
    flag = "🇯🇵";
  } else if (countryCode === "DE") {
    category = "german";
    flag = "🇩🇪";
  } else if (countryCode === "IN") {
    category = "indian";
    flag = "🇮🇳";
  } else if (countryCode === "CN") {
    category = "chinese";
    flag = "🇨🇳";
  } else if (countryCode === "ES") {
    category = "spanish";
    flag = "🇪🇸";
  }

  const cast =
    show._embedded?.cast?.slice(0, 6).map((c) => ({
      name: c.person?.name || "Cast Member",
      character: c.character?.name || "Main Role",
      image: c.person?.image?.medium,
    })) || [];

  return {
    id: `tvmaze-${show.id}`,
    title: show.name,
    mediaType: "tv",
    category,
    countryName,
    countryFlag: flag,
    overview: cleanSummary || `Acclaimed ${countryName} television series.`,
    releaseYear: show.premiered ? show.premiered.slice(0, 4) : "Series",
    rating: show.rating?.average ? Number(show.rating.average.toFixed(1)) : 8.0,
    posterImage: show.image?.original || show.image?.medium || "",
    backdropImage: show.image?.original || show.image?.medium || "",
    genres: show.genres && show.genres.length > 0 ? show.genres : ["Drama", "Series"],
    tropes: ["Live Series Catalog"],
    pacing: "Moderate",
    tone: "Emotional",
    originCountry: countryCode,
    language: show.language || "English",
    cast,
  };
}

/**
 * Fetches real movie/series info and image from Wikipedia when catalog/iTunes/TVMaze miss.
 */
async function fetchWikipediaSummary(titleOrQuery: string): Promise<GlobalMediaItem | null> {
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      `${titleOrQuery} film`
    )}&srlimit=3&format=json&origin=*`;

    const searchRes = await fetch(searchUrl, {
      signal: AbortSignal.timeout(3000),
      next: { revalidate: 3600 },
    });
    if (!searchRes.ok) return null;

    const searchData = await searchRes.json();
    const hits = (searchData?.query?.search || []) as Array<{ title: string; snippet?: string }>;
    if (hits.length === 0) return null;

    const bestHit =
      hits.find((h) => /film|movie|series|anime|drama/i.test(`${h.title} ${h.snippet || ""}`)) ||
      hits[0];

    const summaryRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(bestHit.title)}`,
      { signal: AbortSignal.timeout(3000), next: { revalidate: 3600 } }
    );
    if (!summaryRes.ok) return null;

    const summary = (await summaryRes.json()) as WikiSummaryResponse;
    if (!summary.extract) return null;

    const cleanTitle = (summary.title || bestHit.title).replace(/\s*\([^)]*film[^)]*\)/i, "").trim();
    const image =
      summary.originalimage?.source ||
      summary.thumbnail?.source ||
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=780&q=80";

    const descLower = `${summary.description || ""} ${summary.extract}`.toLowerCase();
    const isSeries = /television series|tv series|web series|anime series/i.test(descLower);
    const isIndian = /indian|hindi|bollywood|tollywood|tamil|telugu/i.test(descLower);
    const yearMatch = summary.extract.match(/\b(19\d{2}|20\d{2})\b/);

    return {
      id: `wiki-${encodeURIComponent(bestHit.title)}`,
      title: cleanTitle,
      mediaType: isSeries ? "tv" : "movie",
      category: isIndian ? "indian" : "international",
      countryName: isIndian ? "India" : "Global Cinema",
      countryFlag: isIndian ? "🇮🇳" : "🎬",
      overview: summary.extract,
      releaseYear: yearMatch ? yearMatch[1] : "Feature",
      rating: 8.0,
      posterImage: image,
      backdropImage: image,
      genres: isSeries ? ["Series", "Drama"] : ["Cinema", "Feature Film"],
      tropes: ["Wikipedia Verified Dossier"],
      pacing: "Moderate",
      tone: "Epic & Grand",
      originCountry: isIndian ? "IN" : "US",
      language: isIndian ? "Hindi / Regional" : "English / International",
    };
  } catch {
    return null;
  }
}

/**
 * Fetches live movies (iTunes US + IN), TV series (TVMaze), and Wikipedia fallback
 * with zero API keys required.
 */
export async function searchLiveGlobalCatalog(query: string): Promise<GlobalMediaItem[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const [itunesUsRes, itunesInRes, tvmazeRes] = await Promise.all([
    fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=movie&entity=movie&country=US&limit=5`,
      { signal: AbortSignal.timeout(3500), next: { revalidate: 3600 } }
    )
      .then((r) => (r.ok ? r.json() : { results: [] }))
      .catch(() => ({ results: [] })),
    fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=movie&entity=movie&country=IN&limit=4`,
      { signal: AbortSignal.timeout(3500), next: { revalidate: 3600 } }
    )
      .then((r) => (r.ok ? r.json() : { results: [] }))
      .catch(() => ({ results: [] })),
    fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`, {
      signal: AbortSignal.timeout(3500),
      next: { revalidate: 3600 },
    })
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => []),
  ]);

  const items: GlobalMediaItem[] = [];
  const seen = new Set<string>();

  const pushUnique = (item: GlobalMediaItem) => {
    const key = `${item.mediaType}:${item.title.toLowerCase()}`;
    if (!seen.has(key) && item.posterImage) {
      seen.add(key);
      items.push(item);
    }
  };

  if (Array.isArray(itunesUsRes?.results)) {
    (itunesUsRes.results as ITunesMovieResult[]).forEach((m) => {
      if (m.trackName) pushUnique(mapITunesToGlobal(m));
    });
  }

  if (Array.isArray(itunesInRes?.results)) {
    (itunesInRes.results as ITunesMovieResult[]).forEach((m) => {
      if (m.trackName) pushUnique(mapITunesToGlobal(m));
    });
  }

  if (Array.isArray(tvmazeRes)) {
    (tvmazeRes as TVMazeSearchItem[]).slice(0, 5).forEach((entry) => {
      if (entry.show?.name) pushUnique(mapTVMazeToGlobal(entry.show));
    });
  }

  // If iTunes + TVMaze returned fewer than 2 results, enrich with Wikipedia real movie/series info
  if (items.length < 2) {
    const wikiItem = await fetchWikipediaSummary(q);
    if (wikiItem) pushUnique(wikiItem);
  }

  return items;
}

/**
 * Fetches full details for a live iTunes movie, TVMaze series, Wikipedia entry, or dynamic title slug.
 */
export async function getLiveMediaById(id: string): Promise<GlobalMediaItem | null> {
  const cleanId = id.trim();

  if (cleanId.startsWith("itunes-")) {
    const trackId = cleanId.replace("itunes-", "");
    try {
      const res = await fetch(`https://itunes.apple.com/lookup?id=${encodeURIComponent(trackId)}`, {
        signal: AbortSignal.timeout(4000),
        next: { revalidate: 3600 },
      });
      if (res.ok) {
        const data = await res.json();
        const movie = data?.results?.[0] as ITunesMovieResult | undefined;
        if (movie?.trackName) return mapITunesToGlobal(movie);
      }
    } catch {
      return null;
    }
  }

  if (cleanId.startsWith("tvmaze-")) {
    const showId = cleanId.replace("tvmaze-", "");
    try {
      const res = await fetch(
        `https://api.tvmaze.com/shows/${encodeURIComponent(showId)}?embed=cast`,
        { signal: AbortSignal.timeout(4000), next: { revalidate: 3600 } }
      );
      if (res.ok) {
        const show = (await res.json()) as TVMazeSearchItem["show"];
        if (show?.name) return mapTVMazeToGlobal(show);
      }
    } catch {
      return null;
    }
  }

  if (cleanId.startsWith("wiki-")) {
    const wikiTitle = decodeURIComponent(cleanId.replace("wiki-", ""));
    return fetchWikipediaSummary(wikiTitle);
  }

  if (cleanId.startsWith("dynamic-")) {
    const rawTitle = decodeURIComponent(cleanId.replace("dynamic-", "").replace(/-/g, " "));
    const matches = await searchLiveGlobalCatalog(rawTitle);
    if (matches.length > 0) return matches[0];
    return fetchWikipediaSummary(rawTitle);
  }

  // Last-resort real info lookup for any arbitrary slug/title
  const fallbackTitle = decodeURIComponent(cleanId.replace(/[-_]/g, " "));
  return fetchWikipediaSummary(fallbackTitle);
}

/**
 * Instant search adapter returning InstantSearchResult[] for /api/search.
 */
export async function searchLiveMoviesAndSeries(query: string): Promise<InstantSearchResult[]> {
  const items = await searchLiveGlobalCatalog(query);
  return items.slice(0, 8).map((item) => ({
    id: item.id,
    title: item.title,
    type: item.mediaType,
    category: item.countryName,
    year: item.releaseYear,
    rating: item.rating,
    posterImage: item.posterImage,
    backdropImage: item.backdropImage,
    overview: item.overview.slice(0, 140),
    href: `/media/${item.id}`,
  }));
}
