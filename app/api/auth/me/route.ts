import { NextRequest } from "next/server";
import { gatewayFetch, requireAuth } from "@/lib/gateway";

/** GET /api/auth/me */
export async function GET(req: NextRequest) {
  const auth = requireAuth(req);
  if ("status" in auth) return auth; // 401

  return gatewayFetch(req, "/v1/users/me", {
    method: "GET",
    token: auth.token,
  });
}
