import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import AuthGuard from "./components/AuthGuard";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050608",
};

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
        <AuthGuard>{children}</AuthGuard>
      </body>
    </html>
  );
}
