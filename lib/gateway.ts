import { NextRequest, NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://18.117.109.58:8000";

// ── Error shape matches FastAPI's default ─────────────────────────────────────
export interface GatewayError {
  code: string;
  detail: string;
  status: number;
}

// ── Extract Bearer token from the incoming Next.js request ────────────────────
export function extractToken(req: NextRequest): string | null {
  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) return auth;
  return null;
}

// ── Core proxy function ───────────────────────────────────────────────────────
// Forwards the request to FastAPI, adds the auth token, returns the response.
// All route handlers call this — they never touch BACKEND_URL directly.
export async function gatewayFetch(
  req: NextRequest,
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string | null;
    stream?: boolean;
  } = {}
): Promise<NextResponse> {
  const { method = req.method, body, token, stream = false } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Request-ID": crypto.randomUUID(),
  };

  if (token) headers["Authorization"] = token;

  try {
    const backendRes = await fetch(`${BACKEND}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      // Required for streaming — don't buffer the response
      ...(stream ? { duplex: "half" } : {}),
    });

    // ── Streaming — pipe straight through ─────────────────────────────────
    if (stream && backendRes.body) {
      return new NextResponse(backendRes.body, {
        status: backendRes.status,
        headers: {
          "Content-Type":  "text/event-stream",
          "Cache-Control": "no-cache",
          "X-Accel-Buffering": "no",
        },
      });
    }

    // ── Normal JSON response ───────────────────────────────────────────────
    const data = await backendRes.json().catch(() => ({
      code: "parse_error",
      detail: "Invalid response from backend",
    }));

    return NextResponse.json(data, { status: backendRes.status });

  } catch (err) {
    // Backend is down or unreachable
    console.error(`[gateway] ${method} ${path} failed:`, err);
    return NextResponse.json(
      { code: "backend_unavailable", detail: "Service temporarily unavailable" },
      { status: 503 }
    );
  }
}

// ── Auth guard helper ─────────────────────────────────────────────────────────
// Returns the token if present, or a 401 NextResponse if not.
export function requireAuth(
  req: NextRequest
): { token: string } | NextResponse {
  const token = extractToken(req);
  if (!token) {
    return NextResponse.json(
      { code: "unauthorized", detail: "Authentication required" },
      { status: 401 }
    );
  }
  return { token };
}
