import { NextRequest } from "next/server";
import { gatewayFetch, requireAuth } from "@/lib/gateway";

type Params = { params: { id: string; agentId: string } };

/** GET /api/providers/[id]/agents/[agentId] */
export async function GET(req: NextRequest, { params }: Params) {
  const guard = requireAuth(req);
  if ("status" in guard) return guard;
  return gatewayFetch(req, `/v1/providers/${params.id}/agents/${params.agentId}`, {
    method: "GET",
    token:  guard.token,
  });
}

/** PATCH /api/providers/[id]/agents/[agentId] */
export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = requireAuth(req);
  if ("status" in guard) return guard;
  const body = await req.json().catch(() => null);
  return gatewayFetch(req, `/v1/providers/${params.id}/agents/${params.agentId}`, {
    method: "PATCH",
    body,
    token:  guard.token,
  });
}

/** DELETE /api/providers/[id]/agents/[agentId] */
export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = requireAuth(req);
  if ("status" in guard) return guard;
  return gatewayFetch(req, `/v1/providers/${params.id}/agents/${params.agentId}`, {
    method: "DELETE",
    token:  guard.token,
  });
}
