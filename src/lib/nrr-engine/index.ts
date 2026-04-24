// NRR Engine — pure TypeScript, no UI deps, no network calls, no side effects

export type TeamStanding = {
  team_id: string;
  points: number;
  runs_scored_total: number;
  overs_faced_total: number;
  runs_conceded_total: number;
  overs_bowled_total: number;
  nrr: number;
  // optional for head-to-head
  head_to_head?: Record<string, number>; // opponent_id -> points won vs them
};

export type RankedTeam = TeamStanding & { rank: number };

export type InflectionBand = {
  margin_min: number;
  margin_max: number | null; // null = open-ended
  standings_snapshot: RankedTeam[];
};

/**
 * NRR = (runs_scored_total / overs_faced_total) - (runs_conceded_total / overs_bowled_total)
 */
export function computeNRR(standing: TeamStanding): number {
  const battingRate =
    standing.overs_faced_total > 0
      ? standing.runs_scored_total / standing.overs_faced_total
      : 0;
  const bowlingRate =
    standing.overs_bowled_total > 0
      ? standing.runs_conceded_total / standing.overs_bowled_total
      : 0;
  return parseFloat((battingRate - bowlingRate).toFixed(4));
}

/**
 * Rank standings by points desc, then NRR desc, then head-to-head
 */
export function rankStandings(standings: TeamStanding[]): RankedTeam[] {
  const sorted = [...standings].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const nrrA = computeNRR(a);
    const nrrB = computeNRR(b);
    if (Math.abs(nrrB - nrrA) > 0.0001) return nrrB - nrrA;
    // Head-to-head tiebreak
    const h2hA = a.head_to_head?.[b.team_id] ?? 0;
    const h2hB = b.head_to_head?.[a.team_id] ?? 0;
    return h2hB - h2hA;
  });
  return sorted.map((team, i) => ({ ...team, rank: i + 1 }));
}

/**
 * Apply a match result to standings and return updated standings.
 *
 * Rules (ICC T20 NRR):
 * - Team all-out → use matchQuota (default 20) as overs denominator
 * - Win by runs → winner used full quota overs (batted first); loser uses quota if all-out, else actual
 * - Win by wickets → winner uses actual overs faced; loser uses quota if all-out, else actual
 * - Tie → both teams add their innings to NRR accumulators; each gets 1 point
 * - No result → call site handles points/counts; this function is not called for no_result
 *
 * @param matchQuota  Overs per side for this match (20 for standard; less for rain-reduced/DLS)
 */
