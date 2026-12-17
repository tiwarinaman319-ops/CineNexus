"use client";

import { useState } from "react";
import { Download, Search, Film, ShieldCheck, ExternalLink, Loader2, Magnet } from "lucide-react";

interface DownloadItem {
  title: string;
  year?: string;
  category: string;
  url: string;
  torrentUrl?: string;
  pageUrl: string;
  source: string;
}

const LEGAL_TORRENT_HUBS = [
  {
    name: "Internet Archive Torrents",
    url: "https://archive.org/details/movies",
    badge: "Public Domain .torrent",
    description: "Official BitTorrent files for thousands of public-domain films, cartoons, and anime.",
  },
  {
    name: "Public Domain Torrents",
    url: "https://www.publicdomaintorrents.info/",
    badge: "Classic Cinema",
    description: "Curated free legal movie torrents in MP4/XviD formats for classic cinema.",
  },
  {
    name: "Legit Torrents",
    url: "https://www.legittorrents.info/",
    badge: "100% Legal",
    description: "Directory of Creative Commons and free-to-share movie, anime, and documentary torrents.",
  },
];

const CURATED_PUBLIC_DOMAIN_DOWNLOADS: DownloadItem[] = [
  {
    title: "Night of the Living Dead",
    year: "1968",
    category: "Horror Classic",
    url: "https://archive.org/download/night_of_the_living_dead/night_of_the_living_dead_512kb.mp4",
    torrentUrl: "https://archive.org/download/night_of_the_living_dead/night_of_the_living_dead_archive.torrent",
    pageUrl: "https://archive.org/details/night_of_the_living_dead",
    source: "Internet Archive",
  },
  {
    title: "Superman (1941 Fleischer Animated)",
    year: "1941",
    category: "Classic Animation",
    url: "https://archive.org/download/superman_1941/superman_1941_512kb.mp4",
    torrentUrl: "https://archive.org/download/superman_1941/superman_1941_archive.torrent",
    pageUrl: "https://archive.org/details/superman_1941",
    source: "Internet Archive",
  },
  {
    title: "Charade (Audrey Hepburn)",
    year: "1963",
    category: "Mystery Thriller",
    url: "https://archive.org/download/Charade1963/Charade_1963_512kb.mp4",
    torrentUrl: "https://archive.org/download/Charade1963/Charade1963_archive.torrent",
    pageUrl: "https://archive.org/details/Charade1963",
    source: "Internet Archive",
  },
  {
    title: "His Girl Friday",
    year: "1940",
    category: "Classic Comedy",
    url: "https://archive.org/download/his_girl_friday/his_girl_friday_512kb.mp4",
    torrentUrl: "https://archive.org/download/his_girl_friday/his_girl_friday_archive.torrent",
    pageUrl: "https://archive.org/details/his_girl_friday",
    source: "Internet Archive",
  },
  {
    title: "House on Haunted Hill",
    year: "1959",
    category: "Horror Mystery",
    url: "https://archive.org/download/house_on_haunted_hill_ipod/house_on_haunted_hill_512kb.mp4",
    torrentUrl: "https://archive.org/download/house_on_haunted_hill_ipod/house_on_haunted_hill_ipod_archive.torrent",
    pageUrl: "https://archive.org/details/house_on_haunted_hill_ipod",
    source: "Internet Archive",
  },
  {
    title: "The Phantom of the Opera",
    year: "1925",
    category: "Classic Cinema",
    url: "https://archive.org/download/ThePhantomoftheOpera/Phantom_of_the_Opera_512kb.mp4",
    torrentUrl: "https://archive.org/download/ThePhantomoftheOpera/ThePhantomoftheOpera_archive.torrent",
    pageUrl: "https://archive.org/details/ThePhantomoftheOpera",
    source: "Internet Archive",
  },
];

