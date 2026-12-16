import { NextResponse } from "next/server";
import { runMovieSearchAgent } from "@/app/lib/agents";
export type { InstantSearchResult } from "@/app/lib/agents";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQuery = searchParams.get("q")?.trim() || "";

  if (!rawQuery) {
    return NextResponse.json({ results: [] });
  }

  if (rawQuery.length > 120) {
    return NextResponse.json(
      { error: "Search query must be 120 characters or fewer", results: [] },
      { status: 400 }
    );
  }

  try {
    const data = await runMovieSearchAgent(rawQuery, 8);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Instant search API error:", error);
    return NextResponse.json({ query: rawQuery, total: 0, results: [] }, { status: 500 });
  }
}