export function applyMatchResult(
  standings: TeamStanding[],
  winnerTeamId: string,
  loserTeamId: string,
  marginMode: "runs" | "wickets" | "tie",
  // Winner's innings
  winnerRuns: number,
  winnerOvers: number,
  winnerAllOut: boolean,
  // Loser's innings
  loserRuns: number,
  loserOvers: number,
  loserAllOut: boolean,
  matchQuota = 20.0
): TeamStanding[] {
  const updated = standings.map((team) => {
    if (team.team_id !== winnerTeamId && team.team_id !== loserTeamId) {
      return team;
    }

    const isWinner = team.team_id === winnerTeamId;

    if (marginMode === "tie") {
      // Tied match: both innings count for NRR, each team gets 1 point.
      // NRR impact is symmetric (same score both ways) so net change is 0,
      // but the raw accumulators must be updated for cross-match NRR accuracy.
      const selfRuns  = isWinner ? winnerRuns  : loserRuns;
      const selfOvers = isWinner
        ? (winnerAllOut ? matchQuota : winnerOvers)
        : (loserAllOut  ? matchQuota : loserOvers);
      const oppRuns   = isWinner ? loserRuns   : winnerRuns;
      const oppOvers  = isWinner
        ? (loserAllOut  ? matchQuota : loserOvers)
        : (winnerAllOut ? matchQuota : winnerOvers);
      return {
        ...team,
        points: team.points + 1,
        runs_scored_total:   team.runs_scored_total   + selfRuns,
        overs_faced_total:   team.overs_faced_total   + selfOvers,
        runs_conceded_total: team.runs_conceded_total + oppRuns,
        overs_bowled_total:  team.overs_bowled_total  + oppOvers,
        nrr: 0, // will be recomputed
      };
    }

    if (isWinner) {
      // Winner scored winnerRuns in winnerOvers, conceded loserRuns in loserOvers.
      // Win by runs: winner batted first for full quota (or all-out → ICC uses quota).
      // Win by wickets: winner chased, uses actual overs (all-out case still uses quota).
      const facedOvers =
        marginMode === "runs"
          ? matchQuota
          : (winnerAllOut ? matchQuota : winnerOvers);

      const bowledOvers = loserAllOut ? matchQuota : loserOvers;

      return {
        ...team,
        points: team.points + 2,
        runs_scored_total:   team.runs_scored_total   + winnerRuns,
        overs_faced_total:   team.overs_faced_total   + facedOvers,
        runs_conceded_total: team.runs_conceded_total + loserRuns,
        overs_bowled_total:  team.overs_bowled_total  + bowledOvers,
        nrr: 0, // will be recomputed
      };
    } else {
      // Loser scored loserRuns in loserOvers, conceded winnerRuns.
      const facedOvers = loserAllOut ? matchQuota : loserOvers;
      const bowledOvers =
        marginMode === "runs"
          ? matchQuota // winner batted full quota
          : (winnerAllOut ? matchQuota : winnerOvers);

      return {
        ...team,
        runs_scored_total:   team.runs_scored_total   + loserRuns,
        overs_faced_total:   team.overs_faced_total   + facedOvers,
        runs_conceded_total: team.runs_conceded_total + winnerRuns,
        overs_bowled_total:  team.overs_bowled_total  + bowledOvers,
        nrr: 0, // will be recomputed
      };
    }
  });

  // Recompute NRR for all
  return updated.map((team) => ({ ...team, nrr: computeNRR(team) }));
}

/**
 * Compute inflection bands for a single upcoming fixture.
 * Returns an array of bands where the ordering of teams changes.
 *
 * For "runs" mode: sweeps from 1 to 200 runs
 * For "wickets" mode: sweeps from 1 to 10 wickets
 *
 * The function simulates a plausible match score to derive NRR delta per margin.
 * For runs mode: winner scored 160, loser scored (160 - margin), loser allout
 * For wickets mode: loser scored 150, winner chased in (20 - margin/10 * 10) overs (simplified)
 */
export function computeInflectionBands(
  standings: TeamStanding[],
  winningTeamId: string,
  losingTeamId: string,
  marginMode: "runs" | "wickets"
): InflectionBand[] {
  const maxMargin = marginMode === "runs" ? 200 : 10;

  const bands: InflectionBand[] = [];
  let prevRanking = rankStandings(standings).map((t) => t.rank + ":" + t.team_id).join(",");
  let bandStart = 1;

  for (let margin = 1; margin <= maxMargin; margin++) {
    const simulatedStandings = simulateMatch(
      standings,
      winningTeamId,
      losingTeamId,
      marginMode,
      margin
    );

    const newRanking = rankStandings(simulatedStandings).map((t) => t.rank + ":" + t.team_id).join(",");

    if (newRanking !== prevRanking || margin === maxMargin) {
      // Close previous band
      if (bands.length === 0 || prevRanking !== "") {
        const snapshot = rankStandings(
          simulateMatch(standings, winningTeamId, losingTeamId, marginMode, bandStart)
        );
        bands.push({
          margin_min: bandStart,
          margin_max: newRanking !== prevRanking ? margin - 1 : null,
          standings_snapshot: snapshot,
        });
      }

      if (newRanking !== prevRanking) {
        bandStart = margin;
        prevRanking = newRanking;

        // If this is the last margin, add final band
        if (margin === maxMargin) {
          const snapshot = rankStandings(
            simulateMatch(standings, winningTeamId, losingTeamId, marginMode, margin)
          );
          bands.push({
            margin_min: margin,
            margin_max: null,
            standings_snapshot: snapshot,
          });
        }
      }
    }
  }

  // Deduplicate and clean up bands
  return bands.filter((b) => b.margin_max === null || b.margin_max >= b.margin_min);
}

