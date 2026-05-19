import { api } from "./client";
import type { TokenBalance } from "@/types/api";

export const tokensApi = {
  getBalance: () => api.get<TokenBalance>("/tokens"),
};
