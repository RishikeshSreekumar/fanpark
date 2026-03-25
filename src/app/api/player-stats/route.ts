import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { TeamPerformers } from "@/types";

export async function GET(request: NextRequest) {
  const teamId = request.nextUrl.searchParams.get("team");
  if (!teamId) return NextResponse.json({ error: "team param required" }, { status: 400 });

  const supabase = await createClient();

  const [playersRes, standingRes] = await Promise.all([
    supabase
      .from("player_season_stats")
      .select("*")
      .eq("team_id", teamId),
    supabase
      .from("standings")
      .select("runs_scored_total")
      .eq("team_id", teamId)
      .single(),
  ]);

  if (playersRes.error) return NextResponse.json({ error: playersRes.error.message }, { status: 500 });

  const players = playersRes.data ?? [];
  const teamRunsTotal = standingRes.data?.runs_scored_total ?? 0;

  // Most Runs
  const byRuns = [...players].sort((a, b) => b.season_runs - a.season_runs)[0];
  // Most Wickets
  const byWickets = [...players].sort((a, b) => b.season_wickets - a.season_wickets)[0];
  // Best Economy (among those who bowled)
  const bowlers = players.filter((p) => p.economy !== null && p.season_wickets > 0);
  const byEconomy = bowlers.sort((a, b) => (a.economy ?? 99) - (b.economy ?? 99))[0];
  // Best Strike Rate (among those who batted)
  const batters = players.filter((p) => p.strike_rate !== null && p.season_runs > 10);
  const byStrikeRate = batters.sort((a, b) => (b.strike_rate ?? 0) - (a.strike_rate ?? 0))[0];
  // Most Sixes
  const bySixes = [...players].sort((a, b) => b.season_sixes - a.season_sixes)[0];

  const result: TeamPerformers = {
    mostRuns: byRuns
      ? {
          player_name: byRuns.player_name,
          value: byRuns.season_runs,
          secondary: byRuns.strike_rate ? `SR ${byRuns.strike_rate.toFixed(1)}` : null,
        }
      : null,
    mostWickets: byWickets && byWickets.season_wickets > 0
      ? {
          player_name: byWickets.player_name,
          value: byWickets.season_wickets,
          secondary: byWickets.bowling_avg ? `Avg ${byWickets.bowling_avg.toFixed(1)}` : null,
        }
      : null,
    bestEconomy: byEconomy
      ? {
          player_name: byEconomy.player_name,
          value: Number(byEconomy.economy),
          secondary: `${byEconomy.season_wickets} wkts`,
        }
      : null,
    bestStrikeRate: byStrikeRate
      ? {
          player_name: byStrikeRate.player_name,
          value: Number(byStrikeRate.strike_rate),
          secondary: `${byStrikeRate.season_runs} runs`,
        }
      : null,
    mostSixes: bySixes && bySixes.season_sixes > 0
      ? {
          player_name: bySixes.player_name,
          value: bySixes.season_sixes,
          secondary: null,
        }
      : null,
    teamRunsTotal,
  };

  return NextResponse.json(result);
}
