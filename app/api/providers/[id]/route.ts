import { NextRequest } from "next/server";
import { gatewayFetch, requireAuth } from "@/lib/gateway";

type Params = { params: { id: string } };

/** GET /api/providers/[id] */
export async function GET(req: NextRequest, { params }: Params) {
  const auth = req.headers.get("authorization");
  return gatewayFetch(req, `/v1/providers/${params.id}`, {
    method: "GET",
    token:  auth ?? undefined,
  });
}

/** PATCH /api/providers/[id] */
export async function PATCH(req: NextRequest, { params }: Params) {
  const guard = requireAuth(req);
  if ("status" in guard) return guard;
  const body = await req.json().catch(() => null);
  return gatewayFetch(req, `/v1/providers/${params.id}`, {
    method: "PATCH",
    body,
    token:  guard.token,
  });
}

/** DELETE /api/providers/[id] */
export async function DELETE(req: NextRequest, { params }: Params) {
  const guard = requireAuth(req);
  if ("status" in guard) return guard;
  return gatewayFetch(req, `/v1/providers/${params.id}`, {
    method: "DELETE",
    token:  guard.token,
  });
}
