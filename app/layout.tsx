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
  themeColor: "#07090f",
};

export const metadata: Metadata = {
  title: "CineNexus AI — Universal Cinema, Anime & Live Sports Hub",
  description: "Stream Anime, Hollywood, Bollywood, K-Dramas, Global Series, and Live Cricket with instant AI search, trope matchmaking, and personal watchlists.",
  icons: {
    icon: "/cinenexus-icon.png",
    apple: "/cinenexus-icon.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#07090f] text-neutral-200 selection:bg-cyan-500/30">
        <AuthGuard>{children}</AuthGuard>
      </body>
    </html>
  );
}
