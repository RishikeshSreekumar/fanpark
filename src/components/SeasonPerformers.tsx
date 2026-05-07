"use client";
import { TeamPerformers } from "@/types";

interface StatCardProps {
  category: string;
  playerName: string | null;
  value: string | null;
  secondary?: React.ReactNode;
  accent?: React.ReactNode;
  teamColor: string;
}

function StatCard({ category, playerName, value, secondary, accent, teamColor }: StatCardProps) {
  return (
    <div
      className="relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-3 min-h-[120px] transition-all duration-200 hover:shadow-md group"
      style={{ borderTopWidth: 4, borderTopColor: teamColor }}
    >
      {/* Top-right accent glyph */}
      {accent && (
        <span className="absolute top-2 right-2.5 text-slate-300 text-base select-none">
          {accent}
        </span>
      )}

      {/* Category label */}
      <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 leading-none">
        {category}
      </span>

      {/* Player name */}
      {playerName && (
        <span className="text-sm font-bold text-slate-700 leading-tight mt-1 pr-4">{playerName}</span>
      )}

      {/* Huge stat number */}
      <div className="mt-auto">
        <span
          className="text-[44px] font-black leading-none tabular-nums transition-transform duration-200 group-hover:scale-105 block w-full overflow-hidden"
          style={{ color: teamColor }}
        >
          {value ?? "–"}
        </span>
      </div>

      {/* Secondary */}
      {secondary && <div className="mt-0.5">{secondary}</div>}
    </div>
  );
}

function RunsBar({ runs, teamRunsTotal, teamColor }: { runs: number; teamRunsTotal: number; teamColor: string }) {
  const pct = teamRunsTotal > 0 ? Math.min((runs / teamRunsTotal) * 100, 100) : 0;
  return (
    <div className="mt-1">
      <div className="h-1 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, backgroundColor: teamColor }}
        />
      </div>
      <span className="text-[9px] text-slate-400 mt-0.5 block">
        {pct.toFixed(0)}% of team runs
      </span>
    </div>
  );
}

function EconomyBadge({ eco }: { eco: number }) {
  const color = eco < 7.5 ? "#15803d" : eco < 9 ? "#d97706" : "#dc2626";
  const bg = eco < 7.5 ? "#dcfce7" : eco < 9 ? "#fef3c7" : "#fee2e2";
  return (
    <span
      className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full"
      style={{ color, backgroundColor: bg }}
    >
      {eco.toFixed(2)} eco
    </span>
  );
}

interface Props {
  performers: TeamPerformers;
  teamColor: string;
}

export function SeasonPerformers({ performers, teamColor }: Props) {
  const { mostRuns, mostWickets, bestEconomy, bestStrikeRate, mostSixes, teamRunsTotal } = performers;
  const hasData = mostRuns || mostWickets || bestEconomy || bestStrikeRate || mostSixes;

  if (!hasData) {
    return (
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Season performers</span>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
          <span className="text-2xl block mb-2">📊</span>
          <p className="text-sm font-semibold text-slate-500">No stats yet</p>
          <p className="text-xs text-slate-400 mt-0.5">Player data will appear once matches are played</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Season performers</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {/* MOST RUNS */}
        <StatCard
          category="Most Runs"
          playerName={mostRuns?.player_name ?? null}
          value={mostRuns?.value.toString() ?? null}
          teamColor={teamColor}
          secondary={
            mostRuns ? (
              <RunsBar runs={mostRuns.value} teamRunsTotal={teamRunsTotal} teamColor={teamColor} />
            ) : null
          }
        />

        {/* MOST WICKETS */}
        <StatCard
          category="Most Wickets"
          playerName={mostWickets?.player_name ?? null}
          value={mostWickets?.value.toString() ?? null}
          teamColor={teamColor}
          secondary={
            mostWickets?.secondary ? (
              <span className="text-[10px] text-slate-400">{mostWickets.secondary}</span>
            ) : null
          }
        />

        {/* BEST ECONOMY */}
        <StatCard
          category="Best Economy"
          playerName={bestEconomy?.player_name ?? null}
          value={bestEconomy ? bestEconomy.value.toFixed(2) : null}
          teamColor={teamColor}
          secondary={
            bestEconomy ? <EconomyBadge eco={bestEconomy.value} /> : null
          }
        />

        {/* BEST STRIKE RATE */}
        <StatCard
          category="Best Strike Rate"
          playerName={bestStrikeRate?.player_name ?? null}
          value={bestStrikeRate ? bestStrikeRate.value.toFixed(1) : null}
          teamColor={teamColor}
          secondary={
            bestStrikeRate?.secondary ? (
              <span className="text-[10px] text-slate-400">{bestStrikeRate.secondary}</span>
            ) : null
          }
        />

        {/* MOST SIXES */}
        <StatCard
          category="Most Sixes"
          playerName={mostSixes?.player_name ?? null}
          value={mostSixes?.value.toString() ?? null}
          teamColor={teamColor}
        />
      </div>
    </div>
  );
}
