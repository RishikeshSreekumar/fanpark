import type { Metadata } from "next";
import { Inter, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { StaleDataBanner } from "@/components/StaleDataBanner";
import { NavLinks } from "@/components/NavLinks";
import { BottomNav } from "@/components/BottomNav";
import Link from "next/link";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  weight: ["600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "fanpark — IPL 2025",
  description: "Real-time IPL standings, NRR tracker, and What-If scenario engine for IPL fans.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${barlowCondensed.variable}`}>
      <body className="bg-slate-50 min-h-screen">
        <Providers>
          <StaleDataBanner />
          <header className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-900 shadow-lg sticky top-0 z-40">
            <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-base">
                  🏏
                </div>
                <div>
                  <span className="text-white font-bold text-[15px] leading-none block tracking-tight font-display">
                    fanpark
                  </span>
                  <span className="text-blue-300/70 text-[10px]">IPL 2025</span>
                </div>
              </Link>
              {/* Desktop nav only */}
              <div className="hidden sm:block">
                <NavLinks />
              </div>
            </div>
            <div className="h-[2px] bg-gradient-to-r from-orange-500 via-yellow-400 to-orange-400" />
          </header>
          <main className="max-w-5xl mx-auto px-4 py-5 pb-24 sm:pb-8">{children}</main>
          <footer className="hidden sm:block mt-12 border-t border-slate-200 bg-white">
            <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between text-xs text-slate-400">
              <span>fanpark — fan companion tool</span>
              <span>Not affiliated with BCCI or IPL</span>
            </div>
          </footer>
          {/* Mobile bottom nav */}
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
