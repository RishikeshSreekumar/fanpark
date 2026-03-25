import { NextRequest, NextResponse } from "next/server";

export function checkAdminAuth(request: NextRequest): NextResponse | null {
  const header = request.headers.get("x-admin-secret");
  const cookie = request.cookies.get("admin_session")?.value;
  const secret = process.env.ADMIN_SECRET;

  if (!secret || (header !== secret && cookie !== secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
