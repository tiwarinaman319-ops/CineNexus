export interface SportsServer {
  id: string;
  name: string;
  quality: string;
  language: string;
  url: string;
}

export interface ScoreCenter {
  name: string;
  description: string;
  url: string;
}

export const SPORTS_SERVERS: SportsServer[] = [
  {
    id: "sports-hub",
    name: "Web2TV Sports Hub",
    quality: "Multi-Channel",
    language: "All Sports",
    url: "https://web2tv.pages.dev/sports",
  },
  {
    id: "h2sd",
    name: "Sports Server 1 (H2SD)",
    quality: "SD Live",
    language: "Hindi",
    url: "https://web2tv.pages.dev/sportz?id=H2SD",
  },
  {
    id: "e2hd",
    name: "Sports Server 2 (E2HD)",
    quality: "HD Live",
    language: "English",
    url: "https://web2tv.pages.dev/sportz?id=E2HD",
  },
  {
    id: "e2sd",
    name: "Sports Server 3 (E2SD)",
    quality: "SD Live",
    language: "English",
    url: "https://web2tv.pages.dev/sportz?id=E2SD",
  },
];

export const SCORE_CENTERS: ScoreCenter[] = [
  {
    name: "Cricbuzz Live Scores",
    description: "Ball-by-ball commentary, live scorecards & match schedule",
    url: "https://www.cricbuzz.com/cricket-match/live-scores",
  },
  {
    name: "ESPNcricinfo Live",
    description: "Live stats, pitch reports, wagon wheels & series standings",
    url: "https://www.espncricinfo.com/live-cricket-score",
  },
  {
    name: "JioHotstar Sports",
    description: "Official sports portal for cricket, football & kabaddi",
    url: "https://www.hotstar.com/in/sports/cricket",
  },
];
