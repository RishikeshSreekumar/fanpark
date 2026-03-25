"use client";
import { usePathname } from "next/navigation";
import { StaleDataBanner } from "@/components/StaleDataBanner";
import { PrimaryNav, SubTabNav } from "@/components/NavLinks";
import { BottomNav } from "@/components/BottomNav";
import { getActiveGroup } from "@/lib/nav-config";
import Link from "next/link";
import { ProductTour } from "@/components/ProductTour";

// ─── Inline SVG cricket ball logo ─────────────────────────────────────

function CricketBallIcon() {
  return (
    <svg viewBox="0 0 32 32" className="w-full h-full">
      <circle cx="16" cy="16" r="14" fill="white" />
      <path
        d="M6 13 C10 9, 14 8, 16 8 C18 8, 22 9, 26 13"
        stroke="#dc2626"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M6 19 C10 23, 14 24, 16 24 C18 24, 22 23, 26 19"
        stroke="#dc2626"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* stitch marks */}
      <circle cx="8" cy="12" r="0.6" fill="#dc2626" />
      <circle cx="11" cy="10" r="0.6" fill="#dc2626" />
      <circle cx="14" cy="8.8" r="0.6" fill="#dc2626" />
      <circle cx="18" cy="8.8" r="0.6" fill="#dc2626" />
      <circle cx="21" cy="10" r="0.6" fill="#dc2626" />
      <circle cx="24" cy="12" r="0.6" fill="#dc2626" />
      <circle cx="8" cy="20" r="0.6" fill="#dc2626" />
      <circle cx="11" cy="22" r="0.6" fill="#dc2626" />
      <circle cx="14" cy="23.2" r="0.6" fill="#dc2626" />
      <circle cx="18" cy="23.2" r="0.6" fill="#dc2626" />
      <circle cx="21" cy="22" r="0.6" fill="#dc2626" />
      <circle cx="24" cy="20" r="0.6" fill="#dc2626" />
    </svg>
  );
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  const activeGroup = getActiveGroup(pathname);
  const subTabs = activeGroup?.children ?? null;

  return (
    <div className="min-h-screen flex flex-col">
      <StaleDataBanner />

      <header className="sticky top-0 z-40">
        {/* Primary bar — vibrant stadium-night gradient */}
        <div className="relative">
          {/* Background gradients contained so they don't clip the nav dropdown */}
          <div className="absolute inset-0 overflow-hidden">
            {/* Base gradient: deep purple → electric indigo → warm violet */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#1a0533] via-[#1e1155] to-[#2d0a4e]" />
            {/* Shimmer overlay for depth */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(120,80,255,0.25),transparent)]" />
            {/* Subtle stadium-light flare */}
            <div className="absolute top-0 left-1/4 w-1/2 h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />
          </div>

          <div className="relative max-w-5xl mx-auto px-4 flex items-center justify-between h-14">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 via-orange-500 to-red-600 flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:shadow-orange-500/50 transition-shadow p-1 ring-1 ring-white/10">
                <CricketBallIcon />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-white font-display font-extrabold text-lg tracking-wide uppercase drop-shadow-sm">
                  FANPARK
                </span>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-gradient-to-r from-orange-500/25 to-yellow-500/25 text-orange-300 text-[10px] font-bold uppercase tracking-wider border border-orange-400/30 shadow-sm shadow-orange-500/10">
                  IPL 2026
                </span>
              </div>
            </Link>

            {/* Desktop primary nav */}
            <div className="hidden sm:block">
              <PrimaryNav />
            </div>
          </div>
        </div>

        {/* Sub-tab bar — only when active group has children (desktop) */}
        {subTabs && (
          <div className="hidden sm:block bg-[#130929]/90 backdrop-blur-sm border-t border-purple-500/10">
            <div className="max-w-5xl mx-auto px-4">
              <SubTabNav tabs={subTabs} />
            </div>
          </div>
        )}

        {/* Accent divider — animated shimmer gradient */}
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
