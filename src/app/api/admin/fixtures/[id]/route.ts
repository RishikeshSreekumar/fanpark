import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAdminAuth } from "@/lib/admin-auth";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = checkAdminAuth(request);
  if (authError) return authError;

  const { id } = await params;
  const body = await request.json();
  const supabase = await createClient();

  const updates: Record<string, unknown> = {};
  if (body.status !== undefined) updates.status = body.status;
  if (body.team_a_id !== undefined) updates.team_a_id = body.team_a_id;
  if (body.team_b_id !== undefined) updates.team_b_id = body.team_b_id;
  if (body.match_date !== undefined) updates.match_date = body.match_date;
  if (body.venue !== undefined) updates.venue = body.venue || null;

  const { error } = await supabase
    .from("fixtures")
    .update(updates)
    .eq("fixture_id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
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

  // Remove dependent rows before deleting the fixture
  await supabase.from("match_results").delete().eq("fixture_id", id);
  await supabase.from("inflection_point_cache").delete().eq("fixture_id", id);

  const { error } = await supabase
    .from("fixtures")
    .delete()
    .eq("fixture_id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