/**
 * Convert cricket over notation to decimal fraction.
 * e.g., 18.4 (18 overs, 4 balls) → 18.6667
 * Reference: NRR Rulebook §2 — Over Conversion (Modulo 6)
 * IMPORTANT: Using 18.4 directly as a decimal will produce incorrect run rates.
 */
export function oversFromCricketNotation(notation: number): number {
  const complete = Math.floor(notation);
  const balls = Math.round((notation - complete) * 10);
  if (balls < 0 || balls > 5) return complete; // guard against invalid input like 18.7
  return parseFloat((complete + balls / 6).toFixed(4));
}

/**
 * Find the minimum win margin at which the winner's NRR actually improves vs current.
 * Reference: NRR Rulebook §4 — "Winning Without Improving NRR"
 * A team can win a match and still see their tournament NRR decrease if the match NRR
 * differential is lower than their existing tournament NRR.
 */
export function findNRRBreakevenMargin(
  standings: TeamStanding[],
  winnerTeamId: string,
  loserTeamId: string,
  marginMode: "runs" | "wickets"
): number | null {
  const currentWinner = standings.find((t) => t.team_id === winnerTeamId);
  if (!currentWinner) return null;
  const currentNRR = computeNRR(currentWinner);
  const maxMargin = marginMode === "runs" ? 200 : 10;
  for (let margin = 1; margin <= maxMargin; margin++) {
    const simulated = simulateMatch(standings, winnerTeamId, loserTeamId, marginMode, margin);
    const winner = simulated.find((t) => t.team_id === winnerTeamId);
    if (winner && computeNRR(winner) > currentNRR) {
      return margin;
    }
  }
  return null;
}

export function simulateMatch(
  standings: TeamStanding[],
  winningTeamId: string,
  losingTeamId: string,
  marginMode: "runs" | "wickets",
  margin: number
): TeamStanding[] {
  if (marginMode === "runs") {
    // Winner set 160, loser all-out for (160 - margin)
    const winnerRuns = 160;
    const loserRuns = Math.max(0, winnerRuns - margin);
    return applyMatchResult(
      standings,
      winningTeamId,
      losingTeamId,
      "runs",
      winnerRuns,
      20.0,
      false,
      loserRuns,
      20.0,
      true
    );
  } else {
    // Loser posted 150, winner chased in (20 - margin) overs (min 1 over)
    const loserRuns = 150;
    const oversUsed = Math.max(1.0, 20.0 - margin * 1.5);
    return applyMatchResult(
      standings,
      winningTeamId,
      losingTeamId,
      "wickets",
      loserRuns + 1, // winner scores 1 more run to win
      parseFloat(oversUsed.toFixed(1)),
      false,
      loserRuns,
      20.0,
      false
    );
  }
}

/**
 * Simulate a successful chase for NRR exploration.
 * NRR for a chase depends entirely on runs scored ÷ overs batted — not on wickets.
 * Reference: NRR Rulebook §3, Case 2 — Successful Chase
 *
 * @param oversDecimal  Actual overs at the winning delivery (decimal, e.g. 16/6 balls = 16.5̄)
 * @param defenderScore Baseline score for explore-mode sweeps (default 150)
 */
