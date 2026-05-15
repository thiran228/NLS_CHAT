/**
 * NLS Auth API Client
 * ===================
 * Typed wrappers for every identity-service auth endpoint, routed through
 * the Next.js API gateway layer (/api/auth/*).
 *
 * All functions throw an AuthApiError on non-2xx responses so callers
 * can catch and display the backend's detail message directly.
 *
 * Backend endpoints (via API Gateway → identity-service):
 *   POST /v1/auth/register   → register()
 *   POST /v1/auth/login      → login()
 *   POST /v1/auth/refresh    → refreshTokens()
 *   POST /v1/auth/logout     → logout()
 *   GET  /v1/users/me        → getMe()
 */

// ── Request / Response types (mirror backend schemas exactly) ────────────────

export type UserRole = "user" | "provider" | "admin" | "developer";

export interface RegisterPayload {
  email: string;
  password: string;
  full_name: string;
  role?: UserRole;
  phone?: string;
  jurisdiction?: string;
  language?: string;
  timezone?: string;
  // Provider-specific
  industry_id?: string;
  slug?: string;
  title?: string;
  bio?: string;
  specialties?: string[];
  jurisdictions?: string[];
  languages?: string[];
  linkedin_url?: string;
  website_url?: string;
  // Admin-specific
  admin_role?: string;
  // Developer-specific
  company_name?: string;
  developer_website_url?: string;
}

export interface RegisterResponse {
  user_id: string;
  email: string;
  full_name: string;
  role: string;
  provider_id?: string;
  admin_id?: string;
  developer_id?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  role: string;
  user_id: string;
}

export interface RefreshResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: string;
  phone?: string;
  jurisdiction?: string;
  account_status: string;
  language: string;
  timezone: string;
  provider_id?: string;
  admin_id?: string;
}

// ── Error class ──────────────────────────────────────────────────────────────

export class AuthApiError extends Error {
  constructor(
    public readonly code: string,
    public readonly detail: string,
    public readonly status: number
  ) {
    super(detail);
    this.name = "AuthApiError";
  }
}

// ── Internal fetch helper ────────────────────────────────────────────────────

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api";

async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(fetchOptions.headers as Record<string, string> ?? {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...fetchOptions,
    headers,
  });

  // Parse body — even error responses from FastAPI are JSON
  let data: unknown;
  try {
    data = await res.json();
  } catch {
    throw new AuthApiError("parse_error", "Invalid response from server", res.status);
  }

  if (!res.ok) {
    const err = data as {
      code?: string;
      detail?: string;
      error?: { code?: string; message?: string };
    };
    const code    = err.code    ?? err.error?.code    ?? "api_error";
    const message = err.detail  ?? err.error?.message ?? `Request failed with status ${res.status}`;
    throw new AuthApiError(code, message, res.status);
  }

  return data as T;
}

// ── Auth API functions ───────────────────────────────────────────────────────

/**
 * Register a new account (user, provider, admin, or developer).
 * POST /api/auth/register → /v1/auth/register
 */
export async function register(payload: RegisterPayload): Promise<RegisterResponse> {
  return apiFetch<RegisterResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Log in with email + password.
 * Returns an access token, refresh token, role, and user_id.
 * POST /api/auth/login → /v1/auth/login
 */
export async function login(payload: LoginPayload): Promise<TokenResponse> {
  return apiFetch<TokenResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Rotate the refresh token — gets a new access + refresh token pair.
 * The old refresh token is revoked server-side after this call.
 * POST /api/auth/refresh → /v1/auth/refresh
 */
export async function refreshTokens(refreshToken: string): Promise<RefreshResponse> {
  return apiFetch<RefreshResponse>("/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
}

/**
 * Log out — blacklists the access token JTI in Redis and revokes the
 * refresh token in the database.
 * POST /api/auth/logout → /v1/auth/logout
 */
export async function logout(accessToken: string, refreshToken?: string): Promise<void> {
  await apiFetch<{ message: string }>("/auth/logout", {
    method: "POST",
    token: accessToken,
    body: JSON.stringify({ refresh_token: refreshToken ?? null }),
  });
}

/**
 * Fetch the current authenticated user's profile.
 * GET /api/auth/me → /v1/users/me
 */
export async function getMe(accessToken: string): Promise<UserProfile> {
  return apiFetch<UserProfile>("/auth/me", {
    method: "GET",
    token: accessToken,
  });
}
