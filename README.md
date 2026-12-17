<p align="center">
  <img src="public/cinenexus-logo.png" alt="CineNexus Logo" width="220" />
</p>

# CineNexus AI — Multi-Media Streaming, Discovery & Voice Assistant Platform

CineNexus is a full-stack **Next.js 16 (App Router + Turbopack)** entertainment portal for discovering and watching **Anime, Global Movies, Web Series, Live Cricket, and Free Public-Domain Media** with an AI-powered search engine, auto-learning ranker, real-time bilingual Voice Agent, and in-site redirect-shielded playback.

> **Note:** This repository is configured for local development (`http://localhost:3000`). No live deployment URLs are linked here.

---

## Screenshots

### Watch Window & Multi-Server Player
In-site playback with server switching (`Flixer Engine`, `CineJoy Pro`, `CineJoy Art`, `VidFast Pro`, `Native HLS/MP4 Player`), Redirect Shield, Screen Lock, Fullscreen mode, and Episode/Season selector.

![CineNexus Watch Page](docs/screenshots/watch-page.jpg)

---

## Core Features

### 1. Multi-Server In-Site Streaming (`/watch/[type]/[id]`)
- **Dedicated Watch Window:** Video player and server switcher at the top, followed by Season & Episode selectors (supporting long-running 1,000+ episode series like *One Piece*), Redirect Shield status, and show details.
- **Servers Integrated:** `Flixer Engine`, `CineJoy Pro`, `CineJoy Art` (with server-side URL resolution via `/api/cinejoy-resolve`), `VidFast Pro` (movies/TV), `YouTube Preview`, and **CineNexus Native Player** (`hls.js` for `.m3u8` / `.mp4` / `.webm` with speed controls `0.5x–2x` and public-domain MP4 quick-load).
- **Redirect Shield & Screen Lock:** Prevents third-party embed popups/redirects and keeps users on CineNexus, plus an optional `Lock Screen` overlay and custom `Fullscreen` toggle.

### 2. AI Search Engine & Bounded Auto-Learning (`/search`, `/api/search`, `/api/feedback`)
- **Multi-Source Fusion:** Combines **AniList GraphQL** (anime), **TMDB / Global Catalog**, **iTunes / TVMaze** live fallbacks, and a **Semantic Recommender** for mood/genre queries.
- **Intent & Alias Expansion:** Understands natural-language queries (e.g., *"psychological thriller"*, *"feel-good anime"*) and shorthand aliases (`aot` → *Attack on Titan*, `jjk` → *Jujutsu Kaisen*, `fmab`, `kny`, `got`, `bb`, `bcs`, `lotr`, etc.), while filtering out Wikipedia genre-definition articles.
- **Strict Media Filtering:** Filter pills for `All`, `Anime`, `Movies`, and `Series` across both Instant Search (`LiveSearch`) and `/search`.
- **Bounded Auto-Learning Loop:** Tracks search clicks, thumbs-up/down result feedback, repeat queries, and genre engagement in a bounded LRU + 7-day TTL store (`learningLoop.ts`) with cache-version invalidation.

### 3. Real-Time Bilingual Voice Agent (`VoiceAgentWidget` + `/api/voice-agent`)
- **English & Hindi Support:** Handles voice and text input with Web Speech API + TTS, interruption/mute controls, and phonetic/ASR error recovery.
- **OTT Assistant Guardrails:** Grounded catalog answers, zero-spoiler default policy, maturity awareness, and strict entertainment-domain boundaries.

### 4. Discovery, AI Tools & Personalization
- **Anime Character Alias Identity & Auth (`/login`):** Firebase Email/Google sign-in paired with customizable Anime Character Alias handles (`userAlias.ts`).
- **Watch History & Continue Watching (`/history`):** Tracks watched titles, episodes, and timestamps to resume directly from the home dashboard.
- **Watchlist (`/watchlist`):** Synced to Cloud Firestore (with strict `firestore.rules`) and `localStorage` fallback.
- **AI Matchmaker (`/matchmaker`) & Scene Finder (`/scene-search`):** Mood-based title matching and scene discovery powered by `/api/matchmaker` and `/api/scene-engine`.

### 5. Live Cricket, Free Sites & Downloads
- **Live Cricket Hub (`/sports`):** In-site live cricket streams paired with real-time batter & bowler scorecards from `/api/cricket-scores`.
- **Free Sites For You (`/free`):** Curated hub of official free channels (`Muse Asia`, `Muse India`, `Ani-One Asia`, `Ani-One India`, `Netzkino`, `Tencent Video`, `Goldmines Official`, `YouTube Free`, `DistroTV`, `Viki`, `JioHotstar`, `Tubi TV`) plus in-site servers.
- **Free Downloads & Legal Torrents (`/downloads`):** Search and download public-domain `.mp4` and `.torrent` files via `/api/native-streams` (Internet Archive) alongside curated classic cinema and legal torrent hubs.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js `16.3.8` (App Router, Turbopack), React `19.2.8`, TypeScript `5` |
| **Styling & Motion** | Tailwind CSS `v4`, Framer Motion `14`, Lucide Icons |
| **Video Playback** | `hls.js`, `plyr-react`, `react-player` |
| **Auth & Database** | Firebase `12` (Auth + Cloud Firestore with `firestore.rules`) |
| **Data & Caching** | AniList GraphQL, TMDB, TVMaze, iTunes, Internet Archive, `withCoalescedCache` + IP rate limiting |

---

## Project Structure

```text
app/
├── page.tsx                  # Home dashboard (Hero, Continue Watching, Trending, Airing Schedule)
├── layout.tsx                # Root layout, Sidebar, MobileHeader, VoiceAgentWidget, AuthGuard
├── anime/                    # Anime catalog & /anime/[id] detail pages
├── movies/                   # Global movies catalog
├── series/                   # Web series catalog
├── media/[id]/               # Global media detail page
├── watch/[type]/[id]/        # Dedicated watch window (player + servers + episodes)
├── search/                   # Full search page with strict mediaType tabs
├── free/                     # Free Sites For You & legal free media hub
├── downloads/                # Public-domain MP4 & .torrent download hub
├── sports/                   # Live Cricket stream & full scorecard
├── history/                  # Watch history & resume timestamps
├── watchlist/                # Cloud/local saved watchlist
├── login/                    # Sign-in + Anime Character Alias selector
├── matchmaker/               # AI mood matchmaker
├── scene-search/             # AI scene finder
├── schedule/                 # Weekly anime airing schedule
├── api/                      # Backend Route Handlers (search, feedback, voice-agent, cricket-scores, native-streams, cinejoy-resolve, health, etc.)
├── components/               # UI components (OmniStreamPlayer, NativeVideoPlayer, LiveSearch, VoiceAgentWidget, Sidebar, etc.)
└── lib/
    ├── agents/               # Search, fuzzy matching, intent parsing, recommender, bounded learningLoop
    ├── firebase.ts           # Firebase client & configuration guard
    ├── navigation.ts         # Sidebar & mobile navigation links
    ├── rateLimit.ts          # Per-IP sliding-window rate limiter
    ├── requestCache.ts       # In-flight request coalescing + TTL cache
    ├── watchHistory.ts       # Watch progress & resume tracking
    └── userAlias.ts          # Anime character alias identity helpers
```

---

## Getting Started (Local Development)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create `.env.local` in the project root with your Firebase (and optional TMDB) keys:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Verify lint, types, and production build:**
   ```bash
   npm run lint
   npx tsc --noEmit
   npm run build
   ```
