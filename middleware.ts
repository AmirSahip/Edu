import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Edge-safe guard (no bcrypt / Prisma imports).
 * Full role checks also happen in Server Components.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken =
    request.cookies.get("authjs.session-token")?.value ||
    request.cookies.get("__Secure-authjs.session-token")?.value;

  const isLoggedIn = Boolean(sessionToken);
  const protectedPaths = ["/dashboard", "/favorites", "/my-vocabulary", "/admin"];
  const isProtected = protectedPaths.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );

  if (isProtected && !isLoggedIn) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/favorites/:path*",
    "/my-vocabulary/:path*",
    "/admin/:path*",
  ],
};
