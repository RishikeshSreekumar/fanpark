"use client";
import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { useStandings } from "@/hooks/useStandings";
import { useFixtures } from "@/hooks/useFixtures";
import {
  applyMatchResult,
  rankStandings,
  computeNRR,
  TeamStanding,
  RankedTeam,
} from "@/lib/nrr-engine";
import { IPL_TEAMS } from "@/components/TeamSelector";
import { TeamLogoCircle } from "@/components/FixturesList";
import { Fixture } from "@/types";

// ─── Types ────────────────────────────────────────────────────

type WinType = "runs" | "wickets";

interface ScenarioResult {
  fixtureId: string;
  winnerId: string;
  loserId: string;
  winType: WinType;
  margin: number; // runs margin (runs) or balls remaining (wickets)
}

// ─── Helpers ──────────────────────────────────────────────────

function getTeam(id: string) {
  return IPL_TEAMS.find((t) => t.team_id === id);
}

function getTextColor(hex: string) {
  return hex === "#A9E8FD" || hex === "#FCBE07" ? "#1e293b" : "#ffffff";
}

/**
 * Apply a user-chosen scenario result to standings.
 * Runs win  : winner defended 160, loser all-out for (160 − margin), both batted 20 overs.
 * Wickets win: defender scored 150 in 20 overs; winner chased in (120 − margin) balls.
 */
function applyScenario(standings: TeamStanding[], r: ScenarioResult): TeamStanding[] {
  if (r.winType === "runs") {
    const wRuns = 160;
    const lRuns = Math.max(0, wRuns - r.margin);
    return applyMatchResult(standings, r.winnerId, r.loserId, "runs", wRuns, 20, false, lRuns, 20, true);
  }
  // wickets: balls remaining → balls used
  const ballsUsed = Math.max(6, 120 - r.margin);
  return applyMatchResult(
    standings, r.winnerId, r.loserId, "wickets",
    151, ballsUsed / 6, false,
    150, 20, false
  );
}

// ─── CompletedMatchRow ────────────────────────────────────────

