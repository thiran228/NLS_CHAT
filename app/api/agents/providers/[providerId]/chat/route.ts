import { NextRequest } from "next/server";
import { gatewayFetch } from "@/lib/gateway";

// POST /api/agents/providers/[providerId]/chat
// Proxies to ai-agents-service: POST /v1/agents/providers/{provider_id}/chat
// Body: { message, conversation_id?, history?, is_first_message? }
// Response: { answer, conversation_id, welcome_message, intake_questions }

type Params = { params: { providerId: string } };

export async function POST(req: NextRequest, { params }: Params) {
  const body = await req.json().catch(() => null);
  if (!body?.message) {
    const { NextResponse } = await import("next/server");
    return NextResponse.json(
      { code: "bad_request", detail: "Missing message field" },
      { status: 400 }
    );
  }

  const authHeader = req.headers.get("authorization");

  return gatewayFetch(req, `/v1/agents/providers/${params.providerId}/chat`, {
    method: "POST",
    body,
    token:  authHeader ?? undefined,
  });
}
