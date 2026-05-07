"use client";
import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useStandings } from "@/hooks/useStandings";
import { useFixtures } from "@/hooks/useFixtures";
import {
  computeNRR,
  computeInflectionBands,
  computeChasingInflectionBands,
  rankStandings,
  simulateMatch,
  simulateChasingWin,
  findNRRBreakevenMargin,
  findChasingNRRBreakevenBalls,
  TeamStanding,
  RankedTeam,
  InflectionBand,
  ChasingBand,
} from "@/lib/nrr-engine";
import { IPL_TEAMS } from "@/components/TeamSelector";
import { TeamLogoCircle } from "@/components/FixturesList";
import { Fixture } from "@/types";
import { ScenarioShareModal } from "@/components/ScenarioShareModal";

// ─── Helpers ─────────────────────────────────────────────────

function getTeam(id: string) {
  return IPL_TEAMS.find((t) => t.team_id === id);
}
function getTextColor(hex: string) {
  return hex === "#A9E8FD" || hex === "#FCBE07" ? "#1e293b" : "#ffffff";
}
function ballsToNotation(balls: number): string {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

// ─── Types ────────────────────────────────────────────────────

type InflectionPoint = {
  value: number;
  changes: { teamId: string; from: number; to: number }[];
};

// ─── Sub-components ───────────────────────────────────────────

function StepBadge({ n, done }: { n: number; done?: boolean }) {
  return (
    <span
      className={`w-6 h-6 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0 ${
        done ? "bg-green-500" : "bg-blue-900"
      }`}
    >
      {done ? "✓" : n}
    </span>
  );
}

function FixtureQuickCard({
  fixture,
  isSelected,
}: {
  fixture: Fixture;
  isSelected: boolean;
}) {
  const dateLabel = new Date(fixture.match_date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    weekday: "short",
  });
  const timeLabel = (() => {
    const d = new Date(fixture.match_date);
    const hasTime = fixture.match_date.includes("T") && d.getUTCHours() !== 0;
    if (!hasTime) return null;
    return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
  })();
  return (
    <div
      className={`flex items-center gap-3 p-3.5 border rounded-xl w-full ${
        isSelected ? "border-blue-300 bg-blue-50/60" : "bg-white border-slate-200"
      }`}
    >
      <TeamLogoCircle teamId={fixture.team_a_id} size="sm" />
      <div className="flex-1 min-w-0">
        <div className="font-bold text-slate-800 text-sm leading-tight">
          {fixture.team_a_id} vs {fixture.team_b_id}
        </div>
        <div className="text-[11px] text-slate-400 mt-0.5">
          {dateLabel}{timeLabel ? ` · ${timeLabel}` : ""}
          {fixture.venue ? ` · ${fixture.venue}` : ""}
        </div>
      </div>
      <TeamLogoCircle teamId={fixture.team_b_id} size="sm" />
    </div>
  );
}

