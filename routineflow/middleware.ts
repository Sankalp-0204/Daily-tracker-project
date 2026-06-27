import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { ROUTES } from "@/lib/constants";

// ─── Protected route prefixes ─────────────────────────────────────────────────
const PROTECTED_PREFIXES = ["/dashboard"];
const AUTH_ROUTES = [ROUTES.LOGIN, ROUTES.REGISTER, ROUTES.FORGOT_PASSWORD, ROUTES.RESET_PASSWORD];

/**
 * Next.js Proxy (formerly Middleware) — runs on every matched request.
 *
 * Responsibilities:
 * 1. Refresh the Supabase session (keep JWT alive).
 * 2. Redirect unauthenticated users away from protected routes.
 * 3. Redirect authenticated users away from auth routes (login/register).
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Refresh session and get current user
  const { supabaseResponse, user } = await updateSession(request);

  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname === route);

  // Unauthenticated user → redirect to login
  if (isProtected && !user) {
    const loginUrl = new URL(ROUTES.LOGIN, request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Authenticated user → redirect away from auth pages
  if (isAuthRoute && user) {
    return NextResponse.redirect(new URL(ROUTES.DASHBOARD, request.url));
  }

  return supabaseResponse;
}

// ─── Matcher ──────────────────────────────────────────────────────────────────

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static   (static files)
     * - _next/image    (image optimisation)
     * - favicon.ico
     * - public folder assets
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
