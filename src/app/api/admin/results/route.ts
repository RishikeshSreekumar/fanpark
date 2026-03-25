import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAdminAuth } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const body = await request.json();
  const supabase = await createClient();

  const { error } = await supabase.from("match_results").insert({
    fixture_id: body.fixture_id,
    winning_team_id: body.winning_team_id,
    losing_team_id: body.losing_team_id,
    win_type: body.win_type,
    win_margin: body.win_margin,
    team_a_runs: body.team_a_runs,
    team_a_overs: body.team_a_overs,
    team_a_allout: body.team_a_allout,
    team_b_runs: body.team_b_runs,
    team_b_overs: body.team_b_overs,
    team_b_allout: body.team_b_allout,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await supabase
    .from("fixtures")
    .update({ status: "completed", result_entered: true, winning_team_id: body.winning_team_id })
    .eq("fixture_id", body.fixture_id);

  return NextResponse.json({ ok: true });
}
