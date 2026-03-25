import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  const [fixturesRes, resultsRes] = await Promise.all([
    supabase.from("fixtures").select("*").order("match_date", { ascending: true }),
    supabase.from("match_results").select("fixture_id, winning_team_id, losing_team_id, win_type, win_margin, team_a_runs, team_a_overs, team_b_runs, team_b_overs"),
  ]);

  if (fixturesRes.error) return NextResponse.json({ error: fixturesRes.error.message }, { status: 500 });

  // Build a map of fixture_id → result
  const resultMap: Record<string, unknown> = {};
  for (const r of resultsRes.data ?? []) {
    resultMap[r.fixture_id] = r;
  }

  const merged = (fixturesRes.data ?? []).map((f) => ({
    ...f,
    result: resultMap[f.fixture_id] ?? null,
  }));

  return NextResponse.json(merged);
}
