import type { Metadata } from "next";
import { Inter, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { StaleDataBanner } from "@/components/StaleDataBanner";
import { NavLinks } from "@/components/NavLinks";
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
  title: "IPL NRR Tracker",
  description: "Real-time IPL standings, NRR translator, and What-If scenario engine for IPL fans.",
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
            <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-[57px]">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-lg">
                  🏏
                </div>
                <div>
                  <span className="text-white font-bold text-[15px] leading-none block tracking-tight">
                    IPL NRR Tracker
                  </span>
                  <span className="text-blue-300/80 text-[11px]">2025 Season</span>
                </div>
              </Link>
              <NavLinks />
            </div>
            <div className="h-[3px] bg-gradient-to-r from-orange-500 via-yellow-400 to-orange-400" />
          </header>
          <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
          <footer className="mt-16 border-t border-slate-200 bg-white">
            <div className="max-w-5xl mx-auto px-4 py-5 flex items-center justify-between text-xs text-slate-400">
              <span>IPL NRR Tracker — fan companion tool</span>
              <span>Not affiliated with BCCI or IPL</span>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
