import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAdminAuth } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("standings")
    .select("*")
    .order("rank");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function PUT(request: NextRequest) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const standings = await request.json();
  const supabase = await createClient();

  for (const s of standings) {
    const { error } = await supabase
      .from("standings")
      .update({
        points: s.points,
        matches_played: s.matches_played,
        wins: s.wins,
        losses: s.losses,
        no_results: s.no_results,
        runs_scored_total: s.runs_scored_total,
        overs_faced_total: s.overs_faced_total,
        runs_conceded_total: s.runs_conceded_total,
        overs_bowled_total: s.overs_bowled_total,
        nrr: s.nrr,
        updated_at: new Date().toISOString(),
      })
      .eq("team_id", s.team_id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