function FixturePicker({
  fixtures,
  selectedId,
  onChange,
}: {
  fixtures: Fixture[];
  selectedId: string | null;
  onChange: (id: string) => void;
}) {
  if (fixtures.length <= 1) return null;
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 -mx-0.5 px-0.5" style={{ scrollbarWidth: "none" }}>
      {fixtures.map((f) => {
        const isSelected = f.fixture_id === selectedId || (!selectedId && f === fixtures[0]);
        const dateLabel = new Date(f.match_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
        return (
          <button
            key={f.fixture_id}
            onClick={() => onChange(f.fixture_id)}
            className={`shrink-0 flex flex-col items-center px-3 py-2 rounded-xl border-2 transition-all text-center ${
              isSelected
                ? "border-blue-500 bg-blue-50"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
            style={{ minWidth: "96px", maxWidth: "120px" }}
          >
            <span className={`text-[11px] font-black leading-tight ${isSelected ? "text-blue-700" : "text-slate-800"}`}>
              {f.team_a_id} vs {f.team_b_id}
            </span>
            <span className={`text-[10px] mt-0.5 font-medium ${isSelected ? "text-blue-500" : "text-slate-400"}`}>
              {dateLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function TeamWinChip({
  teamId,
  selected,
  onClick,
}: {
  teamId: string;
  selected: boolean;
  onClick: () => void;
}) {
  const team = getTeam(teamId);
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 p-4 rounded-xl border-2 font-semibold text-sm transition-all flex-1 bg-white ${
        selected ? "shadow-sm" : "border-slate-200 hover:border-slate-300"
      }`}
      style={selected && team ? { borderColor: team.color_hex, backgroundColor: `${team.color_hex}10` } : {}}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black shrink-0 shadow-sm overflow-hidden"
        style={{ backgroundColor: team?.color_hex ?? "#94a3b8" }}
      >
        {team?.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={team.logo_url}
            alt={teamId}
            className="w-full h-full object-contain p-0.5"
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement;
              img.style.display = "none";
              const sib = img.nextElementSibling as HTMLElement | null;
              if (sib) sib.removeAttribute("hidden");
            }}
          />
        ) : null}
        <span hidden={!!team?.logo_url} style={{ color: team ? getTextColor(team.color_hex) : "#fff" }}>
          {teamId.slice(0, 2)}
        </span>
      </div>
      <div className="flex-1 text-left">
        <div className="font-black text-slate-800">{team?.short_name ?? teamId} wins</div>
        <div className="text-[11px] font-normal mt-0.5 text-slate-400">
          {team?.name ?? teamId}
        </div>
      </div>
      {selected && <span className="text-base shrink-0" style={{ color: team?.color_hex }}>✓</span>}
    </button>
  );
}

// ─── Outcome panel ─────────────────────────────────────────────

function PlayoffChangesInline({
  standings,
  currentRankMap,
}: {
  standings: RankedTeam[];
  currentRankMap: Record<string, number>;
}) {
  const changes = standings.filter((t) => {
    const prev = currentRankMap[t.team_id] ?? 99;
    return prev !== t.rank && (prev <= 4 || t.rank <= 4);
  });
  if (!changes.length)
    return <p className="text-xs text-slate-400 italic">No position changes</p>;
  return (
    <div className="space-y-1.5">
      {changes.map((t) => {
        const from = currentRankMap[t.team_id] ?? 99;
        const to = t.rank;
        const team = getTeam(t.team_id);
        const entersPlayoffs = from > 4 && to <= 4;
        const dropsOut = from <= 4 && to > 4;
        return (
          <div key={t.team_id} className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black shrink-0"
              style={{ backgroundColor: team?.color_hex ?? "#94a3b8", color: team ? getTextColor(team.color_hex) : "#fff" }}
            >
              {t.team_id.slice(0, 2)}
            </div>
            <span className="text-xs font-semibold text-slate-700">{t.team_id}</span>
            <span className="text-slate-400 text-xs">#{from}→#{to}</span>
            {entersPlayoffs && (
              <span className="ml-auto text-[11px] font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                Enters ✓
              </span>
            )}
            {dropsOut && (
              <span className="ml-auto text-[11px] font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                Drops ✗
              </span>
            )}
            {!entersPlayoffs && !dropsOut && (
              <span
                className={`ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  to < from ? "text-green-600 bg-green-50" : "text-red-500 bg-red-50"
                }`}
              >
                {to < from ? `▲${from - to}` : `▼${to - from}`}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface OutcomePanelProps {
  mode: "defending" | "chasing";
  winnerId: string;
  loserId: string;
  standings: RankedTeam[];
  currentRankMap: Record<string, number>;
  baseNRRMap: Record<string, number>;
  sliderValue: number;
  onSliderChange: (v: number) => void;
  sliderMin: number;
  sliderMax: number;
  inflectionPoints: InflectionPoint[];
  threshold: number | null;
  targetRank: number | null;
  targetAchievable: boolean;
  breakevenValue: number | null;
  isAboveBreakeven: boolean;
}

function OutcomePanel({
  mode,
  winnerId,
  loserId,
  standings,
  currentRankMap,
  baseNRRMap,
  sliderValue,
  onSliderChange,
  sliderMin,
  sliderMax,
  inflectionPoints,
  threshold,
  targetRank,
  targetAchievable,
  breakevenValue,
  isAboveBreakeven,
}: OutcomePanelProps) {
  const [expanded, setExpanded] = useState(false);
  const team = getTeam(winnerId);
  const teamColor = team?.color_hex ?? "#3b82f6";

  const winnerRow = standings.find((t) => t.team_id === winnerId);
  const nrrDelta = winnerRow ? winnerRow.nrr - (baseNRRMap[winnerId] ?? 0) : 0;
  const rankAfter = winnerRow?.rank ?? 99;
  const rankBefore = currentRankMap[winnerId] ?? 99;
  const rankChange = rankBefore - rankAfter;

  const isDefending = mode === "defending";
  const modeIcon = isDefending ? "🏏" : "🎯";
  const modeLabel = isDefending ? "Bats first" : "Chases";
  const sliderUnit = isDefending ? "runs" : "ov";

  const displayValue = isDefending ? `${sliderValue}` : ballsToNotation(sliderValue);
  const thresholdDisplay = threshold !== null
    ? (isDefending ? `${threshold}+ runs` : `≤ ${ballsToNotation(threshold)} ov`)
    : null;

  const shownPoints: InflectionPoint[] = targetRank !== null && threshold !== null
    ? [{ value: threshold, changes: [] }]
    : inflectionPoints;

  const winnerShortName = getTeam(winnerId)?.short_name ?? winnerId;
  const rankSummary = rankChange > 0
    ? `${winnerShortName} moves up to #${rankAfter}`
    : rankChange < 0
    ? `${winnerShortName} drops to #${rankAfter}`
    : `${winnerShortName} stays at #${rankAfter}`;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      {/* Mode header strip */}
      <div className="px-4 pt-3.5 pb-3 border-b border-slate-100" style={{ background: `linear-gradient(135deg, ${teamColor}18 0%, ${teamColor}06 100%)` }}>
        {/* Scenario type label */}
        <div className="flex items-center gap-1.5 mb-2">
          <span className="text-sm">{modeIcon}</span>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {isDefending ? "Bats first & defends" : "Chases successfully"}
          </span>
        </div>
        {/* Fan-first headline: rank outcome */}
        <div className="font-black text-lg leading-tight text-slate-900">
          {rankSummary}
        </div>
        {rankChange !== 0 && (
          <div className="text-[11px] mt-1 font-semibold" style={{ color: teamColor }}>
            {rankChange > 0 ? `Moves up ${rankChange} spot${rankChange > 1 ? "s" : ""}` : `Drops ${Math.abs(rankChange)} spot${Math.abs(rankChange) > 1 ? "s" : ""}`}
          </div>
        )}
      </div>

      {/* Threshold highlight (when targetRank set) */}
      {targetRank !== null && (
        <div className="px-4 pt-3 pb-1">
          {!targetAchievable ? (
            <div className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 bg-red-50 border border-red-200">
              <span className="text-sm">🚫</span>
              <div>
                <div className="text-xs font-bold text-red-700">Not achievable</div>
                <div className="text-[11px] text-red-500">Can&apos;t reach #{targetRank} even with max margin</div>
              </div>
            </div>
          ) : threshold !== null ? (
            <div
              className="rounded-xl px-3.5 py-2.5 border"
              style={{ backgroundColor: `${teamColor}18`, borderColor: `${teamColor}40` }}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider mb-0.5" style={{ color: teamColor, opacity: 0.7 }}>
                To reach #{targetRank}
              </div>
              <div className="font-black text-xl leading-none" style={{ color: teamColor }}>
                {isDefending ? `Win by ${threshold}+ runs` : `Chase in ≤ ${ballsToNotation(threshold)} ov`}
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Slider + NRR delta */}
      <div className="px-4 py-3 border-b border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
              {isDefending ? "Winning by" : "Chase time"}
            </div>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="font-black text-2xl text-slate-900 tabular-nums">{displayValue}</span>
              <span className="text-sm text-slate-500 font-semibold">{sliderUnit}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">NRR impact</div>
            <div
              className={`font-black text-base tabular-nums flex items-center justify-end gap-1 ${
                nrrDelta > 0 ? "text-green-600" : nrrDelta < 0 ? "text-red-500" : "text-slate-400"
              }`}
            >
              {nrrDelta > 0 ? "↑ goes up" : nrrDelta < 0 ? "↓ drops" : "unchanged"}
            </div>
            <div className="text-[10px] text-slate-400 tabular-nums mt-0.5">
              {nrrDelta > 0 ? "+" : ""}{nrrDelta.toFixed(3)}
            </div>
          </div>
        </div>

        <input
          type="range"
          min={sliderMin}
          max={sliderMax}
          value={sliderValue}
          onChange={(e) => onSliderChange(Number(e.target.value))}
          className="w-full cursor-pointer"
          style={{ accentColor: teamColor }}
        />

        {/* Inflection / threshold chips */}
        {shownPoints.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {shownPoints.map((ip) => {
              const p = ip.value;
              const label = isDefending ? `${p} runs` : `${ballsToNotation(p)} ov`;
              const isTarget = p === threshold && targetRank !== null;
              const active = isDefending ? sliderValue >= p : sliderValue <= p;

              const winnerChange = ip.changes.find((c) => c.teamId === winnerId);
              const loserChange = ip.changes.find((c) => c.teamId === loserId);

              return (
                <button
                  key={p}
                  onClick={() => onSliderChange(p)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-all ${
                    isTarget
                      ? "border-transparent text-white shadow-sm"
                      : active
                      ? "border-amber-300 bg-amber-50 text-amber-800"
                      : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                  }`}
                  style={isTarget ? { backgroundColor: teamColor } : {}}
                >
                  <span className="font-bold">
                    {isTarget ? `${isDefending ? "≥" : "≤"} ${label} → #${targetRank}` : label}
                  </span>
                  {!isTarget && winnerChange && (
                    <span className={`flex items-center gap-0.5 font-bold ${winnerChange.to < winnerChange.from ? "text-green-600" : "text-red-500"}`}>
                      <span className="text-[9px]" style={{ color: getTeam(winnerId)?.color_hex }}>{winnerId.slice(0, 2)}</span>
                      {winnerChange.to < winnerChange.from ? "↑" : "↓"}{Math.abs(winnerChange.from - winnerChange.to)}
                    </span>
                  )}
                  {!isTarget && loserChange && (
                    <span className={`flex items-center gap-0.5 font-bold ${loserChange.to < loserChange.from ? "text-green-600" : "text-red-500"}`}>
                      <span className="text-[9px]" style={{ color: getTeam(loserId)?.color_hex }}>{loserId.slice(0, 2)}</span>
                      {loserChange.to < loserChange.from ? "↑" : "↓"}{Math.abs(loserChange.from - loserChange.to)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Breakeven callout */}
        {breakevenValue !== null && (
          <div
            className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs border ${
              isAboveBreakeven
                ? "bg-green-50 border-green-200 text-green-700"
                : "bg-amber-50 border-amber-200 text-amber-700"
            }`}
          >
            <span className="mt-0.5 shrink-0">{isAboveBreakeven ? "✅" : "⚠️"}</span>
            <p>
              {isAboveBreakeven
                ? isDefending
                  ? `Winning by this margin boosts NRR — keep pushing for a bigger lead.`
                  : `Chasing at this pace boosts NRR — every ball saved counts.`
                : isDefending
                ? `Need to win by ${breakevenValue}+ runs to actually boost NRR. A narrow win still counts — but NRR won't move.`
                : `Need to chase in ≤ ${ballsToNotation(breakevenValue)} overs to boost NRR. A slower chase still wins — but NRR won't improve.`}
            </p>
          </div>
        )}
      </div>

      {/* Table impact */}
      <div className="px-4 py-3 border-b border-slate-100">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-2">📊 Table impact</p>
        <PlayoffChangesInline standings={standings} currentRankMap={currentRankMap} />
      </div>

      {/* Full standings toggle */}
      <div>
        <button
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-colors"
        >
          <span>Full projected standings</span>
          <svg
            className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`}
            viewBox="0 0 16 16" fill="none"
          >
            <path d="M4.5 6L8 9.5 11.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        {expanded && (
          <div className="border-t border-slate-100">
            <table className="min-w-full text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-[10px] uppercase tracking-wider border-b border-slate-100">
                  <th className="px-3 py-2 text-center w-8">#</th>
                  <th className="px-3 py-2 text-left">Team</th>
                  <th className="px-3 py-2 text-center">Pts</th>
                  <th className="px-3 py-2 text-center">NRR</th>
                  <th className="px-3 py-2 text-center">Chg</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((t, idx) => {
                  const prevRank = currentRankMap[t.team_id] ?? 99;
                  const rankDelta = prevRank - t.rank;
                  const meta = getTeam(t.team_id);
                  const inPlayoffs = t.rank <= 4;
                  const nrrD = t.nrr - (baseNRRMap[t.team_id] ?? 0);
                  const isWinner = t.team_id === winnerId;
                  return (
                    <tr
                      key={t.team_id}
                      className={`border-b border-slate-100 ${isWinner ? "bg-blue-50" : idx % 2 === 1 ? "bg-slate-50/40" : ""}`}
                    >
                      <td className="px-3 py-2 text-center">
                        <span
                          className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold"
                          style={
                            inPlayoffs
                              ? { backgroundColor: meta?.color_hex ?? "#3b82f6", color: getTextColor(meta?.color_hex ?? "#3b82f6") }
                              : { backgroundColor: "#f1f5f9", color: "#94a3b8" }
                          }
                        >
                          {t.rank}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1.5">
                          <div
                            className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black shrink-0"
                            style={{ backgroundColor: meta?.color_hex ?? "#94a3b8", color: meta ? getTextColor(meta.color_hex) : "#fff" }}
                          >
                            {t.team_id.slice(0, 2)}
                          </div>
                          <span className={`font-bold text-xs ${isWinner ? "text-blue-700" : "text-slate-800"}`}>
                            {t.team_id}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className="font-black text-sm text-slate-900">{t.points}</span>
                      </td>
                      <td className="px-3 py-2 text-center">
                        <span className={`font-mono text-[11px] font-bold ${t.nrr >= 0 ? "text-green-600" : "text-red-500"}`}>
                          {t.nrr >= 0 ? "+" : ""}{t.nrr.toFixed(3)}
                        </span>
                        {isWinner && Math.abs(nrrD) > 0.0001 && (
                          <div className={`text-[9px] font-bold ${nrrD > 0 ? "text-green-500" : "text-red-400"}`}>
                            {nrrD > 0 ? "▲" : "▼"}{Math.abs(nrrD).toFixed(3)}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2 text-center">
                        {rankDelta !== 0 ? (
                          <span className={`text-[10px] font-bold ${rankDelta > 0 ? "text-green-600" : "text-red-500"}`}>
                            {rankDelta > 0 ? "▲" : "▼"}{Math.abs(rankDelta)}
                          </span>
                        ) : (
                          <span className="text-slate-300 text-xs">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────

function CalculatorPageContent() {
  const searchParams = useSearchParams();
  const { data: standings } = useStandings();
  const { data: fixtures } = useFixtures();

  const [winnerSide, setWinnerSide] = useState<"a" | "b" | "">("") ;
  const [targetRank, setTargetRank] = useState<number | null>(null);
  const [defRuns, setDefRuns] = useState(30);
  const [chaseBalls, setChaseBalls] = useState(90);
  const [showShare, setShowShare] = useState(false);

  const upcomingFixtures = fixtures?.filter((f) => f.status === "scheduled") ?? [];

  // Initialise from ?fixture= URL param
  const paramFixtureId = searchParams.get("fixture");
  const [selectedFixtureId, setSelectedFixtureId] = useState<string | null>(paramFixtureId);

  // If we got a param after fixtures loaded, validate it
  useEffect(() => {
    if (paramFixtureId && upcomingFixtures.some((f) => f.fixture_id === paramFixtureId)) {
      setSelectedFixtureId(paramFixtureId);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramFixtureId, fixtures]);

  const selectedFixtureObj = useMemo(() => {
    if (selectedFixtureId) {
      const found = upcomingFixtures.find((f) => f.fixture_id === selectedFixtureId);
      if (found) return found;
    }
    return upcomingFixtures[0] ?? undefined;
  }, [upcomingFixtures, selectedFixtureId]);

  const isNextMatch =
    !upcomingFixtures.length ||
    selectedFixtureObj?.fixture_id === upcomingFixtures[0]?.fixture_id;

  function handleFixtureChange(id: string) {
    setSelectedFixtureId(id);
    setWinnerSide("");
    setTargetRank(null);
    setDefRuns(30);
    setChaseBalls(90);
  }

  const winnerId =
    winnerSide === "a" ? selectedFixtureObj?.team_a_id ?? "" : selectedFixtureObj?.team_b_id ?? "";
  const loserId =
    winnerSide === "a" ? selectedFixtureObj?.team_b_id ?? "" : selectedFixtureObj?.team_a_id ?? "";

  const engineStandings: TeamStanding[] = useMemo(
    () =>
      standings?.map((s) => ({
        team_id: s.team_id,
        points: s.points,
        runs_scored_total: s.runs_scored_total,
        overs_faced_total: s.overs_faced_total,
        runs_conceded_total: s.runs_conceded_total,
        overs_bowled_total: s.overs_bowled_total,
        nrr: s.nrr,
      })) ?? [],
    [standings]
  );

  const currentRankMap: Record<string, number> = useMemo(
    () =>
      standings?.reduce(
        (acc, s) => { acc[s.team_id] = s.rank ?? 99; return acc; },
        {} as Record<string, number>
      ) ?? {},
    [standings]
  );

  const baseNRRMap: Record<string, number> = useMemo(
    () =>
      engineStandings.reduce(
        (acc, s) => { acc[s.team_id] = computeNRR(s); return acc; },
        {} as Record<string, number>
      ),
    [engineStandings]
  );

  const ready = !!(selectedFixtureObj && winnerSide);

  // ── Full inflection bands ────────────────────────────────────
  const defBands: InflectionBand[] = useMemo(() => {
    if (!ready || !engineStandings.length) return [];
    return computeInflectionBands(engineStandings, winnerId, loserId, "runs");
  }, [engineStandings, winnerId, loserId, ready]);

  const chaseBands: ChasingBand[] = useMemo(() => {
    if (!ready || !engineStandings.length) return [];
    return computeChasingInflectionBands(engineStandings, winnerId, loserId);
  }, [engineStandings, winnerId, loserId, ready]);

  // ── Inflection point markers ─────────────────────────────────
  const defInflectionPoints = useMemo((): InflectionPoint[] =>
    defBands.slice(1).map((b, i) => {
      const prevSnap = defBands[i].standings_snapshot;
      const curSnap = b.standings_snapshot;
      const changes = curSnap
        .filter((t) => {
          const prev = prevSnap.find((p) => p.team_id === t.team_id);
          return prev && prev.rank !== t.rank;
        })
        .map((t) => ({
          teamId: t.team_id,
          from: prevSnap.find((p) => p.team_id === t.team_id)!.rank,
          to: t.rank,
        }));
      return { value: b.margin_min, changes };
    }),
    [defBands]
  );
  const chaseInflectionPoints = useMemo((): InflectionPoint[] =>
    chaseBands.slice(1).map((b, i) => {
      const prevSnap = chaseBands[i].standings_snapshot;
      const curSnap = b.standings_snapshot;
      const changes = curSnap
        .filter((t) => {
          const prev = prevSnap.find((p) => p.team_id === t.team_id);
          return prev && prev.rank !== t.rank;
        })
        .map((t) => ({
          teamId: t.team_id,
          from: prevSnap.find((p) => p.team_id === t.team_id)!.rank,
          to: t.rank,
        }));
      return { value: b.balls_min, changes };
    }),
    [chaseBands]
  );

  // ── Target rank thresholds ────────────────────────────────────
  const defThreshold: number | null = useMemo(() => {
    if (!targetRank || !defBands.length) return null;
    const band = defBands.find((b) => {
      const w = b.standings_snapshot.find((t) => t.team_id === winnerId);
      return w && w.rank <= targetRank;
    });
    return band?.margin_min ?? null;
  }, [defBands, targetRank, winnerId]);

  const chaseThreshold: number | null = useMemo(() => {
    if (!targetRank || !chaseBands.length) return null;
    let maxBalls: number | null = null;
    for (const band of chaseBands) {
      const w = band.standings_snapshot.find((t) => t.team_id === winnerId);
      if (w && w.rank <= targetRank) {
        const end = band.balls_max ?? 120;
        if (maxBalls === null || end > maxBalls) maxBalls = end;
      }
    }
    return maxBalls;
  }, [chaseBands, targetRank, winnerId]);

  // ── Jump sliders to threshold when target rank changes ───────
  useEffect(() => {
    if (defThreshold !== null) setDefRuns(defThreshold);
  }, [defThreshold]);
  useEffect(() => {
    if (chaseThreshold !== null) setChaseBalls(chaseThreshold);
  }, [chaseThreshold]);

  // ── Live standings at current sliders ────────────────────────
  const defStandings: RankedTeam[] = useMemo(() => {
    if (!ready || !engineStandings.length) return [];
    return rankStandings(simulateMatch(engineStandings, winnerId, loserId, "runs", defRuns));
  }, [engineStandings, winnerId, loserId, defRuns, ready]);

  const chaseStandings: RankedTeam[] = useMemo(() => {
    if (!ready || !engineStandings.length) return [];
    return rankStandings(simulateChasingWin(engineStandings, winnerId, loserId, chaseBalls / 6));
  }, [engineStandings, winnerId, loserId, chaseBalls, ready]);

  // ── Breakeven values ─────────────────────────────────────────
  const defBreakeven = useMemo(() => {
    if (!ready || !engineStandings.length) return null;
    return findNRRBreakevenMargin(engineStandings, winnerId, loserId, "runs");
  }, [engineStandings, winnerId, loserId, ready]);

  const chaseBreakeven = useMemo(() => {
    if (!ready || !engineStandings.length) return null;
    return findChasingNRRBreakevenBalls(engineStandings, winnerId, loserId);
  }, [engineStandings, winnerId, loserId, ready]);

  const winnerShort = getTeam(winnerId)?.short_name ?? winnerId;
  const matchLabel = selectedFixtureObj
    ? `${selectedFixtureObj.team_a_id} vs ${selectedFixtureObj.team_b_id}`
    : "";

  const winnerCurrentRank = currentRankMap[winnerId] ?? null;

  // Best rank the winner can reach (any band, any margin) and worst rank with any win
  const { bestAchievableRank, worstAchievableRank } = useMemo(() => {
    if (!ready) return { bestAchievableRank: null, worstAchievableRank: null };
    let best = 99, worst = 0;
    for (const band of [...defBands, ...chaseBands]) {
      const w = band.standings_snapshot.find((t) => t.team_id === winnerId);
      if (w) {
        if (w.rank < best) best = w.rank;
        if (w.rank > worst) worst = w.rank;
      }
    }
    return {
      bestAchievableRank: best === 99 ? null : best,
      worstAchievableRank: worst === 0 ? null : worst,
    };
  }, [defBands, chaseBands, winnerId, ready]);

  // Only show ranks the winner can actually land on (between best and worst achievable)
  const rankChips = [1, 2, 3, 4, ...(worstAchievableRank && worstAchievableRank > 4 ? [worstAchievableRank] : [])]
    .filter((r) =>
      bestAchievableRank !== null && worstAchievableRank !== null
        ? r >= bestAchievableRank && r <= worstAchievableRank
        : true
    );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Match Impact</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            See how this result shifts NRR and the points table.
          </p>
        </div>
        {ready && (
          <button
            onClick={() => setShowShare(true)}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            Share
          </button>
        )}
      </div>

      {/* Fixture picker */}
      {upcomingFixtures.length > 1 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 space-y-2">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Select match</p>
          <FixturePicker
            fixtures={upcomingFixtures}
            selectedId={selectedFixtureObj?.fixture_id ?? null}
            onChange={handleFixtureChange}
          />
        </div>
      )}

      {/* Warning banner when non-next match selected */}
      {!isNextMatch && selectedFixtureObj && (
        <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <span className="shrink-0 mt-0.5">⚠️</span>
          <p className="text-xs text-amber-900 font-medium leading-relaxed">
            Matches before this one are not simulated — this analysis assumes the <strong>current points table</strong>.
          </p>
        </div>
      )}

      {/* Steps */}
      <div id="scenario-form" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-5">
        {/* Step 1: Match */}
        {selectedFixtureObj ? (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <StepBadge n={1} done />
              <span className="font-semibold text-slate-800 text-sm">Match</span>
            </div>
            <FixtureQuickCard fixture={selectedFixtureObj} isSelected />
          </div>
        ) : fixtures !== undefined && (
          <div className="py-6 text-center text-slate-400 text-sm">No upcoming matches scheduled.</div>
        )}

        {/* Step 2: Who wins? */}
        {selectedFixtureObj && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <StepBadge n={2} done={!!winnerSide} />
              <span className="font-semibold text-slate-800 text-sm">Who wins?</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <TeamWinChip
                teamId={selectedFixtureObj.team_a_id}
                selected={winnerSide === "a"}
                onClick={() => { setWinnerSide("a"); setTargetRank(null); setDefRuns(30); setChaseBalls(90); }}
              />
              <TeamWinChip
                teamId={selectedFixtureObj.team_b_id}
                selected={winnerSide === "b"}
                onClick={() => { setWinnerSide("b"); setTargetRank(null); setDefRuns(30); setChaseBalls(90); }}
              />
            </div>
          </div>
        )}

        {/* Step 3: Target rank */}
        {ready && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 bg-slate-200 text-slate-500">
                3
              </span>
              <span className="font-semibold text-slate-800 text-sm">Target rank</span>
              <span className="text-xs text-slate-400 ml-1">optional — filters to what&apos;s required</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {rankChips.map((r) => {
                const isActive = targetRank === r;
                const winnerColor = getTeam(winnerId)?.color_hex ?? "#3b82f6";
                return (
                  <button
                    key={r}
                    onClick={() => setTargetRank(isActive ? null : r)}
                    className="px-3.5 py-1.5 rounded-full text-sm font-bold border-2 transition-all"
                    style={
                      isActive
                        ? { backgroundColor: winnerColor, borderColor: winnerColor, color: getTextColor(winnerColor) }
                        : { backgroundColor: "white", borderColor: "#e2e8f0", color: "#64748b" }
                    }
                  >
                    #{r} {r <= 4 ? <span className="text-[10px] opacity-60">{r === 1 ? "🏆" : "🎯"}</span> : ""}
                  </button>
                );
              })}
              {targetRank !== null && (
                <button
                  onClick={() => setTargetRank(null)}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-200 text-slate-400 hover:border-slate-300 transition-all"
                >
                  Clear ×
                </button>
              )}
            </div>
            {targetRank !== null && (
              <p className="text-[11px] text-slate-400 mt-2">
                Sliders jump to the exact threshold needed for {winnerShort} to reach #{targetRank}.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Both scenario panels */}
      {ready && (
        <>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2">
                {targetRank !== null
                  ? `What ${winnerShort} needs for #${targetRank}`
                  : `If ${winnerShort} wins…`}
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>
            <p className="text-center text-[11px] text-slate-400">
              How they win changes NRR — a big win matters more than a narrow one
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* Defending */}
            <OutcomePanel
              mode="defending"
              winnerId={winnerId}
              loserId={loserId}
              standings={defStandings}
              currentRankMap={currentRankMap}
              baseNRRMap={baseNRRMap}
              sliderValue={defRuns}
              onSliderChange={setDefRuns}
              sliderMin={1}
              sliderMax={150}
              inflectionPoints={defInflectionPoints}
              threshold={defThreshold}
              targetRank={targetRank}
              targetAchievable={targetRank === null || defThreshold !== null}
              breakevenValue={defBreakeven}
              isAboveBreakeven={defRuns >= (defBreakeven ?? 0)}
            />

            {/* Chasing */}
            <OutcomePanel
              mode="chasing"
              winnerId={winnerId}
              loserId={loserId}
              standings={chaseStandings}
              currentRankMap={currentRankMap}
              baseNRRMap={baseNRRMap}
              sliderValue={chaseBalls}
              onSliderChange={setChaseBalls}
              sliderMin={6}
              sliderMax={120}
              inflectionPoints={chaseInflectionPoints}
              threshold={chaseThreshold}
              targetRank={targetRank}
              targetAchievable={targetRank === null || chaseThreshold !== null}
              breakevenValue={chaseBreakeven}
              isAboveBreakeven={chaseBalls <= (chaseBreakeven ?? 999)}
            />
          </div>
        </>
      )}

      {/* Empty state */}
      {!selectedFixtureObj && upcomingFixtures.length === 0 && fixtures !== undefined && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
          <div className="text-5xl mb-4">🏏</div>
          <h3 className="font-bold text-slate-800 text-lg mb-1">No upcoming matches</h3>
          <p className="text-slate-400 text-sm max-w-xs mx-auto">
            Calculator simulations will appear once matches are scheduled.
          </p>
        </div>
      )}

      {/* Share modal */}
      {showShare && ready && (
        <ScenarioShareModal
          matchLabel={matchLabel}
          winnerId={winnerId}
          loserId={loserId}
          targetRank={targetRank}
          defThreshold={defThreshold}
          defRuns={defRuns}
          defStandings={defStandings}
          chaseThreshold={chaseThreshold}
          chaseBalls={chaseBalls}
          chaseStandings={chaseStandings}
          currentRankMap={currentRankMap}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  );
}

export default function CalculatorPage() {
  return (
    <Suspense fallback={<div className="space-y-4"><div className="h-8 w-48 bg-slate-100 animate-pulse rounded-lg" /><div className="h-64 bg-slate-100 animate-pulse rounded-2xl" /></div>}>
      <CalculatorPageContent />
    </Suspense>
  );
}
