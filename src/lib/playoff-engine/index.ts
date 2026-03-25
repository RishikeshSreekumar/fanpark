// Playoff qualification engine — pure TypeScript, no UI deps
// Determines if a team can mathematically qualify for top-4 playoffs
// based on points only (NRR ignored as tiebreaker for qualification checks)

import { TeamStanding, rankStandings, RankedTeam } from "@/lib/nrr-engine";
import { Fixture } from "@/types";

// ─── Types ────────────────────────────────────────────────────

export type QualificationStatus = "qualified" | "in_race" | "eliminated";

export interface QualificationResult {
  status: QualificationStatus;
  currentPoints: number;
  currentRank: number;
  maxPoints: number;
  minPoints: number;
  remainingMatches: number;
  minWinsNeeded: number; // minimum own wins to have a chance
}

export interface QualificationPath {
  ownMatches: {
    fixture_id: string;
    opponent_id: string;
    mustWin: boolean; // true if losing this match eliminates any path
  }[];
  favorableResults: {
    fixture_id: string;
    team_a_id: string;
    team_b_id: string;
    preferred_winner_id: string;
  }[];
}

export type Predictions = Record<string, string>; // fixture_id → winner_team_id

// ─── Helpers ──────────────────────────────────────────────────

function getRemainingFixtures(fixtures: Fixture[]): Fixture[] {
  return fixtures.filter((f) => f.status === "scheduled");
}

function getTeamFixtures(teamId: string, fixtures: Fixture[]): Fixture[] {
  return fixtures.filter(
    (f) => f.team_a_id === teamId || f.team_b_id === teamId
  );
}

function getOpponent(fixture: Fixture, teamId: string): string {
  return fixture.team_a_id === teamId ? fixture.team_b_id : fixture.team_a_id;
}

/** Build a points map from standings */
function buildPointsMap(standings: TeamStanding[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const s of standings) map[s.team_id] = s.points;
  return map;
}

/** Apply a set of win/loss results to a points map */
function applyWins(
  points: Record<string, number>,
  wins: { winner: string; loser: string }[]
): Record<string, number> {
  const p = { ...points };
  for (const w of wins) {
    p[w.winner] = (p[w.winner] ?? 0) + 2;
  }
  return p;
}

/** Check if teamId is in top 4 by points */
function isTopFour(teamId: string, points: Record<string, number>): boolean {
  const entries = Object.entries(points).sort((a, b) => b[1] - a[1]);
  // Count how many teams have strictly more points
  const teamPts = points[teamId] ?? 0;
  const teamsAbove = entries.filter(([id, pts]) => id !== teamId && pts > teamPts).length;
  return teamsAbove < 4;
}

/** Rank position (1-indexed) by points only */
function getPointsRank(teamId: string, points: Record<string, number>): number {
  const teamPts = points[teamId] ?? 0;
  const teamsAbove = Object.entries(points).filter(
    ([id, pts]) => id !== teamId && pts > teamPts
  ).length;
  return teamsAbove + 1;
}

// ─── Core Functions ───────────────────────────────────────────

/**
 * Determine if a team can qualify for playoffs.
 * Uses greedy simulation: best-case and worst-case scenarios.
 */
