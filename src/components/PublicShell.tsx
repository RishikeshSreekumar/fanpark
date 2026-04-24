"use client";
import { usePathname } from "next/navigation";
import { StaleDataBanner } from "@/components/StaleDataBanner";
import { PrimaryNav } from "@/components/NavLinks";
import { BottomNav } from "@/components/BottomNav";
import { SplashScreen } from "@/components/SplashScreen";
import Link from "next/link";
import { ProductTour } from "@/components/ProductTour";

// ─── Cricket ball icon ─────────────────────────────────────────────────

function CricketBallIcon() {
  return (
    <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="#c0392b" />
      <circle cx="16" cy="16" r="14" fill="url(#ballShine)" />
      <defs>
        <radialGradient id="ballShine" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.18)" />
        </radialGradient>
      </defs>
      <path d="M6 13 C10 9, 14 8, 16 8 C18 8, 22 9, 26 13" stroke="rgba(255,240,220,0.9)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M6 19 C10 23, 14 24, 16 24 C18 24, 22 23, 26 19" stroke="rgba(255,240,220,0.9)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="8"  cy="12" r="0.7" fill="rgba(255,240,220,0.8)" />
      <circle cx="11" cy="10" r="0.7" fill="rgba(255,240,220,0.8)" />
      <circle cx="14" cy="8.8" r="0.7" fill="rgba(255,240,220,0.8)" />
      <circle cx="18" cy="8.8" r="0.7" fill="rgba(255,240,220,0.8)" />
      <circle cx="21" cy="10" r="0.7" fill="rgba(255,240,220,0.8)" />
      <circle cx="24" cy="12" r="0.7" fill="rgba(255,240,220,0.8)" />
      <circle cx="8"  cy="20" r="0.7" fill="rgba(255,240,220,0.8)" />
      <circle cx="11" cy="22" r="0.7" fill="rgba(255,240,220,0.8)" />
      <circle cx="14" cy="23.2" r="0.7" fill="rgba(255,240,220,0.8)" />
      <circle cx="18" cy="23.2" r="0.7" fill="rgba(255,240,220,0.8)" />
      <circle cx="21" cy="22" r="0.7" fill="rgba(255,240,220,0.8)" />
      <circle cx="24" cy="20" r="0.7" fill="rgba(255,240,220,0.8)" />
    </svg>
  );
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(160deg, #ede8ff 0%, #f9f8ff 35%, #ffffff 60%, #fff4e6 100%)" }}>
      <SplashScreen />
      <StaleDataBanner />

      <header className="sticky top-0 z-40">
        {/* Primary bar — stadium-night gradient */}
        <div className="relative">
          {/* Background gradients */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-[#1a0533] via-[#1e1155] to-[#2d0a4e]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(120,80,255,0.25),transparent)]" />
            <div className="absolute top-0 left-1/4 w-1/2 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
          </div>

          <div className="relative max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
            {/* Logo — "Fan" white, "Park" green */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-700 via-red-600 to-red-800 flex items-center justify-center shadow-lg shadow-red-700/40 group-hover:shadow-red-700/60 transition-shadow p-1 ring-1 ring-white/10">
                <CricketBallIcon />
              </div>
              <div className="flex flex-col leading-none gap-0.5">
                <span className="font-display font-extrabold text-lg tracking-wide uppercase drop-shadow-sm leading-none">
                  <span className="text-white">Fan</span>
                  <span style={{ color: "#22c55e" }}>Park</span>
                </span>
                <span className="text-orange-300 text-[9px] font-bold uppercase tracking-[0.2em] leading-none">
                  IPL 2026
                </span>
              </div>
            </Link>

            {/* Desktop flat nav */}
            <div className="hidden sm:block">
              <PrimaryNav />
            </div>
          </div>
        </div>

        {/* Accent divider */}
        <div className="h-[2px] bg-gradient-to-r from-purple-500 via-orange-400 via-55% to-purple-500" />
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 pb-24 sm:pb-8">
        {children}
      </main>

      <footer className="hidden sm:block border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between text-xs text-slate-400">
          <span>fanpark — fan companion tool</span>
          <span>Not affiliated with BCCI or IPL</span>
        </div>
      </footer>

      <BottomNav />
      <ProductTour />
    </div>
  );
}
