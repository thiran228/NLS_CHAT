import { NextRequest } from "next/server";
import { gatewayFetch } from "@/lib/gateway";

/** POST /api/auth/login */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  return gatewayFetch(req, "/v1/auth/login", { method: "POST", body });
}
