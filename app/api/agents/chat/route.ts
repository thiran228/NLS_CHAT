import { NextRequest } from "next/server";
import { gatewayFetch } from "@/lib/gateway";

// POST /api/agents/chat
// Proxies to ai-agents-service: POST /v1/agents/chat
// Body: { message, industry_id?, conversation_id?, history?, context? }
// Response: { answer, conversation_id, should_recommend, recommendations }

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.message) {
    const { NextResponse } = await import("next/server");
    return NextResponse.json(
      { code: "bad_request", detail: "Missing message field" },
      { status: 400 }
    );
  }

  const authHeader = req.headers.get("authorization");

  return gatewayFetch(req, "/v1/agents/chat", {
    method: "POST",
    body,
    token:  authHeader ?? undefined,
  });
}
