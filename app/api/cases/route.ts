import { NextRequest } from "next/server";
import { gatewayFetch, requireAuth } from "@/lib/gateway";

// GET  /api/cases  — list user's cases
// POST /api/cases  — create a new case

export async function GET(req: NextRequest) {
  const auth = requireAuth(req);
  if ("status" in auth) return auth;

  return gatewayFetch(req, "/api/v1/cases", {
    method: "GET",
    token:  auth.token,
  });
}

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if ("status" in auth) return auth;

  const body = await req.json().catch(() => null);
  if (!body) {
    const { NextResponse } = await import("next/server");
    return NextResponse.json(
      { code: "bad_request", detail: "Invalid JSON body" },
      { status: 400 }
    );
  }

  return gatewayFetch(req, "/api/v1/cases", {
    method: "POST",
    body,
    token:  auth.token,
  });
}
