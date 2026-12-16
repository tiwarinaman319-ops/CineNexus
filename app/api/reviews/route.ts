import { NextResponse } from "next/server";
import { runReviewAnalysisAgent } from "@/app/lib/agents";
import { checkRateLimit, getClientIp } from "@/app/lib/rateLimit";

const REVIEWS_RATE_LIMIT = 30;
const REVIEWS_WINDOW_MS = 60_000;

function sanitizeText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : undefined;
}

function sanitizeStringArray(value: unknown, maxItems: number, maxItemLength: number): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items = value
    .slice(0, maxItems * 2)
    .map((item) => sanitizeText(item, maxItemLength))
    .filter((item): item is string => Boolean(item))
    .slice(0, maxItems);
  return items.length > 0 ? items : undefined;
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`reviews:${ip}`, REVIEWS_RATE_LIMIT, REVIEWS_WINDOW_MS);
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
  const title = sanitizeText(payload.title, 120);

  let mediaId: string | number | undefined;
  if (typeof payload.mediaId === "number") {
    if (Number.isFinite(payload.mediaId) && payload.mediaId >= 0) {
      mediaId = payload.mediaId;
    }
  } else if (typeof payload.mediaId === "string") {
    mediaId = sanitizeText(payload.mediaId, 80);
  }

  if (!title && mediaId === undefined) {
    return NextResponse.json({ error: "Provide mediaId or title" }, { status: 400 });
  }

  const rating =
    typeof payload.rating === "number" && Number.isFinite(payload.rating)
      ? Math.max(0, Math.min(10, payload.rating))
      : undefined;

  try {
    const report = runReviewAnalysisAgent({
      mediaId,
      title,
      rating,
      genres: sanitizeStringArray(payload.genres, 8, 40),
      tropes: sanitizeStringArray(payload.tropes, 8, 40),
      pacing: sanitizeText(payload.pacing, 40),
      tone: sanitizeText(payload.tone, 40),
      overview: sanitizeText(payload.overview, 500),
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
