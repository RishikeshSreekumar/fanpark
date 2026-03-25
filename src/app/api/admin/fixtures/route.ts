import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAdminAuth } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("fixtures")
    .select("*")
    .order("match_date");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const body = await request.json();
  const { fixture_id, team_a_id, team_b_id, match_date, venue, status } = body;

  if (!fixture_id || !team_a_id || !team_b_id || !match_date) {
    return NextResponse.json(
      { error: "fixture_id, team_a_id, team_b_id, and match_date are required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.from("fixtures").insert({
    fixture_id,
    team_a_id,
    team_b_id,
    match_date,
    venue: venue || null,
    status: status || "scheduled",
    result_entered: false,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
