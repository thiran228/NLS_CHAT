import { NextRequest } from "next/server";
import { gatewayFetch, requireAuth } from "@/lib/gateway";

/** GET /api/firms?industry_id=... */
export async function GET(req: NextRequest) {
  const auth = req.headers.get("authorization");
  const qs   = req.nextUrl.search;
  return gatewayFetch(req, `/v1/firms${qs}`, {
    method: "GET",
    token:  auth ?? undefined,
  });
}

/** POST /api/firms */
export async function POST(req: NextRequest) {
  const guard = requireAuth(req);
  if ("status" in guard) return guard;
  const body = await req.json().catch(() => null);
  return gatewayFetch(req, "/v1/firms", {
    method: "POST",
    body,
    token:  guard.token,
  });
}
