"use client";
import { useState, useMemo, useEffect, useCallback } from "react";
import { useStandings } from "@/hooks/useStandings";
import { useFixtures } from "@/hooks/useFixtures";
import { rankStandings, TeamStanding, RankedTeam } from "@/lib/nrr-engine";
import {
  getQualificationStatus,
  getQualificationPath,
  autofillBestPath,
  QualificationResult,
  QualificationPath,
  Predictions,
} from "@/lib/playoff-engine";
import { IPL_TEAMS } from "@/components/TeamSelector";
import { TeamLogoCircle } from "@/components/FixturesList";
import { Fixture } from "@/types";

// ─── Helpers ──────────────────────────────────────────────────

function getTeam(id: string) {
  return IPL_TEAMS.find((t) => t.team_id === id);
}

function getTextColor(hex: string) {
  return hex === "#A9E8FD" || hex === "#FCBE07" ? "#1e293b" : "#ffffff";
}

// ─── Team Selector Strip ─────────────────────────────────────

function TeamStrip({
  selected,
  onSelect,
  orderedIds,
}: {
  selected: string | null;
  onSelect: (id: string) => void;
  orderedIds?: string[];
}) {
  const teams = orderedIds
    ? orderedIds.flatMap((id) => {
        const t = IPL_TEAMS.find((team) => team.team_id === id);
        return t ? [t] : [];
      })
    : IPL_TEAMS;

  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
      {teams.map((t) => {
        const active = t.team_id === selected;
        return (
          <button
            key={t.team_id}
            onClick={() => onSelect(t.team_id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 shrink-0 transition-all ${
              active
                ? "shadow-md scale-[1.02]"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
            style={
              active
                ? {
                    borderColor: t.color_hex,
                    backgroundColor: `${t.color_hex}15`,
                  }
                : undefined
            }
          >
            <TeamLogoCircle teamId={t.team_id} size="sm" />
            <span
              className={`text-xs font-bold ${
                active ? "text-slate-900" : "text-slate-500"
              }`}
            >
              {t.team_id}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Qualification Status Card ───────────────────────────────

function StatusCard({
  teamId,
  result,
}: {
  teamId: string;
  result: QualificationResult;
}) {
  const team = getTeam(teamId);
  const color = team?.color_hex ?? "#3b82f6";

  const config = {
    qualified: {
      bg: "bg-green-50",
      border: "border-green-200",
      icon: "🏆",
      title: "Qualified for Playoffs",
      subtitle: "Mathematically guaranteed a top-4 finish",
    },
    in_race: {
      bg: "bg-amber-50",
      border: "border-amber-200",
      icon: "🎯",
      title: "Can Qualify",
      subtitle: `Need to win at least ${result.minWinsNeeded} of ${result.remainingMatches} remaining`,
    },
    eliminated: {
      bg: "bg-slate-50",
      border: "border-slate-200",
      icon: "❌",
      title: "Mathematically Eliminated",
      subtitle: "Cannot finish in the top 4",
    },
  }[result.status];

  return (
    <div
      className={`rounded-2xl border-2 ${config.border} ${config.bg} p-4 sm:p-5`}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl">{config.icon}</span>
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold text-slate-900">{config.title}</h2>
          <p className="text-sm text-slate-500 mt-0.5">{config.subtitle}</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mt-4">
        <div className="text-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
            Current
          </p>
          <p className="text-2xl font-black text-slate-900 tabular-nums">
            #{result.currentRank}
          </p>
          <p className="text-xs text-slate-500">
            {result.currentPoints} pts
          </p>
        </div>
        <div className="text-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
            Max Possible
          </p>
          <p
            className="text-2xl font-black tabular-nums"
            style={{ color }}
          >
            {result.maxPoints}
          </p>
          <p className="text-xs text-slate-500">pts</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
            Remaining
          </p>
          <p className="text-2xl font-black text-slate-900 tabular-nums">
            {result.remainingMatches}
          </p>
          <p className="text-xs text-slate-500">matches</p>
        </div>
      </div>
    </div>
  );
}

// ─── Qualification Path Section ──────────────────────────────

function PathSection({
  teamId,
  path,
  onAutofill,
}: {
  teamId: string;
  path: QualificationPath;
  onAutofill: () => void;
}) {
  const team = getTeam(teamId);
  const color = team?.color_hex ?? "#3b82f6";
  const mustWinCount = path.ownMatches.filter((m) => m.mustWin).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-slate-800">Qualification Path</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Best-case scenario for {teamId}
          </p>
        </div>
        <button
          onClick={onAutofill}
          className="text-xs font-bold px-3 py-1.5 rounded-lg transition-all text-white shadow-sm hover:shadow-md"
          style={{ backgroundColor: color }}
        >
          Auto-fill path
        </button>
      </div>

      {/* Own matches */}
      <div>
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-2">
          Your matches
          {mustWinCount > 0 && (
            <span className="ml-2 text-red-500 normal-case">
              ({mustWinCount} must-win)
            </span>
          )}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {path.ownMatches.map((m) => {
            const opp = getTeam(m.opponent_id);
            return (
              <div
                key={m.fixture_id}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${
                  m.mustWin
                    ? "border-red-200 bg-red-50/50"
                    : "border-slate-200 bg-white"
                }`}
              >
                <TeamLogoCircle teamId={m.opponent_id} size="sm" />
                <span className="text-sm font-semibold text-slate-700 flex-1 truncate">
                  vs {opp?.short_name ?? m.opponent_id}
                </span>
                {m.mustWin ? (
                  <span className="text-[10px] font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                    Must win
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                    Win
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Key other results */}
      {path.favorableResults.length > 0 && (
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-2">
            Favorable other results
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {path.favorableResults.slice(0, 10).map((r) => (
              <div
                key={r.fixture_id}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100"
              >
                <TeamLogoCircle teamId={r.team_a_id} size="sm" />
                <span className="text-[11px] text-slate-400">vs</span>
                <TeamLogoCircle teamId={r.team_b_id} size="sm" />
                <span className="text-[11px] text-slate-400 mx-1">→</span>
                <span
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor:
                      getTeam(r.preferred_winner_id)?.color_hex ?? "#3b82f6",
                    color: getTextColor(
                      getTeam(r.preferred_winner_id)?.color_hex ?? "#3b82f6"
                    ),
                  }}
                >
                  {r.preferred_winner_id}
                </span>
              </div>
            ))}
            {path.favorableResults.length > 10 && (
              <p className="text-[10px] text-slate-400 px-3 py-1">
                +{path.favorableResults.length - 10} more matches
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Match Card (simplified: just pick a winner) ─────────────

function PlayoffMatchCard({
  fixture,
  winnerId,
  onChange,
  highlightTeamId,
}: {
  fixture: Fixture;
  winnerId: string | undefined;
  onChange: (fixtureId: string, winnerId: string) => void;
  highlightTeamId: string | null;
}) {
  const involves = highlightTeamId
    ? fixture.team_a_id === highlightTeamId ||
      fixture.team_b_id === highlightTeamId
    : false;

  const dateLabel = new Date(fixture.match_date).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", weekday: "short",
  });

  return (
    <div
      className={`rounded-xl border transition-all ${
        involves
          ? "border-blue-200 bg-blue-50/30"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="px-2 pt-1.5 text-center">
        <span className="text-[10px] text-slate-400">{dateLabel}</span>
      </div>
      <div className="flex items-center gap-1 px-2 pb-1.5">
      {(["a", "b"] as const).map((side) => {
        const teamId =
          side === "a" ? fixture.team_a_id : fixture.team_b_id;
        const team = getTeam(teamId);
        const selected = winnerId === teamId;

        return (
          <button
            key={side}
            onClick={() => onChange(fixture.fixture_id, teamId)}
            className={`flex-1 flex items-center gap-1.5 px-2 py-1.5 rounded-lg border-2 transition-all text-left ${
              selected
                ? "shadow-sm"
                : "border-transparent hover:border-slate-200"
            }`}
            style={
              selected
                ? {
                    borderColor: team?.color_hex ?? "#3b82f6",
                    backgroundColor: `${team?.color_hex ?? "#3b82f6"}12`,
                  }
                : undefined
            }
          >
            <TeamLogoCircle teamId={teamId} size="sm" />
            <span
              className={`text-xs font-bold truncate ${
                selected ? "text-slate-900" : "text-slate-500"
              }`}
            >
              {team?.short_name ?? teamId}
            </span>
            {selected && (
              <span className="ml-auto text-green-500 text-xs shrink-0">
                {"✓"}
              </span>
            )}
          </button>
        );
      })}
      </div>
    </div>
  );
}

// ─── Projected Standings Panel (adapted from scenario page) ──

function ProjectedStandingsPanel({
  projected,
  baseMap,
  filledCount,
  totalScheduled,
  highlightTeamId,
}: {
  projected: RankedTeam[];
  baseMap: Record<string, { rank: number; points: number }>;
  filledCount: number;
  totalScheduled: number;
  highlightTeamId: string | null;
}) {
  const progress =
    totalScheduled > 0 ? (filledCount / totalScheduled) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-bold text-slate-800">Projected Table</p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {filledCount === 0
              ? "Pick results to see projections"
              : `${filledCount} of ${totalScheduled} matches decided`}
          </p>
        </div>
        {filledCount > 0 && (
          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-1 rounded-full">
            Live
          </span>
        )}
      </div>

      {totalScheduled > 0 && (
        <div>
          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 overflow-hidden">
        <div className="grid grid-cols-[28px_1fr_36px_32px] gap-1 px-3 py-2 bg-slate-50 border-b border-slate-100">
          {["#", "Team", "Pts", ""].map((h, i) => (
            <span
              key={h || i}
              className={`text-[10px] font-bold text-slate-400 uppercase ${
                i === 0 ? "text-center" : i < 2 ? "text-left" : "text-center"
              }`}
            >
              {h}
            </span>
          ))}
        </div>

        {projected.map((team, idx) => {
          const base = baseMap[team.team_id];
          const rankDelta = base ? base.rank - team.rank : 0;
          const ptsDelta = base ? team.points - base.points : 0;
          const inPlayoffs = team.rank <= 4;
          const wasInPlayoffs = base ? base.rank <= 4 : false;
          const enters = !wasInPlayoffs && inPlayoffs;
          const drops = wasInPlayoffs && !inPlayoffs;
          const teamMeta = getTeam(team.team_id);
          const isHighlighted = team.team_id === highlightTeamId;

          return (
            <div key={team.team_id}>
              <div
                className={`grid grid-cols-[28px_1fr_36px_32px] gap-1 items-center px-3 py-2.5 transition-colors ${
                  isHighlighted
                    ? "ring-2 ring-inset ring-blue-400/40 bg-blue-50/40"
                    : enters
                    ? "bg-green-50/60"
                    : drops
                    ? "bg-red-50/60"
                    : idx % 2 === 1
                    ? "bg-slate-50/50"
                    : "bg-white"
                }`}
              >
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mx-auto"
                  style={
                    inPlayoffs
                      ? {
                          backgroundColor:
                            teamMeta?.color_hex ?? "#3b82f6",
                          color: getTextColor(
                            teamMeta?.color_hex ?? "#3b82f6"
                          ),
                        }
                      : { backgroundColor: "#f1f5f9", color: "#94a3b8" }
                  }
                >
                  {team.rank}
                </span>

                <div className="flex items-center gap-1.5 min-w-0">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black shrink-0 overflow-hidden"
                    style={{
                      backgroundColor: teamMeta?.color_hex ?? "#94a3b8",
                    }}
                  >
                    {teamMeta?.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={teamMeta.logo_url}
                        alt={team.team_id}
                        className="w-full h-full object-contain p-0.5"
                      />
                    ) : (
                      <span
                        style={{
                          color: getTextColor(
                            teamMeta?.color_hex ?? "#94a3b8"
                          ),
                        }}
                      >
                        {team.team_id.slice(0, 2)}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold truncate ${
                      inPlayoffs ? "text-slate-800" : "text-slate-500"
                    }`}
                  >
                    {team.team_id}
                  </span>
                </div>

                <div className="text-center">
                  <span
                    className={`font-black text-sm tabular-nums block ${
                      inPlayoffs ? "text-slate-900" : "text-slate-500"
                    }`}
                  >
                    {team.points}
                  </span>
                  {ptsDelta > 0 && (
                    <span className="text-[8px] font-bold text-green-600 block leading-none">
                      +{ptsDelta}
                    </span>
                  )}
                </div>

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
                    <span
                      className={`text-[10px] font-bold ${
                        rankDelta > 0 ? "text-green-600" : "text-red-500"
                      }`}
                    >
                      {rankDelta > 0
                        ? `▲${rankDelta}`
                        : `▼${Math.abs(rankDelta)}`}
                    </span>
                  )}
                  {!enters && !drops && rankDelta === 0 && (
                    <span className="text-slate-300 text-xs">—</span>
                  )}
                </div>
              </div>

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
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────────────

export default function PlayoffsPage() {
  const { data: standings } = useStandings();
  const { data: fixtures } = useFixtures();

  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [predictions, setPredictions] = useState<Predictions>({});
  const [showMobileStandings, setShowMobileStandings] = useState(false);

  // Load team from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("selected_team");
    if (saved) setSelectedTeamId(saved);
  }, []);

  const handleSelectTeam = useCallback((teamId: string) => {
    setSelectedTeamId(teamId);
    setPredictions({});
    setShowMobileStandings(false);
  }, []);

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

  const scheduledFixtures = useMemo(
    () =>
      [...(fixtures ?? [])]
        .filter((f) => f.status === "scheduled")
        .sort(
          (a, b) =>
            new Date(a.match_date).getTime() - new Date(b.match_date).getTime()
        ),
    [fixtures]
  );

  const teamFixtures = useMemo(
    () =>
      selectedTeamId
        ? scheduledFixtures.filter(
            (f) =>
              f.team_a_id === selectedTeamId ||
              f.team_b_id === selectedTeamId
          )
        : [],
    [selectedTeamId, scheduledFixtures]
  );

  const otherFixtures = useMemo(
    () =>
      selectedTeamId
        ? scheduledFixtures.filter(
            (f) =>
              f.team_a_id !== selectedTeamId &&
              f.team_b_id !== selectedTeamId
          )
        : [],
    [selectedTeamId, scheduledFixtures]
  );

  // Qualification analysis
  const qualResult: QualificationResult | null = useMemo(() => {
    if (!selectedTeamId || !baseStandings.length || !fixtures) return null;
    return getQualificationStatus(selectedTeamId, baseStandings, fixtures);
  }, [selectedTeamId, baseStandings, fixtures]);

  const qualPath: QualificationPath | null = useMemo(() => {
    if (
      !selectedTeamId ||
      !baseStandings.length ||
      !fixtures ||
      qualResult?.status === "eliminated" ||
      qualResult?.status === "qualified"
    )
      return null;
    return getQualificationPath(selectedTeamId, baseStandings, fixtures);
  }, [selectedTeamId, baseStandings, fixtures, qualResult?.status]);

  // Projected standings with user predictions applied
  const projectedStandings: RankedTeam[] = useMemo(() => {
    if (!baseStandings.length) return [];
    // Apply predictions as points-only changes
    const updated = baseStandings.map((s) => ({ ...s }));
    for (const [, winnerId] of Object.entries(predictions)) {
      const winner = updated.find((s) => s.team_id === winnerId);
      if (winner) winner.points += 2;
    }
    return rankStandings(updated);
  }, [baseStandings, predictions]);

  // Recompute qualification status based on predictions
  const liveQualResult: QualificationResult | null = useMemo(() => {
    if (!selectedTeamId || !baseStandings.length || !fixtures) return null;
    const filledCount = Object.keys(predictions).length;
    if (filledCount === 0) return qualResult;

    // Build modified standings with predictions applied
    const updated = baseStandings.map((s) => ({ ...s }));
    for (const [, winnerId] of Object.entries(predictions)) {
      const winner = updated.find((s) => s.team_id === winnerId);
      if (winner) winner.points += 2;
    }

    // Filter out predicted fixtures from remaining
    const unpredicted = (fixtures ?? []).filter(
      (f) => f.status === "scheduled" && !predictions[f.fixture_id]
    );

    // Fake fixtures list: completed + unpredicted
    const fakeFixtures = [
      ...(fixtures ?? []).filter((f) => f.status !== "scheduled"),
      ...unpredicted,
    ];

    return getQualificationStatus(selectedTeamId, updated, fakeFixtures);
  }, [selectedTeamId, baseStandings, fixtures, predictions, qualResult]);

  const baseMap = useMemo(
    () =>
      (standings ?? []).reduce(
        (acc, s) => {
          acc[s.team_id] = { rank: s.rank ?? 99, points: s.points };
          return acc;
        },
        {} as Record<string, { rank: number; points: number }>
      ),
    [standings]
  );

  const filledCount = Object.keys(predictions).length;

  const handleMatchChange = useCallback(
    (fixtureId: string, winnerId: string) => {
      setPredictions((prev) => {
        // Toggle: if same winner clicked again, remove prediction
        if (prev[fixtureId] === winnerId) {
          const next = { ...prev };
          delete next[fixtureId];
          return next;
        }
        return { ...prev, [fixtureId]: winnerId };
      });
    },
    []
  );

  const handleAutofill = useCallback(() => {
    if (!selectedTeamId || !baseStandings.length || !fixtures) return;
    const best = autofillBestPath(selectedTeamId, baseStandings, fixtures);
    setPredictions(best);
    setShowMobileStandings(true);
  }, [selectedTeamId, baseStandings, fixtures]);

  const handleReset = useCallback(() => {
    setPredictions({});
    setShowMobileStandings(false);
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Playoff Race
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
            Can your team make the top 4?
          </p>
        </div>
        {filledCount > 0 && (
          <button
            onClick={handleReset}
            className="text-xs font-semibold text-slate-500 hover:text-red-500 border border-slate-200 hover:border-red-200 px-3 py-1.5 rounded-lg transition-colors"
          >
            Reset
          </button>
        )}
      </div>

      {/* Team selector */}
      <div className="mb-5">
        <TeamStrip
          selected={selectedTeamId}
          onSelect={handleSelectTeam}
          orderedIds={standings ? [...standings].sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99)).map((s) => s.team_id) : undefined}
        />
      </div>

      {!selectedTeamId && (
        <div className="py-16 text-center">
          <span className="text-4xl block mb-3">👆</span>
          <p className="font-bold text-slate-700">Select a team</p>
          <p className="text-slate-400 text-sm mt-1">
            Choose a team above to check their playoff chances
          </p>
        </div>
      )}

      {selectedTeamId && qualResult && (
        <div className="space-y-5">
          {/* Status card — use live result if predictions exist */}
          <StatusCard
            teamId={selectedTeamId}
            result={liveQualResult ?? qualResult}
          />

          {/* Qualification path (only for in_race) */}
          {qualPath && qualResult.status === "in_race" && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
              <PathSection
                teamId={selectedTeamId}
                path={qualPath}
                onAutofill={handleAutofill}
              />
            </div>
          )}

          {/* Mobile standings toggle */}
          <div className="lg:hidden">
            <button
              onClick={() => setShowMobileStandings((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-2xl border border-slate-200 shadow-sm"
            >
              <span className="font-semibold text-slate-700 text-sm">
                Projected Table
              </span>
              <div className="flex items-center gap-2">
                {filledCount > 0 && (
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                    Live · {filledCount}
                  </span>
                )}
                <svg
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    showMobileStandings ? "rotate-180" : ""
                  }`}
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path
                    d="M4 6l4 4 4-4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </button>
            {showMobileStandings && (
              <div className="mt-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
                <ProjectedStandingsPanel
                  projected={projectedStandings}
                  baseMap={baseMap}
                  filledCount={filledCount}
                  totalScheduled={scheduledFixtures.length}
                  highlightTeamId={selectedTeamId}
                />
              </div>
            )}
          </div>

          {/* Split layout: matches left, standings right */}
          <div className="lg:grid lg:grid-cols-[1fr_340px] lg:gap-6 lg:items-start">
            {/* Left: match grid */}
            <div className="space-y-4 mb-5 lg:mb-0">
              {/* Team's matches */}
              {teamFixtures.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                      {selectedTeamId}&apos;s matches · {teamFixtures.length}
                    </span>
                  </div>
                  <div className="p-2 space-y-1.5">
                    {teamFixtures.map((f) => (
                      <PlayoffMatchCard
                        key={f.fixture_id}
                        fixture={f}
                        winnerId={predictions[f.fixture_id]}
                        onChange={handleMatchChange}
                        highlightTeamId={selectedTeamId}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Other matches */}
              {otherFixtures.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                      Other matches · {otherFixtures.length}
                    </span>
                  </div>
                  <div className="p-2 space-y-1.5">
                    {otherFixtures.map((f) => (
                      <PlayoffMatchCard
                        key={f.fixture_id}
                        fixture={f}
                        winnerId={predictions[f.fixture_id]}
                        onChange={handleMatchChange}
                        highlightTeamId={selectedTeamId}
                      />
                    ))}
                  </div>
                </div>
              )}

              {scheduledFixtures.length === 0 && (
                <div className="py-12 text-center">
                  <span className="text-4xl block mb-3">🏆</span>
                  <p className="font-bold text-slate-700">Season complete</p>
                  <p className="text-slate-400 text-sm mt-1">
                    No upcoming matches to simulate
                  </p>
                </div>
              )}
            </div>

            {/* Right: projected standings (desktop only) */}
            <div className="hidden lg:block lg:sticky lg:top-[58px]">
              {standings ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
                  <ProjectedStandingsPanel
                    projected={projectedStandings}
                    baseMap={baseMap}
                    filledCount={filledCount}
                    totalScheduled={scheduledFixtures.length}
                    highlightTeamId={selectedTeamId}
                  />
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center text-slate-400 text-sm">
                  Loading table...
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
