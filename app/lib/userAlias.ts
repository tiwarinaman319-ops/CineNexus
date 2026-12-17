export interface AnimeAliasPreset {
  id: string;
  name: string;
  series: string;
  badge: string;
  gradient: string;
  avatar: string;
}

export interface UserAliasProfile {
  callName: string;
  characterId: string;
  characterName: string;
  handle: string;
  avatar: string;
}

export const ANIME_ALIAS_PRESETS: AnimeAliasPreset[] = [
  {
    id: "gojo",
    name: "Gojo Satoru",
    series: "Jujutsu Kaisen",
    badge: "Infinity",
    gradient: "from-cyan-400 to-blue-600",
    avatar: "https://s4.anilist.co/file/anilistcdn/character/large/b127691-Um2d8H0w6e3E.png",
  },
  {
    id: "luffy",
    name: "Monkey D. Luffy",
    series: "One Piece",
    badge: "Gear 5",
    gradient: "from-rose-500 to-amber-500",
    avatar: "https://s4.anilist.co/file/anilistcdn/character/large/b40-MN2S0w5F9zT7.png",
  },
  {
    id: "jinwoo",
    name: "Sung Jinwoo",
    series: "Solo Leveling",
    badge: "Shadow",
    gradient: "from-purple-500 to-indigo-600",
    avatar: "https://s4.anilist.co/file/anilistcdn/character/large/b129928-Q13f7G3Q8m9w.png",
  },
  {
    id: "levi",
    name: "Levi Ackerman",
    series: "Attack on Titan",
    badge: "Captain",
    gradient: "from-emerald-400 to-teal-600",
    avatar: "https://s4.anilist.co/file/anilistcdn/character/large/b45627-CR68RyZmddGG.png",
  },
  {
    id: "naruto",
    name: "Naruto Uzumaki",
    series: "Naruto",
    badge: "Hokage",
    gradient: "from-amber-400 to-orange-600",
    avatar: "https://s4.anilist.co/file/anilistcdn/character/large/b17-IazKGogQw31p.png",
  },
  {
    id: "itachi",
    name: "Itachi Uchiha",
    series: "Naruto",
    badge: "Sharingan",
    gradient: "from-red-500 to-pink-600",
    avatar: "https://s4.anilist.co/file/anilistcdn/character/large/b14-9v1X7D4w8sP1.png",
  },
  {
    id: "tanjiro",
    name: "Tanjiro Kamado",
    series: "Demon Slayer",
    badge: "Sun",
    gradient: "from-teal-400 to-cyan-600",
    avatar: "https://s4.anilist.co/file/anilistcdn/character/large/b126156-25R1x0P5b0Q9.png",
  },
  {
    id: "anya",
    name: "Anya Forger",
    series: "Spy x Family",
    badge: "Telepath",
    gradient: "from-pink-400 to-rose-500",
    avatar: "https://s4.anilist.co/file/anilistcdn/character/large/b138102-a3D9P6m4z8W1.png",
  },
];

const ALIAS_STORAGE_KEY = "cinenexus_user_alias";
export const ALIAS_UPDATED_EVENT = "cinenexus-alias-updated";

export function buildAliasHandle(callName: string, characterId: string): string {
  const cleanName = callName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 14);
  return `@${cleanName || "explorer"}.${characterId}`;
}

export function getStoredUserAlias(): UserAliasProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(ALIAS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserAliasProfile;
    if (!parsed?.callName || !parsed?.characterId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveUserAlias(callName: string, characterId: string): UserAliasProfile {
  const preset =
    ANIME_ALIAS_PRESETS.find((p) => p.id === characterId) || ANIME_ALIAS_PRESETS[0];
  const cleanCallName = callName.trim() || preset.name;
  const profile: UserAliasProfile = {
    callName: cleanCallName,
    characterId: preset.id,
    characterName: preset.name,
    handle: buildAliasHandle(cleanCallName, preset.id),
    avatar: preset.avatar,
  };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(ALIAS_STORAGE_KEY, JSON.stringify(profile));
      window.dispatchEvent(new Event(ALIAS_UPDATED_EVENT));
    } catch {
      // ignore storage errors
    }
  }
  return profile;
}
