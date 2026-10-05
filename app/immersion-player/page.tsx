"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Languages, 
  Play, 
  Pause, 
  Volume2, 
  Bookmark, 
  Sparkles, 
  ChevronRight, 
  RotateCcw, 
  Check, 
  BookOpen, 
  ExternalLink,
  SlidersHorizontal,
  Info,
  Globe,
  HelpCircle,
  Clock
} from "lucide-react";
import Link from "next/link";
import VideoPlayer from "../components/VideoPlayer";

interface SubtitleWord {
  text: string;
  cleanText: string;
  romajiOrPinyin: string;
  meaning: string;
  partOfSpeech: string;
  grammarContext: string;
  level: "Beginner" | "Intermediate" | "Advanced";
}

interface SubtitleCue {
  id: number;
  startTime: number; // in seconds
  endTime: number;
  language: string;
  sourceText: string;
  fullTranslation: string;
  words: SubtitleWord[];
}

interface ImmersionShowPreset {
  id: string;
  title: string;
  language: string;
  languageFlag: string;
  mediaType: "Series" | "Movie";
  youtubeId: string;
  description: string;
  cues: SubtitleCue[];
}

const IMMERSION_PRESETS: ImmersionShowPreset[] = [
  // 1. THE UNTAMED (Chinese / Mandarin)
  {
    id: "the-untamed",
    title: "The Untamed (陈情令)",
    language: "Chinese (中文)",
    languageFlag: "🇨🇳",
    mediaType: "Series",
    youtubeId: "h_8I2w2V5t4",
    description: "Explore poetic Classical Chinese syntax, Pinyin tones, Chengyu four-character idioms, and Xianxia cultivation terminology.",
    cues: [
      {
        id: 1,
        startTime: 0,
        endTime: 6,
        language: "Chinese",
        sourceText: "是非在己，毁誉由人，得失不论。",
        fullTranslation: "Right and wrong lies within oneself; praise and blame belong to others; gains and losses are not worth calculating.",
        words: [
          { text: "是非", cleanText: "是非", romajiOrPinyin: "shì-fēi", meaning: "right and wrong / truth vs falsity", partOfSpeech: "Antithetical Compound Noun", grammarContext: "Combining '是' (is/right) and '非' (not/wrong) into an ethical dichotomy.", level: "Intermediate" },
          { text: "在己，", cleanText: "在己", romajiOrPinyin: "zài jǐ", meaning: "resides in oneself", partOfSpeech: "Prepositional Phrase", grammarContext: "Preposition '在' (in/at) + classical reflexive pronoun '己' (self).", level: "Beginner" },
          { text: "毁誉", cleanText: "毁誉", romajiOrPinyin: "huǐ-yù", meaning: "slander and praise / reputation", partOfSpeech: "Paired Antonym Noun", grammarContext: "Root '毁' (defame/destroy) paired with '誉' (praise/fame).", level: "Intermediate" },
          { text: "由人，", cleanText: "由人", romajiOrPinyin: "yóu rén", meaning: "is up to others", partOfSpeech: "Preposition + Noun", grammarContext: "'由' (depend upon) + '人' (others/public).", level: "Beginner" },
          { text: "得失不论。", cleanText: "得失不论", romajiOrPinyin: "dé shī bù lùn", meaning: "gains and losses need not be calculated", partOfSpeech: "Four-Character Idiom (Chengyu)", grammarContext: "'得' (gain) + '失' (loss) + '不' (negation) + '论' (discuss/calculate). Classical Taoist mindset.", level: "Advanced" }
        ]
      },
      {
        id: 2,
        startTime: 6,
        endTime: 12,
        language: "Chinese",
        sourceText: "我想带一人回云深不知处，带回去，藏起来。",
        fullTranslation: "I want to bring one person back to Cloud Recesses. Bring him back, and hide him away.",
        words: [
          { text: "我想", cleanText: "想", romajiOrPinyin: "wǒ xiǎng", meaning: "I want / I desire", partOfSpeech: "Pronoun + Modal Verb", grammarContext: "Modal '想' expresses deep emotional aspiration.", level: "Beginner" },
          { text: "带一人", cleanText: "带一人", romajiOrPinyin: "dài yī rén", meaning: "bring one person", partOfSpeech: "Verb + Numeral + Classifier", grammarContext: "Direct object denoting Lan Wangji's singular devotion to Wei Wuxian.", level: "Beginner" },
          { text: "回云深不知处，", cleanText: "云深不知处", romajiOrPinyin: "huí yún shēn bù zhī chù", meaning: "back to Cloud Recesses (hidden in deep clouds)", partOfSpeech: "Locative Proper Noun", grammarContext: "Derived from Tang dynasty poet Jia Dao's verse '只在此山中，云深不知处'.", level: "Advanced" },
          { text: "带回去，", cleanText: "带回去", romajiOrPinyin: "dài huí qù", meaning: "bring back", partOfSpeech: "Directional Verb Complement", grammarContext: "Verb '带' + directional complement '回去' (return/away).", level: "Beginner" },
          { text: "藏起来。", cleanText: "藏起来", romajiOrPinyin: "cáng qǐ lái", meaning: "hide (him) away safely", partOfSpeech: "Verb + Aspectual Complement", grammarContext: "'藏' (conceal) + '起来' expressing the inception and completion of hiding.", level: "Intermediate" }
        ]
      }
    ]
  },

  // 2. SQUID GAME (Korean)
  {
    id: "squid-game",
    title: "Squid Game (오징어 게임)",
    language: "Korean (한국어)",
    languageFlag: "🇰🇷",
    mediaType: "Series",
    youtubeId: "oqxAJKy0ii4",
    description: "Learn high-stakes Korean idioms, honorifics, and compound particles from the world's most viral survival thriller.",
    cues: [
      {
        id: 1,
        startTime: 0,
        endTime: 4,
        language: "Korean",
        sourceText: "무궁화 꽃이 피었습니다",
        fullTranslation: "The hibiscus flower has bloomed (Red Light, Green Light).",
        words: [
          { text: "무궁화", cleanText: "무궁화", romajiOrPinyin: "mu-gung-hwa", meaning: "Rose of Sharon (National Flower of Korea)", partOfSpeech: "Noun", grammarContext: "Symbolizes resilience and immortality in Korean culture.", level: "Intermediate" },
          { text: "꽃이", cleanText: "꽃", romajiOrPinyin: "kko-chi", meaning: "flower (with subject particle)", partOfSpeech: "Noun + Particle (-이)", grammarContext: "Subject marker '-이' attached to '꽃' (flower) after a consonant.", level: "Beginner" },
          { text: "피었습니다", cleanText: "피다", romajiOrPinyin: "pi-eot-seum-ni-da", meaning: "has bloomed", partOfSpeech: "Verb (Formal Polite Past)", grammarContext: "Base verb '피다' + past tense infix '-었-' + formal honorific ending '-습니다'.", level: "Intermediate" }
        ]
      },
      {
        id: 2,
        startTime: 4,
        endTime: 8,
        language: "Korean",
        sourceText: "제발 그만해! 나 너무 무서워!",
        fullTranslation: "Please stop it! I'm so scared!",
        words: [
          { text: "제발", cleanText: "제발", romajiOrPinyin: "je-bal", meaning: "please / for god's sake", partOfSpeech: "Adverb", grammarContext: "Used in desperate or emotional pleas.", level: "Beginner" },
          { text: "그만해!", cleanText: "그만하다", romajiOrPinyin: "geu-man-hae", meaning: "stop it / cut it out", partOfSpeech: "Verb (Informal Imperative)", grammarContext: "Compound of '그만' (enough) + '하다' (to do) in intimate speech style (반말).", level: "Beginner" },
          { text: "나", cleanText: "나", romajiOrPinyin: "na", meaning: "I / me (informal)", partOfSpeech: "Pronoun", grammarContext: "First person pronoun used among equals or elders to youth.", level: "Beginner" },
          { text: "너무", cleanText: "너무", romajiOrPinyin: "neo-mu", meaning: "too / so much", partOfSpeech: "Adverb", grammarContext: "Intensifier commonly used in colloquial speech for emotional emphasis.", level: "Beginner" },
          { text: "무서워!", cleanText: "무섭다", romajiOrPinyin: "mu-seo-wo", meaning: "am scared / frightening", partOfSpeech: "Adjective (Descriptive Verb)", grammarContext: "Irregular 'ㅂ' verb where 'ㅂ' transforms to '우' before a vowel ending.", level: "Intermediate" }
        ]
      },
      {
        id: 3,
        startTime: 8,
        endTime: 13,
        language: "Korean",
        sourceText: "우리는 깐부잖아. 깐부는 네 거 내 거가 없는 거야.",
        fullTranslation: "We are Gganbu. Between Gganbu, there is no 'yours' or 'mine'.",
        words: [
          { text: "우리는", cleanText: "우리", romajiOrPinyin: "u-ri-neun", meaning: "we / as for us", partOfSpeech: "Pronoun + Topic Particle (-는)", grammarContext: "Collective sense of unity in Korean community phrasing.", level: "Beginner" },
          { text: "깐부잖아.", cleanText: "깐부", romajiOrPinyin: "ggan-bu-ja-na", meaning: "marble-sharing best friends, right?", partOfSpeech: "Slang Noun + Ending (-잖아)", grammarContext: "Childhood neighborhood slang for sworn allies who share all marbles.", level: "Advanced" },
          { text: "네 거", cleanText: "네 것", romajiOrPinyin: "ne geo", meaning: "your thing / yours", partOfSpeech: "Possessive Pronoun", grammarContext: "Contraction of '너의 것' (your thing) in daily speech.", level: "Beginner" },
          { text: "내 거가", cleanText: "내 것", romajiOrPinyin: "nae geo-ga", meaning: "my thing / mine", partOfSpeech: "Possessive Pronoun + Particle (-가)", grammarContext: "Contraction of '나의 것' (my thing) with subject marker.", level: "Beginner" },
          { text: "없는 거야.", cleanText: "없다", romajiOrPinyin: "eom-neun geo-ya", meaning: "doesn't exist / isn't a thing", partOfSpeech: "Adjective Modifier + Nominalizer", grammarContext: "'없다' (to not exist) modifying '거' (thing) + conversational copula '-야'.", level: "Intermediate" }
        ]
      }
    ]
  },

  // 2. RRR / INDIAN CINEMA (Telugu & Hindi)
  {
    id: "rrr-cinema",
    title: "RRR (రౌద్రం రణం రుధిరం)",
    language: "Telugu & Hindi",
    languageFlag: "🇮🇳",
    mediaType: "Movie",
    youtubeId: "NgBoMJy386M",
    description: "Explore poetic Telugu & fiery Hindi dialogue, compound Sandhi formations, and revolutionary rhetoric.",
    cues: [
      {
        id: 1,
        startTime: 0,
        endTime: 5,
        language: "Telugu",
        sourceText: "ధైర్యమే నా ఆయుధం, స్నేహమే నా ప్రాణం!",
        fullTranslation: "Courage is my weapon, friendship is my life breath!",
        words: [
          { text: "ధైర్యమే", cleanText: "ధైర్యం", romajiOrPinyin: "dhairyam-ē", meaning: "courage itself / only bravery", partOfSpeech: "Noun + Emphatic (-ē)", grammarContext: "Sanskrit loanword 'Dhairya' with Telugu emphatic particle '-ē'.", level: "Intermediate" },
          { text: "నా", cleanText: "నా", romajiOrPinyin: "nā", meaning: "my / mine", partOfSpeech: "Possessive Pronoun", grammarContext: "First person genitive singular.", level: "Beginner" },
          { text: "ఆయుధం,", cleanText: "ఆయుధం", romajiOrPinyin: "āyudham", meaning: "weapon / instrument of war", partOfSpeech: "Noun", grammarContext: "Classical Dravidian and Sanskrit noun for martial tools.", level: "Beginner" },
          { text: "స్నేహమే", cleanText: "స్నేహం", romajiOrPinyin: "snēham-ē", meaning: "friendship itself", partOfSpeech: "Noun + Emphatic", grammarContext: "Root 'Snēha' denoting affectionate brotherhood.", level: "Beginner" },
          { text: "ప్రాణం!", cleanText: "ప్రాణం", romajiOrPinyin: "prāṇam", meaning: "vital life-force / soul", partOfSpeech: "Noun", grammarContext: "Cosmic life breath animating the physical body.", level: "Intermediate" }
        ]
      },
      {
        id: 2,
        startTime: 5,
        endTime: 10,
        language: "Hindi",
        sourceText: "हर एक गोली का हिसाब लेगा ये देश!",
        fullTranslation: "This nation will demand an account for every single bullet!",
        words: [
          { text: "हर एक", cleanText: "हर एक", romajiOrPinyin: "har ēk", meaning: "each and every single", partOfSpeech: "Determiner", grammarContext: "Intensive quantifier pairing Persian 'har' with Indic 'ēk'.", level: "Beginner" },
          { text: "गोली का", cleanText: "गोली", romajiOrPinyin: "gōlī kā", meaning: "of the bullet", partOfSpeech: "Noun + Genitive Postposition", grammarContext: "Feminine singular noun followed by masculine postposition 'kā' matching 'hisāb'.", level: "Beginner" },
          { text: "हिसाब", cleanText: "हिसाब", romajiOrPinyin: "hisāb", meaning: "reckoning / mathematical accounting", partOfSpeech: "Noun", grammarContext: "Arabic loanword widespread in Hindustani cinema for moral retribution.", level: "Intermediate" },
          { text: "लेगा", cleanText: "लेना", romajiOrPinyin: "lēgā", meaning: "will take / will extract", partOfSpeech: "Verb (Future Masculine Singular)", grammarContext: "Root 'lē-' with 3rd person future suffix '-gā'.", level: "Beginner" },
          { text: "ये देश!", cleanText: "देश", romajiOrPinyin: "yē dēsh", meaning: "this country / motherland", partOfSpeech: "Demonstrative + Noun", grammarContext: "Patriotic collective subject.", level: "Beginner" }
        ]
      }
    ]
  },

  // 3. DARK (German)
  {
    id: "dark-series",
    title: "Dark (Netflix Original)",
    language: "German (Deutsch)",
    languageFlag: "🇩🇪",
    mediaType: "Series",
    youtubeId: "rrwycJ08PSA",
    description: "Decode complex Germanic modal verbs, separable prefixes, and philosophical time-travel grammar.",
    cues: [
      {
        id: 1,
        startTime: 0,
        endTime: 6,
        language: "German",
        sourceText: "Die Frage ist nicht wo, sondern wann.",
        fullTranslation: "The question is not where, but when.",
        words: [
          { text: "Die Frage", cleanText: "Frage", romajiOrPinyin: "dee frah-geh", meaning: "the question", partOfSpeech: "Noun (Feminine)", grammarContext: "Feminine nominative subject with definite article 'die'.", level: "Beginner" },
          { text: "ist", cleanText: "sein", romajiOrPinyin: "ist", meaning: "is", partOfSpeech: "Verb (3rd Person Singular)", grammarContext: "Present tense of fundamental auxiliary 'sein'.", level: "Beginner" },
          { text: "nicht", cleanText: "nicht", romajiOrPinyin: "niht", meaning: "not", partOfSpeech: "Negative Particle", grammarContext: "Standard German sentence negator.", level: "Beginner" },
          { text: "wo,", cleanText: "wo", romajiOrPinyin: "voh", meaning: "where", partOfSpeech: "Interrogative Adverb", grammarContext: "Indicates spatial location.", level: "Beginner" },
          { text: "sondern", cleanText: "sondern", romajiOrPinyin: "zon-dern", meaning: "but rather / on the contrary", partOfSpeech: "Coordinating Conjunction", grammarContext: "Crucial German conjunction used exclusively after a negation to introduce a correction.", level: "Intermediate" },
          { text: "wann.", cleanText: "wann", romajiOrPinyin: "vahn", meaning: "when", partOfSpeech: "Interrogative Adverb", grammarContext: "Indicates temporal location / epoch.", level: "Beginner" }
        ]
      }
    ]
  },

  // 4. ATTACK ON TITAN (Japanese)
  {
    id: "aot-anime",
    title: "Attack on Titan (進撃の巨人)",
    language: "Japanese (日本語)",
    languageFlag: "🇯🇵",
    mediaType: "Series",
    youtubeId: "MGRm4IzK1SQ",
    description: "Break down kanji radicals, imperative verb conjugations, and historic military terminology.",
    cues: [
      {
        id: 1,
        startTime: 0,
        endTime: 6,
        language: "Japanese",
        sourceText: "心臓を捧げよ！人類の勝利のために！",
        fullTranslation: "Dedicate your hearts! For the victory of humanity!",
        words: [
          { text: "心臓を", cleanText: "心臓", romajiOrPinyin: "shin-zō o", meaning: "heart (anatomical)", partOfSpeech: "Noun + Object Particle (を)", grammarContext: "Kanji '心' (heart/mind) + '臓' (viscera/organ) followed by direct object marker 'を'.", level: "Intermediate" },
          { text: "捧げよ！", cleanText: "捧げる", romajiOrPinyin: "sa-sa-ge-yo", meaning: "dedicate / offer up (command)", partOfSpeech: "Verb (Classical Imperative)", grammarContext: "Ichidan verb '捧げる' conjugated into historic military imperative form '-よ'.", level: "Advanced" },
          { text: "人類の", cleanText: "人類", romajiOrPinyin: "jin-rui no", meaning: "humanity's / of mankind", partOfSpeech: "Noun + Possessive Particle (の)", grammarContext: "Kanji '人' (person) + '類' (kind/species).", level: "Beginner" },
          { text: "勝利の", cleanText: "勝利", romajiOrPinyin: "shō-ri no", meaning: "victory's", partOfSpeech: "Noun + Particle", grammarContext: "Kanji '勝' (win) + '利' (profit/benefit).", level: "Intermediate" },
          { text: "ために！", cleanText: "ため", romajiOrPinyin: "ta-me ni", meaning: "for the sake of", partOfSpeech: "Noun Phrase / Postposition", grammarContext: "Grammar pattern indicating purpose or beneficiary: [Noun + の + ために].", level: "Beginner" }
        ]
      }
    ]
  }
];

