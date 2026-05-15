import { NextRequest } from "next/server";
import { gatewayFetch, requireAuth } from "@/lib/gateway";

// GET /api/providers?industry_id=...
// Public-ish — token forwarded if present, but not required for browsing
export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  const qs   = req.nextUrl.search;
  return gatewayFetch(req, `/v1/providers${qs}`, {
    method: "GET",
    token:  auth ?? undefined,
  });
}

// POST /api/providers — create provider profile (requires auth)
export async function POST(req: NextRequest) {
  const guard = requireAuth(req);
  if ("status" in guard) return guard;
  const body = await req.json().catch(() => null);
  return gatewayFetch(req, "/v1/providers", {
    method: "POST",
    body,
    token:  guard.token,
  });
}
