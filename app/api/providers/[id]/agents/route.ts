import { NextRequest } from "next/server";
import { gatewayFetch, requireAuth } from "@/lib/gateway";

type Params = { params: { id: string } };

/** GET /api/providers/[id]/agents */
export async function GET(req: NextRequest, { params }: Params) {
  const guard = requireAuth(req);
  if ("status" in guard) return guard;
  return gatewayFetch(req, `/v1/providers/${params.id}/agents`, {
    method: "GET",
    token:  guard.token,
  });
}

/** POST /api/providers/[id]/agents */
export async function POST(req: NextRequest, { params }: Params) {
  const guard = requireAuth(req);
  if ("status" in guard) return guard;
  const body = await req.json().catch(() => null);
  return gatewayFetch(req, `/v1/providers/${params.id}/agents`, {
    method: "POST",
    body,
    token:  guard.token,
  });
}
