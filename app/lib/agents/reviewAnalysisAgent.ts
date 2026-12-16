import { COMPREHENSIVE_GLOBAL_CATALOG, GlobalMediaItem } from "@/app/lib/tmdb";

export interface ReviewAnalysisReport {
  title: string;
  mediaId: string | number;
  rating: number;
  consensusLabel: "Universal Acclaim" | "Highly Praised" | "Divisive Cult Favorite" | "Mixed Reception";
  sentimentScore: number;
  strengths: string[];
  viewerWarnings: string[];
  audienceFit: string[];
  thematicTags: string[];
  summary: string;
}

/**
 * Review Analysis Agent:
 * Synthesizes critic/audience consensus, thematic strengths, pacing/tone warnings,
 * and viewer-fit signals for a given media item.
 */
export function runReviewAnalysisAgent(params: {
  mediaId?: string | number;
  title?: string;
  rating?: number;
  genres?: string[];
  tropes?: string[];
  pacing?: string;
  tone?: string;
  overview?: string;
}): ReviewAnalysisReport {
  let matched: GlobalMediaItem | undefined;

  if (params.mediaId !== undefined) {
    matched = COMPREHENSIVE_GLOBAL_CATALOG.find(
      (item) => String(item.id) === String(params.mediaId) || String(item.tmdbId) === String(params.mediaId)
    );
  }
  if (!matched && params.title) {
    const q = params.title.toLowerCase().trim();
    matched = COMPREHENSIVE_GLOBAL_CATALOG.find((item) => item.title.toLowerCase().includes(q));
  }

  const title = matched?.title || params.title || "Untitled Feature";
  const mediaId = matched?.id || params.mediaId || "custom";
  const rating = typeof params.rating === "number" ? params.rating : matched?.rating ?? 8.2;
  const genres = params.genres?.length ? params.genres : matched?.genres ?? ["Drama"];
  const tropes = params.tropes?.length ? params.tropes : matched?.tropes ?? [];
  const pacing = params.pacing || matched?.pacing || "Moderate";
  const tone = params.tone || matched?.tone || "Emotional";

  let consensusLabel: ReviewAnalysisReport["consensusLabel"] = "Mixed Reception";
  if (rating >= 9.0) consensusLabel = "Universal Acclaim";
  else if (rating >= 8.2) consensusLabel = "Highly Praised";
  else if (rating >= 7.4) consensusLabel = "Divisive Cult Favorite";

  const sentimentScore = Math.round(Math.min(99, Math.max(55, rating * 10.4)));

  const strengths: string[] = [
    `Strong ${genres.slice(0, 2).join(" & ")} execution (${rating.toFixed(1)}/10 consensus)`,
    `${pacing} narrative rhythm keeps viewer engagement high`,
    `${tone} atmosphere consistently praised in audience reviews`,
  ];

  const viewerWarnings: string[] = [];
  if (tone.toLowerCase().includes("dark") || tone.toLowerCase().includes("gritty")) {
    viewerWarnings.push("Contains intense, morally grey, or emotionally heavy themes");
  }
  if (pacing.toLowerCase().includes("slow")) {
    viewerWarnings.push("Slow-burn opening requires patience before major payoffs");
  }
  if (viewerWarnings.length === 0) {
    viewerWarnings.push("Accessible pacing with minimal barrier to entry");
  }

  const audienceFit = [
    `Fans of ${genres[0] || "character-driven"} storytelling`,
    ...tropes.slice(0, 2).map((t) => `Viewers who enjoy "${t}" arcs`),
  ];

  return {
    title,
    mediaId,
    rating,
    consensusLabel,
    sentimentScore,
    strengths,
    viewerWarnings,
    audienceFit,
    thematicTags: [...new Set([...genres, ...tropes])].slice(0, 6),
    summary: `${title} holds a ${consensusLabel.toLowerCase()} standing (${sentimentScore}% positive sentiment), driven by its ${tone.toLowerCase()} tone and ${pacing.toLowerCase()} pacing.`,
  };
}
