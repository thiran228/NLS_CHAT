import { NextRequest } from "next/server";
import { gatewayFetch } from "@/lib/gateway";

/** POST /api/auth/register */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  return gatewayFetch(req, "/v1/auth/register", { method: "POST", body });
}
