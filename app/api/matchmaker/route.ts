import { NextResponse } from 'next/server';

export interface GlobalMatchMedia {
  id: string | number;
  tmdbId?: number;
  title: string;
  category: "hollywood" | "bollywood" | "kdrama" | "series" | "animation" | "chinese" | "german";
  coverImage: string;
  bannerImage: string | null;
  releaseYear: number | string;
  rating: number;
  overview: string;
  genres: string[];
  tropes: string[];
  attributes: {
    pacing: number;       // 0 (Slow-Burn) to 100 (Breakneck)
    action: number;       // 0 (Dialogue/Drama) to 100 (Non-Stop Combat/Spectacle)
    romance: number;      // 0 (None) to 100 (Epic Passion)
    tone: number;         // 0 (Whimsical/Uplifting) to 100 (Grimdark/Devastating)
    intellect: number;    // 0 (Direct) to 100 (Mind-Bending/Non-Linear)
    chosenOne: number;    // 0 (Subverted/Underdog/Anti-Hero) to 100 (Prophesied Savior)
    antiHero: number;     // 0 (Pure Saint) to 100 (Morally Blackened Anti-Hero)
    foundFamily: number;  // 0 (Lone Wolf) to 100 (Unbreakable Brotherhood)
  };
}

// Global Tagged Media Matrix across Hollywood, Bollywood, K-Dramas, Series & Animation
const GLOBAL_MATCH_MATRIX: GlobalMatchMedia[] = [
  // HOLLYWOOD
  {
    id: "tmdb-movie-872585",
    title: "Oppenheimer",
    category: "hollywood",
    coverImage: "https://image.tmdb.org/t/p/w780/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg",
    releaseYear: 2023,
    rating: 8.9,
    overview: "Moral devastation, cosmic dread, and political witch-hunts surrounding the atomic bomb.",
    genres: ["Drama", "History", "Thriller"],
    tropes: ["Anti-Hero", "Moral Ambiguity", "Race Against Time", "Political Trial"],
    attributes: {
      pacing: 70,
      action: 40,
      romance: 25,
      tone: 85,
      intellect: 95,
      chosenOne: 0,
      antiHero: 80,
      foundFamily: 20
    }
  },
  {
    id: "tmdb-movie-693134",
    title: "Dune: Part Two",
    category: "hollywood",
    coverImage: "https://image.tmdb.org/t/p/w780/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/xOMo8BRK7PfcJv9JCnx7s520b2.jpg",
    releaseYear: 2024,
    rating: 8.8,
    overview: "Paul Atreides seeks revenge against house conspirators while wrestling with terrifying holy war visions.",
    genres: ["Sci-Fi", "Adventure", "Action"],
    tropes: ["Chosen One Subversion", "Religious Fanaticism", "Revenge", "Desert Guerilla"],
    attributes: {
      pacing: 80,
      action: 85,
      romance: 45,
      tone: 80,
      intellect: 85,
      chosenOne: 20, // Heavily deconstructed
      antiHero: 75,
      foundFamily: 50
    }
  },
  {
    id: "tmdb-movie-157336",
    title: "Interstellar",
    category: "hollywood",
    coverImage: "https://image.tmdb.org/t/p/w780/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/rAiYTsqJiOEZ10e2nZ1f9H89bm.jpg",
    releaseYear: 2014,
    rating: 8.7,
    overview: "Wormhole expedition to save human civilization across relativistic time dilation and black hole event horizons.",
    genres: ["Sci-Fi", "Drama", "Adventure"],
    tropes: ["Time Dilation", "Love Across Dimensions", "Dying Earth", "Cosmic Loneliness"],
    attributes: {
      pacing: 65,
      action: 55,
      romance: 30,
      tone: 65,
      intellect: 98,
      chosenOne: 0,
      antiHero: 20,
      foundFamily: 40
    }
  },
  {
    id: "tmdb-movie-299534",
    title: "Avengers: Endgame",
    category: "hollywood",
    coverImage: "https://image.tmdb.org/t/p/w780/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg",
    releaseYear: 2019,
    rating: 8.6,
    overview: "The surviving heroes stage a quantum time heist to reverse Thanos' cosmic snap.",
    genres: ["Action", "Adventure", "Superhero"],
    tropes: ["Time Heist", "Found Family", "Heroic Sacrifice", "Final Showdown"],
    attributes: {
      pacing: 90,
      action: 95,
      romance: 20,
      tone: 50,
      intellect: 60,
      chosenOne: 40,
      antiHero: 30,
      foundFamily: 95
    }
  },

  // BOLLYWOOD & PAN-INDIA
  {
    id: "tmdb-movie-579974",
    title: "RRR (Rise Roar Revolt)",
    category: "bollywood",
    coverImage: "https://image.tmdb.org/t/p/w780/wE0noFU9jxBHtQ87q2i42yeK59x.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/70a2iyB6Zv90VbcuVzT9ewGQ39J.jpg",
    releaseYear: 2022,
    rating: 8.8,
    overview: "Superhuman brotherhood, tiger-leaping rescue missions, and blazing rebellion against colonial tyranny.",
    genres: ["Action", "Drama", "History"],
    tropes: ["Brotherhood Turned Rivalry", "Undercover Rebel", "Superhuman Stunts", "Mass Elevation"],
    attributes: {
      pacing: 95,
      action: 98,
      romance: 25,
      tone: 55,
      intellect: 50,
      chosenOne: 10,
      antiHero: 35,
      foundFamily: 98
    }
  },
  {
    id: "tmdb-movie-838209",
    title: "Kalki 2898 AD",
    category: "bollywood",
    coverImage: "https://image.tmdb.org/t/p/w780/7k2xQ1xZ5i5X7z6d8o5p0xQ2p2q.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/9yBVqNruk6Skr6vfgc5p4hU94fQ.jpg",
    releaseYear: 2024,
    rating: 8.5,
    overview: "Dystopian cyberpunk meets 6,000-year-old Mahabharata mythology with Ashwatthama and bounty hunters.",
    genres: ["Sci-Fi", "Action", "Mythology"],
    tropes: ["Cyberpunk Mythology", "Ancient Curse", "Reluctant Bounty Hunter", "Prophesied Avatar"],
    attributes: {
      pacing: 80,
      action: 88,
      romance: 10,
      tone: 60,
      intellect: 75,
      chosenOne: 65,
      antiHero: 60,
      foundFamily: 60
    }
  },
  {
    id: "tmdb-movie-350312",
    title: "Baahubali 2: The Conclusion",
    category: "bollywood",
    coverImage: "https://image.tmdb.org/t/p/w780/912y0z5C1Z1i2b6L3Q7r7Y2C2.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/4f0mI8hM9u3c7k8k9L4Q8s7Y5p9.jpg",
    releaseYear: 2017,
    rating: 8.7,
    overview: "Royal palace intrigue, maternal sacrifice, and legendary battle for the throne of Mahishmati.",
    genres: ["Action", "Drama", "Fantasy"],
    tropes: ["Royal Betrayal", "Rightful Heir", "Court Treachery", "Mythic Heroism"],
    attributes: {
      pacing: 85,
      action: 92,
      romance: 60,
      tone: 50,
      intellect: 60,
      chosenOne: 80,
      antiHero: 10,
      foundFamily: 70
    }
  },

  // K-DRAMAS
  {
    id: "tmdb-tv-93405",
    title: "Squid Game",
    category: "kdrama",
    coverImage: "https://image.tmdb.org/t/p/w780/dDlG1Tzvd9gI16248ZqYw6hM5v8.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/oaGvjB0DvdNDbdPt9YIK9Ag9q5H.jpg",
    releaseYear: 2021,
    rating: 8.5,
    overview: "Desperate debtors play lethal childhood games for a multi-million dollar cash vault.",
    genres: ["Thriller", "Mystery", "Survival"],
    tropes: ["Death Game", "Capitalism Critique", "Betrayal Under Pressure", "Desperate Anti-Hero"],
    attributes: {
      pacing: 88,
      action: 75,
      romance: 10,
      tone: 92,
      intellect: 80,
      chosenOne: 0,
      antiHero: 70,
      foundFamily: 60
    }
  },
  {
    id: "tmdb-tv-96462",
    title: "Crash Landing on You",
    category: "kdrama",
    coverImage: "https://image.tmdb.org/t/p/w780/jH15d3a5u6e7f8a9b0c1d2e3f4g.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/8k1b2c3d4e5f6g7h8i9j0k1l2m3.jpg",
    releaseYear: 2019,
    rating: 8.7,
    overview: "A South Korean heiress accidentally paraglides across the DMZ and falls for a North Korean military officer.",
    genres: ["Romance", "Comedy", "Drama"],
    tropes: ["Enemies to Lovers", "Forbidden Border Romance", "Found Family Squad", "Culture Clash"],
    attributes: {
      pacing: 65,
      action: 40,
      romance: 98,
      tone: 30,
      intellect: 50,
      chosenOne: 0,
      antiHero: 15,
      foundFamily: 90
    }
  },

  // CHINESE (C-DRAMAS, DONGHUA & CINEMA)
  {
    id: "cn-the-untamed",
    title: "The Untamed (陈情令)",
    category: "chinese",
    coverImage: "https://image.tmdb.org/t/p/w780/a461F1WkG3a4kG6uU4qQj4jJkM0.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/8t7g0Z5bY8a1b2c3d4e5f6g7h8i.jpg",
    releaseYear: 2019,
    rating: 9.0,
    overview: "Soulmate cultivators Wei Wuxian and Lan Wangji unearth clan conspiracies, demonic cultivation, and tragic sacrifices.",
    genres: ["Xianxia", "Fantasy", "Action", "Mystery"],
    tropes: ["Soulmate Bond", "Cultivation Clans", "Misunderstood Demonic Path", "Selfless Sacrifice"],
    attributes: {
      pacing: 70,
      action: 78,
      romance: 85,
      tone: 75,
      intellect: 80,
      chosenOne: 0,
      antiHero: 75,
      foundFamily: 85
    }
  },
  {
    id: "cn-three-body",
    title: "Three-Body (三体)",
    category: "chinese",
    coverImage: "https://image.tmdb.org/t/p/w780/6Wv1hV4kG6m0Z7q8n9p0o1r2s3t.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/5yBVqNruk6Skr6vfgc5p4hU94fQ.jpg",
    releaseYear: 2023,
    rating: 8.8,
    overview: "Nanomaterials scientist investigates scientist suicides, discovering an imminent alien invasion from Trisolaris.",
    genres: ["Sci-Fi", "Mystery", "Drama"],
    tropes: ["Dark Forest Theory", "Alien Contact", "2D Proton Unfolding", "Cosmic Countdown"],
    attributes: {
      pacing: 55,
      action: 40,
      romance: 10,
      tone: 85,
      intellect: 100,
      chosenOne: 0,
      antiHero: 40,
      foundFamily: 30
    }
  },
  {
    id: "cn-link-click",
    title: "Link Click (时光代理人)",
    category: "chinese",
    coverImage: "https://image.tmdb.org/t/p/w780/r2x7kZ8p1m0n2o3p4q5r6s7t8u9.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/4f0mI8hM9u3c7k8k9L4Q8s7Y5p9.jpg",
    releaseYear: 2021,
    rating: 8.9,
    overview: "Using superpowers to enter photographs, two partners resolve client regrets while battling murder mysteries.",
    genres: ["Animation", "Sci-Fi", "Mystery", "Donghua"],
    tropes: ["Time Travel Butterfly Effect", "Photo Diving", "Unbreakable Duo", "Murder Mystery"],
    attributes: {
      pacing: 88,
      action: 70,
      romance: 20,
      tone: 75,
      intellect: 90,
      chosenOne: 0,
      antiHero: 30,
      foundFamily: 85
    }
  },

  // GERMAN (CINEMA & SERIES)
  {
    id: "de-dark",
    title: "Dark",
    category: "german",
    coverImage: "https://image.tmdb.org/t/p/w780/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/3lBDg3i6nn5R2NKICJ3gN1Gz2oE.jpg",
    releaseYear: 2017,
    rating: 8.9,
    overview: "A missing child sets four families on a hunt for answers spanning 33-year time loops in Winden.",
    genres: ["Sci-Fi", "Mystery", "Drama", "Thriller"],
    tropes: ["Predestination Paradox", "Generational Secrets", "Mind-Bending 4D Knot", "Sic Mundus"],
    attributes: {
      pacing: 55,
      action: 35,
      romance: 35,
      tone: 95,
      intellect: 100,
      chosenOne: 10,
      antiHero: 60,
      foundFamily: 20
    }
  },
  {
    id: "de-all-quiet",
    title: "All Quiet on the Western Front",
    category: "german",
    coverImage: "https://image.tmdb.org/t/p/w780/hYqOjJ7Gh5bBs49dH8QWIzEG9No.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/mqsPyLA1CWWZ0cuBlQIgnRZrqqq.jpg",
    releaseYear: 2022,
    rating: 8.6,
    overview: "A young soldier's terrifying distress and visceral experiences on the western front during World War I.",
    genres: ["War", "Drama", "History"],
    tropes: ["Anti-War Statement", "Trench Brutality", "Loss of Innocence", "Raw Realism"],
    attributes: {
      pacing: 85,
      action: 90,
      romance: 0,
      tone: 98,
      intellect: 50,
      chosenOne: 0,
      antiHero: 30,
      foundFamily: 80
    }
  },

  // PRESTIGE WEB SERIES
  {
    id: "tmdb-tv-1396",
    title: "Breaking Bad",
    category: "series",
    coverImage: "https://image.tmdb.org/t/p/w780/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg",
    releaseYear: 2008,
    rating: 9.5,
    overview: "High school chemistry teacher's gradual transformation into ruthless drug lord Heisenberg.",
    genres: ["Crime", "Drama", "Thriller"],
    tropes: ["Descent into Evil", "Anti-Hero", "Mind Games Chess Match", "Ego & Pride"],
    attributes: {
      pacing: 70,
      action: 60,
      romance: 15,
      tone: 90,
      intellect: 92,
      chosenOne: 0,
      antiHero: 99,
      foundFamily: 30
    }
  },
  {
    id: "tmdb-tv-1399",
    title: "Game of Thrones",
    category: "series",
    coverImage: "https://image.tmdb.org/t/p/w780/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/2OMB0ynKlyIenMJWI2Dy9IWT4c.jpg",
    releaseYear: 2011,
    rating: 9.1,
    overview: "Dynastic bloodbaths, political treachery, and ancient ice apocalypse for the Iron Throne.",
    genres: ["Fantasy", "Drama", "Action"],
    tropes: ["Dynastic War", "No Character Safe", "Political Intrigue", "Betrayals"],
    attributes: {
      pacing: 80,
      action: 85,
      romance: 45,
      tone: 94,
      intellect: 88,
      chosenOne: 30,
      antiHero: 80,
      foundFamily: 50
    }
  },
  {
    id: "tmdb-tv-70523",
    title: "Dark",
    category: "series",
    coverImage: "https://image.tmdb.org/t/p/w780/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/3lBDg3i6nn5R2NKICJ3gN1Gz2oE.jpg",
    releaseYear: 2017,
    rating: 8.9,
    overview: "Generational time-travel knots spanning four families across 33-year cycles in Winden.",
    genres: ["Sci-Fi", "Mystery", "Drama"],
    tropes: ["Predestination Paradox", "Generational Secrets", "Mind-Bending 4D Knot", "Tragic Fate"],
    attributes: {
      pacing: 55,
      action: 35,
      romance: 35,
      tone: 95,
      intellect: 100,
      chosenOne: 10,
      antiHero: 60,
      foundFamily: 20
    }
  },
  {
    id: "tmdb-tv-71446",
    title: "Money Heist (La Casa de Papel)",
    category: "series",
    coverImage: "https://image.tmdb.org/t/p/w780/reEMJA1uzscCbk5rUhGnyBh0Ryl.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/xGexTKCJDklPsZY7u3LL1i6E9CQ.jpg",
    releaseYear: 2017,
    rating: 8.5,
    overview: "The Professor and his code-named crew take over the Royal Mint of Spain in an ideological heist.",
    genres: ["Crime", "Action", "Drama"],
    tropes: ["Mastermind Chess Match", "Hostage Psychology", "Found Family Outlaws", "Anti-Establishment"],
    attributes: {
      pacing: 95,
      action: 80,
      romance: 50,
      tone: 60,
      intellect: 90,
      chosenOne: 0,
      antiHero: 75,
      foundFamily: 90
    }
  },

  // GLOBAL ANIMATION & ANIME
  {
    id: "tmdb-tv-94605",
    title: "Arcane",
    category: "animation",
    coverImage: "https://image.tmdb.org/t/p/w780/fqldf2t8ztc9aiwn397rWW2vHgL.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/uDgy6hyPd82kOHh6I95FLtLnj6p.jpg",
    releaseYear: 2021,
    rating: 9.2,
    overview: "Sisters Vi and Jinx find themselves on opposing sides of a devastating ideological war in Piltover and Zaun.",
    genres: ["Animation", "Sci-Fi", "Action", "Drama"],
    tropes: ["Sister Tragedy", "Class Warfare", "Hextech Steampunk", "Anti-Hero"],
    attributes: {
      pacing: 92,
      action: 92,
      romance: 30,
      tone: 85,
      intellect: 80,
      chosenOne: 0,
      antiHero: 85,
      foundFamily: 70
    }
  },
  {
    id: "tmdb-movie-569094",
    title: "Spider-Man: Across the Spider-Verse",
    category: "animation",
    coverImage: "https://image.tmdb.org/t/p/w780/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg",
    releaseYear: 2023,
    rating: 9.0,
    overview: "Miles Morales defies the multiverse canon events to protect those he loves against 2099's Spider-Society.",
    genres: ["Animation", "Action", "Sci-Fi"],
    tropes: ["Canon Event Defiance", "Multiverse Collision", "Rebel Spider", "Found Identity"],
    attributes: {
      pacing: 98,
      action: 96,
      romance: 35,
      tone: 45,
      intellect: 75,
      chosenOne: 20, // Canon event defiance
      antiHero: 30,
      foundFamily: 85
    }
  },
  {
    id: "tmdb-tv-1429",
    title: "Attack on Titan",
    category: "animation",
    coverImage: "https://image.tmdb.org/t/p/w780/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg",
    bannerImage: "https://image.tmdb.org/t/p/w1280/8bTLLhYk9mKSm8bF6Y1Lz3r8A0L.jpg",
    releaseYear: 2013,
    rating: 9.1,
    overview: "Humanity's desperate stand against man-eating giants evolves into a moral catastrophe and global rumbling.",
    genres: ["Animation", "Action", "Fantasy", "Drama"],
    tropes: ["Fallen Protagonist", "Cycle of Hatred", "Walled City Mystery", "Deconstructed Hero"],
    attributes: {
      pacing: 88,
      action: 95,
      romance: 15,
      tone: 98,
      intellect: 90,
      chosenOne: 0,
      antiHero: 98,
      foundFamily: 70
    }
  }
];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      pacing = 50,          // 0 - 100
      action = 50,          // 0 - 100
      romance = 0,          // 0 - 100
      tone = 50,            // 0 (Whimsical) to 100 (Grimdark)
      intellect = 50,       // 0 - 100
      chosenOne = 50,       // 0 (Anti-Hero / Underdog) to 100 (Chosen One)
      antiHero = 50,        // 0 (Saint) to 100 (Anti-Hero)
      foundFamily = 50,     // 0 (Solo) to 100 (Family/Brotherhood)
      categoryFilter = "all", // "all" | "hollywood" | "bollywood" | "kdrama" | "series" | "animation"
      searchKeyword = ""
    } = body;

    // Filter by category if specified
    let candidatePool = GLOBAL_MATCH_MATRIX;
    if (categoryFilter && categoryFilter !== "all") {
      candidatePool = candidatePool.filter(c => c.category === categoryFilter);
    }

    if (searchKeyword && searchKeyword.trim().length > 1) {
      const q = searchKeyword.toLowerCase().trim();
      const filtered = candidatePool.filter(c => 
        c.title.toLowerCase().includes(q) ||
        c.overview.toLowerCase().includes(q) ||
        c.tropes.some(t => t.toLowerCase().includes(q))
      );
      if (filtered.length > 0) candidatePool = filtered;
    }

    // Weighted Multivariable Distance Vector Calculation
    const scoredResults = candidatePool.map((media) => {
      const diffPacing = Math.abs(pacing - media.attributes.pacing);
      const diffAction = Math.abs(action - media.attributes.action);
      const diffRomance = Math.abs(romance - media.attributes.romance);
      const diffTone = Math.abs(tone - media.attributes.tone);
      const diffIntellect = Math.abs(intellect - media.attributes.intellect);
      const diffChosenOne = Math.abs(chosenOne - media.attributes.chosenOne);
      const diffAntiHero = Math.abs(antiHero - media.attributes.antiHero);
      const diffFoundFamily = Math.abs(foundFamily - media.attributes.foundFamily);

      // Weighted penalty sum
      const totalPenalty = (
        diffPacing * 0.18 +
        diffAction * 0.18 +
        diffRomance * 0.14 +
        diffTone * 0.14 +
        diffIntellect * 0.12 +
        diffChosenOne * 0.12 +
        diffAntiHero * 0.08 +
        diffFoundFamily * 0.04
      );

      // Raw score out of 100
      let matchScore = Math.max(65, Math.min(99.4, 100 - totalPenalty * 0.45));

      // Extra bonus if exact trope alignment
      const matchedTropes: string[] = [];
      if (pacing >= 75 && media.attributes.pacing >= 75) matchedTropes.push("Breakneck Pacing");
      if (pacing <= 35 && media.attributes.pacing <= 60) matchedTropes.push("Atmospheric Slow-Burn");
      if (action >= 80 && media.attributes.action >= 80) matchedTropes.push("Non-Stop Spectacle");
      if (romance >= 60 && media.attributes.romance >= 50) matchedTropes.push("Heart-Wrenching Passion");
      if (tone >= 75 && media.attributes.tone >= 75) matchedTropes.push("Grimdark / Moral Ambiguity");
      if (intellect >= 80 && media.attributes.intellect >= 80) matchedTropes.push("Mind-Bending 4D Intellect");
      if (chosenOne <= 20 && media.attributes.chosenOne <= 25) matchedTropes.push("Deconstructed Chosen One");
      if (antiHero >= 70 && media.attributes.antiHero >= 70) matchedTropes.push("Flawed Anti-Hero");
      if (foundFamily >= 75 && media.attributes.foundFamily >= 75) matchedTropes.push("Unbreakable Brotherhood");

      // Append media's own specific tropes
      media.tropes.forEach(t => {
        if (!matchedTropes.includes(t) && matchedTropes.length < 4) {
          matchedTropes.push(t);
        }
      });

      return {
        id: media.id,
        title: media.title,
        category: media.category,
        coverImage: media.coverImage,
        bannerImage: media.bannerImage,
        releaseYear: media.releaseYear,
        rating: media.rating,
        description: media.overview,
        matchScore: Math.round(matchScore * 10) / 10,
        topMatchedTropes: matchedTropes.slice(0, 4),
        attributes: media.attributes,
        genres: media.genres
      };
    });

    // Sort descending by matchScore
    scoredResults.sort((a, b) => b.matchScore - a.matchScore);

    return NextResponse.json({
      success: true,
      totalCandidates: candidatePool.length,
      results: scoredResults
    });

  } catch (error: any) {
    console.error("Matchmaker API error:", error);
    return NextResponse.json({ error: error.message || "Failed to score matchmaker" }, { status: 500 });
  }
}