export function simulateChasingWin(
  standings: TeamStanding[],
  chaserTeamId: string,
  defenderTeamId: string,
  oversDecimal: number,
  defenderScore: number = 150
): TeamStanding[] {
  return applyMatchResult(
    standings,
    chaserTeamId,
    defenderTeamId,
    "wickets",
    defenderScore + 1, // chaser scores exactly 1 more (minimum winning score)
    oversDecimal,      // actual overs at winning delivery — drives NRR
    false,             // chaser is NOT all-out (they won)
    defenderScore,
    20.0,              // defender batted full allocation
    false
  );
}

/**
 * Inflection band keyed by balls used (6 = 1 over … 117 = 19.5 overs).
 * Fewer balls = faster chase = higher run rate = better NRR.
 */
export type ChasingBand = {
  balls_min: number;      // inclusive
  balls_max: number | null; // null = open-ended (117+)
  standings_snapshot: RankedTeam[];
};

/**
 * Compute inflection bands for a successful chase by sweeping every ball
 * from 6 (1 over) to 117 (19.5 overs).  Returns bands where team rankings change.
 */
export function computeChasingInflectionBands(
  standings: TeamStanding[],
  chaserTeamId: string,
  defenderTeamId: string
): ChasingBand[] {
  const bands: ChasingBand[] = [];
  let prevRanking = "";
  let bandStart = 6;

  for (let balls = 6; balls <= 120; balls++) {
    const overs = balls / 6;
    const ranking = rankStandings(
      simulateChasingWin(standings, chaserTeamId, defenderTeamId, overs)
    )
      .map((t) => t.rank + ":" + t.team_id)
      .join(",");

    if (!prevRanking) prevRanking = ranking;

    if (ranking !== prevRanking || balls === 120) {
      const snapshot = rankStandings(
        simulateChasingWin(standings, chaserTeamId, defenderTeamId, bandStart / 6)
      );
      bands.push({
        balls_min: bandStart,
        balls_max: ranking !== prevRanking ? balls - 1 : null,
        standings_snapshot: snapshot,
      });
      if (ranking !== prevRanking) {
        bandStart = balls;
        prevRanking = ranking;
        if (balls === 120) {
          bands.push({
            balls_min: balls,
            balls_max: null,
            standings_snapshot: rankStandings(
              simulateChasingWin(standings, chaserTeamId, defenderTeamId, balls / 6)
            ),
          });
        }
      }
    }
  }
  return bands.filter((b) => b.balls_max === null || b.balls_max >= b.balls_min);
}

/**
 * Return the maximum balls (6–117) the chaser can use and still improve their NRR.
 * Above this threshold they win but NRR decreases (Rulebook §4).
 * Returns null if no chase length improves NRR.
 */
export function findChasingNRRBreakevenBalls(
  standings: TeamStanding[],
  chaserTeamId: string,
  defenderTeamId: string
): number | null {
  const cur = standings.find((t) => t.team_id === chaserTeamId);
  if (!cur) return null;
  const currentNRR = computeNRR(cur);
  // Scan from slow (120 balls = 20 overs) down — return the highest balls value where NRR still improves
  for (let balls = 120; balls >= 6; balls--) {
    const sim = simulateChasingWin(standings, chaserTeamId, defenderTeamId, balls / 6);
    const chaser = sim.find((t) => t.team_id === chaserTeamId);
    if (chaser && computeNRR(chaser) > currentNRR) return balls;
  }
  return null;
}

/**
 * Hash standings to a string for cache keying
 */
export function hashStandings(standings: TeamStanding[]): string {
  const sorted = [...standings]
    .sort((a, b) => a.team_id.localeCompare(b.team_id))
    .map(
      (t) =>
        `${t.team_id}:${t.points}:${t.runs_scored_total}:${t.overs_faced_total}:${t.runs_conceded_total}:${t.overs_bowled_total}`
    )
    .join("|");

  // Simple hash (djb2)
  let hash = 5381;
  for (let i = 0; i < sorted.length; i++) {
    hash = (hash * 33) ^ sorted.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}
