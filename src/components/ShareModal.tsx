"use client";
import { useEffect, useRef, useState } from "react";
import { StandingWithTeam } from "@/types";

function getTextColor(colorHex: string) {
  return colorHex === "#A9E8FD" || colorHex === "#FCBE07" ? "#1e293b" : "#ffffff";
}

const statusLabels: Record<string, { icon: string; label: string; color: string }> = {
  qualified: { icon: "🏆", label: "In the Playoffs", color: "#16a34a" },
  eliminated: { icon: "💔", label: "Eliminated", color: "#ef4444" },
  contention_in: { icon: "✅", label: "Holding Top 4", color: "#16a34a" },
  contention_out: { icon: "⚡", label: "Outside Top 4", color: "#f59e0b" },
};

interface ShareModalProps {
  myTeam: StandingWithTeam;
  rank: number;
  isInPlayoffs: boolean;
  nrrDiff: number;
  stateKey: string;
  onClose: () => void;
}

export function ShareModal({
  myTeam,
  rank,
  isInPlayoffs,
  nrrDiff,
  stateKey,
  onClose,
}: ShareModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  const teamColor = myTeam.team?.color_hex ?? "#3b82f6";
  const teamName = myTeam.team?.name ?? myTeam.team_id;
  const shortName = myTeam.team?.short_name ?? myTeam.team_id;
  const textColor = getTextColor(teamColor);
  const status = statusLabels[stateKey] ?? statusLabels.contention_out;

  const showGauge =
    myTeam.qualification_status !== "qualified" &&
    myTeam.qualification_status !== "eliminated";

  // Close on backdrop click
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  async function handleShare() {
    if (sharing) return;
    setSharing(true);
    try {
      const shareData = {
        title: `${teamName} — fanpark IPL 2025`,
        text: `${teamName} are ${status.label} in IPL 2025! Rank #${rank} · ${myTeam.points} pts · NRR ${myTeam.nrr >= 0 ? "+" : ""}${Number(myTeam.nrr).toFixed(3)}`,
        url: typeof window !== "undefined" ? window.location.origin : "",
      };
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(
          `${shareData.text}\n${shareData.url}`
        );
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // User cancelled or error
    } finally {
      setSharing(false);
    }
  }

  async function handleCopyLink() {
    try {
      const url = typeof window !== "undefined" ? window.location.origin : "";
      const text = `${teamName} are ${status.label} in IPL 2025! Rank #${rank} · ${myTeam.points} pts · NRR ${myTeam.nrr >= 0 ? "+" : ""}${Number(myTeam.nrr).toFixed(3)}\n${url}`;
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet */}
      <div className="relative w-full sm:max-w-sm bg-white rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl">
        {/* Handle */}
        <div className="sm:hidden flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-slate-200 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
          <div>
            <h2 className="font-bold text-slate-900 text-base">Share your team</h2>
            <p className="text-xs text-slate-400 mt-0.5">fanpark · IPL 2025</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Share card preview */}
        <div className="p-4">
          <div
            ref={cardRef}
            className="rounded-2xl overflow-hidden shadow-md"
            style={{ background: teamColor }}
          >
            {/* Top section */}
            <div className="px-5 pt-5 pb-4">
              {/* App label */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1.5">
                  <span className="text-base">🏏</span>
                  <span
                    className="font-display font-bold text-sm tracking-tight"
                    style={{ color: textColor, opacity: 0.9 }}
                  >
                    fanpark
                  </span>
                </div>
                <span
                  className="text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: textColor, opacity: 0.55 }}
                >
                  IPL 2025
                </span>
              </div>

              {/* Team row */}
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-black shadow"
                  style={{ backgroundColor: "rgba(255,255,255,0.2)", color: textColor }}
                >
                  {shortName.slice(0, 2)}
                </div>
                <div>
                  <div
                    className="font-display font-black text-xl leading-none"
                    style={{ color: textColor }}
                  >
                    {shortName}
                  </div>
                  <div
                    className="text-[11px] mt-0.5"
                    style={{ color: textColor, opacity: 0.6 }}
                  >
                    {teamName}
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div
                className="flex items-center gap-3 rounded-xl px-4 py-3"
                style={{ backgroundColor: "rgba(0,0,0,0.15)" }}
              >
                <div className="text-center flex-1">
                  <div
                    className="font-display font-black text-2xl leading-none tabular-nums"
                    style={{ color: textColor }}
                  >
                    #{rank}
                  </div>
                  <div
                    className="text-[9px] uppercase tracking-wider mt-0.5 font-semibold"
                    style={{ color: textColor, opacity: 0.6 }}
                  >
                    Rank
                  </div>
                </div>
                <div
                  className="w-px h-8 rounded-full"
                  style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
                />
                <div className="text-center flex-1">
                  <div
                    className="font-display font-black text-2xl leading-none tabular-nums"
                    style={{ color: textColor }}
                  >
                    {myTeam.points}
                  </div>
                  <div
                    className="text-[9px] uppercase tracking-wider mt-0.5 font-semibold"
                    style={{ color: textColor, opacity: 0.6 }}
                  >
                    Points
                  </div>
                </div>
                <div
                  className="w-px h-8 rounded-full"
                  style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
                />
                <div className="text-center flex-1">
                  <div
                    className="font-display font-black text-lg leading-none tabular-nums"
                    style={{ color: textColor }}
                  >
                    {myTeam.nrr >= 0 ? "+" : ""}
                    {Number(myTeam.nrr).toFixed(3)}
                  </div>
                  <div
                    className="text-[9px] uppercase tracking-wider mt-0.5 font-semibold"
                    style={{ color: textColor, opacity: 0.6 }}
                  >
                    NRR
                  </div>
                </div>
              </div>
            </div>

            {/* Status bar */}
            <div
              className="px-5 py-3 flex items-center justify-between"
              style={{ backgroundColor: "rgba(0,0,0,0.2)" }}
            >
              <div className="flex items-center gap-2">
                <span className="text-base">{status.icon}</span>
                <span
                  className="font-bold text-sm"
                  style={{ color: textColor }}
                >
                  {status.label}
                </span>
                {showGauge && (
                  <span
                    className="text-[11px] font-medium"
                    style={{ color: textColor, opacity: 0.65 }}
                  >
                    · {isInPlayoffs ? "+" : "−"}
                    {nrrDiff.toFixed(3)} NRR {isInPlayoffs ? "cushion" : "to close"}
                  </span>
                )}
              </div>
              <span
                className="text-[10px] font-semibold"
                style={{ color: textColor, opacity: 0.5 }}
              >
                fanpark.app
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-4 pb-6 pt-1 flex gap-2.5">
          {/* Primary: Share / Copy */}
          <button
            onClick={handleShare}
            disabled={sharing}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white font-semibold text-sm py-3 rounded-xl transition-colors shadow-sm disabled:opacity-60"
          >
            {sharing ? (
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" />
              </svg>
            )}
            {typeof navigator !== "undefined" && "share" in navigator ? "Share" : "Copy text"}
          </button>

          {/* Secondary: Copy link */}
          <button
            onClick={handleCopyLink}
            className="flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-semibold text-sm py-3 px-4 rounded-xl transition-colors"
          >
            {copied ? (
              <>
                <svg className="w-4 h-4 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                <span className="text-green-600">Copied!</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
                Copy
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