export function getQualificationStatus(
  teamId: string,
  standings: TeamStanding[],
  fixtures: Fixture[]
): QualificationResult {
  const remaining = getRemainingFixtures(fixtures);
  const teamRemaining = getTeamFixtures(teamId, remaining);
  const otherRemaining = remaining.filter(
    (f) => f.team_a_id !== teamId && f.team_b_id !== teamId
  );

  const basePoints = buildPointsMap(standings);
  const currentRank = rankStandings(standings).find((s) => s.team_id === teamId)?.rank ?? getPointsRank(teamId, basePoints);
  const currentPoints = basePoints[teamId] ?? 0;
  const maxPoints = currentPoints + teamRemaining.length * 2;
  const minPoints = currentPoints; // lose all

  // ─── Best case: team wins all, other matches favor team ───
  const bestCaseWins: { winner: string; loser: string }[] = [];

  // Team wins all remaining
  for (const f of teamRemaining) {
    const opp = getOpponent(f, teamId);
    bestCaseWins.push({ winner: teamId, loser: opp });
  }

  // For other matches: lower-pointed team wins (keeps competitors low)
  // Use a running points tally for greedy decisions
  const runningPoints = applyWins(basePoints, bestCaseWins);
  for (const f of otherRemaining) {
    const ptsA = runningPoints[f.team_a_id] ?? 0;
    const ptsB = runningPoints[f.team_b_id] ?? 0;
    // Prefer the team with fewer points to win (distributes points away from top)
    if (ptsA <= ptsB) {
      bestCaseWins.push({ winner: f.team_a_id, loser: f.team_b_id });
      runningPoints[f.team_a_id] = ptsA + 2;
    } else {
      bestCaseWins.push({ winner: f.team_b_id, loser: f.team_a_id });
      runningPoints[f.team_b_id] = ptsB + 2;
    }
  }

  const bestCasePoints = applyWins(basePoints, bestCaseWins);
  const canQualify = isTopFour(teamId, bestCasePoints);

  // ─── Worst case: team loses all, other matches boost competitors ───
  const worstCaseWins: { winner: string; loser: string }[] = [];

  // Team loses all remaining
  for (const f of teamRemaining) {
    const opp = getOpponent(f, teamId);
    worstCaseWins.push({ winner: opp, loser: teamId });
  }

  // For other matches: higher-pointed team wins (concentrates points at top)
  const runningWorst = applyWins(basePoints, worstCaseWins);
  for (const f of otherRemaining) {
    const ptsA = runningWorst[f.team_a_id] ?? 0;
    const ptsB = runningWorst[f.team_b_id] ?? 0;
    if (ptsA >= ptsB) {
      worstCaseWins.push({ winner: f.team_a_id, loser: f.team_b_id });
      runningWorst[f.team_a_id] = ptsA + 2;
    } else {
      worstCaseWins.push({ winner: f.team_b_id, loser: f.team_a_id });
      runningWorst[f.team_b_id] = ptsB + 2;
    }
  }

  const worstCasePoints = applyWins(basePoints, worstCaseWins);
  const alreadyQualified = isTopFour(teamId, worstCasePoints);

  // ─── Determine status ───
  let status: QualificationStatus;
  if (alreadyQualified) {
    status = "qualified";
  } else if (!canQualify) {
    status = "eliminated";
  } else {
    status = "in_race";
  }

  // ─── Compute minimum wins needed ───
  let minWinsNeeded = 0;
  if (status === "in_race") {
    // Binary search: what's the min # of own wins needed?
    for (let wins = 0; wins <= teamRemaining.length; wins++) {
      if (canQualifyWithNWins(teamId, wins, standings, fixtures)) {
        minWinsNeeded = wins;
        break;
      }
    }
  } else if (status === "eliminated") {
    minWinsNeeded = teamRemaining.length + 1; // impossible
  }

  return {
    status,
    currentPoints,
    currentRank,
    maxPoints,
    minPoints,
    remainingMatches: teamRemaining.length,
    minWinsNeeded,
  };
}

/**
 * Check if team can qualify by winning exactly N of their remaining matches
 * (and best-case for other matches).
 */
function canQualifyWithNWins(
  teamId: string,
  nWins: number,
  standings: TeamStanding[],
  fixtures: Fixture[]
): boolean {
  const remaining = getRemainingFixtures(fixtures);
  const teamRemaining = getTeamFixtures(teamId, remaining);
  const otherRemaining = remaining.filter(
    (f) => f.team_a_id !== teamId && f.team_b_id !== teamId
  );

  if (nWins > teamRemaining.length) return false;

  const basePoints = buildPointsMap(standings);

  // Team wins first N matches, loses the rest
  const wins: { winner: string; loser: string }[] = [];
  for (let i = 0; i < teamRemaining.length; i++) {
    const opp = getOpponent(teamRemaining[i], teamId);
    if (i < nWins) {
      wins.push({ winner: teamId, loser: opp });
    } else {
      wins.push({ winner: opp, loser: teamId });
    }
  }

  // Best case for other matches (greedy: lower-pointed wins)
  const runningPoints = applyWins(basePoints, wins);
  for (const f of otherRemaining) {
    const ptsA = runningPoints[f.team_a_id] ?? 0;
    const ptsB = runningPoints[f.team_b_id] ?? 0;
    if (ptsA <= ptsB) {
      wins.push({ winner: f.team_a_id, loser: f.team_b_id });
      runningPoints[f.team_a_id] = ptsA + 2;
    } else {
      wins.push({ winner: f.team_b_id, loser: f.team_a_id });
      runningPoints[f.team_b_id] = ptsB + 2;
    }
  }

  const finalPoints = applyWins(basePoints, wins);
  return isTopFour(teamId, finalPoints);
}

/**
 * Get the qualification path — which results need to happen for the team to qualify.
 */
