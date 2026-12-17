import {
  Home,
  Compass,
  Bookmark,
  Sparkles,
  Film,
  Tv,
  Trophy,
  History,
  Download,
  Globe,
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
  { name: "Live Cricket", href: "/sports", icon: Trophy, tag: "Live" },
  { name: "Free Sites", href: "/free", icon: Globe, tag: "Free" },
];

export const DISCOVER_LINKS: NavLinkItem[] = [
  { name: "Browse & Filter", href: "/browse", icon: Compass },
];

export const LIBRARY_LINKS: NavLinkItem[] = [
  { name: "Browse All", href: "/browse", icon: Compass },
  { name: "My Watchlist", href: "/watchlist", icon: Bookmark },
  { name: "Watch History", href: "/history", icon: History },
  { name: "Downloads", href: "/downloads", icon: Download },
];
