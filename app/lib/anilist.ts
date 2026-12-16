// 0. Fetches trending anime for the homepage
export async function getTrendingAnime() {
  const query = `
    query {
      Page(page: 1, perPage: 12) {
        media(sort: TRENDING_DESC, type: ANIME, isAdult: false) {
          id
          title {
            english
            romaji
          }
          coverImage {
            extraLarge
          }
          characters(perPage: 3, sort: ROLE) {
            edges {
              node {
                id
                name {
                  full
                }
                image {
                  medium
                }
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    next: { revalidate: 3600 },
  });

  const data = await response.json();
  return data?.data?.Page?.media || [];
}

// 1. Fetches anime by category (Trending, Popular, Chinese Donghua, Korean Aeni)
export async function getAnimeByCategory(sort: string, country?: string) {
  const query = `
    query ($sort: [MediaSort], $country: CountryCode) {
      Page(page: 1, perPage: 15) {
        media(sort: $sort, type: ANIME, isAdult: false, countryOfOrigin: $country) {
          id
          title {
            english
            romaji
          }
          coverImage {
            extraLarge
          }
        }
      }
    }
  `;

  const variables: Record<string, unknown> = { sort: [sort] };
  if (country) {
    variables.country = country;
  }

  const response = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 3600 } 
  });

  const data = await response.json();
  return data?.data?.Page?.media || [];
}

// 2. Fetches full details, banner, characters, and streaming links for [id]/page.tsx
export async function getAnimeDetails(id: string) {
  const query = `
    query ($id: Int) {
      Media (id: $id, type: ANIME) {
        id
        title {
          english
          romaji
        }
        description
        bannerImage
        coverImage {
          large
        }
        trailer {
          id
          site
        }
        episodes
        nextAiringEpisode {
          episode
        }
        genres
        averageScore
        externalLinks {
          site
          url
          type
        }
        characters(sort: ROLE, perPage: 6) {
          edges {
            role
            node {
              id
              name {
                full
              }
              image {
                medium
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { id: parseInt(id, 10) } }),
    next: { revalidate: 3600 }
  });

  const data = await response.json();
  return data?.data?.Media;
}

// 3. Fetches live search results with smart alias resolution & rich metadata
const SEARCH_ALIASES: Record<string, string> = {
  // Common Abbreviations
  "shinchan": "Crayon Shin-chan",
  "crayon shinchan": "Crayon Shin-chan",
  "jjk": "Jujutsu Kaisen",
  "aot": "Attack on Titan",
  "snk": "Shingeki no Kyojin",
  "dbz": "Dragon Ball Z",
  "db": "Dragon Ball",
  "dbs": "Dragon Ball Super",
  "mha": "My Hero Academia",
  "bnha": "Boku no Hero Academia",
  "fma": "Fullmetal Alchemist",
  "fmab": "Fullmetal Alchemist: Brotherhood",
  "kny": "Demon Slayer: Kimetsu no Yaiba",
  "ds": "Demon Slayer: Kimetsu no Yaiba",
  "demon slayer": "Demon Slayer: Kimetsu no Yaiba",
  "opm": "One Punch Man",
  "sao": "Sword Art Online",
  "csm": "Chainsaw Man",
  "cote": "Classroom of the Elite",
  "hxh": "Hunter x Hunter",
  "tensura": "That Time I Got Reincarnated as a Slime",
  "slime": "That Time I Got Reincarnated as a Slime",
  "op": "One Piece",
  "tybw": "Bleach: Thousand-Year Blood War",
  "bleach tybw": "Bleach: Thousand-Year Blood War",
  "jjba": "JoJo's Bizarre Adventure",
  "jojo": "JoJo's Bizarre Adventure",
  "eva": "Neon Genesis Evangelion",
  "evangelion": "Neon Genesis Evangelion",
  "code geass": "Code Geass: Lelouch of the Rebellion",
  "death note": "Death Note",
  "mob psycho": "Mob Psycho 100",
  "dr stone": "Dr. STONE",
  "black clover": "Black Clover",
  "vinland": "Vinland Saga",
  "frieren": "Sousou no Frieren",
  "dungeon meshi": "Dungeon Meshi",
  "delicious in dungeon": "Dungeon Meshi",
  "apothecary diaries": "Kusuriya no Hitorigoto",
  "solo leveling": "Solo Leveling",
  "re zero": "Re:Zero kara Hajimeru Isekai Seikatsu",
  "rezero": "Re:Zero kara Hajimeru Isekai Seikatsu",
  "konosuba": "Kono Subarashii Sekai ni Shukufuku wo!",
  "mushoku": "Mushoku Tensei: Isekai Ittara Honki Dasu",
  "mushoku tensei": "Mushoku Tensei: Isekai Ittara Honki Dasu",
  "shield hero": "Tate no Yuusha no Nariagari",
  "eminence in shadow": "Kage no Jitsuryokusha ni Naritakute!",
  "spy x family": "SPY×FAMILY",
  "spy family": "SPY×FAMILY",
  "bocchi": "Bocchi the Rock!",
  "bocchi the rock": "Bocchi the Rock!",
  "kaguya": "Kaguya-sama wa Kokurasetai",
  "kaguya sama": "Kaguya-sama wa Kokurasetai",
  "cyberpunk": "Cyberpunk: Edgerunners",
  "edgerunners": "Cyberpunk: Edgerunners",
  "arcane": "Arcane",
  "avatar": "Avatar: The Last Airbender",
  "ben 10": "Ben 10",
  "tom and jerry": "Tom and Jerry",
  "doraemon": "Doraemon",

  // Iconic Character to Main Anime Mappings
  "goku": "Dragon Ball Z",
  "son goku": "Dragon Ball Z",
  "vegeta": "Dragon Ball Z",
  "luffy": "One Piece",
  "monkey d luffy": "One Piece",
  "zoro": "One Piece",
  "roronoa zoro": "One Piece",
  "naruto": "Naruto",
  "naruto uzumaki": "Naruto",
  "sasuke": "Naruto",
  "itachi": "Naruto Shippuden",
  "kakashi": "Naruto",
  "gojo": "Jujutsu Kaisen",
  "satoru gojo": "Jujutsu Kaisen",
  "sukuna": "Jujutsu Kaisen",
  "tanjiro": "Demon Slayer: Kimetsu no Yaiba",
  "nezuko": "Demon Slayer: Kimetsu no Yaiba",
  "zenitsu": "Demon Slayer: Kimetsu no Yaiba",
  "rengoku": "Demon Slayer -Kimetsu no Yaiba- The Movie: Mugen Train",
  "levi": "Attack on Titan",
  "levi ackerman": "Attack on Titan",
  "eren": "Attack on Titan",
  "eren yeager": "Attack on Titan",
  "saitama": "One Punch Man",
  "light yagami": "Death Note",
  "kira": "Death Note",
  "lelouch": "Code Geass: Lelouch of the Rebellion",
  "killua": "Hunter x Hunter",
  "gon": "Hunter x Hunter",
  "deku": "My Hero Academia",
  "izuku midoriya": "My Hero Academia",
  "bakugo": "My Hero Academia",
  "rimuru": "That Time I Got Reincarnated as a Slime",
  "anya": "SPY×FAMILY",
  "anya forger": "SPY×FAMILY",
  "denji": "Chainsaw Man",
  "makima": "Chainsaw Man",

  // Common Misspellings & Slang
  "naturo": "Naruto",
  "doremon": "Doraemon",
  "doramon": "Doraemon",
  "shin chan": "Crayon Shin-chan",
  "one peice": "One Piece",
  "sqid game": "Squid Game",
  "openheimer": "Oppenheimer",
  "interstelar": "Interstellar",
  "steins gate": "Steins;Gate",
  "steind gate": "Steins;Gate",
  "dandadan": "Dandadan",
  "dan da dan": "Dandadan",
  "kaiju no 8": "Kaiju No. 8",
  "kaiju": "Kaiju No. 8",
  "nobita": "Doraemon",
  "shizuka": "Doraemon",
  "gian": "Doraemon",
  "suneo": "Doraemon",
  "boruto": "Boruto: Naruto Next Generations",
  "pokemon": "Pocket Monsters",
  "beyblade": "Bakuten Shoot Beyblade",
  "haikyuu": "Haikyuu!!",
  "haikyu": "Haikyuu!!",
  "blue lock": "Blue Lock",
  "kuroko": "Kuroko no Basket",
  "slam dunk": "Slam Dunk",
  "your name": "Kimi no Na wa.",
  "kimi no nawa": "Kimi no Na wa.",
  "spirited away": "Sen to Chihiro no Kamikakushi",
  "suzume": "Suzume no Tojimari",
  "weathering with you": "Tenki no Ko",
  "silent voice": "Koe no Katachi",
  "a silent voice": "Koe no Katachi",
  "princess mononoke": "Mononoke Hime",
  "howl's moving castle": "Howl no Ugoku Shiro",
  "howls moving castle": "Howl no Ugoku Shiro",
  "ghibli": "Sen to Chihiro no Kamikakushi",
  "deathnote": "Death Note",
  "onepunchman": "One Punch Man",
  "one punch": "One Punch Man",
  "fullmetal": "Fullmetal Alchemist: Brotherhood",
  "mob": "Mob Psycho 100",
  "slayer": "Demon Slayer: Kimetsu no Yaiba",
  "tokyo ghoul": "Tokyo Ghoul",
  "tokyoghoul": "Tokyo Ghoul",
  "kaneki": "Tokyo Ghoul",
  "sung jin woo": "Solo Leveling",
  "jinwoo": "Solo Leveling",
  "shadow monarch": "Solo Leveling",
  "luffy gear 5": "One Piece",
  "gear 5": "One Piece",
  "straw hat": "One Piece"
};

const ANILIST_GENRES = [
  "Action", "Adventure", "Comedy", "Drama", "Ecchi", "Fantasy", 
  "Horror", "Mahou Shoujo", "Mecha", "Music", "Mystery", 
  "Psychological", "Romance", "Sci-Fi", "Slice of Life", "Sports", 
  "Supernatural", "Thriller"
];

export async function searchAnime(keyword: string) {
  const clean = keyword.trim();
  if (!clean) return [];
  
  // Strip common query filler words like "anime", "best", "top", "series", "movies"
  const stripped = clean
    .replace(/\b(anime|best|top|series|shows?|films?|movies?)\b/gi, "")
    .trim();
  const effectiveTerm = stripped.length >= 2 ? stripped : clean;

  const lower = effectiveTerm.toLowerCase();
  const resolved = SEARCH_ALIASES[lower] || effectiveTerm;

  const standardQuery = `
    query ($search: String) {
      Page(page: 1, perPage: 50) {
        media(search: $search, type: ANIME, isAdult: false, sort: [SEARCH_MATCH, POPULARITY_DESC]) {
          id
          title {
            english
            romaji
          }
          description
          format
          countryOfOrigin
          status
          studios(isMain: true) {
            nodes {
              name
            }
          }
          coverImage {
            extraLarge
            large
          }
          bannerImage
          genres
          averageScore
          episodes
          startDate {
            year
          }
          characters(perPage: 4, sort: ROLE) {
            edges {
              node {
                id
                name {
                  full
                }
                image {
                  medium
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: standardQuery, variables: { search: resolved } }),
      cache: 'no-store'
    });

    const data = await response.json();
    const primaryResults = data?.data?.Page?.media || [];

    if (primaryResults.length > 0) {
      return primaryResults;
    }

    // Fallback 1: Character search on AniList if direct media search returned 0
    const charQuery = `
      query ($search: String) {
        Page(page: 1, perPage: 6) {
          characters(search: $search) {
            name {
              full
            }
            media(type: ANIME, sort: POPULARITY_DESC, perPage: 4) {
              nodes {
                id
                title {
                  english
                  romaji
                }
                coverImage {
                  extraLarge
                  large
                }
                bannerImage
                genres
                averageScore
                episodes
                startDate {
                  year
                }
                characters(perPage: 3, sort: ROLE) {
                  edges {
                    node {
                      id
                      name {
                        full
                      }
                      image {
                        medium
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    `;

    const charRes = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: charQuery, variables: { search: clean } }),
      cache: 'no-store'
    });

    const charData = await charRes.json();
    const characters = charData?.data?.Page?.characters || [];
    
    // Flatten and deduplicate anime associated with matching characters
    interface AniListCharMediaNode {
      id: number;
      title?: {
        english?: string | null;
        romaji?: string | null;
      };
      coverImage?: {
        extraLarge?: string | null;
        large?: string | null;
      };
      bannerImage?: string | null;
      genres?: string[];
      averageScore?: number | null;
      episodes?: number | null;
      startDate?: {
        year?: number | null;
      };
      characters?: {
        edges?: Array<{
          node: {
            id: number;
            name: { full: string };
            image: { medium: string };
          };
        }>;
      };
    }

    interface AniListCharNode {
      media?: {
        nodes?: AniListCharMediaNode[];
      };
    }

    const charMediaMap = new Map<number, AniListCharMediaNode>();
    (characters as AniListCharNode[]).forEach((c) => {
      c.media?.nodes?.forEach((m) => {
        if (!charMediaMap.has(m.id)) {
          charMediaMap.set(m.id, m);
        }
      });
    });

    if (charMediaMap.size > 0) {
      return Array.from(charMediaMap.values());
    }

    // Fallback 2: Check if search query matches any known genre
    const matchedGenre = ANILIST_GENRES.find(g => 
      lower === g.toLowerCase() || lower.includes(g.toLowerCase())
    );

    if (matchedGenre) {
      const genreQuery = `
        query ($genre: String) {
          Page(page: 1, perPage: 24) {
            media(genre: $genre, type: ANIME, sort: POPULARITY_DESC, isAdult: false) {
              id
              title {
                english
                romaji
              }
              coverImage {
                extraLarge
                large
              }
              bannerImage
              genres
              averageScore
              episodes
              startDate {
                year
              }
              characters(perPage: 3, sort: ROLE) {
                edges {
                  node {
                    id
                    name {
                      full
                    }
                    image {
                      medium
                    }
                  }
                }
              }
            }
          }
        }
      `;

      const genreRes = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: genreQuery, variables: { genre: matchedGenre } }),
        cache: 'no-store'
      });

      const genreData = await genreRes.json();
      return genreData?.data?.Page?.media || [];
    }

    return [];
  } catch (err) {
    console.error("searchAnime error:", err);
    return [];
  }
}
// 4. Fetches a curated list of anime officially streamed by Muse/Ani-One on YouTube
export async function getCuratedFreeAnime() {
  // Popular IDs: Spy x Family, Mushoku Tensei, Tokyo Revengers, Slime, OPM, Chainsaw Man, etc.
  const curatedIds = [140960, 108465, 120120, 101280, 21087, 127230, 21507, 113415, 105333, 98659, 11061, 12189];
  
  const query = `
    query ($idIn: [Int]) {
      Page(page: 1, perPage: 12) {
        media(id_in: $idIn, type: ANIME, sort: POPULARITY_DESC) {
          id
          title {
            english
            romaji
          }
          coverImage {
            extraLarge
          }
        }
      }
    }
  `;

  const response = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { idIn: curatedIds } }),
    next: { revalidate: 3600 }
  });

  const data = await response.json();
  return data?.data?.Page?.media || [];
}
// 5. Fetches Nostalgic Childhood Classics
export async function getNostalgicCartoons() {
  // A curated list of valid AniList IDs for guaranteed nostalgic hits.
  // DBZ, Naruto, One Piece, Bleach, HxH (The Shonen Legends)
  // Doraemon, Shin-chan, Pokemon, Ninja Hattori, Kiteretsu, Kochikame (TV Classics)
  // Beyblade, Digimon, Sailor Moon, InuYasha, Yu-Gi-Oh!, Bakugan, Transformers (After-school hits)
  // Voltron / GoLion, Gatchaman (To cover the Power Rangers / Super Sentai vibe)
  const classicIds = [
    813, 20, 21, 269, 11061, 
    2144, 966, 527, 4936, 3346, 
    3545, 288, 552, 530, 249, 
    481, 10033, 2268, 1535, 2389
  ];
  
  // Clean GraphQL string with no invalid JavaScript comments
  const query = `
    query ($idIn: [Int]) {
      Page(page: 1, perPage: 25) {
        media(id_in: $idIn, type: ANIME) {
          id
          title {
            english
            romaji
          }
          coverImage {
            extraLarge
          }
        }
      }
    }
  `;

  try {
    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { idIn: classicIds } }),
      next: { revalidate: 3600 }
    });

    const data = await response.json();
    return data?.data?.Page?.media || [];
  } catch (error) {
    console.error("Failed to fetch nostalgic cartoons:", error);
    return [];
  }
}
// 6. Fetches Anime Airing Today
export async function getAiringToday() {
  const startOfDay = Math.floor(new Date().setHours(0, 0, 0, 0) / 1000);
  const endOfDay = Math.floor(new Date().setHours(23, 59, 59, 999) / 1000);

  const query = `
    query ($start: Int, $end: Int) {
      Page(page: 1, perPage: 10) {
        airingSchedules(airingAt_greater: $start, airingAt_lesser: $end, sort: TIME) {
          episode
          airingAt
          media {
            id
            title {
              english
              romaji
            }
            coverImage {
              extraLarge
            }
          }
        }
      }
    }
  `;

  try {
    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables: { start: startOfDay, end: endOfDay } }),
      next: { revalidate: 900 }
    });

    const data = await response.json();
    return data?.data?.Page?.airingSchedules || [];
  } catch (error) {
    console.error("Failed to fetch airing schedule:", error);
    return [];
  }
}
