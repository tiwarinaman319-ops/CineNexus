import { NextResponse } from "next/server";
import {
  recordFeedbackSignal,
  getLearningSnapshot,
  getLearningVersion,
  MediaKind,
} from "@/app/lib/agents";
import { checkRateLimit, getClientIp } from "@/app/lib/rateLimit";

const FEEDBACK_GET_LIMIT = 60;
const FEEDBACK_POST_LIMIT = 60;
const FEEDBACK_WINDOW_MS = 60_000;

function sanitizeText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : undefined;
}

function sanitizeMediaType(value: unknown): MediaKind | undefined {
  if (typeof value !== "string") return undefined;
  const lower = value.toLowerCase().trim();
  if (lower === "anime") return "anime";
  if (lower === "movie") return "movie";
  if (lower === "tv" || lower === "series") return "tv";
  return undefined;
}

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`feedback:get:${ip}`, FEEDBACK_GET_LIMIT, FEEDBACK_WINDOW_MS);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  return NextResponse.json({
    success: true,
    agent: "self-learning-loop",
    snapshot: getLearningSnapshot(),
  });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`feedback:post:${ip}`, FEEDBACK_POST_LIMIT, FEEDBACK_WINDOW_MS);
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
    return NextResponse.json({ error: "Invalid feedback payload" }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;

  try {
    if (payload.type === "search_click") {
      const query = sanitizeText(payload.query, 120);
      const title = sanitizeText(payload.title, 140);
      const mediaType = sanitizeMediaType(payload.mediaType);
      if (!query || !title) {
        return NextResponse.json({ error: "Invalid search_click payload" }, { status: 400 });
      }
      recordFeedbackSignal({
        type: "search_click",
        query,
        title,
        mediaType,
      });
    } else if (payload.type === "result_feedback") {
      const query = sanitizeText(payload.query, 120) || "";
      const title = sanitizeText(payload.title, 140);
      const vote = payload.vote === "up" || payload.vote === "down" ? payload.vote : undefined;
      const mediaType = sanitizeMediaType(payload.mediaType);
      if (!title || !vote) {
        return NextResponse.json({ error: "Invalid result_feedback payload" }, { status: 400 });
      }
      recordFeedbackSignal({
        type: "result_feedback",
        query,
        title,
        vote,
        mediaType,
      });
    } else if (payload.type === "search_query") {
      const query = sanitizeText(payload.query, 120);
      const mediaType = sanitizeMediaType(payload.mediaType);
      if (!query) {
        return NextResponse.json({ error: "Invalid search_query payload" }, { status: 400 });
      }
      recordFeedbackSignal({
        type: "search_query",
        query,
        mediaType,
      });
    } else if (payload.type === "server_success") {
      const serverId = sanitizeText(payload.serverId, 40);
      if (!serverId) {
        return NextResponse.json({ error: "Invalid server_success payload" }, { status: 400 });
      }
      recordFeedbackSignal({
        type: "server_success",
        serverId,
      });
    } else if (payload.type === "genre_engage" && Array.isArray(payload.genres)) {
      const genres = payload.genres
        .slice(0, 12)
        .map((g) => sanitizeText(g, 40))
        .filter((g): g is string => Boolean(g))
        .slice(0, 6);
      if (genres.length === 0) {
        return NextResponse.json({ error: "Invalid genre_engage payload" }, { status: 400 });
      }
      recordFeedbackSignal({
        type: "genre_engage",
        genres,
      });
    } else {
      return NextResponse.json({ error: "Unsupported feedback signal type" }, { status: 400 });
    }

    return NextResponse.json({ success: true, version: getLearningVersion() });
  } catch {
    return NextResponse.json({ error: "Failed to record feedback" }, { status: 500 });
  }
}
