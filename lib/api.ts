// All requests go to /api/* (Next.js route handlers).
// The route handlers forward to BACKEND_URL (FastAPI).
// The browser never knows the FastAPI URL exists.
//
// To switch from local FastAPI to AWS ECS:
//   Change BACKEND_URL in your environment — nothing here changes.

const GATEWAY = "/api";

// ── Token helper ──────────────────────────────────────────────────────────────
function getToken(): string | null {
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

// ── Typed error ───────────────────────────────────────────────────────────────
export class GatewayError extends Error {
  constructor(message: string, public code: string, public status: number) {
    super(message);
    this.name = "GatewayError";
  }
}

// ── Base fetch ────────────────────────────────────────────────────────────────
async function gatewayFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token   = getToken();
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

// ── Verb helpers ──────────────────────────────────────────────────────────────
// ── One-off fetch with explicit token (for use before setUser is called) ──────
async function gatewayFetchWithToken<T>(path: string, method: string, body: unknown, token: string): Promise<T> {
  const res = await fetch(`${GATEWAY}${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { detail?: string };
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

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  sendOtp:    (phone: string)                       => api.post<void>("/auth",                    { action: "send_otp",    phone }),
  verifyOtp:  (phone: string, code: string)         => api.post<{ isNewUser: boolean }>("/auth",  { action: "verify_otp",  phone, code }),
  login:      (phone: string, password: string)     => api.post<AuthResponse>("/auth",            { action: "login",       phone, password }),
  signup:     (data: SignupInput)                   => api.post<AuthResponse>("/auth",            { action: "signup",      ...data }),
  loginEmail: (email: string, code: string)         => api.post<AuthResponse>("/auth",            { action: "login_email", email, code }),
};

// ── Cases ─────────────────────────────────────────────────────────────────────
export const casesApi = {
  list:    ()                      => api.get<Case[]>("/cases"),
  get:     (id: string)            => api.get<Case>(`/cases/${id}`),
  create:  (data: CreateCaseInput) => api.post<Case>("/cases", data),
  submit:  (id: string)            => api.post<Case>(`/cases/${id}?action=submit`, {}),
  abandon: (id: string)            => api.post<Case>(`/cases/${id}?action=abandon`, {}),
};

// ── Conversations ─────────────────────────────────────────────────────────────
export const conversationsApi = {
  getMessages:  (id: string)                  => api.get<Message[]>(`/conversations/${id}/messages`),
  sendMessage:  (id: string, content: string) => api.post<Message>(`/conversations/${id}/messages`, { content }),
  streamMessage: (id: string, content: string): Promise<Response> => {
    const token = getToken();
    return fetch(`${GATEWAY}/conversations/${id}/stream`, {
      method:  "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ content }),
    });
  },
};

// ── Providers ─────────────────────────────────────────────────────────────────
export const providersApi = {
  list:      (industryId?: string) => api.get<Provider[]>(`/providers${industryId ? `?industry_id=${industryId}` : ""}`),
  getBySlug: (slug: string)        => api.get<Provider>(`/providers/${slug}`),
  getById:   (id: string)          => api.get<Provider>(`/providers/${id}`),
  create:    (data: CreateProviderInput, token?: string) =>
    token
      ? gatewayFetchWithToken<CreateProviderResponse>("/providers", "POST", data, token)
      : api.post<CreateProviderResponse>("/providers", data),
  update:    (id: string, data: UpdateProviderInput) => api.patch<Provider>(`/providers/${id}`, data),
  remove:    (id: string)          => api.delete<void>(`/providers/${id}`),
};

// ── Firms ─────────────────────────────────────────────────────────────────────
export const firmsApi = {
  list:   (industryId?: string) => api.get<Firm[]>(`/firms${industryId ? `?industry_id=${industryId}` : ""}`),
  get:    (id: string)          => api.get<Firm>(`/firms/${id}`),
  create: (data: CreateFirmInput, token?: string) =>
    token
      ? gatewayFetchWithToken<CreateFirmResponse>("/firms", "POST", data, token)
      : api.post<CreateFirmResponse>("/firms", data),
  update: (id: string, data: UpdateFirmInput) => api.patch<Firm>(`/firms/${id}`, data),
  remove: (id: string)          => api.delete<void>(`/firms/${id}`),
};

// ── Provider Agents ───────────────────────────────────────────────────────────
export const agentsApi = {
  list:   (providerId: string)                              => api.get<Agent[]>(`/providers/${providerId}/agents`),
  get:    (providerId: string, agentId: string)             => api.get<Agent>(`/providers/${providerId}/agents/${agentId}`),
  create: (providerId: string, data: CreateAgentInput)      => api.post<Agent>(`/providers/${providerId}/agents`, data),
  update: (providerId: string, agentId: string, data: UpdateAgentInput) =>
                                                               api.patch<Agent>(`/providers/${providerId}/agents/${agentId}`, data),
  remove: (providerId: string, agentId: string)             => api.delete<void>(`/providers/${providerId}/agents/${agentId}`),
};

// ── Tokens ────────────────────────────────────────────────────────────────────
export const tokensApi = {
  getBalance: () => api.get<TokenBalance>("/tokens"),
};

// ── Types ─────────────────────────────────────────────────────────────────────
export interface AuthResponse { token: string; user: User; }
export interface User { id: string; name: string; phone?: string; email?: string; role: "user" | "provider" | "admin"; }
export interface SignupInput { phone: string; firstName: string; lastName: string; password: string; email: string; }
export interface Case { id: string; title: string; status: string; urgency_level: string; intake_channel: string; created_at: string; }
export interface CreateCaseInput { title: string; description: string; industry_id: string; service_category_id: string; jurisdiction: string; urgency_level?: string; }
export interface Message { id: string; sender_type: string; content: string | null; content_type: string; tokens_used: number | null; created_at: string; }
export interface TokenBalance { balance_total: number; balance_used: number; balance_remaining: number; plan_tier: string; }

// Provider types
export interface Provider { id: string; slug: string; full_name: string; title: string | null; bio: string | null; rating_avg: number | null; rating_count: number; is_published: boolean; account_status: string; specialties: string[]; jurisdictions: string[]; languages: string[]; }
export interface CreateProviderInput { full_name: string; industry_id: string; firm_id: string; title?: string; bio?: string; specialties?: string[]; jurisdictions?: string[]; languages?: string[]; linkedin_url?: string; website_url?: string; }
export interface CreateProviderResponse { provider_id: string; slug: string; account_status: string; }
export interface UpdateProviderInput { full_name?: string; title?: string; bio?: string; specialties?: string[]; jurisdictions?: string[]; languages?: string[]; linkedin_url?: string; website_url?: string; }

// Firm types
export interface Firm { firm_id: string; name: string; slug: string; industry_id: string; description?: string; city?: string; country?: string; email?: string; website_url?: string; active: boolean; }
export interface CreateFirmInput { name: string; industry_id: string; description?: string; city?: string; state?: string; country?: string; phone?: string; email?: string; website_url?: string; logo_url?: string; }
export interface CreateFirmResponse { firm_id: string; slug: string; }
export interface UpdateFirmInput { name?: string; description?: string; city?: string; state?: string; country?: string; phone?: string; email?: string; website_url?: string; logo_url?: string; }

// Agent types
export interface IntakeQuestion { id: number; question: string; }
export interface Agent { id: string; provider_id: string; agent_name: string; welcome_message: string | null; system_prompt: string | null; intake_questions: IntakeQuestion[] | null; is_published: boolean; created_at: string; updated_at: string | null; }
export interface CreateAgentInput { agent_name: string; welcome_message?: string; system_prompt?: string; intake_questions?: IntakeQuestion[]; }
export interface UpdateAgentInput { agent_name?: string; welcome_message?: string; system_prompt?: string; intake_questions?: IntakeQuestion[]; is_published?: boolean; }
