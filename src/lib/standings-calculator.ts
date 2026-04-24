import { SupabaseClient } from "@supabase/supabase-js";
import {
  TeamStanding,
  applyMatchResult,
  computeNRR,
  rankStandings,
  oversFromCricketNotation,
} from "./nrr-engine";
import { Standing } from "@/types";

type StandingAccumulator = {
  team_id: string;
  points: number;
  matches_played: number;
  wins: number;
  losses: number;
  no_results: number;
  runs_scored_total: number;
  overs_faced_total: number;
  runs_conceded_total: number;
  overs_bowled_total: number;
};

function toTeamStanding(a: StandingAccumulator): TeamStanding {
  return {
    team_id: a.team_id,
    points: a.points,
    runs_scored_total: a.runs_scored_total,
    overs_faced_total: a.overs_faced_total,
    runs_conceded_total: a.runs_conceded_total,
    overs_bowled_total: a.overs_bowled_total,
    nrr: 0,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function recomputeStandingsFromResults(supabase: SupabaseClient<any>): Promise<Standing[]> {
  // Fetch teams and existing qualification statuses in parallel
  const [teamsRes, existingRes, resultsRes, fixturesRes] = await Promise.all([
    supabase.from("teams").select("team_id"),
    supabase.from("standings").select("team_id, qualification_status"),
    supabase.from("match_results").select("*").order("created_at"),
    supabase.from("fixtures").select("fixture_id, team_a_id, team_b_id"),
  ]);

  const teams: { team_id: string }[] = teamsRes.data ?? [];
  const existing: { team_id: string; qualification_status: string | null }[] = existingRes.data ?? [];
  const results: Standing[] = resultsRes.data ?? [];
  const fixtures: { fixture_id: string; team_a_id: string; team_b_id: string }[] = fixturesRes.data ?? [];

  const qualMap = new Map(existing.map((s) => [s.team_id, s.qualification_status]));
  const fixtureMap = new Map(fixtures.map((f) => [f.fixture_id, f]));

  // Init zeroed accumulators for every team
  const acc = new Map<string, StandingAccumulator>();
  for (const t of teams) {
    acc.set(t.team_id, {
      team_id: t.team_id,
      points: 0,
      matches_played: 0,
      wins: 0,
      losses: 0,
      no_results: 0,
      runs_scored_total: 0,
      overs_faced_total: 0,
      runs_conceded_total: 0,
      overs_bowled_total: 0,
    });
  }

  // Track head-to-head for rankStandings tiebreaker
  const h2h = new Map<string, Map<string, number>>();

  for (const r of results as unknown as {
    fixture_id: string;
    winning_team_id: string | null;
    losing_team_id: string | null;
    win_type: "runs" | "wickets" | "tie" | "super_over" | "no_result";
    team_a_runs: number | null;
    team_a_overs: number | null;
    team_a_allout: boolean;
    team_b_runs: number | null;
    team_b_overs: number | null;
    team_b_allout: boolean;
    match_quota: number | null;
  }[]) {
    const fixture = fixtureMap.get(r.fixture_id);
    if (!fixture) continue;

    const { team_a_id, team_b_id } = fixture;
    // Overs per side: use stored quota when present (rain-reduced / DLS), else 20
    const quota = r.match_quota ?? 20.0;

    // No-result: abandoned match — both teams get 1 point, no NRR impact
    if (r.win_type === "no_result") {
      const teamA = acc.get(team_a_id)!;
      const teamB = acc.get(team_b_id)!;
      if (!teamA || !teamB) continue;
      teamA.points++;
      teamA.matches_played++;
      teamA.no_results++;
      teamB.points++;
      teamB.matches_played++;
      teamB.no_results++;
      continue;
    }

    const winnerId = r.winning_team_id!;
    const loserId  = r.losing_team_id!;

    // Convert cricket notation (18.4 = 18 overs 4 balls) to decimal fractions
    const teamAOvers = oversFromCricketNotation(r.team_a_overs ?? 0);
    const teamBOvers = oversFromCricketNotation(r.team_b_overs ?? 0);

    // Map team_a/team_b innings to winner/loser innings
    const winnerIsTeamA = winnerId === team_a_id;
    const winnerRuns   = winnerIsTeamA ? (r.team_a_runs ?? 0)  : (r.team_b_runs ?? 0);
    const winnerOvers  = winnerIsTeamA ? teamAOvers              : teamBOvers;
    const winnerAllOut = winnerIsTeamA ? r.team_a_allout         : r.team_b_allout;
    const loserRuns    = winnerIsTeamA ? (r.team_b_runs ?? 0)   : (r.team_a_runs ?? 0);
    const loserOvers   = winnerIsTeamA ? teamBOvers              : teamAOvers;
    const loserAllOut  = winnerIsTeamA ? r.team_b_allout         : r.team_a_allout;

    if (r.win_type === "runs" || r.win_type === "wickets") {
      const winnerStanding = toTeamStanding(acc.get(winnerId)!);
      const loserStanding  = toTeamStanding(acc.get(loserId)!);

      const updated = applyMatchResult(
        [winnerStanding, loserStanding],
        winnerId, loserId, r.win_type,
        winnerRuns, winnerOvers, winnerAllOut,
        loserRuns, loserOvers, loserAllOut,
        quota
      );

      for (const u of updated) {
        const a = acc.get(u.team_id)!;
        a.points              = u.points;
        a.runs_scored_total   = u.runs_scored_total;
        a.overs_faced_total   = u.overs_faced_total;
        a.runs_conceded_total = u.runs_conceded_total;
        a.overs_bowled_total  = u.overs_bowled_total;
      }

      const w = acc.get(winnerId)!;
      const l = acc.get(loserId)!;
      w.matches_played++;
      w.wins++;
      l.matches_played++;
      l.losses++;

      // Track H2H
      if (!h2h.has(winnerId)) h2h.set(winnerId, new Map());
      h2h.get(winnerId)!.set(loserId, (h2h.get(winnerId)!.get(loserId) ?? 0) + 1);

    } else if (r.win_type === "super_over") {
      // Regulation innings count for NRR (ICC rule), super over excluded.
      // Winner gets 2 pts, loser 0. All-out teams use quota as denominator.
      const winner = acc.get(winnerId)!;
      const loser  = acc.get(loserId)!;

      const winnerFacedOvers = winnerAllOut ? quota : winnerOvers;
      const loserFacedOvers  = loserAllOut  ? quota : loserOvers;

      winner.points += 2;
      winner.runs_scored_total   += winnerRuns;
      winner.overs_faced_total   += winnerFacedOvers;
      winner.runs_conceded_total += loserRuns;
      winner.overs_bowled_total  += loserFacedOvers;
      winner.matches_played++;
      winner.wins++;

      loser.runs_scored_total   += loserRuns;
      loser.overs_faced_total   += loserFacedOvers;
      loser.runs_conceded_total += winnerRuns;
      loser.overs_bowled_total  += winnerFacedOvers;
      loser.matches_played++;
      loser.losses++;

      if (!h2h.has(winnerId)) h2h.set(winnerId, new Map());
      h2h.get(winnerId)!.set(loserId, (h2h.get(winnerId)!.get(loserId) ?? 0) + 1);

    } else if (r.win_type === "tie") {
      // Both teams get 1 point; both innings count for NRR.
      // All-out teams use quota as denominator (same ICC rule as other match types).
      // NB: no_results counter covers both ties and abandoned matches — consistent with
      // IPL's official NR column which includes both.
      const teamA = acc.get(team_a_id)!;
      const teamB = acc.get(team_b_id)!;

      const aFacedOvers = r.team_a_allout ? quota : teamAOvers;
      const bFacedOvers = r.team_b_allout ? quota : teamBOvers;

      teamA.points++;
      teamA.runs_scored_total   += r.team_a_runs ?? 0;
      teamA.overs_faced_total   += aFacedOvers;
      teamA.runs_conceded_total += r.team_b_runs ?? 0;
      teamA.overs_bowled_total  += bFacedOvers;
      teamA.matches_played++;
      teamA.no_results++;

      teamB.points++;
      teamB.runs_scored_total   += r.team_b_runs ?? 0;
      teamB.overs_faced_total   += bFacedOvers;
      teamB.runs_conceded_total += r.team_a_runs ?? 0;
      teamB.overs_bowled_total  += aFacedOvers;
      teamB.matches_played++;
      teamB.no_results++;
    }
  }

  // Build TeamStanding[] with H2H for ranking
  const standingsList: TeamStanding[] = [...acc.values()].map((a) => ({
    ...toTeamStanding(a),
    head_to_head: Object.fromEntries(h2h.get(a.team_id) ?? new Map()),
  }));

  const ranked = rankStandings(standingsList);
  const now = new Date().toISOString();

  return ranked.map((r) => {
    const a = acc.get(r.team_id)!;
    return {
      team_id:              r.team_id,
      points:               r.points,
      matches_played:       a.matches_played,
      wins:                 a.wins,
      losses:               a.losses,
      no_results:           a.no_results,
      runs_scored_total:    r.runs_scored_total,
      overs_faced_total:    r.overs_faced_total,
      runs_conceded_total:  r.runs_conceded_total,
      overs_bowled_total:   r.overs_bowled_total,
      nrr:                  computeNRR(r),
      rank:                 r.rank,
      qualification_status: (qualMap.get(r.team_id) ?? null) as Standing["qualification_status"],
      updated_at:           now,
    };
  });
}
