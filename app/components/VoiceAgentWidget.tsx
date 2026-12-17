"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { resolveBestSpeechTranscript } from "../lib/agents/fuzzyMatcher";

interface VoiceResultItem {
  id: string | number;
  title: string;
  href: string;
  poster: string;
  mediaType: "anime" | "movie" | "tv";
  rating: number;
  reason: string;
}

interface VoiceQuickLink {
  label: string;
  href: string;
  description: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  query?: string;
  status?: string;
  results?: VoiceResultItem[];
  links?: VoiceQuickLink[];
  streaming?: boolean;
}

type StreamEvent =
  | { type: "status"; step: string; message: string }
  | { type: "chunk"; text: string }
  | { type: "results"; results: VoiceResultItem[] }
  | { type: "links"; links: VoiceQuickLink[] }
  | {
      type: "done";
      learnedQueries: number;
      topGenres: Array<{ genre: string; score: number }>;
    };

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as WindowWithSpeech;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const subscribeNoop = () => () => {};
const getClientSpeechSupport = () => getSpeechRecognitionCtor() !== null;
const getServerSpeechSupport = () => false;

const QUICK_PROMPTS = [
  "Recommend action anime",
  "Top sci-fi movies",
  "Live cricket stream",
  "Video won't play",
];

function createMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function VoiceAgentWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceLang, setVoiceLang] = useState<"en-IN" | "hi-IN" | "en-US" | "ja-JP">("en-IN");
  const [isStreaming, setIsStreaming] = useState(false);
  const [pendingVoiceText, setPendingVoiceText] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [learnedCount, setLearnedCount] = useState(0);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, "up" | "down">>({});
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I'm the CineNexus Voice Agent. Ask me for anime, movie, or series picks, or say what's not working and I'll guide you.",
    },
  ]);

  const speechSupported = useSyncExternalStore(
    subscribeNoop,
    getClientSpeechSupport,
    getServerSpeechSupport
  );

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const interimRef = useRef<string>("");
  const submittedFinalRef = useRef<boolean>(false);
  const voiceSendTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesRef = useRef<ChatMessage[]>(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback(
    (text: string) => {
      if (isMuted || typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      const trimmed = text
        .replace(/[*_`#⚠️]/g, "")
        .replace(/\n+/g, ". ")
        .trim();
      if (!trimmed) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(trimmed);
      utterance.lang = voiceLang;
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find((v) => v.lang.toLowerCase() === voiceLang.toLowerCase()) ??
        voices.find((v) =>
          v.lang.toLowerCase().startsWith(voiceLang.split("-")[0].toLowerCase())
        );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      utterance.rate = 1.02;
      utterance.pitch = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [isMuted, voiceLang]
  );

  const stopAll = useCallback(() => {
    abortControllerRef.current?.abort();
    stopSpeaking();
    setIsStreaming(false);
    setMessages((prev) =>
      prev.map((m) =>
        m.streaming ? { ...m, status: undefined, streaming: false } : m
      )
    );
  }, [stopSpeaking]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      abortControllerRef.current?.abort();
      if (voiceSendTimerRef.current) {
        clearTimeout(voiceSendTimerRef.current);
      }
      stopSpeaking();
    };
  }, [stopSpeaking]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;
      if (voiceSendTimerRef.current) {
        clearTimeout(voiceSendTimerRef.current);
        voiceSendTimerRef.current = null;
      }
      setPendingVoiceText(null);

      // Interrupt any active speech or in-flight stream immediately (barge-in)
      stopSpeaking();
      abortControllerRef.current?.abort();

      // Handle voice/text interruption & mute commands directly
      if (/^(stop|stop speaking|quiet|shut up|pause|cancel)$/i.test(text)) {
        setIsStreaming(false);
        setMessages((prev) => [
          ...prev.map((m) =>
            m.streaming ? { ...m, status: undefined, streaming: false } : m
          ),
          { id: createMessageId(), role: "user", text },
          {
            id: createMessageId(),
            role: "assistant",
            text: "Stopped. Ask whenever you're ready.",
          },
        ]);
        return;
      }

      if (/^(mute|mute voice|silence)$/i.test(text)) {
        setIsMuted(true);
        setIsStreaming(false);
        setMessages((prev) => [
          ...prev.map((m) =>
            m.streaming ? { ...m, status: undefined, streaming: false } : m
          ),
          { id: createMessageId(), role: "user", text },
          {
            id: createMessageId(),
            role: "assistant",
            text: "Voice output muted. You can unmute anytime using the speaker icon.",
          },
        ]);
        return;
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      const userMsgId = createMessageId();
      const assistantMsgId = createMessageId();

      setMessages((prev) => [
        ...prev,
        { id: userMsgId, role: "user", text },
        {
          id: assistantMsgId,
          role: "assistant",
          text: "",
          query: text,
          status: "Connecting...",
          streaming: true,
        },
      ]);
      setInput("");
      setIsStreaming(true);

      let accumulatedText = "";

      try {
        const lastWithResults = [...messagesRef.current]
          .reverse()
          .find((m) => m.role === "assistant" && m.results && m.results.length > 0);
        const res = await fetch("/api/voice-agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            lang: voiceLang,
            contextResults: lastWithResults?.results ?? [],
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const fallbackMsg =
            res.status === 429
              ? "You're sending requests too quickly. Please wait a few seconds."
              : "Unable to reach the voice agent right now. Please try again.";
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? { ...m, text: fallbackMsg, status: undefined, streaming: false }
                : m
            )
          );
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;

            let event: StreamEvent;
            try {
              event = JSON.parse(trimmed) as StreamEvent;
            } catch {
              continue;
            }

            if (event.type === "status") {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, status: event.message } : m
                )
              );
            } else if (event.type === "chunk") {
              accumulatedText += event.text;
              const nextText = accumulatedText;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, text: nextText, status: undefined }
                    : m
                )
              );
            } else if (event.type === "results") {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, results: event.results } : m
                )
              );
            } else if (event.type === "links") {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, links: event.links } : m
                )
              );
            } else if (event.type === "done") {
              setLearnedCount(event.learnedQueries);
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, status: undefined, streaming: false }
                    : m
                )
              );
            }
          }
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, streaming: false, status: undefined } : m
          )
        );
        speakText(accumulatedText);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  text: "Connection interrupted. Please try again.",
                  status: undefined,
                  streaming: false,
                }
              : m
          )
        );
      } finally {
        setIsStreaming(false);
      }
    },
    [speakText, stopSpeaking, voiceLang]
  );

  const handleFeedback = useCallback(
    async (
      messageId: string,
      item: VoiceResultItem,
      query: string | undefined,
      liked: boolean
    ) => {
      const key = `${messageId}:${String(item.id)}`;
      setFeedbackMap((prev) => ({ ...prev, [key]: liked ? "up" : "down" }));

      try {
        const res = await fetch("/api/voice-agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: "",
            feedback: {
              title: item.title,
              query: query || item.mediaType,
              liked,
            },
          }),
        });

        if (res.ok && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
          }
          for (const line of buffer.split("\n")) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            try {
              const evt = JSON.parse(trimmed) as StreamEvent;
              if (evt.type === "done") {
                setLearnedCount(evt.learnedQueries);
              }
            } catch {
              // ignore malformed line
            }
          }
        }
      } catch {
        // non-blocking feedback failure
      }
    },
    []
  );

  const toggleListening = useCallback(async () => {
    setMicError(null);
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
      setInterimTranscript("");
      return;
    }

    if (typeof window !== "undefined" && !window.isSecureContext) {
      setMicError(
        "Microphone access requires HTTPS or localhost. Open the site over https:// or localhost to use voice input."
      );
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicError(
        "Voice microphone requires Chrome, Edge, or Safari over HTTPS/localhost. You can type your question below."
      );
      return;
    }

    // Explicitly trigger the browser's microphone permission prompt if not yet granted
    if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch (err) {
        const name = err instanceof Error ? err.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setMicError(
            "Microphone is blocked by your browser/OS. Click the (i) icon next to localhost:3000 -> Site settings -> Microphone -> Allow (and check Windows Microphone Privacy settings), then reload."
          );
        } else if (name === "NotFoundError") {
          setMicError("No microphone device found on this system.");
        } else {
          setMicError("Unable to access microphone. Check browser permissions or type below.");
        }
        return;
      }
    }

    stopSpeaking();
    // Brief delay so speaker audio doesn't bleed into microphone startup
    await new Promise((resolve) => setTimeout(resolve, 250));
    try {
      recognitionRef.current?.abort();
    } catch {
      // ignore
    }

    const scheduleVoiceSubmit = (transcriptText: string) => {
      if (voiceSendTimerRef.current) {
        clearTimeout(voiceSendTimerRef.current);
      }
      setInput(transcriptText);
      setPendingVoiceText(transcriptText);
      voiceSendTimerRef.current = setTimeout(() => {
        setPendingVoiceText(null);
        void sendMessage(transcriptText);
      }, 1600);
    };

    const recognition = new Ctor();
    recognition.lang = voiceLang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 5;
    interimRef.current = "";
    submittedFinalRef.current = false;

    recognition.onstart = () => {
      setIsListening(true);
      setInterimTranscript("");
    };

    recognition.onresult = (event) => {
      let interim = "";
      const finalAlternatives: string[] = [];

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result.isFinal) {
          for (let j = 0; j < result.length; j += 1) {
            const alt = result[j]?.transcript?.trim();
            if (alt) finalAlternatives.push(alt);
          }
        } else {
          const transcript = result[0]?.transcript ?? "";
          interim += transcript;
        }
      }

      if (interim) {
        const cleanInterim = interim.trim();
        interimRef.current = cleanInterim;
        setInterimTranscript(cleanInterim);
      }

      if (finalAlternatives.length > 0) {
        const resolved = resolveBestSpeechTranscript(finalAlternatives);
        submittedFinalRef.current = true;
        interimRef.current = "";
        setInterimTranscript("");
        setIsListening(false);
        scheduleVoiceSubmit(resolved);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      setInterimTranscript("");
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setMicError("Microphone permission denied. Allow mic access in your browser address bar.");
      } else if (event.error === "no-speech") {
        setMicError("No speech detected. Tap the mic and speak clearly.");
      } else if (event.error !== "aborted") {
        setMicError(`Voice input error (${event.error}). Try typing or tap mic again.`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      const pending = interimRef.current.trim();
      if (!submittedFinalRef.current && pending) {
        interimRef.current = "";
        setInterimTranscript("");
        scheduleVoiceSubmit(resolveBestSpeechTranscript([pending]));
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setMicError("Could not start microphone. Please try again.");
    }
  }, [isListening, sendMessage, stopSpeaking, voiceLang]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (nextMuted) {
      stopSpeaking();
    }
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-5 z-[70] pointer-events-auto flex flex-col items-end gap-3">
      {isOpen && (
        <section
          aria-label="CineNexus Voice Agent"
          className="w-[calc(100vw-2.5rem)] sm:w-[390px] max-h-[72vh] flex flex-col rounded-2xl bg-[#0a0c12]/90 backdrop-blur-2xl border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.75)] text-white overflow-hidden"
        >
          {/* Header */}
          <header className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/[0.03]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-rose-500 flex items-center justify-center shadow-[0_0_18px_rgba(168,85,247,0.45)]">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-sm font-semibold tracking-tight text-white">
                  CineNexus Voice Agent
                </h2>
                <p className="text-[11px] text-neutral-400">
                  {isListening
                    ? "Listening to your voice..."
                    : isSpeaking
                      ? "Speaking... tap Stop or Mic to interrupt"
                      : isStreaming
                        ? "Thinking..."
                        : learnedCount > 0
                          ? `Adaptive mode • ${learnedCount} learned signals`
                          : "Real-time search & support"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {(isSpeaking || isStreaming) && (
                <button
                  type="button"
                  onClick={stopAll}
                  aria-label="Stop voice agent"
                  title="Stop speaking / generating"
                  className="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 hover:bg-rose-500/30 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop</span>
                </button>
              )}
              <select
                value={voiceLang}
                onChange={(e) =>
                  setVoiceLang(e.target.value as "en-IN" | "hi-IN" | "en-US" | "ja-JP")
                }
                aria-label="Voice recognition accent"
                title="Voice recognition language/accent"
                className="bg-white/[0.06] border border-white/10 rounded-lg px-1.5 py-1 text-[10px] font-bold text-neutral-200 focus:outline-none cursor-pointer"
              >
                <option value="en-IN" className="bg-[#0a0c12]">EN-IN</option>
                <option value="hi-IN" className="bg-[#0a0c12]">HI-IN</option>
                <option value="en-US" className="bg-[#0a0c12]">EN-US</option>
                <option value="ja-JP" className="bg-[#0a0c12]">JA-JP</option>
              </select>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute voice output" : "Mute voice output"}
                title={isMuted ? "Unmute voice output" : "Mute voice output"}
                className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-neutral-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-purple-400" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAll();
                  setMessages([
                    {
                      id: "welcome",
                      role: "assistant",
                      text: "Hi! I'm the CineNexus Voice Agent. Ask me for anime, movie, or series picks, or say what's not working and I'll guide you.",
                    },
                  ]);
                }}
                aria-label="Reset conversation"
                title="Clear chat"
                className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close voice agent"
                className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-2 ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-purple-600 to-rose-600 text-white rounded-br-sm"
                      : "bg-white/[0.06] border border-white/10 text-neutral-100 rounded-bl-sm"
                  }`}
                >
                  {msg.status && (
                    <span className="block text-[11px] text-purple-300 animate-pulse mb-1">
                      {msg.status}
                    </span>
                  )}
                  <span>{msg.text}</span>
                  {msg.streaming && (
                    <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-purple-400 animate-pulse rounded-sm" />
                  )}
                </div>

                {/* Clickable Result Cards with Learning Feedback */}
                {msg.results && msg.results.length > 0 && (
                  <div className="w-full space-y-2">
                    {msg.results.map((item) => {
                      const fbKey = `${msg.id}:${String(item.id)}`;
                      const voted = feedbackMap[fbKey];
                      return (
                        <div
                          key={String(item.id)}
                          className="flex items-center gap-2.5 p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-colors"
                        >
                          <Link
                            href={item.href}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-2.5 flex-1 min-w-0"
                          >
                            <div className="relative w-10 h-14 rounded-lg overflow-hidden bg-neutral-900 shrink-0 border border-white/10">
                              {item.poster ? (
                                <Image
                                  src={item.poster}
                                  alt={item.title}
                                  fill
                                  sizes="40px"
                                  unoptimized
                                  className="object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[10px] text-neutral-500">
                                  No Art
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <p className="text-xs font-semibold text-white truncate">
                                  {item.title}
                                </p>
                                <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 shrink-0">
                                  {item.mediaType}
                                </span>
                              </div>
                              <p className="text-[11px] text-neutral-400 line-clamp-2 mt-0.5">
                                {item.reason}
                              </p>
                            </div>
                          </Link>

                          <div className="flex flex-col gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                void handleFeedback(msg.id, item, msg.query, true)
                              }
                              aria-label={`Like ${item.title}`}
                              title="More like this"
                              className={`p-1.5 rounded-lg border transition-colors ${
                                voted === "up"
                                  ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                                  : "bg-white/[0.03] border-white/10 text-neutral-400 hover:text-emerald-300 hover:border-emerald-400/30"
                              }`}
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleFeedback(msg.id, item, msg.query, false)
                              }
                              aria-label={`Dislike ${item.title}`}
                              title="Less like this"
                              className={`p-1.5 rounded-lg border transition-colors ${
                                voted === "down"
                                  ? "bg-rose-500/20 border-rose-400/50 text-rose-300"
                                  : "bg-white/[0.03] border-white/10 text-neutral-400 hover:text-rose-300 hover:border-rose-400/30"
                              }`}
                            >
                              <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Direct Route Links for Troubleshooting */}
                {msg.links && msg.links.length > 0 && (
                  <div className="w-full flex flex-wrap gap-2">
                    {msg.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setIsOpen(false)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-400/30 text-xs font-medium text-purple-200 transition-colors"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-neutral-300 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Listening Indicator */}
          {isListening && (
            <div className="px-4 py-2 bg-rose-500/15 border-t border-rose-500/30 flex items-center gap-2 text-xs text-rose-200">
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
              <span className="truncate">
                {interimTranscript || "Listening... speak your request"}
              </span>
            </div>
          )}

          {/* Voice Preview / Cancel-to-Edit Bar */}
          {pendingVoiceText && (
            <div className="px-3.5 py-2 bg-purple-500/15 border-t border-purple-500/30 flex items-center justify-between gap-2 text-[11px] text-purple-200">
              <span className="truncate">
                Heard: &ldquo;{pendingVoiceText}&rdquo; — sending...
              </span>
              <button
                type="button"
                onClick={() => {
                  if (voiceSendTimerRef.current) {
                    clearTimeout(voiceSendTimerRef.current);
                    voiceSendTimerRef.current = null;
                  }
                  setPendingVoiceText(null);
                }}
                className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white font-semibold shrink-0 cursor-pointer"
              >
                Edit
              </button>
            </div>
          )}

          {/* Mic Error / Permission Notice */}
          {micError && (
            <div className="px-4 py-2 bg-rose-500/15 border-t border-rose-500/30 text-[11px] text-rose-200">
              {micError}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-white/10 bg-white/[0.03] flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleListening}
              aria-label={isListening ? "Stop listening" : "Interrupt and speak"}
              title={
                speechSupported
                  ? isListening
                    ? "Stop listening"
                    : "Tap to speak (interrupts current reply)"
                  : "Voice input unavailable in this browser"
              }
              className={`p-2.5 rounded-xl border transition-all shrink-0 cursor-pointer ${
                isListening
                  ? "bg-rose-500/25 border-rose-400 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.4)] animate-pulse"
                  : "bg-white/[0.06] border-white/10 text-neutral-200 hover:bg-white/[0.12]"
              }`}
            >
              {isListening ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isSpeaking || isStreaming
                  ? "Type to interrupt or tap Stop..."
                  : voiceLang === "hi-IN"
                    ? "हिंदी में बोलें या लिखें..."
                    : speechSupported
                      ? "Ask or tap mic to speak..."
                      : "Ask for anime, movies, or help..."
              }
              className="flex-1 min-w-0 bg-white/[0.06] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-neutral-400 focus:outline-none focus:border-purple-400/60"
            />

            {(isStreaming || isSpeaking) && !input.trim() ? (
              <button
                type="button"
                onClick={stopAll}
                aria-label="Stop response"
                title="Stop speaking / streaming"
                className="p-2.5 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white transition-colors shrink-0 cursor-pointer"
              >
                <Square className="w-4 h-4 fill-white" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="p-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-rose-500 text-white hover:opacity-95 transition-opacity disabled:opacity-40 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </form>
        </section>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close Voice Agent" : "Open Voice Agent"}
        className="group relative flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#0a0c12]/90 backdrop-blur-xl border border-white/15 text-white shadow-[0_10px_35px_rgba(168,85,247,0.35)] hover:border-purple-400/50 hover:shadow-[0_10px_40px_rgba(168,85,247,0.55)] transition-all cursor-pointer pointer-events-auto"
      >
        <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-rose-500">
          {isListening && (
            <span className="absolute inset-0 rounded-full bg-rose-400 animate-ping opacity-60" />
          )}
          <Mic className="w-4 h-4 text-white relative z-10" />
        </span>
        <span className="text-xs font-semibold tracking-wide pr-1 hidden sm:inline">
          Voice Agent
        </span>
      </button>
    </div>
  );
}
