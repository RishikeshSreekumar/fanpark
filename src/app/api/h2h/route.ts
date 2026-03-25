import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { H2HRecord } from "@/types";

export async function GET(request: NextRequest) {
  const a = request.nextUrl.searchParams.get("a");
  const b = request.nextUrl.searchParams.get("b");
  if (!a || !b) return NextResponse.json({ error: "a and b params required" }, { status: 400 });

  const supabase = await createClient();

  // Canonical ordering for h2h_history (team_a_id < team_b_id alphabetically)
  const [canonA, canonB] = a < b ? [a, b] : [b, a];

  // Fetch in parallel: all-time history + current season fixtures
  const [historyRes, fixturesRes] = await Promise.all([
    supabase
      .from("h2h_history")
      .select("team_a_wins, team_b_wins, total_matches, seasons_covered")
      .eq("team_a_id", canonA)
      .eq("team_b_id", canonB)
      .maybeSingle(),
    supabase
      .from("fixtures")
      .select("winning_team_id")
      .like("fixture_id", "IPL2026-%")
      .eq("status", "completed")
      .or(`and(team_a_id.eq.${a},team_b_id.eq.${b}),and(team_a_id.eq.${b},team_b_id.eq.${a})`),
  ]);

  if (historyRes.error) return NextResponse.json({ error: historyRes.error.message }, { status: 500 });
  if (fixturesRes.error) return NextResponse.json({ error: fixturesRes.error.message }, { status: 500 });

  const history = historyRes.data;
  const currentFixtures = fixturesRes.data ?? [];

  // Current season wins (a = "my team" from the caller's perspective)
  const currentMyWins = currentFixtures.filter((f) => f.winning_team_id === a).length;
  const currentTheirWins = currentFixtures.filter((f) => f.winning_team_id === b).length;

  // Map canonical history wins back to caller's a/b perspective
  let histMyWins = 0;
  let histTheirWins = 0;
  if (history) {
    // canonA == a means team_a_wins are MY wins; otherwise swap
    histMyWins = a === canonA ? history.team_a_wins : history.team_b_wins;
    histTheirWins = a === canonA ? history.team_b_wins : history.team_a_wins;
  }

  const result: H2HRecord = {
    myWins: histMyWins + currentMyWins,
    theirWins: histTheirWins + currentTheirWins,
    total: (history?.total_matches ?? 0) + currentFixtures.length,
    seasonsLabel: history
      ? `All-time (${history.seasons_covered})`
      : currentFixtures.length > 0
      ? "IPL 2026"
      : null,
  };

  return NextResponse.json(result);
}
