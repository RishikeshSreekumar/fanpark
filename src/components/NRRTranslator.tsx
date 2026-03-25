"use client";
import { StandingWithTeam } from "@/types";
import { useState } from "react";
import { ShareModal } from "./ShareModal";
import { IPL_TEAMS } from "@/components/TeamSelector";

interface Props {
  myTeam: StandingWithTeam;
  allStandings: StandingWithTeam[];
  onChangeTeam?: () => void;
}

const PLAYOFF_SPOTS = 4;
const TOTAL_TEAMS = 10;
const NRR_GAUGE_MIN = -2;
const NRR_GAUGE_MAX = 2;

function getTextColor(colorHex: string) {
  return colorHex === "#A9E8FD" || colorHex === "#FCBE07" ? "#1e293b" : "#ffffff";
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function toGaugePct(nrr: number) {
  const range = NRR_GAUGE_MAX - NRR_GAUGE_MIN;
  return ((clamp(nrr, NRR_GAUGE_MIN, NRR_GAUGE_MAX) - NRR_GAUGE_MIN) / range) * 100;
}

interface NRRGaugeProps {
  myNRR: number;
  cutoffNRR: number;
  isInPlayoffs: boolean;
}

function NRRGauge({ myNRR, cutoffNRR, isInPlayoffs }: NRRGaugeProps) {
  const myPct = toGaugePct(myNRR);
  const cutoffPct = toGaugePct(cutoffNRR);
  const zeroPct = toGaugePct(0);

  return (
    <div className="px-4 pb-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">NRR Gauge</span>
        <span className="text-[10px] text-slate-400">{NRR_GAUGE_MIN} → +{NRR_GAUGE_MAX}</span>
      </div>

      <div className="relative h-4 rounded-full overflow-hidden bg-slate-100">
        <div className="absolute inset-y-0 left-0 bg-red-100" style={{ width: `${zeroPct}%` }} />
        <div className="absolute inset-y-0 right-0 bg-green-100" style={{ width: `${100 - zeroPct}%` }} />
        <div className="absolute inset-y-0 w-[2px] bg-orange-400 z-10" style={{ left: `${cutoffPct}%` }} />
        <div
          className="absolute top-1/2 w-3.5 h-3.5 rounded-full border-2 border-white shadow-md z-20 transition-all"
          style={{
            left: `${myPct}%`,
            transform: "translate(-50%, -50%)",
            backgroundColor: isInPlayoffs ? "#16a34a" : "#ef4444",
          }}
        />
        <div className="absolute inset-y-0 w-px bg-slate-300 z-10" style={{ left: `${zeroPct}%` }} />
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5">
        <span className="text-red-400 font-medium">← negative</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: isInPlayoffs ? "#16a34a" : "#ef4444" }}
            />
            <span>
              My NRR ({myNRR >= 0 ? "+" : ""}
              {Number(myNRR).toFixed(3)})
            </span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-px bg-orange-400 inline-block" />
            <span className="text-orange-500">
              Cutoff ({cutoffNRR >= 0 ? "+" : ""}
              {Number(cutoffNRR).toFixed(3)})
            </span>
          </span>
        </div>
        <span className="text-green-500 font-medium">positive →</span>
      </div>
    </div>
  );
}

interface PositionTrackProps {
  rank: number;
  teamColor: string;
  textColor: string;
}

