"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  GitFork, 
  ShieldAlert, 
  Eye, 
  EyeOff, 
  Tv, 
  Sliders, 
  Sparkles, 
  Lock, 
  Unlock, 
  RotateCcw, 
  ZoomIn, 
  ZoomOut, 
  Info,
  CheckCircle,
  Flame,
  Crown,
  Heart,
  Skull,
  UserCheck
} from "lucide-react";
import Link from "next/link";
import { auth, db } from "../lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

// Types for Spatial Node Graph
interface LoreNode {
  id: string;
  name: string;
  alias?: string;
  houseOrFaction: string;
  color: string;
  x: number;
  y: number;
  introducedEp: number; // Numeric milestone index
  spoilerEventEp?: number; // When status flips or major spoiler occurs
  spoilerEventDescription?: string;
  safeBio: string;
  spoilerBio?: string;
  statusBeforeSpoiler: "Alive" | "Active" | "Neutral";
  statusAfterSpoiler?: "Deceased" | "Betrayed" | "Ascended" | "Fallen";
  secretIdentityRevealedEp?: number;
  secretTitle?: string;
}

interface LoreEdge {
  id: string;
  from: string;
  to: string;
  type: "alliance" | "family" | "rivalry" | "secret_lineage" | "betrayal";
  label: string;
  revealedEp: number;
  spoilerWarning?: string;
}

interface ShowPreset {
  id: string;
  title: string;
  tagline: string;
  maxMilestones: number;
  milestones: { index: number; label: string; seasonEp: string; description: string }[];
  nodes: LoreNode[];
  edges: LoreEdge[];
}

