import { NextRequest, NextResponse } from "next/server";

interface TokenPayload {
  userId: string;
  username: string;
  role: "user" | "admin";
  personId?: string;
  exp?: number;
}

/**
 * Decode JWT payload without signature verification.
 * Safe for middleware routing decisions — actual verification
 * happens in API routes (Node.js runtime with jsonwebtoken).
 */
function decodeToken(token: string): TokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    // atob is available in the Edge runtime
    const payload = JSON.parse(atob(parts[1])) as TokenPayload;
    // Reject expired tokens
    if (payload.exp && payload.exp < Date.now() / 1000) return null;
    return payload;
  } catch {
    return null;
  }
}

function getPayload(req: NextRequest): TokenPayload | null {
  const token = req.cookies.get("auth_token")?.value;
  if (!token) return null;
  return decodeToken(token);
}

const PUBLIC_PATHS = ["/login", "/api/auth/login", "/api/auth/register"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public paths
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    // If already authenticated and visiting /login, redirect to home
    if (pathname === "/login") {
      const payload = getPayload(req);
      if (payload) {
        return NextResponse.redirect(new URL("/", req.url));
      }
    }
    return NextResponse.next();
  }

  // Allow all other API routes (they handle their own auth)
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // Protect page routes
  const payload = getPayload(req);
  if (!payload) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Non-admin users without a personId must complete onboarding first
  if (
    payload.role !== "admin" &&
    !payload.personId &&
    pathname !== "/onboarding"
  ) {
    return NextResponse.redirect(new URL("/onboarding", req.url));
  }

  // Admin-only routes
  if (pathname.startsWith("/admin") && payload.role !== "admin") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