export function getQualificationPath(
  teamId: string,
  standings: TeamStanding[],
  fixtures: Fixture[]
): QualificationPath {
  const remaining = getRemainingFixtures(fixtures);
  const teamRemaining = getTeamFixtures(teamId, remaining);
  const otherRemaining = remaining.filter(
    (f) => f.team_a_id !== teamId && f.team_b_id !== teamId
  );

  const basePoints = buildPointsMap(standings);

  // Best case: team wins all, greedy for others
  const allWins: { winner: string; loser: string }[] = [];
  for (const f of teamRemaining) {
    allWins.push({ winner: teamId, loser: getOpponent(f, teamId) });
  }

  const runningPoints = applyWins(basePoints, allWins);
  const otherResults: { fixture: Fixture; winner: string }[] = [];
  for (const f of otherRemaining) {
    const ptsA = runningPoints[f.team_a_id] ?? 0;
    const ptsB = runningPoints[f.team_b_id] ?? 0;
    let winner: string;
    if (ptsA <= ptsB) {
      winner = f.team_a_id;
      runningPoints[f.team_a_id] = ptsA + 2;
    } else {
      winner = f.team_b_id;
      runningPoints[f.team_b_id] = ptsB + 2;
    }
    allWins.push({ winner, loser: winner === f.team_a_id ? f.team_b_id : f.team_a_id });
    otherResults.push({ fixture: f, winner });
  }

  // Determine must-win for own matches
  const ownMatches = teamRemaining.map((f) => {
    const opp = getOpponent(f, teamId);
    // Check: if we lose this one match but win all others, can we still qualify?
    const testWins = allWins.filter(
      (w) => w.winner !== teamId || w.loser !== opp || allWins.indexOf(w) !== allWins.findIndex(
        (x) => x.winner === teamId && x.loser === opp
      )
    );
    // Simpler: rebuild with this match as a loss
    const modifiedWins = allWins.map((w) => {
      if (w.winner === teamId && w.loser === opp) {
        // First occurrence only
        return null;
      }
      return w;
    });
    // Find the first null and replace it
    let replaced = false;
    const modified = allWins.map((w) => {
      if (!replaced && w.winner === teamId && w.loser === opp) {
        replaced = true;
        return { winner: opp, loser: teamId };
      }
      return w;
    });

    const pts = applyWins(basePoints, modified);
    const canStillQualify = isTopFour(teamId, pts);

    return {
      fixture_id: f.fixture_id,
      opponent_id: opp,
      mustWin: !canStillQualify,
    };
  });

  const favorableResults = otherResults.map(({ fixture, winner }) => ({
    fixture_id: fixture.fixture_id,
    team_a_id: fixture.team_a_id,
    team_b_id: fixture.team_b_id,
    preferred_winner_id: winner,
  }));

  return { ownMatches, favorableResults };
}

/**
 * Compute projected standings after applying user predictions.
 * Only modifies points (no NRR changes since this is points-only analysis).
 * Returns RankedTeam[] using the existing rankStandings for NRR tiebreaker.
 */
export function computeProjectedStandings(
  standings: TeamStanding[],
  predictions: Predictions
): RankedTeam[] {
  // Clone standings and add points for predicted wins
  const updated = standings.map((s) => ({ ...s }));

  for (const [, winnerId] of Object.entries(predictions)) {
    const winner = updated.find((s) => s.team_id === winnerId);
    if (winner) {
      winner.points += 2;
    }
  }

  return rankStandings(updated);
}

/**
 * Auto-generate the best-case predictions for a team.
 * Returns a Predictions map that represents the optimal path.
 */
export function autofillBestPath(
  teamId: string,
  standings: TeamStanding[],
  fixtures: Fixture[]
): Predictions {
  const remaining = getRemainingFixtures(fixtures);
  const teamRemaining = getTeamFixtures(teamId, remaining);
  const otherRemaining = remaining.filter(
    (f) => f.team_a_id !== teamId && f.team_b_id !== teamId
  );

  const basePoints = buildPointsMap(standings);
  const predictions: Predictions = {};

  // Team wins all
  for (const f of teamRemaining) {
    predictions[f.fixture_id] = teamId;
  }

  // Greedy for others
  const runningPoints = { ...basePoints };
  for (const f of teamRemaining) {
    runningPoints[teamId] = (runningPoints[teamId] ?? 0) + 2;
  }

  for (const f of otherRemaining) {
    const ptsA = runningPoints[f.team_a_id] ?? 0;
    const ptsB = runningPoints[f.team_b_id] ?? 0;
    if (ptsA <= ptsB) {
      predictions[f.fixture_id] = f.team_a_id;
      runningPoints[f.team_a_id] = ptsA + 2;
    } else {
      predictions[f.fixture_id] = f.team_b_id;
      runningPoints[f.team_b_id] = ptsB + 2;
    }
  }

  return predictions;
}
