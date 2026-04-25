import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAdminAuth } from "@/lib/admin-auth";
import { recomputeStandingsFromResults } from "@/lib/standings-calculator";

export async function GET(request: NextRequest) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("match_results")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const body = await request.json();
  const supabase = await createClient();

  const isNoResult = body.win_type === "no_result";

  const { error } = await supabase.from("match_results").insert({
    fixture_id:       body.fixture_id,
    winning_team_id:  isNoResult ? null : body.winning_team_id,
    losing_team_id:   isNoResult ? null : body.losing_team_id,
    win_type:         body.win_type,
    win_margin:       isNoResult ? null : body.win_margin,
    team_a_runs:      isNoResult ? null : body.team_a_runs,
    team_a_overs:     isNoResult ? null : body.team_a_overs,
    team_a_allout:    isNoResult ? false : body.team_a_allout,
    team_b_runs:      isNoResult ? null : body.team_b_runs,
    team_b_overs:     isNoResult ? null : body.team_b_overs,
    team_b_allout:    isNoResult ? false : body.team_b_allout,
    match_quota:      body.match_quota ?? null,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await supabase
    .from("fixtures")
    .update({
      status: isNoResult ? "abandoned" : "completed",
      result_entered: true,
      winning_team_id: isNoResult ? null : body.winning_team_id,
    })
    .eq("fixture_id", body.fixture_id);

  // Auto-recompute standings from all match results
  try {
    const standings = await recomputeStandingsFromResults(supabase);
    await supabase.from("standings").upsert(standings, { onConflict: "team_id" });
    await supabase
      .from("inflection_point_cache")
      .delete()
      .neq("cache_id", "00000000-0000-0000-0000-000000000000");
  } catch (err) {
    // Result is already saved — log and allow admin to recompute manually
    console.error("[standings-recompute]", err);
  }

  return NextResponse.json({ ok: true });
}
