import { NextRequest, NextResponse } from "next/server";
import { jwtDecode } from "jwt-decode";

// ── Rate limit store (in-memory — replace with Redis for multi-instance) ──────
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT      = 120;
const RATE_WINDOW_MS  = 60_000;
const AUTH_RATE_LIMIT = 10;
const AUTH_RATE_WINDOW = 60_000;

// ── Route tables ──────────────────────────────────────────────────────────────

/** API routes that don't require a Bearer token */
const PUBLIC_API_ROUTES = [
  "/api/auth/register",
  "/api/auth/login",
  "/api/auth/refresh",
  "/api/agents/chat",
];

/** Stricter rate limit applies to these API paths */
const AUTH_API_ROUTES = ["/api/auth"];

/** Page routes accessible without authentication */
const PUBLIC_PAGE_ROUTES = [
  "/dashboard",
  "/workspace",
  "/intake",
  "/legal-professionals",
  "/ai-settings",
  "/email-login",
  "/provider-email-login",
  "/admin-email-login",
  "/firm-email-login",
  "/provider-signup",
  "/firm-signup",
  "/firm-agreement",
  "/partner",
  "/login",
  "/email-verify",
  "/terms",
  "/privacy",
];

/**
 * Role → allowed page path prefixes.
 * A role may only access its own portal.
 * "user" may only access /dashboard and /account.
 */
const ROLE_ALLOWED_PREFIXES: Record<string, string[]> = {
  user:       ["/dashboard", "/account", "/cases", "/chat", "/workspace", "/intake", "/legal-professionals", "/ai-settings"],
  provider:   ["/provider"],
  admin:      ["/admin"],
  firm_admin: ["/firm"],
};

/** After login, each role lands here */
const ROLE_HOME: Record<string, string> = {
  user:       "/dashboard",
  provider:   "/provider/dashboard",
  admin:      "/admin/dashboard",
  firm_admin: "/firm/dashboard",
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

function checkRateLimit(key: string, limit: number, windowMs: number) {
  const now   = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    const resetAt = now + windowMs;
    rateLimitMap.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: limit - 1, resetAt };
  }
  entry.count++;
  return {
    allowed:   entry.count <= limit,
    remaining: Math.max(limit - entry.count, 0),
    resetAt:   entry.resetAt,
  };
}

/** Decode JWT without verifying signature (signature is verified by identity service) */
function extractRole(token: string): string | null {
  try {
    const payload = jwtDecode<{ role?: string }>(token);
    return payload.role ?? null;
  } catch {
    return null;
  }
}

function getToken(req: NextRequest): string | null {
  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice(7);
  return null;
}

// ── Middleware ─────────────────────────────────────────────────────────────────

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // ── 1. API routes ──────────────────────────────────────────────────────────
  if (pathname.startsWith("/api")) {
    const ip          = getIp(req);
    const isAuthRoute = AUTH_API_ROUTES.some(r => pathname.startsWith(r));
    const isPublic    = PUBLIC_API_ROUTES.some(r => pathname.startsWith(r));

    // Rate limiting
    const limit    = isAuthRoute ? AUTH_RATE_LIMIT  : RATE_LIMIT;
    const windowMs = isAuthRoute ? AUTH_RATE_WINDOW : RATE_WINDOW_MS;
    const rateKey  = `${isAuthRoute ? "auth" : "api"}:${ip}`;
    const rate     = checkRateLimit(rateKey, limit, windowMs);

    if (!rate.allowed) {
      return NextResponse.json(
        { code: "rate_limited", detail: "Too many requests. Please try again shortly." },
        {
          status: 429,
          headers: {
            "Retry-After":           String(Math.ceil((rate.resetAt - Date.now()) / 1000)),
            "X-RateLimit-Limit":     String(limit),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset":     String(rate.resetAt),
          },
        }
      );
    }

    // Auth check on protected API routes
    if (!isPublic) {
      const token = getToken(req);
      if (!token) {
        return NextResponse.json(
          { code: "unauthorized", detail: "Authentication required" },
          { status: 401 }
        );
      }
    }

    const requestId = crypto.randomUUID();
    const res = NextResponse.next();
    res.headers.set("X-Request-ID",           requestId);
    res.headers.set("X-RateLimit-Limit",      String(limit));
    res.headers.set("X-RateLimit-Remaining",  String(rate.remaining));
    res.headers.set("X-RateLimit-Reset",      String(rate.resetAt));
    return res;
  }

  // ── 2. Page routes — skip static assets, Next.js internals ────────────────
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // ── 3. Public pages — always accessible ───────────────────────────────────
  const isPublicPage = PUBLIC_PAGE_ROUTES.some(p =>
    pathname === p || pathname.startsWith(p + "/")
  );
  if (isPublicPage) return NextResponse.next();

  // ── 4. Root "/" — let app/page.tsx handle role-based redirect client-side
  if (pathname === "/") return NextResponse.next();

  // ── 5. Protected page routes ──────────────────────────────────────────────
  // Cookies are set client-side by StoreHydration after React boots.
  // On a hard refresh or direct URL entry, cookies may not exist yet.
  // We let the shell's _hydrated + LoginGate handle auth client-side.
  // The middleware only enforces cross-role access (provider visiting /admin, etc.)
  //
  // nls-user-role holds the frontend store role (e.g. "firm_admin") and is the
  // primary source for routing. nls-access-token JWT role is the fallback, but
  // firm admins are registered as "admin" in the backend so the JWT alone is
  // insufficient to distinguish them from regular admins.
  const roleCookie  = req.cookies.get("nls-user-role")?.value ?? null;
  const tokenCookie = req.cookies.get("nls-access-token")?.value ?? null;

  if (!roleCookie && !tokenCookie) {
    // No cookies — pass through and let the shell's LoginGate handle it.
    // This prevents redirect loops on hard refresh of authenticated pages.
    return NextResponse.next();
  }

  // ── 6. Role enforcement — only redirect if we can confirm the wrong role ──
  const role = roleCookie ?? (tokenCookie ? extractRole(tokenCookie) : null);

  if (role) {
    const allowedPrefixes = ROLE_ALLOWED_PREFIXES[role] ?? [];
    const isAllowed = allowedPrefixes.some(p =>
      pathname === p || pathname.startsWith(p + "/")
    );

    if (!isAllowed) {
      // Confirmed wrong role — redirect to correct home
      const url = req.nextUrl.clone();
      url.pathname = ROLE_HOME[role] ?? "/dashboard";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all routes except static files
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
