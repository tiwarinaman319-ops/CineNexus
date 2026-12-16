import { NextResponse } from "next/server";
import { runReviewAnalysisAgent } from "@/app/lib/agents";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const title = typeof body.title === "string" ? body.title.slice(0, 120).trim() : undefined;
    const mediaId =
      typeof body.mediaId === "string" || typeof body.mediaId === "number"
        ? body.mediaId
        : undefined;

    if (!title && mediaId === undefined) {
      return NextResponse.json({ error: "Provide mediaId or title" }, { status: 400 });
    }

    const report = runReviewAnalysisAgent({
      mediaId,
      title,
      rating: typeof body.rating === "number" ? Math.max(0, Math.min(10, body.rating)) : undefined,
      genres: Array.isArray(body.genres) ? body.genres.filter((g: unknown) => typeof g === "string").slice(0, 8) : undefined,
      tropes: Array.isArray(body.tropes) ? body.tropes.filter((t: unknown) => typeof t === "string").slice(0, 8) : undefined,
      pacing: typeof body.pacing === "string" ? body.pacing.slice(0, 40) : undefined,
      tone: typeof body.tone === "string" ? body.tone.slice(0, 40) : undefined,
      overview: typeof body.overview === "string" ? body.overview.slice(0, 500) : undefined,
    });

    return NextResponse.json({
      success: true,
      agent: "review-analysis-agent",
      report,
    });
  } catch (error: unknown) {
    console.error("Review Analysis API error:", error);
    return NextResponse.json({ error: "Failed to analyze reviews" }, { status: 500 });
  }
}
