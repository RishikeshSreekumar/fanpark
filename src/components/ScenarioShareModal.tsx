"use client";
import { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import { RankedTeam } from "@/lib/nrr-engine";
import { IPL_TEAMS } from "@/components/TeamSelector";

function getTeam(id: string) {
  return IPL_TEAMS.find((t) => t.team_id === id);
}
function getTextColor(hex: string) {
  return hex === "#A9E8FD" || hex === "#FCBE07" ? "#1e293b" : "#ffffff";
}
function ballsToNotation(balls: number): string {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

export interface ScenarioShareModalProps {
  matchLabel: string;
  winnerId: string;
  loserId: string;
  targetRank: number | null;
  // Defending
  defThreshold: number | null;
  defRuns: number;
  defStandings: RankedTeam[];
  // Chasing
  chaseThreshold: number | null;
  chaseBalls: number;
  chaseStandings: RankedTeam[];
  currentRankMap: Record<string, number>;
  onClose: () => void;
}

// ─── The shareable card ───────────────────────────────────────

function ScenarioCard({
  cardRef,
  matchLabel,
  winnerId,
  targetRank,
  defThreshold,
  defRuns,
  defStandings,
  chaseThreshold,
  chaseBalls,
  chaseStandings,
  currentRankMap,
}: {
  cardRef: React.RefObject<HTMLDivElement | null>;
  matchLabel: string;
  winnerId: string;
  targetRank: number | null;
  defThreshold: number | null;
  defRuns: number;
  defStandings: RankedTeam[];
  chaseThreshold: number | null;
  chaseBalls: number;
  chaseStandings: RankedTeam[];
  currentRankMap: Record<string, number>;
}) {
  const winner = getTeam(winnerId);
  const winnerColor = winner?.color_hex ?? "#3b82f6";
  const textColor = getTextColor(winnerColor);
  const winnerShort = winner?.short_name ?? winnerId;

  const hasTarget = targetRank !== null;

  // Use defending standings for top-4 display (representative)
  const top4 = defStandings.filter((t) => t.rank <= 4);

  // Playoff changes relative to current
  const changes = defStandings
    .filter((t) => {
      const prev = currentRankMap[t.team_id] ?? 99;
      return prev !== t.rank && (prev <= 4 || t.rank <= 4);
    })
    .map((t) => ({
      team_id: t.team_id,
      from: currentRankMap[t.team_id] ?? 99,
      to: t.rank,
    }));

  // What to show per scenario
  const defLabel = hasTarget
    ? defThreshold !== null ? `Win by ${defThreshold}+ runs` : "Not achievable"
    : `By ${defRuns} runs`;
  const chaseLabel = hasTarget
    ? chaseThreshold !== null ? `Chase ≤ ${ballsToNotation(chaseThreshold)} ov` : "Not achievable"
    : `In ${ballsToNotation(chaseBalls)} ov`;

  const defRankAfter = defStandings.find((t) => t.team_id === winnerId)?.rank ?? 99;
  const chaseRankAfter = chaseStandings.find((t) => t.team_id === winnerId)?.rank ?? 99;

  const defAchievable = !hasTarget || defThreshold !== null;
  const chaseAchievable = !hasTarget || chaseThreshold !== null;

  return (
    <div
      ref={cardRef}
      className="rounded-2xl overflow-hidden"
      style={{ background: winnerColor }}
    >
      {/* ── Header ── */}
      <div className="px-5 pt-5 pb-4">
        {/* App row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1.5">
            <span className="text-sm">🏏</span>
            <span className="font-bold text-sm" style={{ color: textColor, opacity: 0.9 }}>fanpark</span>
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: textColor, opacity: 0.5 }}>
            WHAT-IF · IPL 2026
          </span>
        </div>

        {/* Match label */}
        <div className="text-[11px] font-semibold mb-2" style={{ color: textColor, opacity: 0.6 }}>
          {matchLabel}
        </div>

        {/* Main headline */}
        <div className="flex items-center gap-2.5 mb-4">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-sm font-black shadow shrink-0"
            style={{ backgroundColor: "rgba(255,255,255,0.2)", color: textColor }}
          >
            {winnerShort.slice(0, 3)}
          </div>
          <div>
            {hasTarget ? (
              <>
                <div className="font-black text-[11px] uppercase tracking-wide leading-none mb-0.5" style={{ color: textColor, opacity: 0.7 }}>
                  For {winnerShort} to reach
                </div>
                <div className="font-black text-2xl leading-none" style={{ color: textColor }}>
                  #{targetRank}
                </div>
              </>
            ) : (
              <>
                <div className="font-black text-[11px] uppercase tracking-wide leading-none mb-0.5" style={{ color: textColor, opacity: 0.7 }}>
                  If {winnerShort} wins
                </div>
                <div className="font-black text-xl leading-none" style={{ color: textColor }}>
                  Projected #{Math.min(defRankAfter, chaseRankAfter)}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Two scenario blocks */}
        <div className="grid grid-cols-2 gap-2">
          {/* Defending */}
          <div
            className="rounded-xl px-3.5 py-3"
            style={{
              backgroundColor: defAchievable ? "rgba(0,0,0,0.18)" : "rgba(0,0,0,0.08)",
              opacity: defAchievable ? 1 : 0.6,
            }}
          >
            <div className="flex items-center gap-1 mb-1.5">
              <span className="text-sm">🏏</span>
              <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: textColor, opacity: 0.6 }}>
                Bat first
              </span>
            </div>
            <div className="font-black text-base leading-tight" style={{ color: textColor }}>
              {defLabel}
            </div>
            {!hasTarget && (
              <div className="text-[10px] mt-0.5 font-semibold" style={{ color: textColor, opacity: 0.55 }}>
                → #{defRankAfter}
              </div>
            )}
          </div>

          {/* Chasing */}
          <div
            className="rounded-xl px-3.5 py-3"
            style={{
              backgroundColor: chaseAchievable ? "rgba(0,0,0,0.18)" : "rgba(0,0,0,0.08)",
              opacity: chaseAchievable ? 1 : 0.6,
            }}
          >
            <div className="flex items-center gap-1 mb-1.5">
              <span className="text-sm">🎯</span>
              <span className="text-[10px] font-bold uppercase tracking-wide" style={{ color: textColor, opacity: 0.6 }}>
                Chase
              </span>
            </div>
            <div className="font-black text-base leading-tight" style={{ color: textColor }}>
              {chaseLabel}
            </div>
            {!hasTarget && (
              <div className="text-[10px] mt-0.5 font-semibold" style={{ color: textColor, opacity: 0.55 }}>
                → #{chaseRankAfter}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Bottom bar: top 4 + changes ── */}
      <div
        className="px-5 py-3 flex items-center justify-between gap-3"
        style={{ backgroundColor: "rgba(0,0,0,0.2)" }}
      >
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          <div className="text-[9px] font-bold uppercase tracking-wider mb-1" style={{ color: textColor, opacity: 0.5 }}>
            Projected top 4
          </div>
          <div className="flex items-center gap-1.5">
            {top4.map((t) => {
              const meta = getTeam(t.team_id);
              const isWinner = t.team_id === winnerId;
              return (
                <div
                  key={t.team_id}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black shadow-sm shrink-0"
                  style={{
                    backgroundColor: meta?.color_hex ?? "rgba(255,255,255,0.2)",
                    color: meta ? getTextColor(meta.color_hex) : "#fff",
                    outline: isWinner ? "2px solid rgba(255,255,255,0.75)" : "none",
                    outlineOffset: "1px",
                  }}
                >
                  {t.team_id.slice(0, 3)}
                </div>
              );
            })}
            {changes.some((c) => c.from > 4 && c.to <= 4) && (
              <span className="text-[10px] font-bold text-green-300 ml-1">
                {changes.filter((c) => c.from > 4 && c.to <= 4).map((c) => `+${c.team_id}`).join(" ")}
              </span>
            )}
          </div>
        </div>
        <span className="text-[10px] font-semibold shrink-0" style={{ color: textColor, opacity: 0.45 }}>
          fanpark.app
        </span>
      </div>
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────

export function ScenarioShareModal({
  matchLabel,
  winnerId,
  loserId,
  targetRank,
  defThreshold,
  defRuns,
  defStandings,
  chaseThreshold,
  chaseBalls,
  chaseStandings,
  currentRankMap,
  onClose,
}: ScenarioShareModalProps) {
  const [copying, setCopying] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const winner = getTeam(winnerId);
  const winnerColor = winner?.color_hex ?? "#3b82f6";
  const winnerShort = winner?.short_name ?? winnerId;

  const deepLink =
    typeof window !== "undefined"
      ? `${window.location.origin}/scenario`
      : "https://fanpark.app/scenario";

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  async function captureCard(): Promise<{ file: File; dataUrl: string } | null> {
    if (!cardRef.current) return null;
    const canvas = await html2canvas(cardRef.current, { scale: 3, useCORS: true, backgroundColor: null });
    const dataUrl = canvas.toDataURL("image/png");
    const blob = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!), "image/png"));
    const fileName = targetRank
      ? `${winnerId}-reach-${targetRank}-fanpark.png`
      : `${winnerId}-wins-fanpark.png`;
    const file = new File([blob], fileName, { type: "image/png" });
    return { file, dataUrl };
  }

  async function handleShare() {
    if (sharing) return;
    setSharing(true);
    try {
      const captured = await captureCard();
      const title = targetRank
        ? `For ${winnerShort} to reach #${targetRank} — fanpark IPL 2026`
        : `If ${winnerShort} wins — fanpark IPL 2026`;
      const text = targetRank
        ? `What does ${winnerShort} need to reach #${targetRank}?\n🏏 Bat first: ${defThreshold !== null ? `Win by ${defThreshold}+ runs` : "Not achievable"}\n🎯 Chase: ${chaseThreshold !== null ? `Chase ≤ ${ballsToNotation(chaseThreshold)} ov` : "Not achievable"}`
        : `If ${winnerShort} wins — see the playoff picture on fanpark`;

      if (captured && navigator.canShare?.({ files: [captured.file] })) {
        await navigator.share({ title, text, url: deepLink, files: [captured.file] });
      } else if (navigator.share) {
        await navigator.share({ title, text, url: deepLink });
      } else {
        await navigator.clipboard.writeText(`${text}\n${deepLink}`);
        setCopying(true);
        setTimeout(() => setCopying(false), 2000);
      }
    } catch {
      // cancelled
    } finally {
      setSharing(false);
    }
  }

  async function handleDownload() {
    if (downloading) return;
    setDownloading(true);
    try {
      const captured = await captureCard();
      if (!captured) return;
      const link = document.createElement("a");
      link.download = captured.file.name;
      link.href = captured.dataUrl;
      link.click();
    } catch {
      // ignore
    } finally {
      setDownloading(false);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(deepLink);
      setCopying(true);
      setTimeout(() => setCopying(false), 2000);
    } catch {
      // ignore
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div
        className="relative w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-y-auto max-h-[92dvh] sm:max-h-[90vh]"
        style={{ background: "linear-gradient(160deg, #0f172a 0%, #1e293b 100%)" }}
      >
        {/* Handle */}
        <div className="sm:hidden flex justify-center pt-3">
          <div className="w-10 h-1 bg-white/20 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <div>
            <h2 className="font-bold text-white text-base">
              {targetRank ? `${winnerShort} to reach #${targetRank}` : `If ${winnerShort} wins`}
            </h2>
            <p className="text-xs text-white/40 mt-0.5">{matchLabel} · IPL 2026</p>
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

        {/* Card preview */}
        <div className="px-4 pb-4">
          <ScenarioCard
            cardRef={cardRef}
            matchLabel={matchLabel}
            winnerId={winnerId}
            targetRank={targetRank}
            defThreshold={defThreshold}
            defRuns={defRuns}
            defStandings={defStandings}
            chaseThreshold={chaseThreshold}
            chaseBalls={chaseBalls}
            chaseStandings={chaseStandings}
            currentRankMap={currentRankMap}
          />
        </div>

        {/* Actions */}
        <div className="px-4 pt-1 pb-8 sm:pb-7 flex items-center gap-3">
          {/* Download icon */}
          <button
            onClick={handleDownload}
            disabled={downloading}
            title="Download card as image"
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

          {/* Copy deep-link icon */}
          <button
            onClick={handleCopyLink}
            title="Copy What-If link"
            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all shrink-0 ${
              copying
                ? "bg-green-500/20 text-green-400"
                : "bg-white/10 hover:bg-white/15 active:bg-white/20 text-white/70 hover:text-white"
            }`}
          >
            {copying ? (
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

          {/* Share — team-colored, sends image + link */}
          <button
            onClick={handleShare}
            disabled={sharing}
            className="flex-1 flex items-center justify-center gap-2.5 font-bold text-sm py-3.5 rounded-2xl transition-all disabled:opacity-60 active:scale-[0.98] shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${winnerColor} 0%, ${winnerColor}cc 100%)`,
              boxShadow: `0 4px 20px ${winnerColor}60`,
              color: getTextColor(winnerColor),
            }}
          >
            {sharing ? (
              <span className="w-4 h-4 border-2 border-current/40 border-t-current rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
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
