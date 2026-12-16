import { NextResponse } from "next/server";
import { runUserProfileAgent, SavedMediaEntry } from "@/app/lib/agents";
import { checkRateLimit, getClientIp } from "@/app/lib/rateLimit";

const PROFILE_RATE_LIMIT = 30;
const PROFILE_WINDOW_MS = 60_000;

function sanitizeText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : undefined;
}

const sanitizeEntries = (list: unknown): SavedMediaEntry[] => {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object" && !Array.isArray(item))
    .slice(0, 100)
    .map((item) => {
      const rawAnimeId =
        typeof item.animeId === "string"
          ? item.animeId
          : typeof item.animeId === "number" && Number.isFinite(item.animeId)
            ? String(item.animeId)
            : "";
      const animeId = sanitizeText(rawAnimeId, 80) ?? "";
      const title = sanitizeText(item.title, 140) ?? "";
      return {
        animeId,
        title,
        boardCategory: sanitizeText(item.boardCategory, 40),
        addedAt: sanitizeText(item.addedAt, 40),
      };
    })
    .filter((entry) => entry.animeId.length > 0 && entry.title.length > 0);
};

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`profile:${ip}`, PROFILE_RATE_LIMIT, PROFILE_WINDOW_MS);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;
  const userId = sanitizeText(payload.userId, 80) ?? "guest";

  try {
    const profile = runUserProfileAgent({
      userId,
      watchlist: sanitizeEntries(payload.watchlist),
      boards: sanitizeEntries(payload.boards),
    });

    return NextResponse.json({
      success: true,
      agent: "user-profile-agent",
      profile,
    });
  } catch (error: unknown) {
    console.error("User Profile API error:", error);
    return NextResponse.json({ error: "Failed to build user profile" }, { status: 500 });
  }
}
