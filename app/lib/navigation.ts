import {
  Home,
  Compass,
  Bookmark,
  Sparkles,
  SlidersHorizontal,
  Film,
  Tv,
  Calendar,
  Trophy,
  Search,
  type LucideIcon,
} from "lucide-react";

export interface NavLinkItem {
  name: string;
  href: string;
  icon: LucideIcon;
  tag?: string;
}

export const WATCH_LINKS: NavLinkItem[] = [
  { name: "Home", href: "/", icon: Home },
  { name: "Anime", href: "/anime", icon: Sparkles },
  { name: "Movies", href: "/movies", icon: Film },
  { name: "Web Series", href: "/series", icon: Tv },
  { name: "Live Sports & Cricket", href: "/sports", icon: Trophy, tag: "Live" },
  { name: "Airing Schedule", href: "/schedule", icon: Calendar },
];

export const DISCOVER_LINKS: NavLinkItem[] = [
  { name: "Browse & Filter", href: "/browse", icon: Compass },
  { name: "Scene Finder", href: "/scene-search", icon: Search, tag: "AI" },
  { name: "Matchmaker", href: "/matchmaker", icon: SlidersHorizontal, tag: "AI" },
];

export const LIBRARY_LINKS: NavLinkItem[] = [
  { name: "My Watchlist", href: "/watchlist", icon: Bookmark },
];
