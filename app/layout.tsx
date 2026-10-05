import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import Sidebar from "./components/Sidebar";
import DevelopingPhaseModal from "./components/DevelopingPhaseModal";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CineNexus AI — Universal Cinema, Anime & Semantic Intelligence Hub",
  description: "Next-gen entertainment platform indexing Anime, Hollywood, Bollywood, K-Dramas, and Global Series with Semantic Scene Search, Spoiler-Safe Lore Graphs, Subtitle Immersion, and Trope Matchmaking.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#050608] text-neutral-200 selection:bg-purple-500/30">
        <Sidebar />
        <DevelopingPhaseModal />
        <div className="flex w-full">
          {/* Desktop Spacer perfectly aligned with Sidebar width */}
          <div className="hidden md:block w-64 shrink-0"></div>
          
          <main className="flex-1 min-w-0 flex flex-col min-h-screen">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
