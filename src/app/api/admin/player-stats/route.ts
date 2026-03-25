import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAdminAuth } from "@/lib/admin-auth";

// GET — list all players for a team
export async function GET(request: NextRequest) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const teamId = request.nextUrl.searchParams.get("team");
  const supabase = await createClient();

  const query = supabase.from("player_season_stats").select("*").order("season_runs", { ascending: false });
  if (teamId) query.eq("team_id", teamId);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// POST — upsert one or many player stat rows
export async function POST(request: NextRequest) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const body = await request.json();
  const rows = Array.isArray(body) ? body : [body];

  const supabase = await createClient();
  const { error } = await supabase
    .from("player_season_stats")
    .upsert(rows.map((r) => ({ ...r, updated_at: new Date().toISOString() })), { onConflict: "player_id" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, count: rows.length });
}
