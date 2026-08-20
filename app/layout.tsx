import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import SmoothScroll from "@/components/SmoothScroll";
import { SmoothCursor } from "@/components/ui/smooth-cursor";
import ElevenLabsWidget from "@/components/ElevenLabsWidget";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CampusCompass — Discover Your Perfect College",
    template: "%s | CampusCompass",
  },
  description:
    "Explore top colleges in India. Compare fees, placements, reviews, and courses to find the perfect institution for your future.",
  keywords: [
    "college search",
    "college comparison",
    "India colleges",
    "college reviews",
    "placements",
    "fees",
    "admission",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const elevenLabsAgentId = process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID;

  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SmoothScroll>
          <SmoothCursor />
          <TooltipProvider>
            {children}
            <Toaster position="bottom-right" richColors />
            {elevenLabsAgentId && <ElevenLabsWidget agentId={elevenLabsAgentId} />}
          </TooltipProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
