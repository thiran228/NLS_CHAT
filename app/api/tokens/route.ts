import { NextRequest } from "next/server";
import { gatewayFetch, requireAuth } from "@/lib/gateway";

// GET /api/tokens  — fetch current token balance for the logged-in user
// Used by the upgrade banner and token meter to show real usage

export async function GET(req: NextRequest) {
  const auth = requireAuth(req);
  if ("status" in auth) return auth;

  return gatewayFetch(req, "/api/v1/tokens/balance", {
    method: "GET",
    token:  auth.token,
  });
}
