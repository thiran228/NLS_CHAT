import { NextRequest } from "next/server";
import { gatewayFetch, requireAuth } from "@/lib/gateway";

type Params = { params: { id: string } };

// GET  /api/conversations/[id]/messages  — fetch message history
// POST /api/conversations/[id]/messages  — send a new message (non-streaming)

export async function GET(req: NextRequest, { params }: Params) {
  const auth = requireAuth(req);
  if ("status" in auth) return auth;

  return gatewayFetch(req, `/api/v1/conversations/${params.id}/messages`, {
    method: "GET",
    token:  auth.token,
  });
}

export async function POST(req: NextRequest, { params }: Params) {
  const auth = requireAuth(req);
  if ("status" in auth) return auth;

  const body = await req.json().catch(() => null);
  if (!body?.content) {
    const { NextResponse } = await import("next/server");
    return NextResponse.json(
      { code: "bad_request", detail: "Missing content field" },
      { status: 400 }
    );
  }

  return gatewayFetch(req, `/api/v1/conversations/${params.id}/messages`, {
    method: "POST",
    body,
    token:  auth.token,
  });
}
