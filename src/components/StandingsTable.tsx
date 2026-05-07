"use client";
import React, { useState } from "react";
import { StandingWithTeam } from "@/types";
import { IPL_TEAMS } from "@/components/TeamSelector";

interface Props {
  standings: StandingWithTeam[];
  highlightTeamId?: string;
}

const PLAYOFF_SPOTS = 4;
const NRR_MAX_ABS = 2; // ±2 covers IPL range

function getTextColor(colorHex: string) {
  return colorHex === "#A9E8FD" || colorHex === "#FCBE07" ? "#1e293b" : "#ffffff";
}

const statusConfig: Record<string, { label: string; bg: string; text: string }> = {
  qualified: { label: "Qualified", bg: "bg-green-50", text: "text-green-700" },
  eliminated: { label: "Eliminated", bg: "bg-red-50", text: "text-red-500" },
  contention: { label: "In Race", bg: "bg-amber-50", text: "text-amber-600" },
};

function NRRBar({ nrr }: { nrr: number }) {
  const clamped = Math.max(-NRR_MAX_ABS, Math.min(NRR_MAX_ABS, nrr));
  const isPositive = nrr >= 0;
  const barWidth = (Math.abs(clamped) / NRR_MAX_ABS) * 50;

  return (
    <div className="flex flex-col items-center gap-0.5">
      <span
        className={`font-display font-bold text-xs sm:text-sm tabular-nums ${
          isPositive ? "text-green-600" : "text-red-500"
        }`}
      >
        {isPositive ? "+" : ""}
        {Number(nrr).toFixed(3)}
      </span>
      <div className="w-10 sm:w-14 h-1.5 bg-slate-100 rounded-full relative overflow-hidden">
        <div className="absolute inset-y-0 w-px bg-slate-300" style={{ left: "50%" }} />
        {isPositive ? (
          <div
            className="absolute inset-y-0 rounded-r-full bg-green-400"
            style={{ left: "50%", width: `${barWidth}%` }}
          />
        ) : (
          <div
            className="absolute inset-y-0 rounded-l-full bg-red-400"
            style={{ right: "50%", width: `${barWidth}%` }}
          />
        )}
      </div>
    </div>
  );
}

function NRRTooltip() {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-block ml-1">
      <button
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="text-slate-400 hover:text-slate-600 transition-colors leading-none"
        aria-label="What is NRR?"
      >
        <svg className="w-3 h-3 inline" viewBox="0 0 16 16" fill="currentColor">
          <path d="M8 1a7 7 0 1 1 0 14A7 7 0 0 1 8 1zm0 1.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM8 5a1 1 0 1 1 0 2A1 1 0 0 1 8 5zm-.75 3h1.5v4.5h-1.5V8z" />
        </svg>
      </button>
      {open && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-slate-900 text-white text-xs rounded-lg px-3 py-2 z-50 shadow-xl pointer-events-none">
          <p className="font-semibold mb-0.5">Net Run Rate (NRR)</p>
          <p className="text-slate-300 leading-relaxed">
            Runs scored per over minus runs conceded per over. Higher = better.
          </p>
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
        </div>
      )}
    </span>
  );
}

