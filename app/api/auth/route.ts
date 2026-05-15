import { NextRequest } from "next/server";
import { gatewayFetch } from "@/lib/gateway";

// POST /api/auth
// Body: { action: "send_otp" | "verify_otp" | "login" | "signup", ...payload }
//
// This single endpoint handles the full auth flow.
// The `action` field routes to the correct FastAPI endpoint.
//
// Public — no auth token required (enforced by middleware PUBLIC_ROUTES).

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  if (!body?.action) {
    const { NextResponse } = await import("next/server");
    return NextResponse.json(
      { code: "bad_request", detail: "Missing action field" },
      { status: 400 }
    );
  }

  const actionMap: Record<string, string> = {
    send_otp:   "/api/v1/auth/send-otp",
    verify_otp: "/api/v1/auth/verify-otp",
    login:      "/api/v1/auth/login",
    signup:     "/api/v1/auth/signup",
    refresh:    "/api/v1/auth/refresh",
  };

  const backendPath = actionMap[body.action];
  if (!backendPath) {
    const { NextResponse } = await import("next/server");
    return NextResponse.json(
      { code: "bad_request", detail: `Unknown action: ${body.action}` },
      { status: 400 }
    );
  }

  // Forward to FastAPI — no token needed for auth endpoints
  return gatewayFetch(req, backendPath, {
    method: "POST",
    body,
  });
}
