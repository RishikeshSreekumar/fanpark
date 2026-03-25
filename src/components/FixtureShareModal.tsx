"use client";
import { useEffect, useRef, useState } from "react";
import { Fixture, H2HRecord } from "@/types";
import { IPL_TEAMS } from "@/components/TeamSelector";

function getTeam(teamId: string) {
  return IPL_TEAMS.find((t) => t.team_id === teamId);
}

interface Props {
  fixture: Fixture;
  myTeamId: string;
  h2h: H2HRecord | null;
  onClose: () => void;
}

export function FixtureShareModal({ fixture, myTeamId, h2h, onClose }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);

  const opponentId =
    fixture.team_a_id === myTeamId ? fixture.team_b_id : fixture.team_a_id;
  const myTeam = getTeam(myTeamId);
  const opponent = getTeam(opponentId);
  const teamColor = myTeam?.color_hex ?? "#1e293b";

  const dateLabel = new Date(fixture.match_date).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const h2hLabel =
    h2h && h2h.total > 0
      ? `${myTeamId} ${h2h.myWins} – ${h2h.theirWins} ${opponentId} all-time`
      : null;

  const predictUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/scenario?fixture=${fixture.fixture_id}`
      : `https://fanpark.app/scenario?fixture=${fixture.fixture_id}`;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleShare() {
    if (sharing) return;
    setSharing(true);
    try {
      const title = `${myTeamId} vs ${opponentId} — fanpark IPL 2026`;
      const text = `${myTeamId} vs ${opponentId} · ${dateLabel}${fixture.venue ? ` · ${fixture.venue}` : ""}. Predict the result on fanpark!`;

      let imageFile: File | null = null;
      if (cardRef.current) {
        try {
          const { default: html2canvas } = await import("html2canvas");
          const canvas = await html2canvas(cardRef.current, {
            scale: 3,
            useCORS: true,
            backgroundColor: null,
          });
          const blob = await new Promise<Blob>((resolve) =>
            canvas.toBlob((b) => resolve(b!), "image/png")
          );
          imageFile = new File([blob], `${myTeamId}-vs-${opponentId}-fanpark.png`, {
            type: "image/png",
          });
        } catch {
          // image capture failed, fall through
        }
      }

      if (imageFile && navigator.canShare?.({ files: [imageFile] })) {
        await navigator.share({ title, text, url: predictUrl, files: [imageFile] });
      } else if (navigator.share) {
        await navigator.share({ title, text, url: predictUrl });
      } else {
        await navigator.clipboard.writeText(`${text}\n${predictUrl}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // user cancelled
    } finally {
      setSharing(false);
    }
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(predictUrl);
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
            <h2 className="font-bold text-white text-base">Share this fixture</h2>
            <p className="text-xs text-white/40 mt-0.5">Challenge friends to predict</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Card preview */}
        <div className="px-4 pb-4">
          <div
            ref={cardRef}
            className="rounded-2xl overflow-hidden shadow-xl"
            style={{ backgroundColor: teamColor }}
          >
            {/* App label */}
            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <span className="text-[11px] font-bold text-white/60 uppercase tracking-widest">
                fanpark · IPL 2026
              </span>
              <span className="text-[11px] font-bold text-white/40 uppercase tracking-widest">
                Next fixture
              </span>
            </div>

            {/* Teams */}
            <div className="flex items-center px-5 py-3 gap-4">
              {/* My team */}
              <div className="flex flex-col items-center gap-1.5 w-16">
                <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center overflow-hidden">
                  {myTeam?.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={myTeam.logo_url} alt={myTeamId} className="w-12 h-12 object-contain" />
                  ) : (
                    <span className="text-xl font-black text-white">{myTeamId.slice(0, 2)}</span>
                  )}
                </div>
                <span className="text-xs font-black text-white">{myTeamId}</span>
              </div>

              {/* VS centre */}
              <div className="flex-1 flex flex-col items-center gap-1">
                <span className="text-3xl font-black text-white leading-none">VS</span>
                <span className="text-xs text-white/70 text-center leading-tight">
                  {dateLabel}
                </span>
                {fixture.venue && (
                  <span className="text-[10px] text-white/40 text-center leading-tight">
                    {fixture.venue}
                  </span>
                )}
                {h2hLabel && (
                  <span className="text-[9px] font-bold uppercase tracking-wide text-white/35 text-center mt-0.5">
                    {h2hLabel}
                  </span>
                )}
              </div>

              {/* Opponent */}
              <div className="flex flex-col items-center gap-1.5 w-16">
                <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center overflow-hidden">
                  {opponent?.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={opponent.logo_url} alt={opponentId} className="w-12 h-12 object-contain" />
                  ) : (
                    <span className="text-xl font-black text-white">{opponentId.slice(0, 2)}</span>
                  )}
                </div>
                <span className="text-xs font-black text-white">{opponentId}</span>
              </div>
            </div>

            {/* CTA bar */}
            <div
              className="flex items-center justify-between px-5 py-3"
              style={{ backgroundColor: "rgba(0,0,0,0.25)" }}
            >
              <span className="text-sm font-black text-white">Predict this match</span>
              <span className="text-[10px] text-white/40 font-semibold">fanpark.app</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-4 pt-1 pb-8 sm:pb-7 flex items-center gap-3">
          {/* Copy link */}
          <button
            onClick={handleCopyLink}
            title="Copy predict link"
            className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all shrink-0 ${
              copied
                ? "bg-green-500/20 text-green-400"
                : "bg-white/10 hover:bg-white/15 text-white/70 hover:text-white"
            }`}
          >
            {copied ? (
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6L9 17l-5-5" />
              </svg>
            ) : (
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
              </svg>
            )}
          </button>

          {/* Share */}
          <button
            onClick={handleShare}
            disabled={sharing}
            className="flex-1 flex items-center justify-center gap-2.5 text-slate-900 font-bold text-sm py-3.5 rounded-2xl transition-all disabled:opacity-60 active:scale-[0.98] shadow-lg"
            style={{ backgroundColor: "#FCBE07" }}
          >
            {sharing ? (
              <span className="w-4 h-4 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" />
            ) : (
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
            )}
            Share &amp; challenge friends
          </button>
        </div>
      </div>
    </div>
  );
}
