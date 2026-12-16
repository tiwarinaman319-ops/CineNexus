import { NextResponse } from "next/server";
import { runUserProfileAgent, SavedMediaEntry } from "@/app/lib/agents";

const sanitizeEntries = (list: unknown): SavedMediaEntry[] => {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .slice(0, 100)
    .map((item) => ({
      animeId: String(item.animeId ?? "").slice(0, 80),
      title: String(item.title ?? "").slice(0, 140),
      boardCategory: typeof item.boardCategory === "string" ? item.boardCategory.slice(0, 40) : undefined,
      addedAt: typeof item.addedAt === "string" ? item.addedAt.slice(0, 40) : undefined,
    }))
    .filter((entry) => entry.animeId && entry.title);
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const userId = typeof body.userId === "string" ? body.userId.slice(0, 80) : "guest";
    const profile = runUserProfileAgent({
      userId,
      watchlist: sanitizeEntries(body.watchlist),
      boards: sanitizeEntries(body.boards),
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
