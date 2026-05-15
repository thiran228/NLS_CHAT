import { NextRequest } from "next/server";
import { gatewayFetch, requireAuth } from "@/lib/gateway";

type Params = { params: { id: string } };

// GET   /api/cases/[id]         — get case detail
// PATCH /api/cases/[id]         — update case
// POST  /api/cases/[id]?action= — submit, abandon etc.

export async function GET(req: NextRequest, { params }: Params) {
  const auth = requireAuth(req);
  if ("status" in auth) return auth;

  return gatewayFetch(req, `/api/v1/cases/${params.id}`, {
    method: "GET",
    token:  auth.token,
  });
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const auth = requireAuth(req);
  if ("status" in auth) return auth;

  const body = await req.json().catch(() => null);

  return gatewayFetch(req, `/api/v1/cases/${params.id}`, {
    method: "PATCH",
    body,
    token:  auth.token,
  });
}

export async function POST(req: NextRequest, { params }: Params) {
  const auth = requireAuth(req);
  if ("status" in auth) return auth;

  // ?action=submit | abandon | reopen
  const action = req.nextUrl.searchParams.get("action") ?? "submit";
  const body   = await req.json().catch(() => ({}));

  return gatewayFetch(req, `/api/v1/cases/${params.id}/${action}`, {
    method: "POST",
    body,
    token:  auth.token,
  });
}