export default function DownloadsPage() {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<DownloadItem[]>([]);
  const [searchedTerm, setSearchedTerm] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) return;
    setSearching(true);
    setSearchedTerm(trimmed);
    try {
      const res = await fetch(`/api/native-streams?q=${encodeURIComponent(trimmed)}`);
      if (!res.ok) {
        setSearchResults([]);
        return;
      }
      const data = (await res.json()) as {
        streams?: Array<{
          title: string;
          url: string;
          source: string;
          torrentUrl?: string;
          pageUrl?: string;
        }>;
      };
      const mapped: DownloadItem[] = (data.streams || []).map((s) => ({
        title: s.title,
        category: "Free MP4 & Torrent",
        url: s.url,
        torrentUrl: s.torrentUrl,
        pageUrl: s.pageUrl || s.url,
        source: s.source,
      }));
      setSearchResults(mapped);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#07090f] text-white pt-10 md:pt-14 pb-24 px-4 sm:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            100% Legal &amp; Free Public-Domain MP4s
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-center gap-3">
            <Download className="w-8 h-8 text-cyan-400" />
            <span>Free Downloads Hub</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-2 max-w-2xl">
            Search and download free, legal public-domain movies, classic animations, and documentaries directly as MP4 files from Internet Archive. No pirated links or popups.
          </p>
        </div>

        <form onSubmit={(e) => void handleSearch(e)} className="flex items-center gap-2 w-full md:w-96">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search public-domain MP4 (e.g. Popeye, Chaplin)..."
              className="w-full bg-white/5 border border-white/15 rounded-xl py-2.5 pl-10 pr-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 text-white text-xs font-black shrink-0 cursor-pointer disabled:opacity-50"
          >
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Find MP4"}
          </button>
        </form>
      </div>

      {/* Live Search Results */}
      {searchedTerm && (
        <section className="mb-10">
          <h2 className="text-sm font-black uppercase tracking-wider text-cyan-300 mb-4">
            Search Results for &ldquo;{searchedTerm}&rdquo;
          </h2>
          {searching ? (
            <p className="text-xs text-neutral-400">Searching Internet Archive MP4 library...</p>
          ) : searchResults.length === 0 ? (
            <p className="text-xs text-neutral-400 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
              No free public-domain MP4 found for &ldquo;{searchedTerm}&rdquo;. Try classic cinema, vintage cartoons, or browse the curated grid below.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {searchResults.map((item) => (
                <div
                  key={item.url}
                  className="p-4 rounded-2xl bg-[#0d1017] border border-cyan-400/30 flex flex-col justify-between gap-3"
                >
                  <div>
                    <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
                      {item.source}
                    </span>
                    <h3 className="text-sm font-bold text-white mt-1">{item.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      download
                      className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-bold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>MP4</span>
                    </a>
                    {item.torrentUrl && (
                      <a
                        href={item.torrentUrl}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/40 text-fuchsia-200 text-xs font-bold transition-colors"
                      >
                        <Magnet className="w-3.5 h-3.5" />
                        <span>.torrent</span>
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Curated Free Download Grid */}
      <section>
        <h2 className="text-lg font-black text-white mb-4 flex items-center gap-2">
          <Film className="w-5 h-5 text-purple-400" />
          <span>Curated Free Legal Downloads</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CURATED_PUBLIC_DOMAIN_DOWNLOADS.map((item) => (
            <div
              key={item.title}
              className="p-5 rounded-2xl bg-[#0d1017] border border-white/10 hover:border-cyan-400/40 transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                    {item.category}
                  </span>
                  {item.year && (
                    <span className="text-[11px] font-bold text-neutral-400">
                      {item.year}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-black text-white">{item.title}</h3>
                <p className="text-[11px] text-neutral-400 mt-1">{item.source} • Direct MP4</p>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500/20 to-purple-500/20 hover:from-cyan-500/30 hover:to-purple-500/30 border border-cyan-400/40 text-cyan-200 text-xs font-bold transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>MP4</span>
                </a>
                {item.torrentUrl && (
                  <a
                    href={item.torrentUrl}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border border-fuchsia-400/40 text-fuchsia-200 text-xs font-bold transition-all"
                  >
                    <Magnet className="w-3.5 h-3.5" />
                    <span>.torrent</span>
                  </a>
                )}
                <a
                  href={item.pageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white transition-colors"
                  title="Open Archive Page"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Legal Public-Domain Torrent Hubs */}
      <section className="mt-12">
        <h2 className="text-lg font-black text-white mb-4 flex items-center gap-2">
          <Magnet className="w-5 h-5 text-fuchsia-400" />
          <span>Public-Domain &amp; Legal Torrent Hubs</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {LEGAL_TORRENT_HUBS.map((hub) => (
            <a
              key={hub.name}
              href={hub.url}
              target="_blank"
              rel="noreferrer"
              className="p-5 rounded-2xl bg-[#0d1017] border border-white/10 hover:border-fuchsia-400/40 transition-all flex flex-col justify-between gap-3"
            >
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30">
                  {hub.badge}
                </span>
                <h3 className="text-base font-black text-white mt-2">{hub.name}</h3>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{hub.description}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs font-bold text-fuchsia-300">
                <span>Browse Torrents</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
