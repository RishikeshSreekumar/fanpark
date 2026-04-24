import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAdminAuth } from "@/lib/admin-auth";
import { recomputeStandingsFromResults } from "@/lib/standings-calculator";

export async function POST(request: NextRequest) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const supabase = await createClient();

  try {
    const standings = await recomputeStandingsFromResults(supabase);

    const { error } = await supabase
      .from("standings")
      .upsert(standings, { onConflict: "team_id" });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await supabase
      .from("inflection_point_cache")
      .delete()
      .neq("cache_id", "00000000-0000-0000-0000-000000000000");

    return NextResponse.json({ ok: true, standings });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