function PositionTrack({ rank, teamColor, textColor }: PositionTrackProps) {
  return (
    <div className="px-4 pb-3">
      <div className="flex items-center gap-1">
        {Array.from({ length: TOTAL_TEAMS }, (_, i) => {
          const pos = i + 1;
          const isMe = pos === rank;
          const isPlayoffZone = pos <= PLAYOFF_SPOTS;
          const isPassed = pos < rank;

          return (
            <div key={i} className="flex-1 relative flex flex-col items-center">
              <div
                className={`h-1.5 w-full rounded-full transition-all`}
                style={{
                  backgroundColor: isMe
                    ? "#fff"
                    : isPlayoffZone
                    ? "rgba(255,255,255,0.3)"
                    : isPassed
                    ? "rgba(255,255,255,0.12)"
                    : "rgba(255,255,255,0.08)",
                  transform: isMe ? "scaleY(1.5)" : "scaleY(1)",
                  boxShadow: isMe ? "0 0 6px rgba(255,255,255,0.7)" : "none",
                }}
              />
              {isMe && (
                <div
                  className="text-[9px] font-black mt-1 leading-none"
                  style={{ color: textColor, opacity: 0.85 }}
                >
                  #{rank}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-[9px]" style={{ color: textColor, opacity: 0.45 }}>
          #1
        </span>
        <span className="text-[9px]" style={{ color: textColor, opacity: 0.45 }}>
          #10
        </span>
      </div>
    </div>
  );
}

export function NRRTranslator({ myTeam, allStandings, onChangeTeam }: Props) {
  const [showShare, setShowShare] = useState(false);
  const rank = myTeam.rank ?? 99;
  const teamColor = myTeam.team?.color_hex ?? "#3b82f6";
  const teamName = myTeam.team?.name ?? myTeam.team_id;
  const shortName = myTeam.team?.short_name ?? myTeam.team_id;
  const textColor = getTextColor(teamColor);
  const logoUrl = IPL_TEAMS.find(t => t.team_id === myTeam.team_id)?.logo_url;

  const sorted = [...allStandings].sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
  const fourthPlace = sorted[PLAYOFF_SPOTS - 1];
  const fifthPlace = sorted[PLAYOFF_SPOTS];
  const isInPlayoffs = rank <= PLAYOFF_SPOTS;
  const cutoffNRR = isInPlayoffs
    ? (fifthPlace?.nrr ?? myTeam.nrr - 0.1)
    : (fourthPlace?.nrr ?? myTeam.nrr + 0.1);
  const nrrDiff = Math.abs(myTeam.nrr - cutoffNRR);

  const statusConfig = {
    qualified: {
      icon: "🏆",
      title: `${shortName} are in the playoffs!`,
      sub: "Secured top 4 — keep the momentum",
      borderColor: "border-green-200",
      bgColor: "bg-green-50",
      textColor: "text-green-800",
      subColor: "text-green-600",
    },
    eliminated: {
      icon: "💔",
      title: `${shortName} have been eliminated`,
      sub: "No longer in playoff contention for IPL 2026",
      borderColor: "border-red-200",
      bgColor: "bg-red-50",
      textColor: "text-red-800",
      subColor: "text-red-500",
    },
    contention_in: {
      icon: "✅",
      title: "Holding a playoff spot",
      sub: "Protect this position — every run in your NRR buffer matters",
      borderColor: "border-green-200",
      bgColor: "bg-green-50",
      textColor: "text-green-800",
      subColor: "text-green-600",
    },
    contention_out: {
      icon: "⚡",
      title: "Outside top 4",
      sub: "Win by big margins — bat full 20 overs to close the gap",
      borderColor: "border-amber-200",
      bgColor: "bg-amber-50",
      textColor: "text-amber-900",
      subColor: "text-amber-700",
    },
  };

  const stateKey =
    myTeam.qualification_status === "qualified"
      ? "qualified"
      : myTeam.qualification_status === "eliminated"
      ? "eliminated"
      : isInPlayoffs
      ? "contention_in"
      : "contention_out";

  const state = statusConfig[stateKey];
  const showGauge =
    myTeam.qualification_status !== "qualified" &&
    myTeam.qualification_status !== "eliminated";

  return (
    <>
      <div className={`rounded-2xl overflow-hidden shadow-sm border ${state.borderColor}`}>
        {/* ── Team header ── */}
        <div style={{ backgroundColor: teamColor }}>
          <div className="px-4 pt-4 pb-2 flex items-start justify-between gap-2">
            {/* Left: logo + name */}
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-xs font-black shadow-inner shrink-0 overflow-hidden"
                style={{ backgroundColor: "rgba(255,255,255,0.18)" }}
              >
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logoUrl} alt={shortName} className="w-full h-full object-contain p-1"
                    onError={(e) => { const img = e.currentTarget as HTMLImageElement; img.style.display="none"; (img.nextElementSibling as HTMLElement|null)?.removeAttribute("hidden"); }} />
                ) : null}
                <span hidden={!!logoUrl} style={{ color: textColor }}>{shortName.slice(0, 2)}</span>
              </div>
              <div>
                <div className="font-display font-black text-xl leading-tight" style={{ color: textColor }}>
                  {shortName}
                </div>
                <div className="text-[11px] leading-tight mt-0.5 max-w-[140px] truncate" style={{ color: textColor, opacity: 0.65 }}>
                  {teamName}
                </div>
              </div>
            </div>

            {/* Right: rank + pts + optional change button */}
            <div className="flex flex-col items-end gap-2 shrink-0">
            {onChangeTeam && (
              <button
                onClick={onChangeTeam}
                className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg transition-colors"
                style={{ backgroundColor: "rgba(255,255,255,0.15)", color: textColor }}
              >
                Change
              </button>
            )}
            <div className="flex items-center gap-3">
              <div className="text-center">
                <div className="font-display font-black text-3xl leading-none tabular-nums" style={{ color: textColor }}>{myTeam.points}</div>
                <div className="text-[9px] font-semibold uppercase tracking-wide mt-0.5" style={{ color: textColor, opacity: 0.55 }}>pts</div>
              </div>
              <div className="w-px h-10 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.25)" }} />
              <div
                className="w-12 h-12 rounded-full border-2 flex flex-col items-center justify-center shadow"
                style={{ borderColor: "rgba(255,255,255,0.3)", backgroundColor: "rgba(255,255,255,0.15)" }}
              >
                <span className="text-[9px] font-bold leading-none uppercase tracking-wider" style={{ color: textColor, opacity: 0.65 }}>rank</span>
                <span className="font-display font-black text-xl leading-none mt-0.5" style={{ color: textColor }}>#{rank}</span>
              </div>
            </div>
            </div>
          </div>

          {/* W / L / NR stats strip */}
          <div className="px-4 pb-3 flex items-center gap-3">
            {[
              { label: "Played", value: myTeam.matches_played },
              { label: "Won", value: myTeam.wins },
              { label: "Lost", value: myTeam.losses },
              { label: "NR", value: myTeam.no_results },
              { label: "NRR", value: `${myTeam.nrr >= 0 ? "+" : ""}${Number(myTeam.nrr).toFixed(3)}` },
            ].map(({ label, value }) => (
              <div key={label} className="flex-1 text-center rounded-lg py-1.5" style={{ backgroundColor: "rgba(0,0,0,0.15)" }}>
                <div className="font-black text-base leading-none tabular-nums" style={{ color: textColor }}>{value}</div>
                <div className="text-[9px] font-semibold uppercase tracking-wide mt-0.5" style={{ color: textColor, opacity: 0.55 }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Position track */}
          <PositionTrack rank={rank} teamColor={teamColor} textColor={textColor} />
        </div>

        {/* ── Status callout ── */}
        <div className={`px-4 py-3.5 ${state.bgColor} border-t ${state.borderColor}`}>
          <div className={`flex items-start gap-3 border-l-[3px] pl-3 ${state.borderColor}`}>
            <span className="text-lg shrink-0 mt-0.5">{state.icon}</span>
            <div className="flex-1 min-w-0">
              <p className={`font-bold text-sm ${state.textColor}`}>{state.title}</p>
              <p className={`text-xs mt-0.5 leading-relaxed ${state.subColor}`}>{state.sub}</p>
            </div>
            {showGauge && (
              <div
                className={`rounded-xl px-2.5 py-1.5 text-center shrink-0 border ${
                  isInPlayoffs ? "bg-white border-green-200" : "bg-white border-red-200"
                }`}
              >
                <div
                  className={`font-display font-black text-xl leading-none tabular-nums ${
                    isInPlayoffs ? "text-green-600" : "text-red-500"
                  }`}
                >
                  {isInPlayoffs ? "+" : "−"}
                  {nrrDiff.toFixed(3)}
                </div>
                <div className="text-[9px] text-slate-500 mt-0.5 whitespace-nowrap">
                  {isInPlayoffs ? "NRR cushion" : "NRR to close"}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Share CTA ── */}
        <div className="px-4 py-3 bg-white border-t border-slate-100">
          <button
            onClick={() => setShowShare(true)}
            className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl font-bold text-sm transition-all active:scale-[0.98]"
            style={{
              background: `linear-gradient(135deg, ${teamColor} 0%, ${teamColor}cc 100%)`,
              color: textColor,
              boxShadow: `0 4px 16px ${teamColor}50`,
            }}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            Share {shortName}&apos;s IPL 2026 Status
          </button>
        </div>
      </div>

      {showShare && (
        <ShareModal
          myTeam={myTeam}
          rank={rank}
          isInPlayoffs={isInPlayoffs}
          nrrDiff={nrrDiff}
          stateKey={stateKey}
          onClose={() => setShowShare(false)}
        />
      )}
    </>
  );
}
