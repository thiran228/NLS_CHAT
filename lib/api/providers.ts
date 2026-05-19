import { api, gatewayFetchWithToken } from "./client";
import type {
  Provider, CreateProviderInput, CreateProviderResponse, UpdateProviderInput,
  Firm, CreateFirmInput, CreateFirmResponse, UpdateFirmInput,
  Agent, CreateAgentInput, UpdateAgentInput,
} from "@/types/providers";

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

export const agentsApi = {
  list:   (providerId: string)                                             => api.get<Agent[]>(`/providers/${providerId}/agents`),
  get:    (providerId: string, agentId: string)                            => api.get<Agent>(`/providers/${providerId}/agents/${agentId}`),
  create: (providerId: string, data: CreateAgentInput)                     => api.post<Agent>(`/providers/${providerId}/agents`, data),
  update: (providerId: string, agentId: string, data: UpdateAgentInput)    => api.patch<Agent>(`/providers/${providerId}/agents/${agentId}`, data),
  remove: (providerId: string, agentId: string)                            => api.delete<void>(`/providers/${providerId}/agents/${agentId}`),
};
