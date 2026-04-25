import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAdminAuth } from "@/lib/admin-auth";
import { recomputeStandingsFromResults } from "@/lib/standings-calculator";

async function recomputeAndClearCache(supabase: Awaited<ReturnType<typeof createClient>>) {
  const standings = await recomputeStandingsFromResults(supabase);
  await supabase.from("standings").upsert(standings, { onConflict: "team_id" });
  await supabase
    .from("inflection_point_cache")
    .delete()
    .neq("cache_id", "00000000-0000-0000-0000-000000000000");
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const { id } = await params;
  const body = await request.json();
  const supabase = await createClient();

  const isNoResult = body.win_type === "no_result";

  const { error } = await supabase
    .from("match_results")
    .update({
      winning_team_id: isNoResult ? null : body.winning_team_id,
      losing_team_id:  isNoResult ? null : body.losing_team_id,
      win_type:        body.win_type,
      win_margin:      isNoResult ? null : body.win_margin,
      team_a_runs:     isNoResult ? null : body.team_a_runs,
      team_a_overs:    isNoResult ? null : body.team_a_overs,
      team_a_allout:   isNoResult ? false : body.team_a_allout,
      team_b_runs:     isNoResult ? null : body.team_b_runs,
      team_b_overs:    isNoResult ? null : body.team_b_overs,
      team_b_allout:   isNoResult ? false : body.team_b_allout,
      match_quota:     body.match_quota ?? null,
    })
    .eq("result_id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await supabase
    .from("fixtures")
    .update({
      status: isNoResult ? "abandoned" : "completed",
      winning_team_id: isNoResult ? null : body.winning_team_id,
    })
    .eq("fixture_id", body.fixture_id);

  try {
    await recomputeAndClearCache(supabase);
  } catch (err) {
    console.error("[standings-recompute]", err);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const { id } = await params;
  const supabase = await createClient();

  // Get fixture_id before deleting
  const { data: result } = await supabase
    .from("match_results")
    .select("fixture_id")
    .eq("result_id", id)
    .single();

  if (!result) return NextResponse.json({ error: "Result not found" }, { status: 404 });

  const { error } = await supabase
    .from("match_results")
    .delete()
    .eq("result_id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Revert fixture to scheduled
  await supabase
    .from("fixtures")
    .update({ status: "scheduled", result_entered: false, winning_team_id: null })
    .eq("fixture_id", result.fixture_id);

  try {
    await recomputeAndClearCache(supabase);
  } catch (err) {
    console.error("[standings-recompute]", err);
  }

  return NextResponse.json({ ok: true });
}
