import { NextRequest, NextResponse } from "next/server";

const ADMIN_SECRET = process.env.ADMIN_SECRET ?? "";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow the login page and auth API through
  if (pathname === "/admin/login" || pathname.startsWith("/api/admin/auth")) {
    // If already authenticated and visiting login, redirect to dashboard
    if (pathname === "/admin/login") {
      const session = request.cookies.get("admin_session")?.value;
      if (session && ADMIN_SECRET && session === ADMIN_SECRET) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    }
    return NextResponse.next();
  }

  // Protect all /admin/* routes with cookie check
  const session = request.cookies.get("admin_session")?.value;
  if (!session || !ADMIN_SECRET || session !== ADMIN_SECRET) {
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
