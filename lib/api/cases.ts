import { api } from "./client";
import type { Case, CreateCaseInput } from "@/types/cases";

export const casesApi = {
  list:    ()                      => api.get<Case[]>("/cases"),
  get:     (id: string)            => api.get<Case>(`/cases/${id}`),
  create:  (data: CreateCaseInput) => api.post<Case>("/cases", data),
  submit:  (id: string)            => api.post<Case>(`/cases/${id}?action=submit`, {}),
  abandon: (id: string)            => api.post<Case>(`/cases/${id}?action=abandon`, {}),
};
