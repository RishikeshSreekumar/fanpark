export type TeamId =
  | "CSK"
  | "MI"
  | "RCB"
  | "KKR"
  | "SRH"
  | "DC"
  | "RR"
  | "PBKS"
  | "GT"
  | "LSG";

export interface Team {
  team_id: string;
  name: string;
  short_name: string;
  color_hex: string;
  logo_url?: string;
}

export interface FixtureResult {
  winning_team_id: string | null;
  losing_team_id: string | null;
  win_type: "runs" | "wickets" | "tie" | "super_over" | "no_result";
  win_margin: number;
  team_a_runs: number | null;
  team_a_overs: number | null;
  team_b_runs: number | null;
  team_b_overs: number | null;
  match_quota?: number | null;
}

export interface Fixture {
  fixture_id: string;
  team_a_id: string;
  team_b_id: string;
  match_date: string;
  venue: string | null;
  status: "scheduled" | "completed" | "abandoned" | "dls_affected";
  result_entered: boolean;
  winning_team_id?: string | null;
  result?: FixtureResult | null;
}

export interface PlayerSeasonStats {
  player_id: string;
  team_id: string;
  player_name: string;
  matches: number;
  season_runs: number;
  season_sixes: number;
  strike_rate: number | null;
  season_wickets: number;
  economy: number | null;
  bowling_avg: number | null;
}

export interface TeamPerformers {
  mostRuns: { player_name: string; value: number; secondary: string | null } | null;
  mostWickets: { player_name: string; value: number; secondary: string | null } | null;
  bestEconomy: { player_name: string; value: number; secondary: string | null } | null;
  bestStrikeRate: { player_name: string; value: number; secondary: string | null } | null;
  mostSixes: { player_name: string; value: number; secondary: string | null } | null;
  teamRunsTotal: number;
}

export interface H2HRecord {
  myWins: number;
  theirWins: number;
  total: number;
  seasonsLabel: string | null; // e.g. "All-time (2008–2024)" or "IPL 2026"
}

export interface MatchResult {
  result_id: string;
  fixture_id: string;
  winning_team_id: string | null;
  losing_team_id: string | null;
  win_type: "runs" | "wickets" | "tie" | "super_over" | "no_result";
  win_margin: number | null;
  team_a_runs: number | null;
  team_a_overs: number | null;
  team_a_allout: boolean;
  team_b_runs: number | null;
  team_b_overs: number | null;
  team_b_allout: boolean;
  match_quota: number | null;
  created_at: string;
}

export interface Standing {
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
  nrr: number;
  rank: number | null;
  qualification_status: "qualified" | "eliminated" | "contention" | null;
  updated_at: string;
}

export interface StandingWithTeam extends Standing {
  team: Team;
}