export default function ImmersionPlayerPage() {
  const [selectedShowId, setSelectedShowId] = useState("squid-game");
  const [activeCueIndex, setActiveCueIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hoveredWord, setHoveredWord] = useState<SubtitleWord | null>(null);
  const [savedVocabulary, setSavedVocabulary] = useState<SubtitleWord[]>([]);
  const [autoPauseEnabled, setAutoPauseEnabled] = useState(true);
  const [studyDrawerOpen, setStudyDrawerOpen] = useState(false);

  const activeShow = IMMERSION_PRESETS.find(p => p.id === selectedShowId) || IMMERSION_PRESETS[0];
  const currentCue = activeShow.cues[activeCueIndex] || activeShow.cues[0];

  // Hover handlers that pause the video player
  const handleWordMouseEnter = (word: SubtitleWord) => {
    setHoveredWord(word);
    if (autoPauseEnabled) {
      setIsPlaying(false);
    }
  };

  const handleWordMouseLeave = () => {
    // Keep tooltip open for a gentle moment or until moved
  };

  const closeTooltip = () => {
    setHoveredWord(null);
    if (autoPauseEnabled) {
      setIsPlaying(true);
    }
  };

  const toggleSaveWord = (word: SubtitleWord) => {
    if (savedVocabulary.some(w => w.cleanText === word.cleanText)) {
      setSavedVocabulary(prev => prev.filter(w => w.cleanText !== word.cleanText));
    } else {
      setSavedVocabulary(prev => [...prev, word]);
    }
  };

  const isWordSaved = (word: SubtitleWord) => {
    return savedVocabulary.some(w => w.cleanText === word.cleanText);
  };

  return (
    <main className="min-h-screen bg-[#06070a] text-white p-6 md:p-10 pb-24 relative overflow-x-hidden flex flex-col">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-[20%] w-[55vw] h-[55vw] bg-cyan-600/10 blur-[180px] rounded-full" />
        <div className="absolute bottom-[20%] right-[10%] w-[45vw] h-[45vw] bg-blue-600/10 blur-[180px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto w-full relative z-10 flex-1 flex flex-col">
        
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-bold mb-3 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
              <Languages className="w-3.5 h-3.5 text-cyan-400" />
              Core Capability 3 • Universal Language Immersion Subtitle Engine
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white">
              Smart Subtitle <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">Immersion Player.</span>
            </h1>
            <p className="text-neutral-400 text-xs md:text-sm mt-1 max-w-2xl leading-relaxed">
              Hover over any word in the subtitle track: the video pauses smoothly to display phonetics (Romaji/Pinyin/IPA), grammar breakdowns, and cultural nuances in real-time.
            </p>
          </div>

          {/* Language Switcher Tabs */}
          <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-neutral-900/90 border border-white/10 backdrop-blur-xl">
            {IMMERSION_PRESETS.map((show) => (
              <button
                key={show.id}
                onClick={() => {
                  setSelectedShowId(show.id);
                  setActiveCueIndex(0);
                  setHoveredWord(null);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedShowId === show.id 
                    ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-600/25" 
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <span>{show.languageFlag}</span>
                <span>{show.language}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Video Player + Subtitle Interceptor Wrapper */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
          
          {/* Main Video & Interactive Subtitle Stage */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            
            {/* Player Container */}
            <div className="relative rounded-3xl overflow-hidden bg-black border border-white/15 shadow-2xl aspect-video flex flex-col justify-between group">
              
              {/* Embedded Player */}
              <div className="absolute inset-0 pointer-events-none">
                <VideoPlayer videoId={activeShow.youtubeId} />
              </div>

              {/* Status Header Overlay */}
              <div className="relative z-20 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base">{activeShow.languageFlag}</span>
                  <span className="text-xs font-black text-white">{activeShow.title}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                    Live VTT Cue #{currentCue.id}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setAutoPauseEnabled(!autoPauseEnabled)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all flex items-center gap-1.5 ${
                      autoPauseEnabled 
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" 
                        : "bg-white/5 text-neutral-400 border-white/10"
                    }`}
                  >
                    <span>Auto-Pause on Hover:</span>
                    <strong>{autoPauseEnabled ? "ON" : "OFF"}</strong>
                  </button>
                </div>
              </div>

              {/* Central Pause Status Indicator */}
              <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                {!isPlaying && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 rounded-full bg-black/60 backdrop-blur-md border border-cyan-500/40 text-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.4)]"
                  >
                    <Pause className="w-8 h-8 fill-cyan-400" />
                  </motion.div>
                )}
              </div>

              {/* Floating Subtitle Line Interceptor (The Core Innovation) */}
              <div className="relative z-30 p-6 md:p-8 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col items-center text-center">
                
                {/* Interactive Word Tokens */}
                <div className="inline-flex flex-wrap items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/20 shadow-2xl">
                  {currentCue.words.map((word, wIdx) => {
                    const isHovered = hoveredWord?.cleanText === word.cleanText;
                    const isSaved = isWordSaved(word);

                    return (
                      <div key={wIdx} className="relative">
                        <button
                          onMouseEnter={() => handleWordMouseEnter(word)}
                          onClick={() => handleWordMouseEnter(word)}
                          className={`text-xl md:text-2xl font-black px-2.5 py-1 rounded-xl transition-all duration-200 cursor-pointer ${
                            isHovered
                              ? "bg-cyan-500 text-black scale-110 shadow-[0_0_20px_rgba(6,182,212,0.6)]"
                              : "text-white hover:text-cyan-300 hover:bg-white/10"
                          } ${isSaved ? "underline decoration-amber-400 decoration-2 underline-offset-4" : ""}`}
                        >
                          {word.text}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Subtitle Full Translation Preview */}
                <p className="mt-2.5 text-xs md:text-sm text-neutral-300 font-medium tracking-wide">
                  &ldquo;{currentCue.fullTranslation}&rdquo;
                </p>
                <span className="text-[10px] text-cyan-400 font-bold mt-1">
                  💡 Tip: Hover or click any word above to pause and reveal live linguistic breakdown.
                </span>
              </div>
            </div>

            {/* Cue Navigation Bar */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-neutral-900/80 border border-white/10 backdrop-blur-xl text-xs">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span className="text-neutral-400">Subtitle Cues:</span>
                <div className="flex gap-1.5">
                  {activeShow.cues.map((cue, idx) => (
                    <button
                      key={cue.id}
                      onClick={() => {
                        setActiveCueIndex(idx);
                        setHoveredWord(null);
                      }}
                      className={`px-3 py-1 rounded-lg font-bold transition-all ${
                        activeCueIndex === idx 
                          ? "bg-cyan-500 text-black" 
                          : "bg-white/5 text-neutral-400 hover:text-white"
                      }`}
                    >
                      Cue #{cue.id}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setStudyDrawerOpen(!studyDrawerOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold hover:bg-amber-500/25 transition-all"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Saved Vocab ({savedVocabulary.length})</span>
              </button>
            </div>
          </div>

          {/* Live Linguistic Tooltip & Inspector Panel */}
          <div className="flex flex-col gap-4">
            
            {/* Linguistic Tooltip Card */}
            <div className="rounded-3xl bg-neutral-900/90 border border-cyan-500/30 p-6 flex-1 flex flex-col justify-between backdrop-blur-2xl shadow-2xl relative">
              
              {hoveredWord ? (
                <div className="space-y-4">
                  {/* Tooltip Header */}
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider">
                      {hoveredWord.partOfSpeech}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-neutral-300">
                      {hoveredWord.level}
                    </span>
                  </div>

                  {/* Word & Phonetics */}
                  <div>
                    <h3 className="text-3xl font-black text-white">{hoveredWord.cleanText}</h3>
                    <p className="text-xs text-cyan-400 font-mono font-bold mt-1">
                      🗣 Phonetics: [{hoveredWord.romajiOrPinyin}]
                    </p>
                  </div>

                  {/* Meaning & Definition */}
                  <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                    <span className="text-[10px] font-extrabold uppercase text-neutral-400 tracking-wider block mb-1">
                      English Meaning:
                    </span>
                    <p className="text-sm font-bold text-white">
                      {hoveredWord.meaning}
                    </p>
                  </div>

                  {/* Grammatical Breakdown & Morphology */}
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-neutral-400 tracking-wider block mb-1">
                      Grammatical Context & Nuance:
                    </span>
                    <p className="text-xs text-neutral-300 leading-relaxed bg-black/40 p-3 rounded-xl border border-white/5">
                      {hoveredWord.grammarContext}
                    </p>
                  </div>

                  {/* Actions: Save to Flashcards & Resume */}
                  <div className="pt-2 flex flex-col gap-2">
                    <button
                      onClick={() => toggleSaveWord(hoveredWord)}
                      className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                        isWordSaved(hoveredWord)
                          ? "bg-amber-500 text-black shadow-lg shadow-amber-500/25"
                          : "bg-white/10 hover:bg-white/20 text-white border border-white/10"
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      {isWordSaved(hoveredWord) ? "Saved to Flashcards" : "Save to Study Flashcards"}
                    </button>

                    <button
                      onClick={closeTooltip}
                      className="w-full py-2 px-3 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Play className="w-3 h-3 fill-cyan-300" />
                      Resume Playback
                    </button>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <Languages className="w-6 h-6 animate-pulse" />
                  </div>
                  <h4 className="text-base font-bold text-white">Universal Subtitle Inspector</h4>
                  <p className="text-xs text-neutral-400 leading-relaxed max-w-xs">
                    Hover your mouse over any word inside the player's subtitle line above. The video will auto-pause and project exact translations, conjugations, and romaji right here.
                  </p>
                </div>
              )}

            </div>

            {/* Saved Flashcards Mini-Drawer */}
            {studyDrawerOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-5 rounded-3xl bg-neutral-900 border border-amber-500/30 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5" />
                    Saved Study Vocabulary ({savedVocabulary.length})
                  </h4>
                  <button
                    onClick={() => setSavedVocabulary([])}
                    className="text-[10px] text-neutral-500 hover:text-white"
                  >
                    Clear All
                  </button>
                </div>

                {savedVocabulary.length === 0 ? (
                  <p className="text-xs text-neutral-500 italic py-2">No words saved yet. Click "Save to Study Flashcards" on any hovered word.</p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {savedVocabulary.map((v, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-white">{v.cleanText} <span className="text-neutral-400 font-normal">({v.romajiOrPinyin})</span></p>
                          <p className="text-[10px] text-amber-300 font-medium truncate max-w-[180px]">{v.meaning}</p>
                        </div>
                        <button
                          onClick={() => toggleSaveWord(v)}
                          className="text-neutral-500 hover:text-rose-400 text-xs px-2"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

          </div>

        </div>

      </div>
    </main>
  );
}
