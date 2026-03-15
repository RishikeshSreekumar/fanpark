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
}

export interface Fixture {
  fixture_id: string;
  team_a_id: string;
  team_b_id: string;
  match_date: string;
  venue: string | null;
  status: "scheduled" | "completed" | "abandoned" | "dls_affected";
  result_entered: boolean;
}

export interface MatchResult {
  result_id: string;
  fixture_id: string;
  winning_team_id: string;
  losing_team_id: string;
  win_type: "runs" | "wickets" | "tie" | "super_over";
  win_margin: number;
  team_a_runs: number;
  team_a_overs: number;
  team_a_allout: boolean;
  team_b_runs: number;
  team_b_overs: number;
  team_b_allout: boolean;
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
