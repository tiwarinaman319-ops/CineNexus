"use client";

import { useEffect, useState } from "react";
import { Sparkles, ThumbsUp, AlertTriangle, Users } from "lucide-react";
import type { ReviewAnalysisReport } from "../lib/agents";

interface ReviewAnalysisCardProps {
  mediaId: string | number;
  title: string;
  rating?: number;
  genres?: string[];
  tropes?: string[];
  pacing?: string;
  tone?: string;
}

export default function ReviewAnalysisCard({
  mediaId,
  title,
  rating,
  genres,
  tropes,
  pacing,
  tone,
}: ReviewAnalysisCardProps) {
  const [report, setReport] = useState<ReviewAnalysisReport | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mediaId, title, rating, genres, tropes, pacing, tone }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.report) {
          setReport(data.report);
        }
      })
      .catch(() => {
        // ignore
      });

    return () => {
      active = false;
    };
  }, [mediaId, title, rating, genres, tropes, pacing, tone]);

  if (!report) return null;

  return (
    <div className="mb-8 p-5 md:p-6 rounded-3xl bg-white/[0.03] border border-white/10 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-purple-400" />
          <h3 className="text-sm font-black text-white uppercase tracking-wider">
            AI Review &amp; Audience Analysis
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">
            {report.consensusLabel}
          </span>
          <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 font-bold">
            {report.sentimentScore}% Positive
          </span>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-neutral-300 mb-4 leading-relaxed">{report.summary}</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-2xl bg-black/30 border border-white/5">
          <p className="font-bold text-emerald-400 flex items-center gap-1.5 mb-1.5">
            <ThumbsUp className="w-3.5 h-3.5" /> Strengths
          </p>
          <ul className="space-y-1 text-neutral-300">
            {report.strengths.map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </div>

        <div className="p-3 rounded-2xl bg-black/30 border border-white/5">
          <p className="font-bold text-amber-400 flex items-center gap-1.5 mb-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> Viewer Notes
          </p>
          <ul className="space-y-1 text-neutral-300">
            {report.viewerWarnings.map((w, i) => (
              <li key={i}>• {w}</li>
            ))}
          </ul>
        </div>

        <div className="p-3 rounded-2xl bg-black/30 border border-white/5">
          <p className="font-bold text-cyan-400 flex items-center gap-1.5 mb-1.5">
            <Users className="w-3.5 h-3.5" /> Best For
          </p>
          <ul className="space-y-1 text-neutral-300">
            {report.audienceFit.map((a, i) => (
              <li key={i}>• {a}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