function CompletedMatchRow({ fixture }: { fixture: Fixture }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 opacity-50 select-none">
      <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center shrink-0">
        <svg className="w-3 h-3 text-green-600" viewBox="0 0 16 16" fill="currentColor">
          <path d="M13.3 4.7a1 1 0 0 0-1.4-1.4L6 9.2 4.1 7.3a1 1 0 1 0-1.4 1.4l2.7 2.7a1 1 0 0 0 1.4 0l6.5-6.7z" />
        </svg>
      </div>
      <TeamLogoCircle teamId={fixture.team_a_id} size="sm" />
      <span className="text-xs font-semibold text-slate-600 flex-1 truncate">
        {fixture.team_a_id} vs {fixture.team_b_id}
      </span>
      <TeamLogoCircle teamId={fixture.team_b_id} size="sm" />
      <span className="text-[10px] text-slate-400 shrink-0">
        {new Date(fixture.match_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
      </span>
    </div>
  );
}

// ─── LockedMatchRow ───────────────────────────────────────────

function LockedMatchRow({ fixture }: { fixture: Fixture }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5 opacity-30 pointer-events-none select-none">
      <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
        <svg className="w-3 h-3 text-slate-400" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="7" width="10" height="7" rx="1.5" />
          <path d="M5 7V5a3 3 0 0 1 6 0v2" />
        </svg>
      </div>
      <TeamLogoCircle teamId={fixture.team_a_id} size="sm" />
      <span className="text-sm font-semibold text-slate-500 flex-1 truncate">
        {fixture.team_a_id} vs {fixture.team_b_id}
      </span>
      <TeamLogoCircle teamId={fixture.team_b_id} size="sm" />
      <span className="text-[11px] text-slate-400 shrink-0">
        {new Date(fixture.match_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", weekday: "short" })}
      </span>
    </div>
  );
}

// ─── ScenarioMatchCard ────────────────────────────────────────

interface CardProps {
  fixture: Fixture;
  index: number;
  isActive: boolean;
  result: ScenarioResult | undefined;
  onChange: (r: ScenarioResult) => void;
  expanded: boolean;
  onExpand: () => void;
  onCollapse: () => void;
}

function ScenarioMatchCard({ fixture, index, isActive, result, onChange, expanded, onExpand, onCollapse }: CardProps) {
  const [winner, setWinner] = useState<"a" | "b" | "">(
    result ? (result.winnerId === fixture.team_a_id ? "a" : "b") : ""
  );
  const [winType, setWinType] = useState<WinType>(result?.winType ?? "runs");
  const [margin, setMargin] = useState<number>(result?.margin ?? 20);

  const isFilled = !!winner;
  const winnerTeamId = winner ? (winner === "a" ? fixture.team_a_id : fixture.team_b_id) : null;
  const winnerColor = winner
    ? (getTeam(winner === "a" ? fixture.team_a_id : fixture.team_b_id)?.color_hex ?? "#3b82f6")
    : "#3b82f6";

  const emit = useCallback(
    (w: "a" | "b" | "", wt: WinType, m: number) => {
      if (!w) return;
      onChange({
        fixtureId: fixture.fixture_id,
        winnerId: w === "a" ? fixture.team_a_id : fixture.team_b_id,
        loserId: w === "a" ? fixture.team_b_id : fixture.team_a_id,
        winType: wt,
        margin: m,
      });
    },
    [fixture, onChange]
  );

  const dateLabel = new Date(fixture.match_date).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", weekday: "short",
  });

  const marginLabel = winType === "runs" ? `${margin} runs` : `${margin} balls`;

  // ── Collapsed summary row (when filled and not expanded) ──
  if (isFilled && !expanded) {
    return (
      <button
        onClick={onExpand}
        className="w-full text-left flex items-center gap-2 px-4 py-3 hover:bg-slate-50/80 transition-colors border-l-[3px] border-green-400"
      >
        <span className="w-5 h-5 rounded-full bg-green-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
          ✓
        </span>
        <TeamLogoCircle teamId={fixture.team_a_id} size="sm" />
        <span className="text-xs text-slate-400 shrink-0">vs</span>
        <TeamLogoCircle teamId={fixture.team_b_id} size="sm" />
        <div className="flex-1 min-w-0 flex items-center gap-1.5 ml-1">
          {winnerTeamId && (
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full shrink-0"
              style={{
                backgroundColor: getTeam(winnerTeamId)?.color_hex ?? "#3b82f6",
                color: getTextColor(getTeam(winnerTeamId)?.color_hex ?? "#3b82f6"),
              }}
            >
              {winnerTeamId}
            </span>
          )}
          <span className="text-[11px] text-slate-400 truncate">{marginLabel}</span>
        </div>
        <svg className="w-4 h-4 text-slate-300 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    );
  }

  // ── Expanded full card ──
  return (
    <div
      className={`px-4 py-4 space-y-4 transition-all ${
        isFilled
          ? "border-l-[3px] border-green-400 bg-green-50/20"
          : isActive
          ? "border-l-[3px] border-blue-500 bg-blue-50/30"
          : "border-l-[3px] border-slate-200"
      }`}
    >
      {/* Header — click to collapse if filled */}
      <div
        className={`flex items-center gap-2 min-w-0 ${isFilled ? "cursor-pointer" : ""}`}
        onClick={isFilled ? onCollapse : undefined}
      >
        <span
          className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
            isFilled ? "bg-green-500 text-white" : "bg-blue-600 text-white"
          }`}
        >
          {isFilled ? "✓" : index + 1}
        </span>
        <TeamLogoCircle teamId={fixture.team_a_id} size="sm" />
        <span className="text-sm font-bold text-slate-800 flex-1 truncate">
          {fixture.team_a_id} vs {fixture.team_b_id}
        </span>
        <TeamLogoCircle teamId={fixture.team_b_id} size="sm" />
        <span className="text-[11px] text-slate-400 shrink-0 ml-1">{dateLabel}</span>
        {isFilled && (
          <svg className="w-4 h-4 text-slate-400 shrink-0 rotate-180" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </div>

      {/* Who wins */}
      <div>
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-2">Who wins?</p>
        <div className="grid grid-cols-2 gap-2">
          {(["a", "b"] as const).map((side) => {
            const teamId = side === "a" ? fixture.team_a_id : fixture.team_b_id;
            const team = getTeam(teamId);
            const selected = winner === side;
            return (
              <button
                key={side}
                onClick={() => {
                  const newWt: WinType = "runs";
                  const newM = 20;
                  setWinner(side);
                  setWinType(newWt);
                  setMargin(newM);
                  emit(side, newWt, newM);
                }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 font-semibold text-sm transition-all"
                style={
                  selected && team
                    ? { backgroundColor: team.color_hex, borderColor: team.color_hex, color: getTextColor(team.color_hex) }
                    : { borderColor: "#e2e8f0", backgroundColor: "#f8fafc", color: "#64748b" }
                }
              >
                <TeamLogoCircle teamId={teamId} size="sm" />
                <span className="font-bold truncate text-left">{team?.short_name ?? teamId}</span>
                {selected && <span className="ml-auto text-base shrink-0">✓</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Win type + margin — only after winner picked */}
      {winner && (
        <>
          {/* Win type */}
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-2">How?</p>
            <div className="flex gap-2">
              {(["runs", "wickets"] as WinType[]).map((wt) => (
                <button
                  key={wt}
                  onClick={() => {
                    const newM = wt === "runs" ? 20 : 18;
                    setWinType(wt);
                    setMargin(newM);
                    emit(winner, wt, newM);
                  }}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold border-2 transition-all ${
                    winType === wt
                      ? "bg-slate-800 border-slate-800 text-white"
                      : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
                  }`}
                >
                  {wt === "runs" ? "🏏 By Runs" : "🎯 By Wickets"}
                </button>
              ))}
            </div>
          </div>

          {/* Margin slider */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                {winType === "runs" ? "Run margin" : "Balls remaining"}
              </p>
              <span className="tabular-nums">
                <span className="font-black text-xl text-slate-900">{margin}</span>
                <span className="text-xs font-semibold text-slate-500 ml-1">
                  {winType === "runs" ? "runs" : "balls"}
                </span>
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={winType === "runs" ? 100 : 60}
              value={margin}
              onChange={(e) => {
                const m = Number(e.target.value);
                setMargin(m);
                emit(winner, winType, m);
              }}
              className="w-full cursor-pointer"
              style={{ accentColor: winnerColor }}
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
              <span>{winType === "runs" ? "1 run" : "1 ball"}</span>
              <span>{winType === "runs" ? "100 runs" : "60 balls"}</span>
            </div>
            {winType === "wickets" && (
              <p className="text-[10px] text-slate-400 mt-1 italic">
                Chasing exact target · {margin} balls to spare = {Math.floor((120 - margin) / 6)}.{(120 - margin) % 6} overs used
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ─── ProjectedStandingsPanel ──────────────────────────────────

function ProjectedStandingsPanel({
  projected,
  baseMap,
  filledCount,
  totalScheduled,
}: {
  projected: RankedTeam[];
  baseMap: Record<string, { rank: number; nrr: number; points: number }>;
  filledCount: number;
  totalScheduled: number;
}) {
  const progress = totalScheduled > 0 ? (filledCount / totalScheduled) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Title + live badge */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-bold text-slate-800">Projected Table</p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {filledCount === 0
              ? "Select results to see projections"
              : `After ${filledCount} simulated match${filledCount > 1 ? "es" : ""}`}
          </p>
        </div>
        {filledCount > 0 && (
          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-1 rounded-full">
            Live
          </span>
        )}
      </div>

      {/* Progress bar */}
      {totalScheduled > 0 && (
        <div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
            <span>{filledCount} / {totalScheduled} matches simulated</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border border-slate-200 overflow-hidden">
        {/* Column headers */}
        <div className="grid grid-cols-[28px_1fr_36px_62px_32px] gap-1 px-3 py-2 bg-slate-50 border-b border-slate-100">
          {["#", "Team", "Pts", "NRR", "Chg"].map((h, i) => (
            <span key={h} className={`text-[10px] font-bold text-slate-400 uppercase ${i === 0 ? "text-center" : i < 2 ? "text-left" : "text-center"}`}>
              {h}
            </span>
          ))}
        </div>

        {projected.map((team, idx) => {
          const base = baseMap[team.team_id];
          const rankDelta = base ? base.rank - team.rank : 0; // positive = moved up
          const ptsDelta = base ? team.points - base.points : 0;
          const inPlayoffs = team.rank <= 4;
          const wasInPlayoffs = base ? base.rank <= 4 : false;
          const enters = !wasInPlayoffs && inPlayoffs;
          const drops = wasInPlayoffs && !inPlayoffs;
          const teamMeta = getTeam(team.team_id);

          return (
            <div key={team.team_id}>
              <div
                className={`grid grid-cols-[28px_1fr_36px_62px_32px] gap-1 items-center px-3 py-2.5 transition-colors ${
                  enters
                    ? "bg-green-50/60"
                    : drops
                    ? "bg-red-50/60"
                    : idx % 2 === 1
                    ? "bg-slate-50/50"
                    : "bg-white"
                }`}
              >
                {/* Rank */}
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mx-auto"
                  style={
                    inPlayoffs
                      ? { backgroundColor: teamMeta?.color_hex ?? "#3b82f6", color: getTextColor(teamMeta?.color_hex ?? "#3b82f6") }
                      : { backgroundColor: "#f1f5f9", color: "#94a3b8" }
                  }
                >
                  {team.rank}
                </span>

                {/* Team */}
                <div className="flex items-center gap-1.5 min-w-0">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black shrink-0 overflow-hidden"
                    style={{ backgroundColor: teamMeta?.color_hex ?? "#94a3b8" }}
                  >
                    {teamMeta?.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={teamMeta.logo_url} alt={team.team_id} className="w-full h-full object-contain p-0.5"
                        onError={(e) => { const img = e.currentTarget as HTMLImageElement; img.style.display = "none"; (img.nextElementSibling as HTMLElement | null)?.removeAttribute("hidden"); }}
                      />
                    ) : null}
                    <span hidden={!!teamMeta?.logo_url} style={{ color: getTextColor(teamMeta?.color_hex ?? "#94a3b8") }}>
                      {team.team_id.slice(0, 2)}
                    </span>
                  </div>
                  <span className={`text-xs font-bold truncate ${inPlayoffs ? "text-slate-800" : "text-slate-500"}`}>
                    {team.team_id}
                  </span>
                </div>

                {/* Points */}
                <div className="text-center">
                  <span className={`font-black text-sm tabular-nums block ${inPlayoffs ? "text-slate-900" : "text-slate-500"}`}>
                    {team.points}
                  </span>
                  {ptsDelta > 0 && (
                    <span className="text-[8px] font-bold text-green-600 block leading-none">+{ptsDelta}</span>
                  )}
                </div>

                {/* NRR */}
                <span className={`text-[10px] font-mono font-bold tabular-nums text-center block ${team.nrr >= 0 ? "text-green-600" : "text-red-500"}`}>
                  {team.nrr >= 0 ? "+" : ""}{team.nrr.toFixed(3)}
                </span>

                {/* Rank delta */}
                <div className="text-center">
                  {enters && (
                    <span className="text-[9px] font-bold text-green-700 bg-green-100 px-1 py-0.5 rounded block text-center leading-tight">
                      IN
                    </span>
                  )}
                  {drops && (
                    <span className="text-[9px] font-bold text-red-600 bg-red-100 px-1 py-0.5 rounded block text-center leading-tight">
                      OUT
                    </span>
                  )}
                  {!enters && !drops && rankDelta !== 0 && (
                    <span className={`text-[10px] font-bold ${rankDelta > 0 ? "text-green-600" : "text-red-500"}`}>
                      {rankDelta > 0 ? `▲${rankDelta}` : `▼${Math.abs(rankDelta)}`}
                    </span>
                  )}
                  {!enters && !drops && rankDelta === 0 && (
                    <span className="text-slate-300 text-xs">—</span>
                  )}
                </div>
              </div>

              {/* Playoff cutoff line after rank 4 */}
              {team.rank === 4 && (
                <div className="relative flex items-center px-3 py-0.5 bg-gradient-to-r from-orange-50 to-transparent">
                  <div className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-orange-400 to-transparent" />
                  <span className="relative z-10 bg-orange-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full ml-1 shadow-sm">
                    Top 4 cutoff
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-[10px] text-slate-400">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-green-100 inline-block" />
          Enters playoffs
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-red-100 inline-block" />
          Drops out
        </span>
        <span>Chg = rank change vs current</span>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────

export default function ScenarioBuilderPage() {
  const { data: standings } = useStandings();
  const { data: fixtures } = useFixtures();

  const [results, setResults] = useState<Record<string, ScenarioResult>>({});
  const [resetKey, setResetKey] = useState(0);
  const [showMobileStandings, setShowMobileStandings] = useState(false);
  const [expandedFixtureId, setExpandedFixtureId] = useState<string | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);

  const activeRef = useRef<HTMLDivElement>(null);
  const didScrollRef = useRef(false);

  // Sort all fixtures chronologically
  const sortedFixtures = useMemo(
    () => [...(fixtures ?? [])].sort((a, b) => new Date(a.match_date).getTime() - new Date(b.match_date).getTime()),
    [fixtures]
  );

  const completedFixtures = useMemo(
    () => sortedFixtures.filter((f) => f.status !== "scheduled"),
    [sortedFixtures]
  );

  const scheduledFixtures = useMemo(
    () => sortedFixtures.filter((f) => f.status === "scheduled"),
    [sortedFixtures]
  );

  // How many consecutive scheduled matches (from index 0) have been filled
  const consecutiveFilled = useMemo(() => {
    let n = 0;
    for (const f of scheduledFixtures) {
      if (results[f.fixture_id]) n++;
      else break;
    }
    return n;
  }, [scheduledFixtures, results]);

  // Convert DB standings to engine format
  const baseStandings: TeamStanding[] = useMemo(
    () =>
      (standings ?? []).map((s) => ({
        team_id: s.team_id,
        points: s.points,
        runs_scored_total: s.runs_scored_total,
        overs_faced_total: s.overs_faced_total,
        runs_conceded_total: s.runs_conceded_total,
        overs_bowled_total: s.overs_bowled_total,
        nrr: s.nrr,
      })),
    [standings]
  );

  // Apply all scenario results in sequence → projected standings
  const projectedStandings: RankedTeam[] = useMemo(() => {
    if (!baseStandings.length) return [];
    let cur = baseStandings;
    for (const f of scheduledFixtures) {
      const r = results[f.fixture_id];
      if (!r) break;
      cur = applyScenario(cur, r);
    }
    return rankStandings(cur);
  }, [baseStandings, scheduledFixtures, results]);

  // Baseline map for delta display — use computeNRR from totals so it matches the
  // projected standings (which also use computeNRR), preventing spurious NRR deltas
  // for teams uninvolved in the simulated matches.
  const baseMap = useMemo(() => {
    const baseById = Object.fromEntries(baseStandings.map((b) => [b.team_id, b]));
    return (standings ?? []).reduce(
      (acc, s) => {
        const base = baseById[s.team_id];
        acc[s.team_id] = {
          rank: s.rank ?? 99,
          nrr: base ? computeNRR(base) : s.nrr,
          points: s.points,
        };
        return acc;
      },
      {} as Record<string, { rank: number; nrr: number; points: number }>
    );
  }, [standings, baseStandings]);

  const handleResultChange = useCallback((r: ScenarioResult) => {
    setResults((prev) => ({ ...prev, [r.fixtureId]: r }));
  }, []);

  const handleReset = useCallback(() => {
    setResults({});
    setResetKey((k) => k + 1);
    didScrollRef.current = false;
    setShowMobileStandings(false);
    setExpandedFixtureId(scheduledFixtures[0]?.fixture_id ?? null);
  }, [scheduledFixtures]);

  // Auto-show mobile standings when first match is simulated
  useEffect(() => {
    if (consecutiveFilled === 1) {
      setShowMobileStandings(true);
    }
  }, [consecutiveFilled]);

  // Auto-expand the newly active (next unfilled) match and scroll to it
  useEffect(() => {
    const activeFixture = scheduledFixtures[consecutiveFilled];
    if (activeFixture) {
      setExpandedFixtureId(activeFixture.fixture_id);
      // Scroll the next active match into view after a short delay for render
      if (consecutiveFilled > 0) {
        setTimeout(() => {
          activeRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 150);
      }
    }
  }, [consecutiveFilled, scheduledFixtures]);

  // Mark scroll as done once fixtures load so we never auto-scroll on initial mount
  useEffect(() => {
    if (!fixtures) return;
    didScrollRef.current = true;
  }, [fixtures]);

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Scenario Builder</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Pick results match-by-match · table updates live on the right.
          </p>
        </div>
        {consecutiveFilled > 0 && (
          <button
            onClick={handleReset}
            className="text-xs font-semibold text-slate-500 hover:text-red-500 border border-slate-200 hover:border-red-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            Reset
          </button>
        )}
      </div>

      {/* Mobile standings toggle — hidden on desktop */}
      {standings && (
        <div className="lg:hidden mb-4">
          <button
            onClick={() => setShowMobileStandings((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-2xl border border-slate-200 shadow-sm"
          >
            <span className="font-semibold text-slate-700 text-sm">Projected Table</span>
            <div className="flex items-center gap-2">
              {consecutiveFilled > 0 && (
                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                  Live · {consecutiveFilled}
                </span>
              )}
              <svg
                className={`w-4 h-4 text-slate-400 transition-transform ${showMobileStandings ? "rotate-180" : ""}`}
                viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"
              >
                <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </button>
          {showMobileStandings && (
            <div className="mt-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
              <ProjectedStandingsPanel
                projected={projectedStandings}
                baseMap={baseMap}
                filledCount={consecutiveFilled}
                totalScheduled={scheduledFixtures.length}
              />
            </div>
          )}
        </div>
      )}

      {/* Split layout: fixtures left, standings right */}
      <div className="lg:grid lg:grid-cols-[1fr_380px] lg:gap-6 lg:items-start">

        {/* ── Left: fixture list ── */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-5 lg:mb-0">

          {/* Completed matches */}
          {completedFixtures.length > 0 && (
            <div>
              <button
                onClick={() => setShowCompleted((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-50 border-b border-slate-100 hover:bg-slate-100 transition-colors"
              >
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                  Completed · {completedFixtures.length} match{completedFixtures.length !== 1 ? "es" : ""}
                </span>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                  {showCompleted ? "Hide" : "Show"}
                  <svg
                    className={`w-3 h-3 transition-transform ${showCompleted ? "rotate-180" : ""}`}
                    viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"
                  >
                    <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
              {showCompleted && (
                <div className="divide-y divide-slate-100">
                  {completedFixtures.map((f) => (
                    <CompletedMatchRow key={f.fixture_id} fixture={f} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Upcoming matches */}
          {scheduledFixtures.length > 0 && (
            <div>
              <div className="px-4 py-2.5 bg-slate-50 border-y border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                  Upcoming · {scheduledFixtures.length} match{scheduledFixtures.length !== 1 ? "es" : ""}
                </span>
                {consecutiveFilled > 0 && (
                  <span className="text-[10px] font-semibold text-blue-500">
                    {consecutiveFilled}/{scheduledFixtures.length} simulated
                  </span>
                )}
              </div>
              {consecutiveFilled === 0 && (
                <div className="px-4 py-2 bg-blue-50/60 border-b border-blue-100 flex items-center gap-1.5">
                  <svg className="w-3 h-3 text-blue-400 shrink-0" viewBox="0 0 16 16" fill="currentColor">
                    <path fillRule="evenodd" d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM0 8a8 8 0 1116 0A8 8 0 010 8zm7 1V5h2v4H7zm0 2v2h2v-2H7z" clipRule="evenodd" />
                  </svg>
                  <span className="text-[11px] text-blue-600">
                    Pick a result for each match in order — the next one unlocks automatically
                  </span>
                </div>
              )}
              <div className="divide-y divide-slate-100">
                {scheduledFixtures.map((f, idx) => {
                  const isEnabled = idx <= consecutiveFilled;
                  const isActive = idx === consecutiveFilled;

                  if (!isEnabled) {
                    return (
                      <div key={f.fixture_id}>
                        <LockedMatchRow fixture={f} />
                      </div>
                    );
                  }

                  return (
                    <div
                      key={f.fixture_id}
                      ref={isActive && !results[f.fixture_id] ? activeRef : undefined}
                    >
                      <ScenarioMatchCard
                        key={`${f.fixture_id}-${resetKey}`}
                        fixture={f}
                        index={idx}
                        isActive={isActive}
                        result={results[f.fixture_id]}
                        onChange={handleResultChange}
                        expanded={expandedFixtureId === f.fixture_id}
                        onExpand={() => setExpandedFixtureId(f.fixture_id)}
                        onCollapse={() => setExpandedFixtureId(null)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Loading / empty states */}
          {!fixtures && (
            <div className="py-12 text-center text-slate-400 text-sm">
              <span className="text-2xl block mb-2">⏳</span>
              Loading matches…
            </div>
          )}
          {fixtures && scheduledFixtures.length === 0 && (
            <div className="py-12 text-center">
              <span className="text-4xl block mb-3">🏆</span>
              <p className="font-bold text-slate-700">Season complete</p>
              <p className="text-slate-400 text-sm mt-1">No upcoming matches to simulate</p>
            </div>
          )}
        </div>

        {/* ── Right: projected standings (sticky on desktop, hidden on mobile) ── */}
        <div className="hidden lg:block lg:sticky lg:top-[58px]">
          {standings ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
              <ProjectedStandingsPanel
                projected={projectedStandings}
                baseMap={baseMap}
                filledCount={consecutiveFilled}
                totalScheduled={scheduledFixtures.length}
              />
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center text-slate-400 text-sm">
              <span className="text-2xl block mb-2">⏳</span>
              Loading table…
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
