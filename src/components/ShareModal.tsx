"use client";
import { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { StandingWithTeam } from "@/types";

function getTextColor(colorHex: string) {
  return colorHex === "#A9E8FD" || colorHex === "#FCBE07" ? "#1e293b" : "#ffffff";
}

const statusLabels: Record<string, { icon: string; label: string }> = {
  qualified: { icon: "🏆", label: "In the Playoffs" },
  eliminated: { icon: "💔", label: "Eliminated" },
  contention_in: { icon: "✅", label: "Holding Top 4" },
  contention_out: { icon: "⚡", label: "Outside Top 4" },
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
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);

  const teamColor = myTeam.team?.color_hex ?? "#3b82f6";
  const teamName = myTeam.team?.name ?? myTeam.team_id;
  const shortName = myTeam.team?.short_name ?? myTeam.team_id;
  const textColor = getTextColor(teamColor);
  const status = statusLabels[stateKey] ?? statusLabels.contention_out;

  const showGauge =
    myTeam.qualification_status !== "qualified" &&
    myTeam.qualification_status !== "eliminated";

  const appUrl = typeof window !== "undefined"
    ? `${window.location.origin}/?team=${myTeam.team_id}`
    : `https://fanpark.app/?team=${myTeam.team_id}`;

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
      const title = `${teamName} — fanpark IPL 2026`;
      const text = `${teamName} are ${status.label} in IPL 2026! Rank #${rank} · ${myTeam.points} pts · NRR ${myTeam.nrr >= 0 ? "+" : ""}${Number(myTeam.nrr).toFixed(3)}`;

      // Capture card image for Level 2 sharing
      let imageFile: File | null = null;
      if (cardRef.current) {
        try {
          const { default: html2canvas } = await import("html2canvas");
          const canvas = await html2canvas(cardRef.current, { scale: 3, useCORS: true, backgroundColor: null });
          const blob = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!), "image/png"));
          imageFile = new File([blob], `${shortName}-fanpark-ipl2025.png`, { type: "image/png" });
        } catch {
          // image capture failed, fall through to text-only share
        }
      }

      if (imageFile && navigator.canShare?.({ files: [imageFile] })) {
        await navigator.share({ title, text, url: appUrl, files: [imageFile] });
      } else if (navigator.share) {
        await navigator.share({ title, text, url: appUrl });
      } else {
        await navigator.clipboard.writeText(`${text}\n${appUrl}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // user cancelled
    } finally {
      setSharing(false);
    }
  }

  async function handleDownload() {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 3,
        useCORS: true,
        backgroundColor: null,
      });
      const link = document.createElement("a");
      link.download = `${shortName}-fanpark-ipl2025.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      // ignore
    } finally {
      setDownloading(false);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet */}
      <div
        className="relative w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-y-auto max-h-[92dvh] sm:max-h-[90vh]"
        style={{ background: "linear-gradient(160deg, #0f172a 0%, #1e293b 100%)" }}
      >
        {/* Handle */}
        <div className="sm:hidden flex justify-center pt-3 pb-0">
          <div className="w-10 h-1 bg-white/20 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <div>
            <h2 className="font-bold text-white text-base">Share your team</h2>
            <p className="text-xs text-white/40 mt-0.5">fanpark · IPL 2026</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Share card preview */}
        <div className="px-4 pb-4">
          <div
            ref={cardRef}
            className="rounded-2xl overflow-hidden shadow-xl"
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
                  IPL 2026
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
        <div className="px-4 pt-1 pb-8 sm:pb-7 flex items-center gap-3">
          {/* Icon: Download */}
          <button
            onClick={handleDownload}
            disabled={downloading}
            title="Download as image"
            className="w-11 h-11 rounded-2xl flex items-center justify-center bg-white/10 hover:bg-white/15 active:bg-white/20 text-white/70 hover:text-white transition-all shrink-0 disabled:opacity-40"
          >
            {downloading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            )}
          </button>

          {/* Icon: Copy link */}
          <button
            onClick={handleCopyLink}
            title="Copy link"
            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all shrink-0 ${
              copied
                ? "bg-green-500/20 text-green-400"
                : "bg-white/10 hover:bg-white/15 active:bg-white/20 text-white/70 hover:text-white"
            }`}
          >
            {copied ? (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
              </svg>
            )}
          </button>

          {/* Primary: Share */}
          <button
            onClick={handleShare}
            disabled={sharing}
            className="flex-1 flex items-center justify-center gap-2.5 text-white font-bold text-sm py-3.5 rounded-2xl transition-all disabled:opacity-60 active:scale-[0.98] shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${teamColor} 0%, ${teamColor}cc 100%)`,
              boxShadow: `0 4px 20px ${teamColor}60`,
            }}
          >
            {sharing ? (
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
            )}
            Share
          </button>
        </div>
      </div>
    </div>
  );
}
