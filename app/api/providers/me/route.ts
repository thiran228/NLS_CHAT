import { NextRequest } from "next/server";
import { gatewayFetch, requireAuth } from "@/lib/gateway";

/** GET /api/providers/me — returns the provider profile for the authenticated user */
export async function GET(req: NextRequest) {
  const guard = requireAuth(req);
  if ("status" in guard) return guard;
  return gatewayFetch(req, "/v1/providers/me", {
    method: "GET",
    token:  guard.token,
  });
}
