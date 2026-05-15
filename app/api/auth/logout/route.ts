import { NextRequest } from "next/server";
import { gatewayFetch, requireAuth } from "@/lib/gateway";

/** POST /api/auth/logout */
export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if ("status" in auth) return auth; // 401

  const body = await req.json().catch(() => ({}));
  return gatewayFetch(req, "/v1/auth/logout", {
    method: "POST",
    body,
    token: auth.token,
  });
}
