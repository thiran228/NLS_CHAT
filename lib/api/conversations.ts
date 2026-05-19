import { api, getToken } from "./client";
import type { Message } from "@/types/conversations";

const GATEWAY = "/api";

export const conversationsApi = {
  getMessages:  (id: string)                  => api.get<Message[]>(`/conversations/${id}/messages`),
  sendMessage:  (id: string, content: string) => api.post<Message>(`/conversations/${id}/messages`, { content }),
  streamMessage: (id: string, content: string): Promise<Response> => {
    const token = getToken();
    return fetch(`${GATEWAY}/conversations/${id}/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ content }),
    });
  },
};
