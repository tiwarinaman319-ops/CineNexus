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
      episodes?: Array<{
        season?: number;
        number?: number;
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

  const episodesList = show._embedded?.episodes || [];
  const episodesPerSeason: Record<number, number> = {};
  let maxSeason = 1;
  for (const ep of episodesList) {
    const s = ep.season || 1;
    if (s > maxSeason) maxSeason = s;
    episodesPerSeason[s] = (episodesPerSeason[s] || 0) + 1;
  }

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
    seasonsCount: maxSeason,
    episodesCount: episodesPerSeason[1] || episodesList.length || 12,
    episodesPerSeason: Object.keys(episodesPerSeason).length > 0 ? episodesPerSeason : undefined,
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
        `https://api.tvmaze.com/shows/${encodeURIComponent(showId)}?embed[]=cast&embed[]=episodes`,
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

const posterCache = new Map<string, string>();

/**
 * Resolves a real poster/thumbnail URL for any movie, TV series, anime, or cartoon
 * using TVMaze, Apple iTunes, AniList, and Wikipedia (zero API keys required).
 */
export async function resolvePosterForTitle(
  title: string,
  mediaType: "movie" | "tv" | "anime" = "movie"
): Promise<string | null> {
  const clean = title.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  if (clean.length < 2) return null;

  const cacheKey = `${mediaType}:${clean.toLowerCase()}`;
  const cached = posterCache.get(cacheKey);
  if (cached) return cached;

  const remember = (url: string) => {
    if (posterCache.size >= 500) {
      const first = posterCache.keys().next().value;
      if (first) posterCache.delete(first);
    }
    posterCache.set(cacheKey, url);
    return url;
  };

  // 1. Try TVMaze for TV series
  if (mediaType === "tv") {
    try {
      const res = await fetch(
        `https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(clean)}`,
        { signal: AbortSignal.timeout(3000), next: { revalidate: 86400 } }
      );
      if (res.ok) {
        const show = await res.json();
        const img = show?.image?.original || show?.image?.medium;
        if (img) return remember(img);
      }
    } catch {
      // continue to next source
    }
  }

  // 2. Try iTunes Search (Movies + TV Seasons across US & IN)
  const itunesEntity = mediaType === "tv" ? "tvSeason" : "movie";
  const itunesMedia = mediaType === "tv" ? "tvShow" : "movie";
  for (const country of ["US", "IN"]) {
    try {
      const res = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(clean)}&media=${itunesMedia}&entity=${itunesEntity}&country=${country}&limit=1`,
        { signal: AbortSignal.timeout(3000), next: { revalidate: 86400 } }
      );
      if (res.ok) {
        const data = await res.json();
        const art = data?.results?.[0]?.artworkUrl100 as string | undefined;
        if (art) return remember(art.replace("100x100bb", "600x600bb"));
      }
    } catch {
      // continue
    }
  }

  // 3. Try AniList GraphQL for anime / cartoons / donghua
  try {
    const aniQuery = `
      query ($search: String) {
        Media(search: $search, type: ANIME, sort: [SEARCH_MATCH, POPULARITY_DESC]) {
          coverImage { extraLarge large }
        }
      }
    `;
    const aniRes = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: aniQuery, variables: { search: clean } }),
      signal: AbortSignal.timeout(3000),
      next: { revalidate: 86400 },
    });
    if (aniRes.ok) {
      const aniData = await aniRes.json();
      const cover =
        aniData?.data?.Media?.coverImage?.extraLarge ||
        aniData?.data?.Media?.coverImage?.large;
      if (cover) return remember(cover);
    }
  } catch {
    // continue
  }

  // 4. Universal Wikipedia fallback (try type-specific query first, then exact title)
  for (const wikiQuery of [
    mediaType === "tv" ? `${clean} TV series` : `${clean} film`,
    clean,
  ]) {
    const wiki = await fetchWikipediaSummary(wikiQuery);
    if (wiki?.posterImage && !wiki.posterImage.includes("images.unsplash.com")) {
      return remember(wiki.posterImage);
    }
  }

  return null;
}

interface ITunesRssEntry {
  id?: { attributes?: { "im:id"?: string } };
  "im:name"?: { label?: string };
  "im:image"?: Array<{ label?: string }>;
  summary?: { label?: string };
  "im:releaseDate"?: { label?: string };
  category?: { attributes?: { label?: string } };
}

/**
 * Fetches today's live Top Movies from Apple iTunes RSS (zero API key, auto-updates daily).
 */
export async function getLiveTopMovies(country: "us" | "in" = "us"): Promise<GlobalMediaItem[]> {
  try {
    const res = await fetch(
      `https://itunes.apple.com/${country}/rss/topmovies/limit=10/json`,
      { signal: AbortSignal.timeout(3000), next: { revalidate: 1800 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const entries = (data?.feed?.entry || []) as ITunesRssEntry[];

    return entries
      .map((entry): GlobalMediaItem | null => {
        const trackId = entry.id?.attributes?.["im:id"];
        const title = entry["im:name"]?.label;
        const imgs = entry["im:image"] || [];
        const rawImg = imgs[imgs.length - 1]?.label || "";
        const poster = rawImg.replace(/\d+x\d+bb/, "600x600bb");
        if (!trackId || !title || !poster) return null;

        const year = entry["im:releaseDate"]?.label?.slice(0, 4) || new Date().getFullYear();
        const genre = entry.category?.attributes?.label || "Cinema";
        const isIn = country === "in";

        return {
          id: `itunes-${trackId}`,
          title,
          mediaType: "movie",
          category: isIn ? "indian" : "american",
          countryName: isIn ? "India" : "USA / Global",
          countryFlag: isIn ? "🇮🇳" : "🇺🇸",
          overview: entry.summary?.label || `Trending ${genre} release.`,
          releaseYear: year,
          rating: 8.2,
          posterImage: poster,
          backdropImage: poster,
          genres: [genre, "Trending"],
          tropes: ["Live Charting Release"],
          pacing: "Moderate",
          tone: "Epic & Grand",
          originCountry: isIn ? "IN" : "US",
          language: isIn ? "Hindi / Regional" : "English",
        };
      })
      .filter((item): item is GlobalMediaItem => item !== null);
  } catch {
    return [];
  }
}
