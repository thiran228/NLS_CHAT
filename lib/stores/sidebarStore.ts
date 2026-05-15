import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SidebarMode = "user" | "provider" | "progress";

interface SidebarStore {
  // ── Persisted ──────────────────────────────────────────────
  // User's last chosen mode survives refresh
  mode: SidebarMode;

  // ── Session only ────────────────────────────────────────────
  // Hover-expansion is transient — collapses on every fresh load
  isExpanded: boolean;

  // ── Actions ────────────────────────────────────────────────
  setMode: (mode: SidebarMode) => void;
  setExpanded: (expanded: boolean) => void;
}

export const useSidebarStore = create<SidebarStore>()(
  persist(
    (set) => ({
      mode: "user",
      isExpanded: false,

      setMode: (mode) => set({ mode }),
      setExpanded: (isExpanded) => set({ isExpanded }),
    }),
    {
      name: "nls-sidebar",
      partialize: (state) => ({ mode: state.mode }),
    }
  )
);
