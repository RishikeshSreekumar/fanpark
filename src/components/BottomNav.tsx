"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { IPL_TEAMS } from "@/components/TeamSelector";

// ─── Tab definitions ──────────────────────────────────────────────────

const directTabs = [
  {
    href: "/fixtures",
    label: "Fixtures",
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? 0 : 2} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" strokeWidth={2} stroke="currentColor" fill="none" />
        <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" strokeWidth={2.5} />
      </svg>
    ),
  },
  {
    href: "/table",
    label: "Standings",
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? 0 : 2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3h18v4H3zM3 10h18v4H3zM3 17h18v4H3z" />
      </svg>
    ),
  },
  {
    href: "/playoffs",
    label: "Playoffs",
    icon: (active: boolean) => (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth={active ? 0 : 2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9H4a2 2 0 01-2-2V5a2 2 0 012-2h2M18 9h2a2 2 0 002-2V5a2 2 0 00-2-2h-2M6 3h12v7a6 6 0 01-12 0V3zM9 21h6M12 17v4" />
      </svg>
    ),
  },
];

// Routes that belong to the "Tools" tab
const TOOLS_ROUTES = ["/scenario", "/calculator", "/stats"];

// ─── Tools Sheet ──────────────────────────────────────────────────────

function ToolsSheet({
  myTeamId,
  onClose,
  onBrowseTeams,
}: {
  myTeamId: string | null;
  onClose: () => void;
  onBrowseTeams: () => void;
}) {
  const router = useRouter();

  const toolLinks = [
    {
      href: "/scenario",
      label: "What-If Scenarios",
      desc: "Simulate match results",
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
          <circle cx="12" cy="17" r=".5" fill="currentColor" />
        </svg>
      ),
    },
    {
      href: "/calculator",
      label: "NRR Calculator",
      desc: "Run rate calculations",
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <path d="M8 6h8M8 10h8M8 14h4M8 18h2" />
        </svg>
      ),
    },
    {
      href: "/stats",
      label: "Season Stats",
      desc: "Player & team stats",
      badge: "Soon",
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 20V10M12 20V4M6 20v-6" />
        </svg>
      ),
    },
  ];

  const handleNav = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <>
      <div className="fixed inset-0 z-[55] bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-[60] bg-white rounded-t-3xl shadow-2xl pb-safe">
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-slate-200 rounded-full" />
        </div>
        <div className="px-5 pt-2 pb-2">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Tools
          </p>
        </div>
        <div className="px-4 pb-2 space-y-1">
          {toolLinks.map((item) => (
            <button
              key={item.href}
              onClick={() => handleNav(item.href)}
              className="flex items-center gap-3.5 w-full px-3 py-3 rounded-2xl active:bg-slate-50 transition-colors text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                {item.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-800">{item.label}</span>
                  {item.badge && (
                    <span className="px-1.5 py-px rounded text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-400">{item.desc}</span>
              </div>
              <svg className="w-4 h-4 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          ))}
        </div>

        {/* Browse teams */}
        <div className="px-4 pb-5 pt-1 border-t border-slate-100 mx-4">
          <button
            onClick={() => { onClose(); onBrowseTeams(); }}
            className="flex items-center gap-3.5 w-full px-3 py-3 rounded-2xl active:bg-slate-50 transition-colors text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="7" r="4" />
                <path d="M3 21v-2a4 4 0 014-4h4a4 4 0 014 4v2" />
                <path d="M16 3.13a4 4 0 010 7.75" />
                <path d="M21 21v-2a4 4 0 00-3-3.87" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-sm font-semibold text-slate-800">Browse Teams</span>
              <span className="text-xs text-slate-400 block">Switch team dashboard</span>
            </div>
            <svg className="w-4 h-4 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Team Picker Sheet ─────────────────────────────────────────────────

function TeamPickerSheet({
  myTeamId,
  onClose,
}: {
  myTeamId: string | null;
  onClose: () => void;
}) {
  const router = useRouter();

  const handleSelect = (teamId: string) => {
    onClose();
    router.push(`/?team=${teamId}`);
  };

  return (
    <>
      <div className="fixed inset-0 z-[55] bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-[60] bg-white rounded-t-3xl shadow-2xl pb-safe">
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-slate-200 rounded-full" />
        </div>
        <div className="px-5 pt-2 pb-3">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Browse teams
          </p>
        </div>
        <div className="grid grid-cols-5 gap-2 px-4 pb-6">
          {IPL_TEAMS.map((t) => {
            const isMyTeam = t.team_id === myTeamId;
            return (
              <button
                key={t.team_id}
                onClick={() => handleSelect(t.team_id)}
                className="flex flex-col items-center gap-1.5 py-2 px-1 rounded-2xl active:bg-slate-50 transition-colors"
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden"
                  style={{
                    backgroundColor: `${t.color_hex}18`,
                    boxShadow: isMyTeam ? `0 0 0 2.5px ${t.color_hex}` : "none",
                  }}
                >
                  {t.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={t.logo_url} alt={t.team_id} className="w-11 h-11 object-contain" />
                  ) : (
                    <span className="text-sm font-black" style={{ color: t.color_hex }}>
                      {t.team_id.slice(0, 2)}
                    </span>
                  )}
                </div>
                <span
                  className="text-[10px] font-bold leading-none"
                  style={{ color: isMyTeam ? t.color_hex : "#94a3b8" }}
                >
                  {t.team_id}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

// ─── Main BottomNav ────────────────────────────────────────────────────

export function BottomNav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [myTeamId, setMyTeamId] = useState<string | null>(null);
  const [showTools, setShowTools] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const isToolsActive = TOOLS_ROUTES.some((r) => pathname.startsWith(r));

  useEffect(() => {
    setMyTeamId(localStorage.getItem("selected_team"));
    const onStorage = (e: StorageEvent) => {
      if (e.key === "selected_team") setMyTeamId(e.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const myTeamMeta = IPL_TEAMS.find((t) => t.team_id === myTeamId);

  return (
    <>
      {showTools && (
        <ToolsSheet
          myTeamId={myTeamId}
          onClose={() => setShowTools(false)}
          onBrowseTeams={() => setShowPicker(true)}
        />
      )}
      {showPicker && (
        <TeamPickerSheet myTeamId={myTeamId} onClose={() => setShowPicker(false)} />
      )}

      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 safe-area-inset-bottom">
        <div className="flex items-stretch h-16">

          {/* Home tab — always navigates to /  */}
          <Link
            href="/"
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors relative ${
              isHome ? "text-blue-700" : "text-slate-400"
            }`}
          >
            {myTeamMeta?.logo_url ? (
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center overflow-hidden"
                style={{
                  backgroundColor: `${myTeamMeta.color_hex}22`,
                  boxShadow: isHome ? `0 0 0 1.5px ${myTeamMeta.color_hex}` : "none",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={myTeamMeta.logo_url}
                  alt={myTeamMeta.team_id}
                  className="w-5 h-5 object-contain"
                />
              </div>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5"
                fill={isHome ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={isHome ? 0 : 2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 9.75L12 3l9 6.75V21a1 1 0 01-1 1H4a1 1 0 01-1-1V9.75z" />
                <path
                  d="M9 22V12h6v10"
                  strokeWidth={isHome ? 0 : 2}
                  fill={isHome ? "white" : "none"}
                />
              </svg>
            )}
            <span className={`text-[10px] font-semibold leading-none ${isHome ? "text-blue-700" : "text-slate-400"}`}>
              Home
            </span>
            {isHome && (
              <span
                className="absolute bottom-0 left-0 right-0 h-1 rounded-t-full"
                style={{
                  background:
                    "linear-gradient(to right, transparent, #2563eb 35%, #2563eb 65%, transparent)",
                }}
              />
            )}
          </Link>

          {/* Fixtures · Standings · Playoffs */}
          {directTabs.map(({ href, label, icon }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors relative ${
                  isActive ? "text-blue-700" : "text-slate-400"
                }`}
              >
                {icon(isActive)}
                <span className={`text-[10px] font-semibold leading-none ${isActive ? "text-blue-700" : "text-slate-400"}`}>
                  {label}
                </span>
                {isActive && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-1 rounded-t-full"
                    style={{
                      background:
                        "linear-gradient(to right, transparent, #2563eb 35%, #2563eb 65%, transparent)",
                    }}
                  />
                )}
              </Link>
            );
          })}

          {/* Tools tab */}
          <button
            onClick={() => setShowTools(true)}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors relative ${
              isToolsActive ? "text-blue-700" : "text-slate-400"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={isToolsActive ? 2.5 : 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />
            </svg>
            <span className={`text-[10px] font-semibold leading-none ${isToolsActive ? "text-blue-700" : "text-slate-400"}`}>
              Tools
            </span>
            {isToolsActive && (
              <span
                className="absolute bottom-0 left-0 right-0 h-1 rounded-t-full"
                style={{
                  background:
                    "linear-gradient(to right, transparent, #2563eb 35%, #2563eb 65%, transparent)",
                }}
              />
            )}
          </button>
        </div>
        <div className="h-safe-bottom bg-white" />
      </nav>
    </>
  );
}
