"use client";
import { useState, useMemo } from "react";
import { useStandings } from "@/hooks/useStandings";
import { useFixtures } from "@/hooks/useFixtures";
import {
  computeNRR,
  computeInflectionBands,
  computeChasingInflectionBands,
  rankStandings,
  applyMatchResult,
  simulateMatch,
  simulateChasingWin,
  findNRRBreakevenMargin,
  findChasingNRRBreakevenBalls,
  oversFromCricketNotation,
  TeamStanding,
  RankedTeam,
} from "@/lib/nrr-engine";
import { IPL_TEAMS } from "@/components/TeamSelector";
import { Fixture } from "@/types";

// ─── Types ────────────────────────────────────────────────────

type Scenario = "defending" | "chasing" | "tie";
type InputMode = "explore" | "exact";

// Auto-detected outcome from exact score entry
type ExactOutcome =
  | { kind: "error"; message: string }
  | { kind: "needs-overs" } // chaser winning but overs not yet entered
  | { kind: "defending-wins"; standings: RankedTeam[] }
  | { kind: "chasing-wins"; standings: RankedTeam[]; overs: number }
  | { kind: "tie"; standings: RankedTeam[] };

// ─── Helpers ─────────────────────────────────────────────────

function getTeam(id: string) {
  return IPL_TEAMS.find((t) => t.team_id === id);
}
function getTextColor(hex: string) {
  return hex === "#A9E8FD" || hex === "#FCBE07" ? "#1e293b" : "#ffffff";
}
function parseCricketOvers(val: string): number | null {
  const n = parseFloat(val);
  if (isNaN(n) || n < 0) return null;
  return oversFromCricketNotation(n);
}
/** Convert balls (6–117) to cricket notation string, e.g. 88 → "14.4" */
function ballsToNotation(balls: number): string {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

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
  onSelect,
}: {
  fixture: Fixture;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const teamA = getTeam(fixture.team_a_id);
  const teamB = getTeam(fixture.team_b_id);
  const dateLabel = new Date(fixture.match_date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
  return (
    <button
      onClick={onSelect}
      className={`flex items-center gap-3 p-3.5 border rounded-xl transition-all text-left w-full group ${
        isSelected
          ? "border-blue-400 bg-blue-50 shadow-sm"
          : "bg-white border-slate-200 hover:border-blue-300 hover:shadow-sm"
      }`}
    >
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black shadow-sm shrink-0"
        style={{ backgroundColor: teamA?.color_hex ?? "#94a3b8", color: teamA ? getTextColor(teamA.color_hex) : "#fff" }}
      >
        {fixture.team_a_id.slice(0, 2)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-slate-800 text-sm leading-tight">
          {fixture.team_a_id} vs {fixture.team_b_id}
        </div>
        <div className="text-[11px] text-slate-400 mt-0.5">{dateLabel}</div>
      </div>
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black shadow-sm shrink-0"
        style={{ backgroundColor: teamB?.color_hex ?? "#94a3b8", color: teamB ? getTextColor(teamB.color_hex) : "#fff" }}
      >
        {fixture.team_b_id.slice(0, 2)}
      </div>
      {isSelected ? (
        <span className="text-blue-500 text-sm font-bold">✓</span>
      ) : (
        <span className="text-slate-400 group-hover:text-blue-500 transition-colors text-sm">→</span>
      )}
    </button>
  );
}

function TeamChip({
  teamId,
  sublabel,
  selected,
  onClick,
}: {
  teamId: string;
  sublabel: string;
  selected: boolean;
  onClick: () => void;
}) {
  const team = getTeam(teamId);
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 p-3.5 rounded-xl border-2 font-semibold text-sm transition-all flex-1 ${
        selected ? "border-transparent shadow-md" : "border-slate-200 hover:border-slate-300 bg-slate-50"
      }`}
      style={selected && team ? { backgroundColor: team.color_hex, color: getTextColor(team.color_hex) } : {}}
    >
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black shrink-0 shadow-sm"
        style={
          selected && team
            ? { backgroundColor: "rgba(255,255,255,0.25)", color: getTextColor(team.color_hex) }
            : { backgroundColor: team?.color_hex ?? "#94a3b8", color: team ? getTextColor(team.color_hex) : "#fff" }
        }
      >
        {teamId.slice(0, 2)}
      </div>
      <div className="flex-1 text-left">
        <div>{team?.short_name ?? teamId}</div>
        <div className={`text-[11px] font-normal ${selected && team ? "opacity-70" : "text-slate-400"}`}>
          {sublabel}
        </div>
      </div>
      {selected && <span className="text-base">✓</span>}
    </button>
  );
}

// ─── Standings table ──────────────────────────────────────────

function StandingsTable({
  standings,
  highlightA,
  highlightB,
  currentRankMap,
  baseNRRMap,
}: {
  standings: RankedTeam[];
  highlightA: string;
  highlightB: string;
  currentRankMap: Record<string, number>;
  baseNRRMap: Record<string, number>;
}) {
  return (
    <table className="min-w-full text-sm">
      <thead>
        <tr className="bg-slate-50 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-100">
          <th className="px-4 py-3 text-center w-10 font-semibold">#</th>
          <th className="px-4 py-3 text-left font-semibold">Team</th>
          <th className="px-4 py-3 text-center font-bold text-slate-500">Pts</th>
          <th className="px-4 py-3 text-center font-semibold">NRR</th>
          <th className="px-4 py-3 text-center font-semibold hidden sm:table-cell">Rank Δ</th>
        </tr>
      </thead>
      <tbody>
        {standings.map((team, idx) => {
          const isMatch = team.team_id === highlightA || team.team_id === highlightB;
          const prevRank = currentRankMap[team.team_id] ?? 99;
          const rankChange = prevRank - team.rank;
          const teamMeta = getTeam(team.team_id);
          const inPlayoffs = team.rank <= 4;
          const nrrDelta = team.nrr - (baseNRRMap[team.team_id] ?? 0);
          return (
            <tr
              key={team.team_id}
              className={`border-b border-slate-100 ${
                isMatch ? "bg-blue-50" : idx % 2 === 1 ? "bg-slate-50/40" : ""
              }`}
            >
              <td className="px-4 py-3 text-center">
                <span
                  className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold"
                  style={
                    inPlayoffs
                      ? { backgroundColor: teamMeta?.color_hex ?? "#3b82f6", color: getTextColor(teamMeta?.color_hex ?? "#3b82f6") }
                      : { backgroundColor: "#f1f5f9", color: "#94a3b8" }
                  }
                >
                  {team.rank}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black shadow-sm shrink-0"
                    style={{ backgroundColor: teamMeta?.color_hex ?? "#94a3b8", color: teamMeta ? getTextColor(teamMeta.color_hex) : "#fff" }}
                  >
                    {team.team_id.slice(0, 2)}
                  </div>
                  <span className={`font-bold text-sm ${isMatch ? "text-blue-700" : "text-slate-800"}`}>
                    {team.team_id}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3 text-center">
                <span className="font-display font-black text-xl text-slate-900">{team.points}</span>
              </td>
              <td className="px-4 py-3 text-center">
                <div className="flex flex-col items-center gap-0.5">
                  <span className={`font-mono text-xs font-bold ${team.nrr >= 0 ? "text-green-600" : "text-red-500"}`}>
                    {team.nrr >= 0 ? "+" : ""}{team.nrr.toFixed(3)}
                  </span>
                  {isMatch && Math.abs(nrrDelta) > 0.0001 && (
                    <span className={`text-[10px] font-bold ${nrrDelta > 0 ? "text-green-500" : "text-red-400"}`}>
                      {nrrDelta > 0 ? "▲" : "▼"}{Math.abs(nrrDelta).toFixed(3)}
                    </span>
                  )}
                </div>
              </td>
              <td className="px-4 py-3 text-center hidden sm:table-cell">
                {rankChange !== 0 ? (
                  <span className={`inline-flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full ${rankChange > 0 ? "bg-green-50 text-green-600" : "bg-red-50 text-red-500"}`}>
                    {rankChange > 0 ? "▲" : "▼"}{Math.abs(rankChange)}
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
  );
}

// ─── Key playoff changes card ─────────────────────────────────

function PlayoffChangesCard({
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
  if (!changes.length) return null;
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-5 py-3 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100">
        <p className="text-sm font-bold text-amber-800">🔄 Playoff picture changes</p>
      </div>
      <div className="p-4 space-y-2.5">
        {changes.map((t) => {
          const from = currentRankMap[t.team_id] ?? 99;
          const to = t.rank;
          const team = getTeam(t.team_id);
          const entersPlayoffs = from > 4 && to <= 4;
          const dropsOut = from <= 4 && to > 4;
          return (
            <div key={t.team_id} className="flex items-center gap-3">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 shadow-sm"
                style={{ backgroundColor: team?.color_hex ?? "#94a3b8", color: team ? getTextColor(team.color_hex) : "#fff" }}
              >
                {t.team_id.slice(0, 2)}
              </div>
              <span className="font-bold text-slate-800 text-sm">{t.team_id}</span>
              <span className="text-slate-400 text-xs">#{from} → #{to}</span>
              {entersPlayoffs && (
                <span className="ml-auto text-xs font-bold text-green-700 bg-green-50 border border-green-200 px-2.5 py-0.5 rounded-full">
                  Enters playoffs ✓
                </span>
              )}
              {dropsOut && (
                <span className="ml-auto text-xs font-bold text-red-600 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
                  Drops out ✗
                </span>
              )}
              {!entersPlayoffs && !dropsOut && (
                <span className={`ml-auto text-xs font-bold px-2 py-0.5 rounded-full ${to < from ? "text-green-600 bg-green-50" : "text-red-500 bg-red-50"}`}>
                  {to < from ? `▲ ${from - to}` : `▼ ${to - from}`}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── NRR breakeven callout ────────────────────────────────────

function NRRCallout({
  aboveBreakeven,
  belowLabel,
  aboveLabel,
}: {
  aboveBreakeven: boolean;
  belowLabel: string;
  aboveLabel: string;
}) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-xs border ${
        aboveBreakeven ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"
      }`}
    >
      <span className="text-sm mt-0.5">{aboveBreakeven ? "✅" : "⚠️"}</span>
      <p className={aboveBreakeven ? "text-green-700" : "text-amber-700"}>
        {aboveBreakeven ? aboveLabel : belowLabel}
      </p>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────

export default function ScenarioPage() {
  const { data: standings } = useStandings();
  const { data: fixtures } = useFixtures();

  // Step 1
  const [selectedFixture, setSelectedFixture] = useState<string>("");
  // Step 2: "a" = team_a bats first, "b" = team_b bats first
  const [battingFirst, setBattingFirst] = useState<"a" | "b" | "">("");

  // Which explore-mode scenario tab is active
  const [scenario, setScenario] = useState<Scenario>("defending");
  // Mode toggle
  const [inputMode, setInputMode] = useState<InputMode>("explore");

  // Explore sliders
  const [runsMargin, setRunsMargin] = useState(30);
  // chaseBalls: 6=1 over … 117=19.5 overs; default 90 = 15.0 overs
  const [chaseBalls, setChaseBalls] = useState(90);

  // Exact score inputs
  const [defenderRunsInput, setDefenderRunsInput] = useState("");
  const [chaserRunsInput, setChaserRunsInput] = useState("");
  const [chaserOversInput, setChaserOversInput] = useState("");
  const [chaserAllout, setChaserAllout] = useState(false);

  // ── Derived ─────────────────────────────────────────────────
  const upcomingFixtures = fixtures?.filter((f) => f.status === "scheduled") ?? [];
  const selectedFixtureObj = fixtures?.find((f) => f.fixture_id === selectedFixture);

  const defenderTeamId =
    battingFirst === "a" ? selectedFixtureObj?.team_a_id ?? "" : selectedFixtureObj?.team_b_id ?? "";
  const chaserTeamId =
    battingFirst === "a" ? selectedFixtureObj?.team_b_id ?? "" : selectedFixtureObj?.team_a_id ?? "";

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
      standings?.reduce((acc, s) => { acc[s.team_id] = s.rank ?? 99; return acc; }, {} as Record<string, number>) ?? {},
    [standings]
  );

  const baseNRRMap: Record<string, number> = useMemo(
    () => engineStandings.reduce((acc, s) => { acc[s.team_id] = computeNRR(s); return acc; }, {} as Record<string, number>),
    [engineStandings]
  );

  const ready = !!(selectedFixtureObj && battingFirst);

  // ── Pre-compute inflection data ──────────────────────────────
  const defenseInflectionPoints = useMemo(() => {
    if (!ready || !engineStandings.length) return [];
    const bands = computeInflectionBands(engineStandings, defenderTeamId, chaserTeamId, "runs");
    return bands.slice(1).map((b) => b.margin_min);
  }, [engineStandings, defenderTeamId, chaserTeamId, ready]);

  const chasingInflectionBands = useMemo(() => {
    if (!ready || !engineStandings.length) return [];
    return computeChasingInflectionBands(engineStandings, chaserTeamId, defenderTeamId);
  }, [engineStandings, chaserTeamId, defenderTeamId, ready]);

  // Inflection points as balls values (slider snap targets)
  const chasingInflectionBalls = useMemo(
    () => chasingInflectionBands.slice(1).map((b) => b.balls_min),
    [chasingInflectionBands]
  );

  // NRR breakeven for defending scenario (min runs to improve)
  const defenseBreakevenRuns = useMemo(() => {
    if (!ready || !engineStandings.length) return null;
    return findNRRBreakevenMargin(engineStandings, defenderTeamId, chaserTeamId, "runs");
  }, [engineStandings, defenderTeamId, chaserTeamId, ready]);

  // NRR breakeven for chasing scenario (max balls to still improve NRR)
  const chasingBreakevenBalls = useMemo(() => {
    if (!ready || !engineStandings.length) return null;
    return findChasingNRRBreakevenBalls(engineStandings, chaserTeamId, defenderTeamId);
  }, [engineStandings, chaserTeamId, defenderTeamId, ready]);

  // ── Explore-mode live standings ──────────────────────────────
  const defenseStandings: RankedTeam[] = useMemo(() => {
    if (!ready || !engineStandings.length) return [];
    return rankStandings(
      simulateMatch(engineStandings, defenderTeamId, chaserTeamId, "runs", runsMargin)
    );
  }, [engineStandings, defenderTeamId, chaserTeamId, runsMargin, ready]);

  const chasingStandings: RankedTeam[] = useMemo(() => {
    if (!ready || !engineStandings.length) return [];
    return rankStandings(
      simulateChasingWin(engineStandings, chaserTeamId, defenderTeamId, chaseBalls / 6)
    );
  }, [engineStandings, chaserTeamId, defenderTeamId, chaseBalls, ready]);

  const tieStandings: RankedTeam[] = useMemo(
    () => (ready && engineStandings.length ? rankStandings(engineStandings) : []),
    [engineStandings, ready]
  );

  const exploreStandings =
    scenario === "defending" ? defenseStandings : scenario === "chasing" ? chasingStandings : tieStandings;

  // ── Exact-mode computation ───────────────────────────────────
  const exactOutcome: ExactOutcome | null = useMemo(() => {
    if (!ready || inputMode !== "exact") return null;
    const defR = parseInt(defenderRunsInput);
    const chaR = parseInt(chaserRunsInput);
    if (isNaN(defR) || isNaN(chaR) || defR < 0 || chaR < 0) return null;

    if (chaserAllout && chaR > defR) {
      return { kind: "error", message: "Invalid: an all-out team cannot exceed the target" };
    }

    if (chaR > defR) {
      // Chasing team wins — need their overs
      const overs = parseCricketOvers(chaserOversInput);
      if (overs === null || overs <= 0 || overs > 20) return { kind: "needs-overs" };
      // Validate: winning run scored before all-out (already guarded above)
      return {
        kind: "chasing-wins",
        overs,
        standings: rankStandings(
          applyMatchResult(engineStandings, chaserTeamId, defenderTeamId, "wickets",
            chaR, overs, false, defR, 20.0, false)
        ),
      };
    }

    if (chaR === defR) {
      return { kind: "tie", standings: rankStandings(engineStandings) };
    }

    // defR > chaR: defending team wins — both use 20.0 overs (Case 1 & 3 are identical)
    return {
      kind: "defending-wins",
      standings: rankStandings(
        applyMatchResult(engineStandings, defenderTeamId, chaserTeamId, "runs",
          defR, 20.0, false, chaR, 20.0, false)
      ),
    };
  }, [
    ready, inputMode, defenderRunsInput, chaserRunsInput, chaserOversInput,
    chaserAllout, engineStandings, defenderTeamId, chaserTeamId,
  ]);

  const exactStandings: RankedTeam[] | null =
    exactOutcome &&
    (exactOutcome.kind === "defending-wins" || exactOutcome.kind === "chasing-wins" || exactOutcome.kind === "tie")
      ? exactOutcome.standings
      : null;

  // Shown standings (explore or exact)
  const shownStandings = inputMode === "exact" ? exactStandings : exploreStandings;

  // ── Reset helpers ────────────────────────────────────────────
  const resetSelections = () => {
    setBattingFirst("");
    setRunsMargin(30);
    setChaseBalls(90);
    setDefenderRunsInput("");
    setChaserRunsInput("");
    setChaserOversInput("");
    setChaserAllout(false);
  };

  const handleSelectQuick = (fixtureId: string) => {
    setSelectedFixture(fixtureId);
    resetSelections();
    setTimeout(() => {
      document.getElementById("scenario-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  // ── Scenario tab label helpers ───────────────────────────────
  const defenderShort = getTeam(defenderTeamId)?.short_name ?? defenderTeamId;
  const chaserShort = getTeam(chaserTeamId)?.short_name ?? chaserTeamId;

  // ── Exact-mode outcome label ─────────────────────────────────
  const exactWinner =
    exactOutcome?.kind === "defending-wins" ? defenderTeamId
    : exactOutcome?.kind === "chasing-wins" ? chaserTeamId
    : null;

  const exactLoser =
    exactOutcome?.kind === "defending-wins" ? chaserTeamId
    : exactOutcome?.kind === "chasing-wins" ? defenderTeamId
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">What-If</h1>
        <p className="text-slate-500 text-sm mt-0.5">
          Simulate any match outcome. See the playoff picture change instantly.
        </p>
      </div>

      {/* Quick-start cards */}
      {!selectedFixture && upcomingFixtures.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 bg-slate-50">
            <p className="text-sm font-semibold text-slate-700">⚡ Quick start — pick a match</p>
          </div>
          <div className="p-4 grid sm:grid-cols-3 gap-2">
            {upcomingFixtures.slice(0, 3).map((f) => (
              <FixtureQuickCard
                key={f.fixture_id}
                fixture={f}
                isSelected={f.fixture_id === selectedFixture}
                onSelect={() => handleSelectQuick(f.fixture_id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* ─── Steps 1 & 2 ─── */}
      <div id="scenario-form" className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-5">

        {/* Step 1: Match */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <StepBadge n={1} done={!!selectedFixtureObj} />
            <span className="font-semibold text-slate-800 text-sm">Select a match</span>
          </div>
          <div className="relative">
            <select
              className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 bg-white appearance-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
              value={selectedFixture}
              onChange={(e) => {
                setSelectedFixture(e.target.value);
                resetSelections();
              }}
            >
              <option value="">Choose an upcoming match...</option>
              {upcomingFixtures.map((f) => (
                <option key={f.fixture_id} value={f.fixture_id}>
                  {f.team_a_id} vs {f.team_b_id} —{" "}
                  {new Date(f.match_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                <path d="M4.5 6L8 9.5 11.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* Step 2: Who bats first? */}
        {selectedFixtureObj && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <StepBadge n={2} done={!!battingFirst} />
              <span className="font-semibold text-slate-800 text-sm">Who bats first?</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <TeamChip
                teamId={selectedFixtureObj.team_a_id}
                sublabel="bats 1st"
                selected={battingFirst === "a"}
                onClick={() => { setBattingFirst("a"); setRunsMargin(30); setChaseBalls(90); }}
              />
              <TeamChip
                teamId={selectedFixtureObj.team_b_id}
                sublabel="bats 1st"
                selected={battingFirst === "b"}
                onClick={() => { setBattingFirst("b"); setRunsMargin(30); setChaseBalls(90); }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ─── Results: appear once match + batting order known ─── */}
      {ready && (
        <div className="space-y-4">
          {/* Mode toggle */}
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-600">Simulation mode:</p>
            <div className="flex bg-slate-100 rounded-xl p-1 gap-1">
              <button
                onClick={() => setInputMode("explore")}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  inputMode === "explore" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                📊 Explore range
              </button>
              <button
                onClick={() => setInputMode("exact")}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                  inputMode === "exact" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                🎯 Enter scores
              </button>
            </div>
          </div>

          {/* ══ EXPLORE MODE ══════════════════════════════════════ */}
          {inputMode === "explore" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              {/* Scenario tabs */}
              <div className="flex border-b border-slate-100">
                {(
                  [
                    { key: "defending", emoji: "🏏", label: `${defenderShort} wins`, sub: "defended target" },
                    { key: "chasing",   emoji: "🎯", label: `${chaserShort} wins`,   sub: "chased it down" },
                    { key: "tie",       emoji: "🤝", label: "Tie",                   sub: "NRR neutral" },
                  ] as const
                ).map(({ key, emoji, label, sub }) => (
                  <button
                    key={key}
                    onClick={() => setScenario(key)}
                    className={`flex-1 flex flex-col items-center py-3 px-2 text-xs font-semibold transition-colors border-b-2 ${
                      scenario === key
                        ? "border-blue-900 text-blue-900 bg-blue-50/60"
                        : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-base mb-0.5">{emoji}</span>
                    <span className="font-bold text-[12px] leading-tight">{label}</span>
                    <span className={`text-[10px] ${scenario === key ? "text-blue-400" : "text-slate-400"}`}>{sub}</span>
                  </button>
                ))}
              </div>

              <div className="p-5 space-y-4">
                {/* ── Defending tab ── */}
                {scenario === "defending" && (
                  <>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-700">Win margin</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {defenderShort} batted first and defended — drag to explore
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-3xl font-black text-blue-900">{runsMargin}</span>
                        <span className="text-sm font-semibold text-slate-500 ml-1">runs</span>
                      </div>
                    </div>
                    <div>
                      <input
                        type="range" min={1} max={150} value={runsMargin}
                        onChange={(e) => setRunsMargin(Number(e.target.value))}
                        className="w-full accent-blue-900 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 mt-1 px-0.5">
                        <span>1 run</span><span>75</span><span>150 runs</span>
                      </div>
                    </div>
                    {defenseInflectionPoints.length > 0 && (
                      <div>
                        <p className="text-[11px] text-slate-400 font-semibold mb-2 uppercase tracking-wide">
                          📌 Rankings change at:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {defenseInflectionPoints.map((p) => (
                            <button
                              key={p}
                              onClick={() => setRunsMargin(p)}
                              className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${
                                runsMargin >= p
                                  ? "bg-amber-100 border-amber-400 text-amber-800"
                                  : "bg-white border-slate-200 text-slate-500 hover:border-blue-300"
                              }`}
                            >
                              {p} runs
                            </button>
                          ))}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1.5">Tap to jump to that breakpoint</p>
                      </div>
                    )}
                    {defenseBreakevenRuns !== null && (
                      <NRRCallout
                        aboveBreakeven={runsMargin >= defenseBreakevenRuns}
                        belowLabel={`Win by ${defenseBreakevenRuns}+ runs for ${defenderShort} to actually improve NRR. At ${runsMargin} runs, NRR decreases despite the win.`}
                        aboveLabel={`${defenderShort}'s NRR improves at this margin (${runsMargin} ≥ breakeven of ${defenseBreakevenRuns}).`}
                      />
                    )}
                  </>
                )}

                {/* ── Chasing tab ── */}
                {scenario === "chasing" && (
                  <>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-sm font-semibold text-slate-700">Overs used to chase</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {chaserShort} chased the target — NRR depends on overs batted, not wickets
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-3xl font-black text-blue-900">{ballsToNotation(chaseBalls)}</span>
                        <span className="text-sm font-semibold text-slate-500 ml-1">ov</span>
                        <p className="text-[10px] text-slate-400">
                          {20 * 6 - chaseBalls} balls to spare
                        </p>
                      </div>
                    </div>
                    <div>
                      {/* Slider: 6=1 over (fast, great NRR) … 117=19.5 overs (slow, poor NRR) */}
                      <input
                        type="range" min={6} max={117} value={chaseBalls}
                        onChange={(e) => setChaseBalls(Number(e.target.value))}
                        className="w-full accent-blue-900 cursor-pointer"
                      />
                      <div className="flex justify-between text-[10px] text-slate-400 mt-1 px-0.5">
                        <span>1.0 ov ← dominant</span>
                        <span>slow → 19.5 ov</span>
                      </div>
                    </div>
                    {chasingInflectionBalls.length > 0 && (
                      <div>
                        <p className="text-[11px] text-slate-400 font-semibold mb-2 uppercase tracking-wide">
                          📌 Rankings change at:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {chasingInflectionBalls.map((p) => (
                            <button
                              key={p}
                              onClick={() => setChaseBalls(p)}
                              className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${
                                chaseBalls <= p
                                  ? "bg-amber-100 border-amber-400 text-amber-800"
                                  : "bg-white border-slate-200 text-slate-500 hover:border-blue-300"
                              }`}
                            >
                              {ballsToNotation(p)} ov
                            </button>
                          ))}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1.5">Tap to jump to that breakpoint</p>
                      </div>
                    )}
                    {chasingBreakevenBalls !== null && (
                      <NRRCallout
                        aboveBreakeven={chaseBalls <= chasingBreakevenBalls}
                        belowLabel={`Chase in ≤ ${ballsToNotation(chasingBreakevenBalls)} overs to improve ${chaserShort}'s NRR. Current pace (${ballsToNotation(chaseBalls)} ov) decreases NRR despite the win.`}
                        aboveLabel={`${chaserShort}'s NRR improves at this pace — chased in ${ballsToNotation(chaseBalls)} ov ≤ breakeven of ${ballsToNotation(chasingBreakevenBalls)} ov.`}
                      />
                    )}
                    <p className="text-[10px] text-slate-400">
                      Approximate simulation (baseline: 150 runs target). Use &quot;Enter scores&quot; for exact NRR.
                    </p>
                  </>
                )}

                {/* ── Tie tab ── */}
                {scenario === "tie" && (
                  <div className="space-y-2">
                    <div className="bg-slate-50 rounded-xl px-4 py-3 text-sm text-slate-600 space-y-1.5">
                      <p className="font-bold text-slate-800">NRR is unaffected by a tied match</p>
                      <p>
                        <span className="font-semibold">Rulebook §6:</span> If the match ties and goes to a Super
                        Over, only the regulation innings count for NRR. Super Over runs & overs are excluded entirely.
                        Both teams show a 0.000 NRR delta from this match.
                      </p>
                      <p className="text-slate-400 text-xs">
                        The Super Over result determines the winner&apos;s +2 pts — NRR remains unchanged.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══ EXACT SCORE MODE ══════════════════════════════════ */}
          {inputMode === "exact" && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
              <div>
                <p className="text-sm font-semibold text-slate-700">Enter match scores</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  The winner is determined automatically from the scores you enter.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Batting first */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black shrink-0"
                      style={{ backgroundColor: getTeam(defenderTeamId)?.color_hex ?? "#94a3b8", color: getTeam(defenderTeamId) ? getTextColor(getTeam(defenderTeamId)!.color_hex) : "#fff" }}
                    >
                      {defenderTeamId.slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{defenderTeamId}</p>
                      <p className="text-[10px] text-slate-400">batting 1st · 20.0 overs</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                      Runs scored
                    </label>
                    <input
                      type="number" min={0} max={350} placeholder="e.g. 180"
                      value={defenderRunsInput}
                      onChange={(e) => setDefenderRunsInput(e.target.value)}
                      className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  </div>
                  <div className="bg-slate-50 rounded-lg px-3 py-2 text-[11px] text-slate-500">
                    Overs for NRR: always <strong>20.0</strong>
                  </div>
                </div>

                {/* Chasing */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black shrink-0"
                      style={{ backgroundColor: getTeam(chaserTeamId)?.color_hex ?? "#94a3b8", color: getTeam(chaserTeamId) ? getTextColor(getTeam(chaserTeamId)!.color_hex) : "#fff" }}
                    >
                      {chaserTeamId.slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{chaserTeamId}</p>
                      <p className="text-[10px] text-slate-400">chasing</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                      Runs scored
                    </label>
                    <input
                      type="number" min={0} max={350} placeholder="e.g. 162"
                      value={chaserRunsInput}
                      onChange={(e) => setChaserRunsInput(e.target.value)}
                      className="mt-1 w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox" checked={chaserAllout}
                      onChange={(e) => setChaserAllout(e.target.checked)}
                      className="rounded accent-blue-900"
                    />
                    <span className="text-sm text-slate-700 font-medium">All-out (10 wickets)</span>
                  </label>
                  {chaserAllout && (
                    <div className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-2">
                      <span className="font-bold">Rule §3.3:</span> All-out teams use 20.0 overs for NRR
                      regardless of actual overs bowled.
                    </div>
                  )}
                </div>
              </div>

              {/* Overs input — shown only when chaser is winning */}
              {exactOutcome?.kind === "chasing-wins" || exactOutcome?.kind === "needs-overs" ? (
                <div className="border-t border-slate-100 pt-4">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">🎯</div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-800">
                        {chaserTeamId} wins — enter overs at winning delivery
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5 mb-2">
                        This is critical for NRR (fewer overs = much better NRR). Use cricket notation.
                      </p>
                      <input
                        type="text" placeholder="e.g. 16.3"
                        value={chaserOversInput}
                        onChange={(e) => setChaserOversInput(e.target.value)}
                        className="w-40 border border-blue-300 rounded-lg px-3 py-2 text-sm font-mono focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none"
                        autoFocus
                      />
                      <p className="text-[10px] text-slate-400 mt-1">
                        16.3 = 16 overs and 3 balls · {" "}
                        {chaserOversInput && parseCricketOvers(chaserOversInput) !== null
                          ? `= ${parseCricketOvers(chaserOversInput)?.toFixed(4)} decimal`
                          : "converts to decimal automatically"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Validation error */}
              {exactOutcome?.kind === "error" && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                  <span className="text-red-500 text-lg">⚠️</span>
                  <p className="text-sm font-semibold text-red-700">{exactOutcome.message}</p>
                </div>
              )}

              {/* Auto-detected outcome label */}
              {exactOutcome && exactOutcome.kind !== "error" && exactOutcome.kind !== "needs-overs" && (
                <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                  <span className="text-blue-500">
                    {exactOutcome.kind === "tie" ? "🤝" : exactOutcome.kind === "chasing-wins" ? "🎯" : "🏏"}
                  </span>
                  <p className="text-sm font-semibold text-blue-800">
                    {exactOutcome.kind === "tie" && "Tie — both teams' NRR unaffected"}
                    {exactOutcome.kind === "defending-wins" && `${defenderTeamId} wins by runs — both teams use 20.0 overs for NRR`}
                    {exactOutcome.kind === "chasing-wins" && `${chaserTeamId} wins — NRR calculated using ${chaserOversInput} overs`}
                  </p>
                </div>
              )}

              {/* NRR delta cards */}
              {exactStandings && exactOutcome?.kind !== "tie" && exactWinner && exactLoser && (
                <div className="grid grid-cols-2 gap-3">
                  {[exactWinner, exactLoser].map((tid) => {
                    const after = exactStandings.find((t) => t.team_id === tid);
                    if (!after) return null;
                    const delta = after.nrr - (baseNRRMap[tid] ?? 0);
                    return (
                      <div
                        key={tid}
                        className={`rounded-xl px-3.5 py-3 border ${delta > 0 ? "bg-green-50 border-green-200" : delta < 0 ? "bg-red-50 border-red-200" : "bg-slate-50 border-slate-200"}`}
                      >
                        <p className="text-xs font-bold text-slate-500">{tid}</p>
                        <p className={`text-sm font-black mt-0.5 ${delta > 0 ? "text-green-700" : delta < 0 ? "text-red-600" : "text-slate-600"}`}>
                          {after.nrr >= 0 ? "+" : ""}{after.nrr.toFixed(3)}
                          <span className="text-xs font-semibold ml-1 opacity-70">
                            ({delta > 0 ? "+" : ""}{delta.toFixed(3)})
                          </span>
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">new NRR</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Playoff changes ─────────────────────────────────── */}
          {shownStandings && shownStandings.length > 0 && (
            <PlayoffChangesCard standings={shownStandings} currentRankMap={currentRankMap} />
          )}

          {/* ── Full standings table ──────────────────────────── */}
          {shownStandings && shownStandings.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-100">
                <p className="text-sm font-semibold text-slate-700">
                  {inputMode === "explore" && scenario === "defending" &&
                    `Projected standings — if ${defenderShort} wins by ${runsMargin} runs`}
                  {inputMode === "explore" && scenario === "chasing" &&
                    `Projected standings — if ${chaserShort} chases in ${ballsToNotation(chaseBalls)} overs`}
                  {inputMode === "explore" && scenario === "tie" &&
                    "Projected standings — tied match (NRR neutral)"}
                  {inputMode === "exact" && exactStandings &&
                    exactOutcome?.kind === "defending-wins" &&
                    `Projected standings — ${defenderTeamId} wins by runs`}
                  {inputMode === "exact" && exactStandings &&
                    exactOutcome?.kind === "chasing-wins" &&
                    `Projected standings — ${chaserTeamId} wins in ${chaserOversInput} overs`}
                  {inputMode === "exact" && exactStandings &&
                    exactOutcome?.kind === "tie" && "Projected standings — tie"}
                  {inputMode === "exact" && !exactStandings && "Enter scores above to see projected standings"}
                </p>
              </div>
              <StandingsTable
                standings={shownStandings}
                highlightA={defenderTeamId}
                highlightB={chaserTeamId}
                currentRankMap={currentRankMap}
                baseNRRMap={baseNRRMap}
              />
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="w-3 h-3 rounded-sm bg-blue-100 inline-block" />
                  <span>Match teams highlighted</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="w-3 h-3 rounded-full bg-blue-900 inline-block" />
                  <span>Top 4 = playoffs</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <span className="font-bold text-[10px] text-green-500">▲▼</span>
                  <span>NRR delta for match teams</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!selectedFixture && upcomingFixtures.length === 0 && fixtures !== undefined && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center">
          <div className="text-5xl mb-4">🏏</div>
          <h3 className="font-bold text-slate-800 text-lg mb-1">No upcoming matches</h3>
          <p className="text-slate-400 text-sm max-w-xs mx-auto">
            What-If simulations will appear once matches are scheduled.
          </p>
        </div>
      )}
    </div>
  );
}
