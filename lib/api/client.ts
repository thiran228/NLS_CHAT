// Base fetch infrastructure — shared by all domain API clients.
// Do not put domain logic here; use the domain files (cases.ts, providers.ts, etc.)

const GATEWAY = "/api";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("nls-auth");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: { token?: string } };
    return parsed?.state?.token ?? null;
  } catch {
    return null;
  }
}

export class GatewayError extends Error {
  constructor(message: string, public code: string, public status: number) {
    super(message);
    this.name = "GatewayError";
  }
}

async function gatewayFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((init.headers as Record<string, string>) ?? {}),
  };

  const res = await fetch(`${GATEWAY}${path}`, { ...init, headers });

  if (res.status === 401) {
    if (typeof window !== "undefined") {
      localStorage.removeItem("nls-auth");
      window.location.href = "/";
    }
    throw new GatewayError("Session expired. Please log in again.", "unauthorized", 401);
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ code: "error", detail: res.statusText }));
    throw new GatewayError(err.detail ?? "Request failed", err.code ?? "error", res.status);
  }

  return res.json() as Promise<T>;
}

export async function gatewayFetchWithToken<T>(
  path: string,
  method: string,
  body: unknown,
  token: string
): Promise<T> {
  const res = await fetch(`${GATEWAY}${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { detail?: string };
    throw new GatewayError(err.detail ?? `Request failed (${res.status})`, "api_error", res.status);
  }
  return res.json() as Promise<T>;
}

export const api = {
  get:    <T>(path: string)                => gatewayFetch<T>(path),
  post:   <T>(path: string, body: unknown) => gatewayFetch<T>(path, { method: "POST",  body: JSON.stringify(body) }),
  patch:  <T>(path: string, body: unknown) => gatewayFetch<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  delete: <T>(path: string)               => gatewayFetch<T>(path, { method: "DELETE" }),
};
