import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Edge-safe guard. Checks any Auth.js session cookie variant (incl. chunked).
 * Authoritative checks still run in Server Components via auth().
 */
function hasSessionCookie(request: NextRequest) {
  const names = request.cookies.getAll().map((c) => c.name);
  return names.some(
    (name) =>
      name === "authjs.session-token" ||
      name === "__Secure-authjs.session-token" ||
      name === "next-auth.session-token" ||
      name === "__Secure-next-auth.session-token" ||
      name.startsWith("authjs.session-token.") ||
      name.startsWith("__Secure-authjs.session-token.")
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoggedIn = hasSessionCookie(request);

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

  // Do not bounce logged-in users away from /login here —
  // the page decides via auth() to avoid cookie/session mismatch loops.

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/favorites",
    "/favorites/:path*",
    "/my-vocabulary",
    "/my-vocabulary/:path*",
    "/admin",
    "/admin/:path*",
  ],
};