const SHOW_PRESETS: ShowPreset[] = [
  // 1. GAME OF THRONES
  {
    id: "got",
    title: "Game of Thrones",
    tagline: "Dynastic Alliances, Houses & The War of the Five Kings",
    maxMilestones: 5,
    milestones: [
      { index: 1, seasonEp: "S01E01", label: "Winter Is Coming", description: "King Robert arrives at Winterfell. All Stark & Lannister nodes active." },
      { index: 2, seasonEp: "S01E09", label: "Baelor (Ned's Fate)", description: "The Hand of the King is executed. The North mobilizes for rebellion." },
      { index: 3, seasonEp: "S03E09", label: "The Red Wedding", description: "The Twins massacre. The King in the North falls. Freys & Boltons seize power." },
      { index: 4, seasonEp: "S06E10", label: "Tower of Joy (R+L=J)", description: "Bran uncovers the truth of Lyanna Stark. Jon Snow true parentage revealed." },
      { index: 5, seasonEp: "S08E06", label: "The Iron Throne", description: "The final fate of Westeros, Daenerys' dragonfall, and Bran the Broken." }
    ],
    nodes: [
      {
        id: "ned",
        name: "Eddard 'Ned' Stark",
        alias: "Lord of Winterfell",
        houseOrFaction: "House Stark",
        color: "#94a3b8",
        x: 220,
        y: 180,
        introducedEp: 1,
        spoilerEventEp: 2,
        spoilerEventDescription: "Executed at the Great Sept of Baelor by Joffrey Baratheon.",
        safeBio: "Honorable Warden of the North, loyal friend to King Robert Baratheon.",
        spoilerBio: "Executed unjustly; his death ignites the War of the Five Kings.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      },
      {
        id: "robb",
        name: "Robb Stark",
        alias: "The Young Wolf",
        houseOrFaction: "House Stark",
        color: "#64748b",
        x: 180,
        y: 320,
        introducedEp: 1,
        spoilerEventEp: 3,
        spoilerEventDescription: "Assassinated at the Red Wedding alongside Catelyn Stark by Roose Bolton and Walder Frey.",
        safeBio: "Eldest son of Ned Stark, marching south to liberate his father.",
        spoilerBio: "Declared King in the North, undefeated on the battlefield until the Red Wedding betrayal.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      },
      {
        id: "jon",
        name: "Jon Snow",
        alias: "Lord Commander",
        houseOrFaction: "House Stark / Night's Watch",
        color: "#38bdf8",
        x: 320,
        y: 280,
        introducedEp: 1,
        secretIdentityRevealedEp: 4,
        secretTitle: "Aegon Targaryen (Trueborn Heir to the Iron Throne)",
        safeBio: "The supposed bastard of Winterfell serving on the Wall in the Night's Watch.",
        spoilerBio: "Trueborn son of Rhaegar Targaryen and Lyanna Stark, rightful ruler of Westeros.",
        statusBeforeSpoiler: "Alive"
      },
      {
        id: "daenerys",
        name: "Daenerys Targaryen",
        alias: "Mother of Dragons",
        houseOrFaction: "House Targaryen",
        color: "#f43f5e",
        x: 580,
        y: 160,
        introducedEp: 1,
        spoilerEventEp: 5,
        spoilerEventDescription: "Burned King's Landing and was slain by Jon Snow before claiming the Iron Throne.",
        safeBio: "Exiled Targaryen princess across the Narrow Sea with three newly hatched dragon eggs.",
        spoilerBio: "Conquered Slaver's Bay and Westeros before falling to grief and dragonfire.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      },
      {
        id: "tywin",
        name: "Tywin Lannister",
        alias: "Lord of Casterly Rock",
        houseOrFaction: "House Lannister",
        color: "#eab308",
        x: 450,
        y: 380,
        introducedEp: 1,
        spoilerEventEp: 4,
        spoilerEventDescription: "Slain by his son Tyrion Lannister with a crossbow in the Tower of the Hand.",
        safeBio: "Ruthless patriarch of House Lannister, financier of the Seven Kingdoms.",
        spoilerBio: "Architect of the Red Wedding; assassinated by his son Tyrion.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      },
      {
        id: "tyrion",
        name: "Tyrion Lannister",
        alias: "The Imp / Hand of the Queen",
        houseOrFaction: "House Lannister",
        color: "#f59e0b",
        x: 480,
        y: 240,
        introducedEp: 1,
        safeBio: "Witty youngest child of Tywin Lannister with sharp political intellect.",
        statusBeforeSpoiler: "Alive"
      }
    ],
    edges: [
      { id: "e1", from: "ned", to: "robb", type: "family", label: "Father & Son", revealedEp: 1 },
      { id: "e2", from: "ned", to: "jon", type: "family", label: "Father & Alleged Bastard", revealedEp: 1 },
      { id: "e3", from: "tywin", to: "tyrion", type: "family", label: "Father & Despised Son", revealedEp: 1 },
      { id: "e4", from: "tywin", to: "robb", type: "rivalry", label: "War of 5 Kings / Red Wedding", revealedEp: 3 },
      { id: "e5", from: "jon", to: "daenerys", type: "alliance", label: "Fire & Ice Alliance", revealedEp: 4 },
      { id: "e6", from: "jon", to: "daenerys", type: "secret_lineage", label: "Aunt & Nephew (Targaryen Bloodline)", revealedEp: 4, spoilerWarning: "Reveals Jon's Trueborn Targaryen Origin" },
      { id: "e7", from: "tyrion", to: "daenerys", type: "alliance", label: "Hand of the Queen", revealedEp: 4 }
    ]
  },

  // 2. MAHABHARATA
  {
    id: "mahabharata",
    title: "Mahabharata",
    tagline: "The Epic War of Kurukshetra, Cosmic Dharma & Lineages",
    maxMilestones: 5,
    milestones: [
      { index: 1, seasonEp: "Day 0", label: "Hastinapur Divide", description: "Pandavas and Kauravas divided. Exile into the forest begins." },
      { index: 2, seasonEp: "Day 1", label: "The Gita on the Battlefield", description: "Krishna delivers the Bhagavad Gita to Arjuna at Kurukshetra." },
      { index: 3, seasonEp: "Day 10", label: "Fall of Bhishma", description: "The Grandfather Bhishma falls upon the bed of arrows via Shikhandi." },
      { index: 4, seasonEp: "Day 13", label: "Abhimanyu's Chakravyuh", description: "The brave youth breaks into the wheel formation alone." },
      { index: 5, seasonEp: "Day 17", label: "Karna's Secret Revealed", description: "Karna falls to Arjuna; Kunti reveals Karna was the eldest Pandava brother." }
    ],
    nodes: [
      {
        id: "arjuna",
        name: "Arjuna",
        alias: "Partha / Savyasachi",
        houseOrFaction: "Pandavas",
        color: "#3b82f6",
        x: 250,
        y: 200,
        introducedEp: 1,
        safeBio: "Peerless archer of the Pandavas, disciple of Drona and friend of Krishna.",
        statusBeforeSpoiler: "Alive"
      },
      {
        id: "krishna",
        name: "Lord Krishna",
        alias: "Yadava King / Charioteer",
        houseOrFaction: "Cosmic Dharma",
        color: "#8b5cf6",
        x: 400,
        y: 140,
        introducedEp: 1,
        safeBio: "Divine statesman and master strategist guiding the Pandavas through Kurukshetra.",
        statusBeforeSpoiler: "Active"
      },
      {
        id: "karna",
        name: "Karna",
        alias: "Radheya / Angaraj",
        houseOrFaction: "Kauravas (Loyal to Duryodhana)",
        color: "#f59e0b",
        x: 550,
        y: 280,
        introducedEp: 1,
        spoilerEventEp: 5,
        spoilerEventDescription: "Slain by Arjuna when his chariot wheel sinks into the mud; true brotherhood revealed posthumously.",
        secretIdentityRevealedEp: 5,
        secretTitle: "Kaunteya (Eldest Son of Kunti & Brother to the Pandavas)",
        safeBio: "Unrivaled donor and master archer, swore eternal friendship to Duryodhana.",
        spoilerBio: "Firstborn child of Surya and Kunti, tragic hero bound by noble honor.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      },
      {
        id: "bhishma",
        name: "Bhishma Pitamaha",
        alias: "Devavrata",
        houseOrFaction: "Kuru Dynasty",
        color: "#94a3b8",
        x: 400,
        y: 360,
        introducedEp: 1,
        spoilerEventEp: 3,
        spoilerEventDescription: "Brought down by Arjuna's arrows shielded behind Shikhandi on Day 10.",
        safeBio: "Grand Patriarch bound by the vow of lifelong celibacy and service to Hastinapur throne.",
        spoilerBio: "Rests on the bed of arrows until Uttarayana solar transition.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      },
      {
        id: "duryodhana",
        name: "Duryodhana",
        alias: "Eldest Kaurava",
        houseOrFaction: "Kauravas",
        color: "#ef4444",
        x: 600,
        y: 180,
        introducedEp: 1,
        safeBio: "Crown prince of the Kauravas, refuse to cede even a needle-point of land to Pandavas.",
        statusBeforeSpoiler: "Alive"
      }
    ],
    edges: [
      { id: "m1", from: "krishna", to: "arjuna", type: "alliance", label: "Guide & Charioteer (Gita)", revealedEp: 2 },
      { id: "m2", from: "bhishma", to: "arjuna", type: "family", label: "Grandfather & Grandson", revealedEp: 1 },
      { id: "m3", from: "karna", to: "duryodhana", type: "alliance", label: "Eternal Friendship & Honor", revealedEp: 1 },
      { id: "m4", from: "karna", to: "arjuna", type: "rivalry", label: "Fatal Battlefield Archery Rivalry", revealedEp: 1 },
      { id: "m5", from: "karna", to: "arjuna", type: "secret_lineage", label: "Secret Blood Brothers (Sons of Kunti)", revealedEp: 5, spoilerWarning: "Reveals Karna is the Eldest Pandava" }
    ]
  },

  // 3. BREAKING BAD
  {
    id: "breaking_bad",
    title: "Breaking Bad",
    tagline: "The Heisenberg Empire, Cartel Ties & DEA Pursuit",
    maxMilestones: 4,
    milestones: [
      { index: 1, seasonEp: "S01E06", label: "Crazy Handful of Nothin'", description: "Walter adopts the alias Heisenberg and blows up Tuco's office with mercury." },
      { index: 2, seasonEp: "S02E12", label: "Phoenix", description: "Jane Margolis asphyxiates while Walter watches without intervening." },
      { index: 3, seasonEp: "S04E13", label: "Face Off", description: "Gus Fring is assassinated at the Casa Tranquila nursing home." },
      { index: 4, seasonEp: "S05E14", label: "Ozymandias", description: "Hank Schrader is killed in the desert; the Heisenberg empire crumbles." }
    ],
    nodes: [
      {
        id: "walter",
        name: "Walter White",
        alias: "Heisenberg",
        houseOrFaction: "White Empire",
        color: "#10b981",
        x: 280,
        y: 200,
        introducedEp: 1,
        secretTitle: "Heisenberg (Meth Kingpin)",
        safeBio: "High school chemistry teacher diagnosed with lung cancer seeking to secure family finance.",
        spoilerBio: "Ruthless drug kingpin whose pride destroys everyone around him.",
        statusBeforeSpoiler: "Alive"
      },
      {
        id: "jesse",
        name: "Jesse Pinkman",
        alias: "Cap'n Cook",
        houseOrFaction: "White Empire",
        color: "#f59e0b",
        x: 240,
        y: 350,
        introducedEp: 1,
        safeBio: "Former student and partner handling street distribution.",
        statusBeforeSpoiler: "Alive"
      },
      {
        id: "hank",
        name: "Hank Schrader",
        alias: "DEA Special Agent in Charge",
        houseOrFaction: "DEA Law Enforcement",
        color: "#3b82f6",
        x: 480,
        y: 180,
        introducedEp: 1,
        spoilerEventEp: 4,
        spoilerEventDescription: "Killed by Jack Welker's gang in the To'hajiilee desert.",
        safeBio: "Walter's boisterous brother-in-law hunting down the elusive Heisenberg.",
        spoilerBio: "Discovers Walt's secret in 'Leaves of Grass' before falling in the desert.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      },
      {
        id: "gus",
        name: "Gustavo Fring",
        alias: "Los Pollos Hermanos",
        houseOrFaction: "Juárez Cartel / Pollos Empire",
        color: "#f43f5e",
        x: 520,
        y: 340,
        introducedEp: 1,
        spoilerEventEp: 3,
        spoilerEventDescription: "Blown up by Hector Salamanca's wheelchair bomb orchestrated by Walt.",
        safeBio: "Meticulous fast-food entrepreneur and cold-blooded cartel kingpin.",
        spoilerBio: "Killed in Hector Salamanca's suicide blast.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      }
    ],
    edges: [
      { id: "bb1", from: "walter", to: "jesse", type: "alliance", label: "Cooking Partners", revealedEp: 1 },
      { id: "bb2", from: "walter", to: "hank", type: "family", label: "Brothers-in-law (Family Dinner)", revealedEp: 1 },
      { id: "bb3", from: "walter", to: "gus", type: "alliance", label: "Superlab Contract", revealedEp: 1 },
      { id: "bb4", from: "walter", to: "gus", type: "rivalry", label: "Lethal Chess Match (Face Off)", revealedEp: 3 },
      { id: "bb5", from: "hank", to: "walter", type: "secret_lineage", label: "Pursuer & Suspect (Leaves of Grass)", revealedEp: 4, spoilerWarning: "Hank Discovers Walt is Heisenberg" }
    ]
  },

  // 4. DARK (German Sci-Fi Temporal Mystery)
  {
    id: "dark",
    title: "🇩🇪 Dark (Winden Knot)",
    tagline: "The German Temporal Knot Across 1953, 1986, 2019 & Sic Mundus",
    maxMilestones: 4,
    milestones: [
      { index: 1, seasonEp: "S01E01", label: "Secrets (Geheimnisse)", description: "Mikkel Nielsen disappears near the Winden caves. Jonas returns to school." },
      { index: 2, seasonEp: "S01E06", label: "Sic Mundus Creatus Est", description: "Jonas finds Mikkel in 1986. Michael Kahnwald's identity revealed." },
      { index: 3, seasonEp: "S02E06", label: "An Endless Cycle", description: "Jonas travels to 1921 and discovers the burnt leader of Sic Mundus, Adam." },
      { index: 4, seasonEp: "S03E08", label: "The Paradise (Das Paradies)", description: "Claudia discovers the Origin World (Tannhaus). The knot of two worlds is dissolved." }
    ],
    nodes: [
      {
        id: "jonas",
        name: "Jonas Kahnwald",
        alias: "The Traveller",
        houseOrFaction: "Kahnwald Family",
        color: "#eab308",
        x: 260,
        y: 200,
        introducedEp: 1,
        secretIdentityRevealedEp: 3,
        secretTitle: "Adam (Leader of Sic Mundus)",
        safeBio: "High schooler in yellow raincoat grappling with his father Michael's suicide.",
        spoilerBio: "Disfigured time-traveller Adam trying to destroy both intertwined parallel worlds.",
        statusBeforeSpoiler: "Alive"
      },
      {
        id: "mikkel",
        name: "Mikkel Nielsen",
        alias: "Michael Kahnwald",
        houseOrFaction: "Nielsen / Kahnwald Lineage",
        color: "#ef4444",
        x: 440,
        y: 150,
        introducedEp: 1,
        spoilerEventEp: 2,
        spoilerEventDescription: "Adopted in 1986 by Ines Kahnwald; grows up to marry Hannah and father Jonas, before taking his own life in 2019.",
        secretIdentityRevealedEp: 2,
        secretTitle: "Michael Kahnwald (Jonas's Biological Father)",
        safeBio: "Youngest child of Ulrich and Katharina Nielsen who loves Houdini magic tricks.",
        spoilerBio: "Travelled back 33 years to 1986; is Jonas's biological father.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      },
      {
        id: "ulrich",
        name: "Ulrich Nielsen",
        alias: "Chief Police Inspector",
        houseOrFaction: "Nielsen Family",
        color: "#3b82f6",
        x: 580,
        y: 220,
        introducedEp: 1,
        spoilerEventEp: 3,
        spoilerEventDescription: "Trapped in 1953 asylum for 33 years after attempting to kill child Helge Doppler.",
        safeBio: "Desperate police officer hunting the Winden caves for his missing son Mikkel.",
        spoilerBio: "Arrested in 1953; spends his entire adult life in a psychiatric institution.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Fallen"
      },
      {
        id: "claudia",
        name: "Claudia Tiedemann",
        alias: "The White Devil",
        houseOrFaction: "Tiedemann / Power Plant",
        color: "#10b981",
        x: 380,
        y: 360,
        introducedEp: 1,
        secretIdentityRevealedEp: 4,
        secretTitle: "The Savior of the Origin World",
        safeBio: "Director of the Winden nuclear power plant in 1986.",
        spoilerBio: "Travels between worlds across decades to untangle the knot and save Regina.",
        statusBeforeSpoiler: "Alive"
      },
      {
        id: "martha",
        name: "Martha Nielsen",
        alias: "Eve (Alt-World)",
        houseOrFaction: "Nielsen / Erit Lux",
        color: "#a855f7",
        x: 180,
        y: 330,
        introducedEp: 1,
        safeBio: "Mikkel's older sister and Jonas's forbidden love.",
        statusBeforeSpoiler: "Alive"
      }
    ],
    edges: [
      { id: "dk1", from: "ulrich", to: "mikkel", type: "family", label: "Father & Missing Son", revealedEp: 1 },
      { id: "dk2", from: "mikkel", to: "jonas", type: "secret_lineage", label: "Father & Son (Time Loop Knot)", revealedEp: 2, spoilerWarning: "Mikkel is Jonas's father Michael!" },
      { id: "dk3", from: "jonas", to: "martha", type: "rivalry", label: "Lovers Across Time (Aunt & Nephew)", revealedEp: 2 },
      { id: "dk4", from: "claudia", to: "jonas", type: "alliance", label: "Guide vs Opponent (Sic Mundus)", revealedEp: 3 }
    ]
  },

  // 5. THE UNTAMED (Chinese Xianxia Cultivation Clans)
  {
    id: "the_untamed",
    title: "🇨🇳 The Untamed (陈情令)",
    tagline: "Five Great Cultivation Clans: Jiang, Lan, Jin, Nie & Wen",
    maxMilestones: 4,
    milestones: [
      { index: 1, seasonEp: "Ep 01-15", label: "Cloud Recesses Youth", description: "Wei Wuxian and Lan Wangji study together at Cloud Recesses. Wen clan tyranny rises." },
      { index: 2, seasonEp: "Ep 16-32", label: "Sunshot Campaign", description: "Lotus Pier burned. Wei Wuxian invents Demonic Cultivation using the Stygian Tiger Amulet." },
      { index: 3, seasonEp: "Ep 33", label: "Nightless City Bloodbath", description: "Jiang Yanli dies protecting Wei Wuxian. Wei Wuxian falls from the cliff." },
      { index: 4, seasonEp: "Ep 50", label: "Guanyin Temple Truth", description: "Jin Guangyao's master schemes unveiled. Golden core transfer truth revealed to Jiang Cheng." }
    ],
    nodes: [
      {
        id: "wei_wuxian",
        name: "Wei Wuxian",
        alias: "Yiling Patriarch (夷陵老祖)",
        houseOrFaction: "Yunmeng Jiang / Demonic Cultivation",
        color: "#f43f5e",
        x: 280,
        y: 210,
        introducedEp: 1,
        spoilerEventEp: 3,
        spoilerEventDescription: "Falls off the Nightless City cliff after destroying half the Stygian Tiger Amulet.",
        secretIdentityRevealedEp: 4,
        secretTitle: "Sacrificed His Golden Core to Jiang Cheng",
        safeBio: "Carefree, brilliant head disciple of the Yunmeng Jiang Clan with unmatched swordsmanship.",
        spoilerBio: "Forced onto the demonic path after giving his spiritual core to his brother.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      },
      {
        id: "lan_wangji",
        name: "Lan Wangji",
        alias: "Hanguang-Jun (含光君)",
        houseOrFaction: "Gusu Lan Clan",
        color: "#38bdf8",
        x: 440,
        y: 160,
        introducedEp: 1,
        safeBio: "Strict, upright Second Jade of the Lan Clan known for his Guqin and morality.",
        spoilerBio: "Bears 33 discipline whip scars for defending Wei Wuxian; waits 16 years for his soul.",
        statusBeforeSpoiler: "Alive"
      },
      {
        id: "jiang_cheng",
        name: "Jiang Cheng",
        alias: "Sandu Shengshou / Clan Leader",
        houseOrFaction: "Yunmeng Jiang Clan",
        color: "#a855f7",
        x: 200,
        y: 350,
        introducedEp: 1,
        secretIdentityRevealedEp: 4,
        secretTitle: "Wields Wei Wuxian's Golden Core in his Chest",
        safeBio: "Proud martial brother of Wei Wuxian, future leader of Lotus Pier.",
        spoilerBio: "Resents Wei Wuxian for clan tragedy until learning of the golden core sacrifice.",
        statusBeforeSpoiler: "Alive"
      },
      {
        id: "wen_ning",
        name: "Wen Ning",
        alias: "The Ghost General (鬼将军)",
        houseOrFaction: "Qishan Wen (Branch)",
        color: "#64748b",
        x: 560,
        y: 320,
        introducedEp: 1,
        spoilerEventEp: 2,
        spoilerEventDescription: "Killed in labor camp and reanimated as a conscious, invincible fierce corpse by Wei Wuxian.",
        safeBio: "Timid, gentle archer from the Wen doctor branch who saved Jiang Cheng.",
        spoilerBio: "The dreaded Ghost General, fearsome undead weapon with a gentle heart.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Ascended"
      },
      {
        id: "jin_guangyao",
        name: "Jin Guangyao",
        alias: "Lianfang-Zun / Chief Cultivator",
        houseOrFaction: "Lanling Jin Clan",
        color: "#eab308",
        x: 460,
        y: 380,
        introducedEp: 1,
        spoilerEventEp: 4,
        spoilerEventDescription: "Killed inside Guanyin Temple when his lifelong murders and manipulation are exposed.",
        safeBio: "Polite illegitimate son of Jin Guangshan who climbed to power through intellect.",
        spoilerBio: "Master manipulator behind the Sunshot assassinations and Nightless City massacre.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      }
    ],
    edges: [
      { id: "unt1", from: "wei_wuxian", to: "lan_wangji", type: "alliance", label: "Soulmates / Cultivator Bond", revealedEp: 1 },
      { id: "unt2", from: "wei_wuxian", to: "jiang_cheng", type: "family", label: "Martial Brothers of Lotus Pier", revealedEp: 1 },
      { id: "unt3", from: "wei_wuxian", to: "wen_ning", type: "alliance", label: "Protector & Fierce Corpse General", revealedEp: 2 },
      { id: "unt4", from: "jin_guangyao", to: "wei_wuxian", type: "rivalry", label: "Secret Framing / Flute Sabotage", revealedEp: 4, spoilerWarning: "Reveals Jin Guangyao caused the massacre!" }
    ]
  },

  // 6. SQUID GAME (Korean Survival Factions)
  {
    id: "squid_game",
    title: "🇰🇷 Squid Game (오징어 게임)",
    tagline: "The 45.6 Billion Won Deadly Arena, Alliances & The VIPs",
    maxMilestones: 4,
    milestones: [
      { index: 1, seasonEp: "Ep 01", label: "Red Light, Green Light", description: "Gi-hun joins the game. The brutal truth of death elimination revealed." },
      { index: 2, seasonEp: "Ep 06", label: "Gganbu (깐부)", description: "The marble game forces closest allies (Gi-hun & Il-nam, Sang-woo & Ali) to betray each other." },
      { index: 3, seasonEp: "Ep 08", label: "The Glass Stepping Stones", description: "Sang-woo pushes the glassmaker. Sae-byeok suffers fatal glass wound." },
      { index: 4, seasonEp: "Ep 09", label: "One Lucky Day", description: "Gi-hun wins. Player 001 Oh Il-nam reveals his true identity on his deathbed." }
    ],
    nodes: [
      {
        id: "gihun",
        name: "Seong Gi-hun",
        alias: "Player 456",
        houseOrFaction: "Contestants",
        color: "#10b981",
        x: 250,
        y: 220,
        introducedEp: 1,
        safeBio: "Down-on-his-luck chauffeur swimming in debt who enters the game for his daughter.",
        spoilerBio: "Sole survivor and winner who vows to bring down the organization.",
        statusBeforeSpoiler: "Alive"
      },
      {
        id: "sangwoo",
        name: "Cho Sang-woo",
        alias: "Player 218",
        houseOrFaction: "Contestants",
        color: "#f59e0b",
        x: 420,
        y: 180,
        introducedEp: 1,
        spoilerEventEp: 4,
        spoilerEventDescription: "Takes his own life in the final squid game so his childhood friend Gi-hun can win the prize money.",
        safeBio: "SNU business graduate considered the pride of Ssangmun-dong neighborhood.",
        spoilerBio: "Ruthlessly betrays Ali Abdul and kills Sae-byeok before his final suicide.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      },
      {
        id: "saebyeok",
        name: "Kang Sae-byeok",
        alias: "Player 067",
        houseOrFaction: "Contestants",
        color: "#38bdf8",
        x: 200,
        y: 350,
        introducedEp: 1,
        spoilerEventEp: 3,
        spoilerEventDescription: "Impaled by flying glass from bridge explosion; murdered in her sleep by Sang-woo.",
        safeBio: "Resourceful North Korean defector playing to rescue her mother and brother.",
        spoilerBio: "Tragic finalist murdered by Sang-woo before the final match.",
        statusBeforeSpoiler: "Alive",
        statusAfterSpoiler: "Deceased"
      },
      {
        id: "ilnam",
        name: "Oh Il-nam",
        alias: "Player 001",
        houseOrFaction: "The Organization / VIPs",
        color: "#eab308",
        x: 540,
        y: 250,
        introducedEp: 1,
        secretIdentityRevealedEp: 4,
        secretTitle: "The Host / Creator of the Squid Game",
        safeBio: "Elderly player with a terminal brain tumor who forms a touching bond with Gi-hun in marbles.",
        spoilerBio: "Billionaire mastermind who created the games for his bored ultra-rich clients.",
        statusBeforeSpoiler: "Alive"
      },
      {
        id: "frontman",
        name: "The Front Man",
        alias: "Hwang In-ho",
        houseOrFaction: "The Overseers",
        color: "#64748b",
        x: 450,
        y: 380,
        introducedEp: 1,
        secretIdentityRevealedEp: 3,
        secretTitle: "Hwang In-ho (Missing Brother of Officer Jun-ho)",
        safeBio: "Masked administrator conducting the operations and executing rogue staff.",
        spoilerBio: "Past 2015 game winner and older brother of police detective Hwang Jun-ho.",
        statusBeforeSpoiler: "Active"
      }
    ],
    edges: [
      { id: "sq1", from: "gihun", to: "sangwoo", type: "family", label: "Childhood Neighborhood Friends", revealedEp: 1 },
      { id: "sq2", from: "gihun", to: "ilnam", type: "alliance", label: "Gganbu Marble Partners", revealedEp: 2 },
      { id: "sq3", from: "sangwoo", to: "gihun", type: "rivalry", label: "Final Death Match Rivalry", revealedEp: 3 },
      { id: "sq4", from: "ilnam", to: "frontman", type: "alliance", label: "Host & Front Man Mastermind", revealedEp: 4, spoilerWarning: "Reveals Player 001 is the Game Creator!" }
    ]
  }
];

export default function LoreGraphPage() {
  const [selectedShowId, setSelectedShowId] = useState("got");
  const [currentMilestone, setCurrentMilestone] = useState(1);
  const [selectedNode, setSelectedNode] = useState<LoreNode | null>(null);
  const [user, setUser] = useState<any>(null);
  const [syncStatus, setSyncStatus] = useState<string>("Local Milestone");
  const [zoomLevel, setZoomLevel] = useState(1);

  const activeShow = useMemo(() => {
    return SHOW_PRESETS.find(s => s.id === selectedShowId) || SHOW_PRESETS[0];
  }, [selectedShowId]);

  // Firebase auth & progress tracker
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currUser) => {
      setUser(currUser);
      if (currUser) {
        try {
          const docRef = doc(db, "users", currUser.uid, "loreProgress", selectedShowId);
          const snap = await getDoc(docRef);
          if (snap.exists()) {
            const data = snap.data();
            if (data.milestone) {
              setCurrentMilestone(data.milestone);
              setSyncStatus("Synced with Firebase Cloud");
            }
          }
        } catch (e) {
          console.warn("Could not fetch user lore progress:", e);
        }
      }
    });
    return () => unsub();
  }, [selectedShowId]);

  // Save progress to Firebase
  const handleMilestoneChange = async (val: number) => {
    setCurrentMilestone(val);
    if (user) {
      try {
        const docRef = doc(db, "users", user.uid, "loreProgress", selectedShowId);
        await setDoc(docRef, { milestone: val, updatedAt: new Date().toISOString() }, { merge: true });
        setSyncStatus("Saved to Firebase Watch History");
      } catch (e) {
        setSyncStatus("Local Session (Cloud Offline)");
      }
    } else {
      setSyncStatus(`Local Milestone: ${val}/${activeShow.maxMilestones}`);
    }
  };

  // Algorithmically filter nodes & edges based on user's current milestone
  const visibleNodes = useMemo(() => {
    return activeShow.nodes.filter(n => n.introducedEp <= currentMilestone);
  }, [activeShow, currentMilestone]);

  const visibleEdges = useMemo(() => {
    return activeShow.edges.filter(e => e.revealedEp <= currentMilestone);
  }, [activeShow, currentMilestone]);

  // Count algorithmically masked spoilers
  const redactedSpoilersCount = useMemo(() => {
    const hiddenNodes = activeShow.nodes.filter(n => n.introducedEp > currentMilestone).length;
    const hiddenEdges = activeShow.edges.filter(e => e.revealedEp > currentMilestone).length;
    const protectedEvents = activeShow.nodes.filter(n => n.spoilerEventEp && n.spoilerEventEp > currentMilestone).length;
    return hiddenNodes + hiddenEdges + protectedEvents;
  }, [activeShow, currentMilestone]);

  const currentMilestoneInfo = activeShow.milestones.find(m => m.index === currentMilestone) || activeShow.milestones[0];

  return (
    <main className="min-h-screen bg-[#050609] text-white p-6 md:p-10 pb-24 relative overflow-x-hidden flex flex-col">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[10%] left-[20%] w-[50vw] h-[50vw] bg-emerald-600/10 blur-[180px] rounded-full" />
        <div className="absolute bottom-[20%] right-[10%] w-[45vw] h-[45vw] bg-indigo-600/10 blur-[180px] rounded-full" />
      </div>

      <div className="max-w-7xl mx-auto w-full relative z-10 flex-1 flex flex-col">
        
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold mb-3 shadow-[0_0_20px_rgba(16,185,129,0.15)]">
              <GitFork className="w-3.5 h-3.5 text-emerald-400" />
              Core Capability 2 • Spatial Spoiler-Safe Lore Visualizer
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white">
              Interactive Lore <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">Node Graph.</span>
            </h1>
            <p className="text-neutral-400 text-xs md:text-sm mt-1 max-w-xl">
              Maps complex character alliances, secret parentage, and family trees with algorithmic spoiler gates connected to your Firebase watch progress.
            </p>
          </div>

          {/* Show Preset Switcher */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-neutral-900/90 border border-white/10 backdrop-blur-xl">
            {SHOW_PRESETS.map((show) => (
              <button
                key={show.id}
                onClick={() => {
                  setSelectedShowId(show.id);
                  setCurrentMilestone(1);
                  setSelectedNode(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  selectedShowId === show.id 
                    ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/25" 
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                {show.title}
              </button>
            ))}
          </div>
        </div>

        {/* Firebase Spoiler Protection Scrubber Bar */}
        <div className="mb-6 p-5 md:p-6 rounded-3xl bg-neutral-900/80 border border-emerald-500/30 backdrop-blur-2xl shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm md:text-base font-extrabold text-white">
                    Episode Milestone Gate: <span className="text-emerald-400">{currentMilestoneInfo.seasonEp} • {currentMilestoneInfo.label}</span>
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40">
                    {redactedSpoilersCount} Spoilers Redacted
                  </span>
                </div>
                <p className="text-xs text-neutral-400 mt-0.5">
                  {currentMilestoneInfo.description}
                </p>
              </div>
            </div>

            {/* Firebase Status Badge */}
            <div className="flex items-center gap-2 self-start md:self-auto text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-neutral-400">{syncStatus}</span>
            </div>
          </div>

          {/* Interactive Range Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-bold text-neutral-400">
              {activeShow.milestones.map((m) => (
                <button
                  key={m.index}
                  onClick={() => handleMilestoneChange(m.index)}
                  className={`hover:text-emerald-300 transition-colors ${
                    currentMilestone === m.index ? "text-emerald-400 font-black scale-105" : ""
                  }`}
                >
                  {m.seasonEp}
                </button>
              ))}
            </div>

            <input
              type="range"
              min={1}
              max={activeShow.maxMilestones}
              step={1}
              value={currentMilestone}
              onChange={(e) => handleMilestoneChange(Number(e.target.value))}
              className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>
        </div>

        {/* Spatial Graph Workspace & Node Inspector */}
        <div className="flex-1 min-h-[500px] grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Spatial Canvas Container */}
          <div className="lg:col-span-3 rounded-3xl bg-[#090b10] border border-white/10 relative overflow-hidden flex items-center justify-center p-4">
            
            {/* Canvas Controls */}
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-black/60 backdrop-blur-md p-1.5 rounded-xl border border-white/10 text-xs">
              <button 
                onClick={() => setZoomLevel(prev => Math.min(prev + 0.15, 1.6))}
                className="p-1.5 hover:bg-white/10 rounded-lg text-neutral-300 hover:text-white"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setZoomLevel(prev => Math.max(prev - 0.15, 0.7))}
                className="p-1.5 hover:bg-white/10 rounded-lg text-neutral-300 hover:text-white"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setZoomLevel(1)}
                className="p-1.5 hover:bg-white/10 rounded-lg text-neutral-300 hover:text-white"
                title="Reset View"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] text-neutral-400 px-2 font-mono">{Math.round(zoomLevel * 100)}%</span>
            </div>

            {/* Redaction Shield Watermark */}
            <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-[11px] text-neutral-400">
              <Lock className="w-3 h-3 text-emerald-400" />
              <span>Algorithmic Redaction Active • Episodes Beyond {currentMilestoneInfo.seasonEp} Hidden</span>
            </div>

            {/* SVG Interactive Spatial Graph */}
            <div 
              className="w-full h-full min-h-[460px] flex items-center justify-center transition-transform duration-300"
              style={{ transform: `scale(${zoomLevel})` }}
            >
              <svg className="w-full h-full max-w-[800px] max-h-[500px]" viewBox="0 0 800 500">
                <defs>
                  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {/* Edges (Alliances, Lineages, Rivalries) */}
                {visibleEdges.map((edge) => {
                  const fromNode = activeShow.nodes.find(n => n.id === edge.from);
                  const toNode = activeShow.nodes.find(n => n.id === edge.to);
                  if (!fromNode || !toNode) return null;

                  const isSecret = edge.type === "secret_lineage";
                  const isRivalry = edge.type === "rivalry";
                  const strokeColor = isSecret ? "#a855f7" : isRivalry ? "#ef4444" : "#10b981";

                  return (
                    <g key={edge.id} className="cursor-pointer group">
                      <line
                        x1={fromNode.x}
                        y1={fromNode.y}
                        x2={toNode.x}
                        y2={toNode.y}
                        stroke={strokeColor}
                        strokeWidth={isSecret ? 3 : 2}
                        strokeDasharray={isSecret ? "5,5" : undefined}
                        opacity={0.6}
                      />
                      {/* Edge Label badge midpoint */}
                      <text
                        x={(fromNode.x + toNode.x) / 2}
                        y={(fromNode.y + toNode.y) / 2 - 6}
                        fill="#cbd5e1"
                        fontSize={9}
                        fontWeight="bold"
                        textAnchor="middle"
                        className="bg-black select-none pointer-events-none"
                      >
                        {edge.label}
                      </text>
                    </g>
                  );
                })}

                {/* Spatial Nodes */}
                {visibleNodes.map((node) => {
                  const isDeceased = node.spoilerEventEp && node.spoilerEventEp <= currentMilestone;
                  const isSecretUnlocked = node.secretIdentityRevealedEp && node.secretIdentityRevealedEp <= currentMilestone;
                  const isSelected = selectedNode?.id === node.id;

                  return (
                    <g 
                      key={node.id} 
                      onClick={() => setSelectedNode(node)}
                      className="cursor-pointer select-none group"
                    >
                      {/* Outer pulse if selected */}
                      {isSelected && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={38}
                          fill="none"
                          stroke={node.color}
                          strokeWidth={2}
                          className="animate-ping opacity-40"
                        />
                      )}

                      {/* Main Node Circle */}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={28}
                        fill="#0f172a"
                        stroke={node.color}
                        strokeWidth={isSelected ? 3.5 : 2}
                        filter="url(#glow)"
                        className="group-hover:scale-110 transition-transform"
                      />

                      {/* Status / Crown / Skull Marker */}
                      {isDeceased ? (
                        <text
                          x={node.x}
                          y={node.y + 5}
                          textAnchor="middle"
                          fill="#ef4444"
                          fontSize={16}
                        >
                          ☠
                        </text>
                      ) : isSecretUnlocked ? (
                        <text
                          x={node.x}
                          y={node.y + 5}
                          textAnchor="middle"
                          fill="#a855f7"
                          fontSize={16}
                        >
                          👑
                        </text>
                      ) : (
                        <text
                          x={node.x}
                          y={node.y + 5}
                          textAnchor="middle"
                          fill={node.color}
                          fontSize={12}
                          fontWeight="bold"
                        >
                          {node.name.charAt(0)}
                        </text>
                      )}

                      {/* Name Label */}
                      <text
                        x={node.x}
                        y={node.y + 44}
                        fill="#ffffff"
                        fontSize={11}
                        fontWeight="bold"
                        textAnchor="middle"
                        className="drop-shadow"
                      >
                        {node.name}
                      </text>

                      {/* House / Faction Label */}
                      <text
                        x={node.x}
                        y={node.y + 56}
                        fill={node.color}
                        fontSize={8.5}
                        fontWeight="600"
                        textAnchor="middle"
                      >
                        {node.houseOrFaction}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Node Inspector Dossier Panel */}
          <div className="rounded-3xl bg-neutral-900/90 border border-white/10 p-6 flex flex-col justify-between backdrop-blur-xl">
            {selectedNode ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-white/10 text-neutral-300 uppercase tracking-wider">
                    {selectedNode.houseOrFaction}
                  </span>
                  {selectedNode.spoilerEventEp && selectedNode.spoilerEventEp <= currentMilestone ? (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 flex items-center gap-1">
                      <Skull className="w-3 h-3" /> Deceased
                    </span>
                  ) : (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> {selectedNode.statusBeforeSpoiler}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-2xl font-black text-white">{selectedNode.name}</h3>
                  {selectedNode.alias && (
                    <p className="text-xs text-neutral-400 font-medium italic mt-0.5">
                      &ldquo;{selectedNode.alias}&rdquo;
                    </p>
                  )}
                </div>

                {/* Secret Lineage Reveal (If milestone reached) */}
                {selectedNode.secretTitle && (
                  <div className={`p-3.5 rounded-2xl border ${
                    selectedNode.secretIdentityRevealedEp && selectedNode.secretIdentityRevealedEp <= currentMilestone
                      ? "bg-purple-950/30 border-purple-500/40"
                      : "bg-white/5 border-white/10"
                  }`}>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider block mb-1 text-purple-300 flex items-center gap-1">
                      {selectedNode.secretIdentityRevealedEp && selectedNode.secretIdentityRevealedEp <= currentMilestone ? (
                        <>
                          <Unlock className="w-3 h-3 text-purple-400" />
                          Unlocked Secret Identity:
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3 text-neutral-500" />
                          Secret Lineage [Guarded]:
                        </>
                      )}
                    </span>
                    <p className="text-xs font-bold text-white">
                      {selectedNode.secretIdentityRevealedEp && selectedNode.secretIdentityRevealedEp <= currentMilestone
                        ? selectedNode.secretTitle
                        : "Locked to prevent spoilers. Advance watch progress to reveal."}
                    </p>
                  </div>
                )}

                {/* Safe Biography strictly up to current milestone */}
                <div>
                  <h4 className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider mb-1">
                    Spoiler-Filtered Dossier:
                  </h4>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    {selectedNode.safeBio}
                  </p>
                </div>

                {/* Major Plot Event (Revealed only if milestone passed) */}
                {selectedNode.spoilerEventDescription && selectedNode.spoilerEventEp && (
                  <div>
                    <h4 className="text-[10px] font-extrabold uppercase tracking-wider mb-1 flex items-center gap-1 text-rose-400">
                      <Flame className="w-3 h-3" />
                      Crucial Plot Milestone:
                    </h4>
                    {selectedNode.spoilerEventEp <= currentMilestone ? (
                      <p className="text-xs text-rose-200 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl leading-relaxed">
                        {selectedNode.spoilerEventDescription}
                      </p>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-neutral-400 flex items-center gap-2">
                        <Lock className="w-3.5 h-3.5 text-neutral-500" />
                        <span>Spoiler Event Protected (Available at higher episode)</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <Info className="w-10 h-10 text-neutral-600 mb-3" />
                <h4 className="text-base font-bold text-white mb-1">Select Any Character Node</h4>
                <p className="text-xs text-neutral-400">
                  Click on any node in the spatial canvas to inspect alliances, house lineages, and spoiler-gated historical events.
                </p>
              </div>
            )}

            {/* Quick Link into Media Page */}
            <div className="mt-6 pt-4 border-t border-white/10">
              <Link
                href={`/search?q=${encodeURIComponent(activeShow.title)}`}
                className="w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-center block transition-all"
              >
                Watch {activeShow.title} Episodes →
              </Link>
            </div>
          </div>

        </div>

      </div>
    </main>
  );
}
