import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { refreshTokens, logout as apiLogout, type UserProfile } from "@/lib/api/auth";

export interface AuthUser {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  role: "user" | "provider" | "admin" | "firm_admin";
  avatarUrl?: string;
  firmName?: string;
  firmRole?: string;
  account_status?: string;
  provider_id?: string;
  admin_id?: string;
}

export type ModalStep =
  | "none" | "signin" | "phone" | "otp" | "password" | "signup" | "email";

interface AuthStore {
  user: AuthUser | null;
  token: string | null;          // access token
  refreshToken: string | null;   // refresh token (persisted)
  isAuthenticated: boolean;
  _hydrated: boolean;
  modal: ModalStep;
  pendingPhone: string;

  // ── Setters ───────────────────────────────────────────────────────────────
  setUser: (user: AuthUser, accessToken: string, refreshToken?: string) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  clearAuth: () => void;
  openModal: (step: ModalStep) => void;
  closeModal: () => void;
  setPendingPhone: (phone: string) => void;
  setHydrated: () => void;

  // ── Token lifecycle ───────────────────────────────────────────────────────
  /**
   * Silently refresh the access token using the stored refresh token.
   * Returns the new access token on success, null on failure (logout).
   */
  refreshAccessToken: () => Promise<string | null>;

  /**
   * Call backend logout, then wipe local state.
   */
  logoutAndClear: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      _hydrated: false,
      modal: "none",
      pendingPhone: "",

      setUser: (user, token, refreshToken) =>
        set({ user, token, refreshToken: refreshToken ?? get().refreshToken, isAuthenticated: true, modal: "none" }),

      setTokens: (token, refreshToken) =>
        set({ token, refreshToken }),

      clearAuth: () =>
        set({ user: null, token: null, refreshToken: null, isAuthenticated: false }),

      openModal: (step) => set({ modal: step }),
      closeModal: () => set({ modal: "none", pendingPhone: "" }),
      setPendingPhone: (phone) => set({ pendingPhone: phone }),
      setHydrated: () => set({ _hydrated: true }),

      refreshAccessToken: async () => {
        const { refreshToken, clearAuth, setTokens } = get();
        if (!refreshToken) { clearAuth(); return null; }
        try {
          const res = await refreshTokens(refreshToken);
          setTokens(res.access_token, res.refresh_token);
          return res.access_token;
        } catch {
          clearAuth();
          return null;
        }
      },

      logoutAndClear: async () => {
        const { token, refreshToken, clearAuth } = get();
        if (token) {
          try {
            await apiLogout(token, refreshToken ?? undefined);
          } catch {
            // Best-effort — clear local state regardless
          }
        }
        clearAuth();
      },
    }),
    {
      name: "nls-auth",
      storage: createJSONStorage(() => localStorage),
      // Persist identity + refresh token — never persist modal state
      partialize: (state) => ({
        user:          state.user,
        token:         state.token,
        refreshToken:  state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => { state?.setHydrated(); },
      skipHydration: true,
    }
  )
);
