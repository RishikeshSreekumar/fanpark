"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IPL_TEAMS } from "@/components/TeamSelector";

// ─── Teams Dropdown ────────────────────────────────────────────────────

function TeamsDropdown() {
  const [myTeamId, setMyTeamId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMyTeamId(localStorage.getItem("selected_team"));
    const onStorage = (e: StorageEvent) => {
      if (e.key === "selected_team") setMyTeamId(e.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onMousedown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onMousedown);
    return () => document.removeEventListener("mousedown", onMousedown);
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-150 flex items-center gap-1.5 text-blue-200/60 hover:text-white hover:bg-white/[0.07]"
      >
        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="7" r="4" />
          <path d="M3 21v-2a4 4 0 014-4h4a4 4 0 014 4v2" />
          <path d="M16 3.13a4 4 0 010 7.75" />
          <path d="M21 21v-2a4 4 0 00-3-3.87" />
        </svg>
        Teams
        <svg
          className={`w-3 h-3 opacity-50 transition-transform duration-150 ${open ? "rotate-180 opacity-80" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <div
        className={`absolute top-full right-0 w-72 pt-1.5 transition-all duration-150 z-[60] ${
          open ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
        }`}
      >
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 p-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2.5 px-1">
            Browse teams
          </p>
          <div className="grid grid-cols-5 gap-1.5">
            {IPL_TEAMS.map((t) => {
              const isMyTeam = t.team_id === myTeamId;
              return (
                <Link
                  key={t.team_id}
                  href={`/?team=${t.team_id}`}
                  onClick={() => setOpen(false)}
                  className="flex flex-col items-center gap-1 p-1.5 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden"
                    style={{
                      backgroundColor: `${t.color_hex}18`,
                      boxShadow: isMyTeam ? `0 0 0 2px ${t.color_hex}` : "none",
                    }}
                  >
                    {t.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.logo_url} alt={t.team_id} className="w-9 h-9 object-contain" />
                    ) : (
                      <span className="text-xs font-black" style={{ color: t.color_hex }}>
                        {t.team_id.slice(0, 2)}
                      </span>
                    )}
                  </div>
                  <span
                    className="text-[9px] font-bold leading-none"
                    style={{ color: isMyTeam ? t.color_hex : "#94a3b8" }}
                  >
                    {t.team_id}
                  </span>
                </Link>
              );
            })}
          </div>
          {myTeamId && (
            <div className="mt-2.5 pt-2.5 border-t border-slate-100">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="block text-center text-[11px] font-semibold text-slate-400 hover:text-slate-600 transition-colors py-1"
              >
                Back to {myTeamId} dashboard →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Hover Dropdown Group ──────────────────────────────────────────────

interface NavGroupItem {
  href: string;
  label: string;
}

function NavGroup({ label, items }: { label: string; items: NavGroupItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isActive = items.some((item) => pathname.startsWith(item.href));

  const handleMouseEnter = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setOpen(true);
  };

  const handleMouseLeave = () => {
    timerRef.current = setTimeout(() => setOpen(false), 120);
  };

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-150 flex items-center gap-1 whitespace-nowrap ${
          isActive
            ? "bg-white/15 text-white"
            : "text-blue-200/60 hover:text-white hover:bg-white/[0.07]"
        }`}
      >
        {label}
        <svg
          className={`w-3 h-3 opacity-50 transition-transform duration-150 ${open ? "rotate-180 opacity-80" : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <div
        className={`absolute top-full left-0 pt-1.5 transition-all duration-150 z-[60] ${
          open ? "opacity-100 visible" : "opacity-0 invisible pointer-events-none"
        }`}
      >
        <div className="bg-white rounded-xl shadow-2xl border border-slate-100 py-1.5 min-w-[140px]">
          {items.map(({ href, label: itemLabel }) => {
            const isItemActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`block px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  isItemActive
                    ? "text-purple-700 bg-purple-50"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {itemLabel}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Flat Primary Nav ─────────────────────────────────────────────────

const SEASON_ITEMS: NavGroupItem[] = [
  { href: "/fixtures",   label: "Fixtures"   },
  { href: "/table",      label: "Standings"  },
  { href: "/playoffs",   label: "Playoffs"   },
];

const PREDICTION_ITEMS: NavGroupItem[] = [
  { href: "/scenario",   label: "What-If"    },
  { href: "/calculator", label: "Calculator" },
];

export function PrimaryNav() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <nav className="flex items-center gap-0.5">
      <Link
        href="/"
        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-150 whitespace-nowrap ${
          isHome
            ? "bg-white/15 text-white"
            : "text-blue-200/60 hover:text-white hover:bg-white/[0.07]"
        }`}
      >
        My Team
      </Link>

      <NavGroup label="Season" items={SEASON_ITEMS} />
      <NavGroup label="Predictions" items={PREDICTION_ITEMS} />

      <div className="w-px h-5 bg-white/10 mx-1" />
      <TeamsDropdown />
    </nav>
  );
}

// SubTabNav kept for any callers, but no longer used in PublicShell
export { };
