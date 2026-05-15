import { create } from "zustand";

export type PlanTier = "freemium" | "pro" | "firm";

interface TokenStore {
  total: number;
  used: number;
  planTier: PlanTier;

  // Derived — computed from total/used
  remaining: number;
  isOverLimit: boolean;
  usagePercent: number;

  // ── Actions ────────────────────────────────────────────────
  setBalance: (total: number, used: number, tier: PlanTier) => void;
  consumeTokens: (count: number) => void;
}

const PLAN_LIMITS: Record<PlanTier, number> = {
  freemium: 3_000_000,
  pro:      10_000_000,
  firm:     50_000_000,
};

export const useTokenStore = create<TokenStore>((set, get) => ({
  total:        PLAN_LIMITS.freemium,
  used:         0,
  planTier:     "freemium",
  remaining:    PLAN_LIMITS.freemium,
  isOverLimit:  false,
  usagePercent: 0,

  setBalance: (total, used, tier) => {
    const remaining    = Math.max(total - used, 0);
    const isOverLimit  = used >= total;
    const usagePercent = Math.min((used / total) * 100, 100);
    set({ total, used, planTier: tier, remaining, isOverLimit, usagePercent });
  },

  consumeTokens: (count) => {
    const { used, total, planTier } = get();
    const newUsed      = used + count;
    const remaining    = Math.max(total - newUsed, 0);
    const isOverLimit  = newUsed >= total;
    const usagePercent = Math.min((newUsed / total) * 100, 100);
    set({ used: newUsed, remaining, isOverLimit, usagePercent });
  },
}));
