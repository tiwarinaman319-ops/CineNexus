"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Construction, X, CheckCircle2 } from "lucide-react";

export default function DevelopingPhaseModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [featureName, setFeatureName] = useState("Experimental Feature");
  const [description, setDescription] = useState("");

  useEffect(() => {
    const handleOpen = (e: Event) => {
      const customEvent = e as CustomEvent<{ name?: string; desc?: string }>;
      setFeatureName(customEvent.detail?.name || "Next-Gen AI Feature");
      setDescription(customEvent.detail?.desc || "");
      setIsOpen(true);
    };

    window.addEventListener("open-developing-modal", handleOpen);
    return () => window.removeEventListener("open-developing-modal", handleOpen);
  }, []);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-lg rounded-3xl bg-neutral-900 border border-white/10 p-6 md:p-8 shadow-2xl overflow-hidden"
        >
          {/* Background Glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 blur-[100px] pointer-events-none" />

          {/* Close Button */}
          <button
            onClick={() => setIsOpen(false)}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-neutral-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Content */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Construction className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                In Active Development • Sprint Cycle 3
              </span>
              <h3 className="text-xl font-black text-white mt-0.5">{featureName}</h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed mb-6">
            {description || (
              <>
                Our neural engineering team is actively training the multi-region inference pipeline and optimizing latency for this capability. It will roll out in the next scheduled deployment.
              </>
            )}
          </p>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/5 mb-6 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <CheckCircle2 className="w-4 h-4" /> Fully Active &amp; Operational Right Now:
            </div>
            <ul className="text-neutral-400 space-y-1 pl-6 list-disc text-[11px]">
              <li>Free Streaming (HiAnime, Tubi TV, YouTube Full Movies, Viki)</li>
              <li>Multi-Agent Semantic Scene Search with timestamp seeking</li>
              <li>Spoiler-Safe Lore Graph with timeline sliders</li>
              <li>Dual-Language Immersion Subtitle Inspector</li>
              <li>Interactive Guest Watchlists &amp; Curated Tier Boards</li>
            </ul>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              onClick={() => setIsOpen(false)}
              className="px-5 py-2.5 rounded-xl bg-white text-black font-bold text-xs hover:bg-neutral-200 transition-colors shadow-lg"
            >
              Continue Exploring Active Features
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

// Global helper to trigger modal from any component
export function triggerDevelopingModal(name: string, desc?: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("open-developing-modal", {
        detail: { name, desc }
      })
    );
  }
}
