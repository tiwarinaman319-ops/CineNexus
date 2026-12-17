import { NextResponse } from "next/server";
import { withCoalescedCache } from "@/app/lib/requestCache";

const CRICKET_CACHE_TTL_MS = 15_000;
const CRICKET_CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
};

export interface CricketTeamScore {
  name: string;
  shortName: string;
  score: string;
  logo?: string;
}

export interface LiveCricketMatch {
  id: string;
  series: string;
  name: string;
  status: string;
  state: "in" | "pre" | "post";
  teams: CricketTeamScore[];
}

export interface BatterRow {
  name: string;
  dismissal: string;
  runs: string;
  balls: string;
  fours: string;
  sixes: string;
  strikeRate: string;
}

export interface BowlerRow {
  name: string;
  overs: string;
  maidens: string;
  runs: string;
  wickets: string;
  economy: string;
}

export interface InningsScorecard {
  teamName: string;
  batters: BatterRow[];
  bowlers: BowlerRow[];
}

interface EspnCompetitor {
  team?: {
    displayName?: string;
    abbreviation?: string;
    logo?: string;
  };
  score?: string;
}

interface EspnEvent {
  id?: string;
  name?: string;
  status?: {
    type?: {
      state?: "in" | "pre" | "post";
      shortDetail?: string;
      detail?: string;
    };
  };
  competitions?: Array<{
    competitors?: EspnCompetitor[];
  }>;
}

interface EspnLeagueBlock {
  league?: { name?: string };
  events?: EspnEvent[];
}

interface EspnAthleteStat {
  athlete?: { displayName?: string; shortName?: string };
  stats?: string[];
  reason?: string;
  didNotPlay?: boolean;
}

interface EspnStatGroup {
  name?: string;
  keys?: string[];
  athletes?: EspnAthleteStat[];
}

interface EspnBoxscoreTeam {
  team?: { displayName?: string; shortDisplayName?: string };
  statistics?: EspnStatGroup[];
}