export function StandingsTable({ standings, highlightTeamId }: Props) {
  const sorted = [...standings].sort((a, b) => {
    if ((a.rank ?? 99) !== (b.rank ?? 99)) return (a.rank ?? 99) - (b.rank ?? 99);
    return b.points - a.points;
  });

  // Check if status column has any real data
  const hasStatusData = sorted.some((s) => s.qualification_status != null);

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-slate-50 text-slate-400 text-[10px] sm:text-[11px] uppercase tracking-wider border-b border-slate-100">
            <th className="px-2 sm:px-3 py-2.5 text-center w-8 sm:w-10 font-semibold">#</th>
            <th className="px-2 sm:px-3 py-2.5 text-left font-semibold">Team</th>
            <th className="px-2 sm:px-3 py-2.5 text-center font-semibold">M</th>
            <th className="px-2 sm:px-3 py-2.5 text-center font-semibold">W</th>
            <th className="px-2 sm:px-3 py-2.5 text-center font-semibold">L</th>
            <th className="px-2 sm:px-3 py-2.5 text-center font-semibold hidden sm:table-cell">NR</th>
            <th className="px-2 sm:px-4 py-2.5 text-center font-bold text-slate-600">Pts</th>
            <th className="px-2 sm:px-3 py-2.5 text-center font-semibold">
              NRR
              <NRRTooltip />
            </th>
            {hasStatusData && (
              <th className="px-2 sm:px-3 py-2.5 text-left font-semibold hidden sm:table-cell">Status</th>
            )}
          </tr>
        </thead>
        <tbody>
          {sorted.map((s, idx) => {
            const isHighlighted = s.team_id === highlightTeamId;
            const isPlayoffBoundary = idx === PLAYOFF_SPOTS - 1;
            const inPlayoffs = (s.rank ?? 99) <= PLAYOFF_SPOTS;
            const status = statusConfig[s.qualification_status ?? ""];
            const teamColor = s.team?.color_hex ?? "#94a3b8";
            const teamTextColor = getTextColor(teamColor);
            const isEvenRow = idx % 2 === 1;

            return (
              <React.Fragment key={s.team_id}>
                <tr
                  className={`border-b transition-colors ${
                    isHighlighted
                      ? "bg-blue-50 border-blue-100"
                      : isEvenRow
                      ? "bg-slate-50/50 hover:bg-slate-50 border-slate-100"
                      : "hover:bg-slate-50 border-slate-100"
                  } ${!inPlayoffs ? "opacity-90" : ""}`}
                >
                  {/* Rank */}
                  <td className="px-2 sm:px-3 py-2.5 text-center">
                    <span
                      className="inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[10px] sm:text-xs font-bold"
                      style={
                        inPlayoffs
                          ? { backgroundColor: teamColor, color: teamTextColor }
                          : { backgroundColor: "#f1f5f9", color: "#94a3b8" }
                      }
                    >
                      {s.rank ?? "—"}
                    </span>
                  </td>

                  {/* Team */}
                  <td className="px-2 sm:px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      {(() => {
                        const logoUrl = IPL_TEAMS.find(t => t.team_id === s.team_id)?.logo_url;
                        const initials = s.team?.short_name?.slice(0, 2) ?? s.team_id.slice(0, 2);
                        return (
                          <div
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[10px] sm:text-[11px] font-black shrink-0 shadow-sm overflow-hidden"
                            style={{ backgroundColor: teamColor }}
                          >
                            {logoUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={logoUrl} alt={s.team_id} className="w-full h-full object-contain p-0.5"
                                onError={(e) => { const img = e.currentTarget as HTMLImageElement; img.style.display="none"; (img.nextElementSibling as HTMLElement|null)?.removeAttribute("hidden"); }} />
                            ) : null}
                            <span hidden={!!logoUrl} style={{ color: teamTextColor }}>{initials}</span>
                          </div>
                        );
                      })()}
                      <div>
                        <span
                          className={`text-xs sm:text-sm leading-tight ${
                            inPlayoffs
                              ? "font-bold text-slate-900"
                              : "font-medium text-slate-600"
                          } ${isHighlighted ? "!text-blue-700 !font-bold" : ""}`}
                        >
                          {s.team?.short_name ?? s.team_id}
                        </span>
                        <div className="hidden sm:block text-[11px] text-slate-400 leading-tight">
                          {s.team?.name}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-2 sm:px-3 py-2.5 text-center text-slate-500 text-xs sm:text-sm tabular-nums">
                    {s.matches_played}
                  </td>
                  <td className="px-2 sm:px-3 py-2.5 text-center font-semibold text-green-700 text-xs sm:text-sm tabular-nums">
                    {s.wins}
                  </td>
                  <td className="px-2 sm:px-3 py-2.5 text-center text-red-400 text-xs sm:text-sm tabular-nums">
                    {s.losses}
                  </td>
                  <td className="px-2 sm:px-3 py-2.5 text-center text-slate-400 text-xs sm:text-sm hidden sm:table-cell tabular-nums">
                    {s.no_results}
                  </td>

                  {/* PTS — hero column */}
                  <td className="px-2 sm:px-4 py-2.5 text-center">
                    <span
                      className={`font-display font-black text-lg sm:text-xl tabular-nums ${
                        isHighlighted ? "text-blue-700" : inPlayoffs ? "text-slate-900" : "text-slate-500"
                      }`}
                    >
                      {s.points}
                    </span>
                  </td>

                  {/* NRR with mini bar */}
                  <td className="px-2 sm:px-3 py-2.5 text-center">
                    <NRRBar nrr={Number(s.nrr)} />
                  </td>

                  {/* Status (conditional) */}
                  {hasStatusData && (
                    <td className="px-2 sm:px-3 py-2.5 hidden sm:table-cell">
                      {status ? (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${status.bg} ${status.text}`}
                        >
                          {status.label}
                        </span>
                      ) : (
                        <span className="text-slate-300 text-xs">—</span>
                      )}
                    </td>
                  )}
                </tr>

                {/* Playoff cutoff line */}
                {isPlayoffBoundary && (
                  <tr key={`cutoff-${s.team_id}`}>
                    <td colSpan={hasStatusData ? 9 : 8} className="p-0">
                      <div className="relative flex items-center px-3 py-0.5 bg-gradient-to-r from-orange-50 via-orange-50/60 to-transparent">
                        <div className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-orange-400 via-orange-300 to-transparent" />
                        <span className="relative z-10 bg-orange-500 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm ml-2">
                          Top 4 cutoff
                        </span>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>

      {/* Footer legend */}
      <div className="px-4 py-3 border-t border-slate-100 flex items-center gap-5 flex-wrap bg-slate-50/50">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <span
            className="inline-flex w-5 h-5 rounded-full text-white items-center justify-center text-[9px] font-bold"
            style={{ backgroundColor: "#1e3a8a" }}
          >
            1
          </span>
          <span>Top 4 qualify for playoffs</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <span className="w-5 h-0.5 bg-orange-400 rounded-full inline-block" />
          <span>Cutoff line</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <div className="w-8 h-1.5 bg-slate-100 rounded-full relative overflow-hidden">
            <div className="absolute inset-y-0 w-px bg-slate-300" style={{ left: "50%" }} />
            <div className="absolute inset-y-0 rounded-r-full bg-green-400" style={{ left: "50%", width: "40%" }} />
          </div>
          <span>Net Run Rate</span>
        </div>
      </div>
    </div>
  );
}
