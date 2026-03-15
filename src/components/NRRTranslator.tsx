"use client";
import { StandingWithTeam } from "@/types";

interface Props {
  myTeam: StandingWithTeam;
  allStandings: StandingWithTeam[];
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
  const zeroPct = toGaugePct(0); // should be 50%

  return (
    <div className="px-5 pb-4">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">NRR Gauge</span>
        <span className="text-[11px] text-slate-400">Range: {NRR_GAUGE_MIN} to +{NRR_GAUGE_MAX}</span>
      </div>

      {/* Gauge bar */}
      <div className="relative h-5 rounded-full overflow-hidden bg-slate-100">
        {/* Red zone (left half) */}
        <div
          className="absolute inset-y-0 left-0 bg-red-100"
          style={{ width: `${zeroPct}%` }}
        />
        {/* Green zone (right half) */}
        <div
          className="absolute inset-y-0 right-0 bg-green-100"
          style={{ width: `${100 - zeroPct}%` }}
        />

        {/* Cutoff NRR vertical marker */}
        <div
          className="absolute inset-y-0 w-[2px] bg-orange-400 z-10"
          style={{ left: `${cutoffPct}%` }}
        />

        {/* My NRR dot */}
        <div
          className="absolute top-1/2 w-4 h-4 rounded-full border-2 border-white shadow-md z-20 transition-all"
          style={{
            left: `${myPct}%`,
            transform: "translate(-50%, -50%)",
            backgroundColor: isInPlayoffs ? "#16a34a" : "#ef4444",
          }}
        />

        {/* Zero marker */}
        <div
          className="absolute inset-y-0 w-px bg-slate-300 z-10"
          style={{ left: `${zeroPct}%` }}
        />
      </div>

      {/* Labels */}
      <div className="flex justify-between text-[10px] text-slate-400 mt-1.5">
        <span className="text-red-400 font-medium">Below 0 ←</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: isInPlayoffs ? "#16a34a" : "#ef4444" }} />
            <span>My NRR ({myNRR >= 0 ? "+" : ""}{Number(myNRR).toFixed(3)})</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-[2px] bg-orange-400 inline-block" />
            <span className="text-orange-500 font-medium">Cutoff ({cutoffNRR >= 0 ? "+" : ""}{Number(cutoffNRR).toFixed(3)})</span>
          </span>
        </div>
        <span className="text-green-500 font-medium">→ Above 0</span>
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
    <div className="px-5 pb-4">
      <div className="flex items-center gap-1.5">
        {Array.from({ length: TOTAL_TEAMS }, (_, i) => {
          const pos = i + 1;
          const isMe = pos === rank;
          const isPlayoffZone = pos <= PLAYOFF_SPOTS;
          const isPassed = pos < rank;

          return (
            <div key={i} className="flex-1 relative flex flex-col items-center">
              <div
                className={`h-2 w-full rounded-full transition-all ${isMe ? "scale-y-150" : ""}`}
                style={{
                  backgroundColor: isMe
                    ? "#fff"
                    : isPlayoffZone
                    ? "rgba(255,255,255,0.35)"
                    : isPassed
                    ? "rgba(255,255,255,0.12)"
                    : "rgba(255,255,255,0.1)",
                  boxShadow: isMe ? "0 0 6px rgba(255,255,255,0.8)" : "none",
                }}
              />
              {isMe && (
                <div
                  className="text-[9px] font-black mt-1 leading-none"
                  style={{ color: textColor, opacity: 0.9 }}
                >
                  #{rank}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-[10px]" style={{ color: textColor, opacity: 0.5 }}>
          #1 (best)
        </span>
        <span className="text-[10px]" style={{ color: textColor, opacity: 0.5 }}>
          #10
        </span>
      </div>
    </div>
  );
}

export function NRRTranslator({ myTeam, allStandings }: Props) {
  const rank = myTeam.rank ?? 99;
  const teamColor = myTeam.team?.color_hex ?? "#3b82f6";
  const teamName = myTeam.team?.name ?? myTeam.team_id;
  const shortName = myTeam.team?.short_name ?? myTeam.team_id;
  const textColor = getTextColor(teamColor);

  // Compute NRR gap vs cutoff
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
      title: `${teamName} are in the playoffs!`,
      sub: "Secured top 4 — keep the momentum going",
      borderColor: "border-green-200",
      bgColor: "bg-green-50",
      textColor: "text-green-800",
      subColor: "text-green-600",
    },
    eliminated: {
      icon: "💔",
      title: `${teamName} have been eliminated`,
      sub: "No longer in playoff contention for IPL 2025",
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
      sub: "Win by big margins to close the NRR gap — bat full 20 overs",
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
    <div
      className={`rounded-2xl overflow-hidden shadow-sm border ${state.borderColor}`}
    >
      {/* ── Team header (team color bg) ── */}
      <div style={{ backgroundColor: teamColor }}>
        <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3">
          {/* Left: badge + name */}
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-sm font-black shadow-inner shrink-0"
              style={{ backgroundColor: "rgba(255,255,255,0.2)", color: textColor }}
            >
              {shortName.slice(0, 2)}
            </div>
            <div>
              <div className="font-display font-bold text-lg leading-tight" style={{ color: textColor }}>
                {shortName}
              </div>
              <div className="text-xs font-medium leading-tight mt-0.5" style={{ color: textColor, opacity: 0.7 }}>
                {teamName}
              </div>
            </div>
          </div>

          {/* Right: rank badge + points */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Rank badge */}
            <div
              className="w-14 h-14 rounded-full border-2 flex flex-col items-center justify-center shadow-md"
              style={{
                borderColor: "rgba(255,255,255,0.3)",
                backgroundColor: "rgba(255,255,255,0.15)",
              }}
            >
              <span
                className="text-[10px] font-bold leading-none uppercase tracking-wider"
                style={{ color: textColor, opacity: 0.7 }}
              >
                rank
              </span>
              <span
                className="font-display font-black text-2xl leading-none mt-0.5"
                style={{ color: textColor }}
              >
                #{rank}
              </span>
            </div>

            {/* Points */}
            <div className="text-right">
              <div
                className="font-display font-black text-4xl leading-none"
                style={{ color: textColor }}
              >
                {myTeam.points}
              </div>
              <div
                className="text-[11px] font-medium uppercase tracking-wide"
                style={{ color: textColor, opacity: 0.6 }}
              >
                pts · {myTeam.matches_played}M
              </div>
            </div>
          </div>
        </div>

        {/* Position track */}
        <PositionTrack rank={rank} teamColor={teamColor} textColor={textColor} />
      </div>

      {/* ── Status callout (left-border style) ── */}
      <div className={`px-5 py-4 ${state.bgColor} border-t ${state.borderColor}`}>
        <div className={`flex items-start gap-3 border-l-4 pl-3 ${state.borderColor}`}>
          <span className="text-xl shrink-0 mt-0.5">{state.icon}</span>
          <div className="flex-1 min-w-0">
            <p className={`font-bold text-sm ${state.textColor}`}>{state.title}</p>
            <p className={`text-xs mt-0.5 ${state.subColor}`}>{state.sub}</p>
          </div>
          {showGauge && (
            <div
              className={`rounded-xl px-3 py-2 text-center shrink-0 border ${
                isInPlayoffs
                  ? "bg-white border-green-200"
                  : "bg-white border-red-200"
              }`}
            >
              <div
                className={`font-display font-black text-2xl leading-none ${
                  isInPlayoffs ? "text-green-600" : "text-red-500"
                }`}
              >
                {isInPlayoffs ? "+" : "−"}
                {nrrDiff.toFixed(3)}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                {isInPlayoffs ? "NRR cushion" : "NRR to close"}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── NRR gauge (contention only) ── */}
      {showGauge && (
        <div className="bg-white border-t border-slate-100">
          <NRRGauge
            myNRR={myTeam.nrr}
            cutoffNRR={cutoffNRR}
            isInPlayoffs={isInPlayoffs}
          />
        </div>
      )}

      {/* ── Actionable tip ── */}
      {showGauge && (
        <div className="bg-amber-50 border-t border-amber-100 px-5 py-3 flex items-start gap-2">
          <span className="text-amber-500 text-base shrink-0">💡</span>
          <p className="text-xs text-amber-900 font-medium leading-relaxed">
            {isInPlayoffs
              ? "Win by wide margins and defend your NRR buffer. Restrict opponents to low scores and don't give away extras."
              : "Win big — bat all 20 overs even in chase wins. Use the What-If engine to find the exact margin needed."}
          </p>
        </div>
      )}
    </div>
  );
}