async function fetchFullScorecard(matchId: string): Promise<InningsScorecard[]> {
  try {
    const res = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/cricket/summary?event=${encodeURIComponent(matchId)}`,
      { signal: AbortSignal.timeout(4500), cache: "no-store" }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const boxTeams = (data?.boxscore?.players || []) as EspnBoxscoreTeam[];
    const inningsList: InningsScorecard[] = [];

    for (const bt of boxTeams) {
      const teamName = bt.team?.displayName || bt.team?.shortDisplayName || "Team";
      const statsGroups = bt.statistics || [];
      const batters: BatterRow[] = [];
      const bowlers: BowlerRow[] = [];

      for (const group of statsGroups) {
        const gName = (group.name || "").toLowerCase();
        const keys = (group.keys || []).map((k) => k.toLowerCase());
        const athletes = group.athletes || [];

        if (gName.includes("bat") || keys.includes("runs") && keys.includes("balls")) {
          const idxR = keys.indexOf("runs");
          const idxB = keys.indexOf("balls");
          const idx4 = keys.indexOf("fours");
          const idx6 = keys.indexOf("sixes");
          const idxSR = keys.indexOf("strikerate");

          for (const a of athletes) {
            if (a.didNotPlay) continue;
            const s = a.stats || [];
            batters.push({
              name: a.athlete?.displayName || a.athlete?.shortName || "Batter",
              dismissal: a.reason || "not out",
              runs: idxR >= 0 ? s[idxR] ?? "0" : s[0] ?? "0",
              balls: idxB >= 0 ? s[idxB] ?? "0" : s[1] ?? "0",
              fours: idx4 >= 0 ? s[idx4] ?? "0" : s[2] ?? "0",
              sixes: idx6 >= 0 ? s[idx6] ?? "0" : s[3] ?? "0",
              strikeRate: idxSR >= 0 ? s[idxSR] ?? "0.0" : s[4] ?? "0.0",
            });
          }
        } else if (gName.includes("bowl") || keys.includes("overs") || keys.includes("wickets")) {
          const idxO = keys.indexOf("overs");
          const idxM = keys.indexOf("maidens");
          const idxR = keys.indexOf("conceded") >= 0 ? keys.indexOf("conceded") : keys.indexOf("runs");
          const idxW = keys.indexOf("wickets");
          const idxE = keys.indexOf("economyrate") >= 0 ? keys.indexOf("economyrate") : keys.indexOf("economy");

          for (const a of athletes) {
            if (a.didNotPlay) continue;
            const s = a.stats || [];
            bowlers.push({
              name: a.athlete?.displayName || a.athlete?.shortName || "Bowler",
              overs: idxO >= 0 ? s[idxO] ?? "0" : s[0] ?? "0",
              maidens: idxM >= 0 ? s[idxM] ?? "0" : s[1] ?? "0",
              runs: idxR >= 0 ? s[idxR] ?? "0" : s[2] ?? "0",
              wickets: idxW >= 0 ? s[idxW] ?? "0" : s[3] ?? "0",
              economy: idxE >= 0 ? s[idxE] ?? "0.0" : s[4] ?? "0.0",
            });
          }
        }
      }

      if (batters.length > 0 || bowlers.length > 0) {
        inningsList.push({ teamName, batters, bowlers });
      }
    }

    return inningsList;
  } catch {
    return [];
  }
}

async function fetchScorepanelMatches(): Promise<LiveCricketMatch[] | null> {
  const res = await fetch("https://site.api.espn.com/apis/site/v2/sports/cricket/scorepanel", {
    signal: AbortSignal.timeout(4000),
    cache: "no-store",
  });

  if (!res.ok) {
    return null;
  }

  const data = await res.json();
  const scores = (data?.scores || []) as EspnLeagueBlock[];
  const matches: LiveCricketMatch[] = [];

  for (const block of scores) {
    const series = block.league?.name || "International Cricket";
    for (const ev of block.events || []) {
      const competitors = ev.competitions?.[0]?.competitors || [];
      const teams: CricketTeamScore[] = competitors.map((c) => ({
        name: c.team?.displayName || "Team",
        shortName: c.team?.abbreviation || "TM",
        score: c.score || "-",
        logo: c.team?.logo,
      }));

      matches.push({
        id: String(ev.id || ev.name || matches.length),
        series,
        name: ev.name || teams.map((t) => t.shortName).join(" vs "),
        status: ev.status?.type?.shortDetail || ev.status?.type?.detail || "Scheduled",
        state: ev.status?.type?.state || "pre",
        teams,
      });
    }
  }

  // Prioritize live ("in") matches first, with India matches boosted to #1
  matches.sort((a, b) => {
    const aLive = a.state === "in" ? 2 : a.state === "post" ? 1 : 0;
    const bLive = b.state === "in" ? 2 : b.state === "post" ? 1 : 0;
    if (aLive !== bLive) return bLive - aLive;
    const aIndia = /india/i.test(a.name) ? 1 : 0;
    const bIndia = /india/i.test(b.name) ? 1 : 0;
    return bIndia - aIndia;
  });

  return matches.slice(0, 12);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawMatchId = searchParams.get("matchId")?.trim() || "";
  const requestedMatchId = /^[a-zA-Z0-9_-]{1,40}$/.test(rawMatchId) ? rawMatchId : undefined;

  try {
    const matches = await withCoalescedCache("cricket:scorepanel", CRICKET_CACHE_TTL_MS, fetchScorepanelMatches);

    if (!matches) {
      return NextResponse.json({
        matches: [],
        scorecard: [],
        activeMatchId: null,
        updatedAt: new Date().toISOString(),
      });
    }

    const activeMatchId = requestedMatchId || matches[0]?.id || null;
    const scorecard = activeMatchId
      ? await withCoalescedCache(`cricket:scorecard:${activeMatchId}`, CRICKET_CACHE_TTL_MS, () =>
          fetchFullScorecard(activeMatchId)
        )
      : [];

    return NextResponse.json(
      {
        matches,
        activeMatchId,
        scorecard,
        updatedAt: new Date().toISOString(),
      },
      { headers: CRICKET_CACHE_HEADERS }
    );
  } catch (error) {
    console.error("Live cricket scores error:", error);
    return NextResponse.json({
      matches: [],
      scorecard: [],
      activeMatchId: null,
      updatedAt: new Date().toISOString(),
    });
  }
}
