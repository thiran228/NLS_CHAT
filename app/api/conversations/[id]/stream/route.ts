import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/gateway";

const BACKEND = process.env.BACKEND_URL ?? "http://18.117.109.58:8000";

type Params = { params: { id: string } };

// POST /api/conversations/[id]/stream
//
// Streams an AI response token-by-token via Server-Sent Events.
// FastAPI sends:  data: {"token": "word"}
//                data: {"done": true}
//
// The frontend reads the stream with a ReadableStream reader and
// updates the message in the chatStore as tokens arrive.

export async function POST(req: NextRequest, { params }: Params) {
  const auth = requireAuth(req);
  if ("status" in auth) return auth;

  const body = await req.json().catch(() => null);
  if (!body?.content) {
    return NextResponse.json(
      { code: "bad_request", detail: "Missing content field" },
      { status: 400 }
    );
  }

  let backendRes: Response;

  try {
    backendRes = await fetch(
      `${BACKEND}/api/v1/conversations/${params.id}/messages/stream`,
      {
        method: "POST",
        headers: {
          "Authorization": auth.token,
          "Content-Type":  "application/json",
        },
        body: JSON.stringify(body),
      }
    );
  } catch {
    return NextResponse.json(
      { code: "backend_unavailable", detail: "Could not reach AI service" },
      { status: 503 }
    );
  }

  if (!backendRes.ok) {
    const err = await backendRes.json().catch(() => ({
      code: "stream_error",
      detail: "AI service returned an error",
    }));
    return NextResponse.json(err, { status: backendRes.status });
  }

  if (!backendRes.body) {
    return NextResponse.json(
      { code: "stream_error", detail: "No response body from AI service" },
      { status: 502 }
    );
  }

  // Pipe the SSE stream straight through to the browser.
  // The client reads this with:
  //   const reader = res.body.getReader()
  //   while (true) { const { done, value } = await reader.read(); ... }
  return new NextResponse(backendRes.body, {
    status: 200,
    headers: {
      "Content-Type":      "text/event-stream",
      "Cache-Control":     "no-cache",
      "Connection":        "keep-alive",
      "X-Accel-Buffering": "no",       // disables nginx buffering
    },
  });
}
