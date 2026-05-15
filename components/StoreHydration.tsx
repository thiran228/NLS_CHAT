"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/stores";

/**
 * Mounted once at root layout.
 *
 * 1. Rehydrates Zustand persist from localStorage (eliminates SSR mismatch).
 * 2. Syncs the access token into a cookie so middleware can read it for
 *    cross-role enforcement (e.g. a provider visiting /admin gets redirected).
 *
 * Cookie strategy:
 *   - Set immediately after rehydration so it's present before any navigation.
 *   - SameSite=Strict prevents CSRF.
 *   - max-age=900 matches the access token TTL (15 min).
 *   - Cleared on logout / unauthenticated state.
 */
function setCookie(token: string | null) {
  if (token) {
    document.cookie = `nls-access-token=${token}; path=/; SameSite=Strict; max-age=900`;
  } else {
    document.cookie = "nls-access-token=; path=/; SameSite=Strict; max-age=0";
  }
}

function setRoleCookie(role: string | null) {
  if (role) {
    document.cookie = `nls-user-role=${role}; path=/; SameSite=Strict; max-age=900`;
  } else {
    document.cookie = "nls-user-role=; path=/; SameSite=Strict; max-age=0";
  }
}

export default function StoreHydration() {
  useEffect(() => {
    // Rehydrate — this populates token, user, isAuthenticated from localStorage
    useAuthStore.persist.rehydrate();

    // Set cookies immediately after rehydration so middleware can read them
    // on any subsequent navigations in this session
    const { token, user, isAuthenticated } = useAuthStore.getState();
    setCookie(isAuthenticated ? token : null);
    setRoleCookie(isAuthenticated ? (user?.role ?? null) : null);

    // Subscribe to future changes (login / logout / token rotation)
    const unsub = useAuthStore.subscribe((state) => {
      setCookie(state.isAuthenticated ? state.token : null);
      setRoleCookie(state.isAuthenticated ? (state.user?.role ?? null) : null);
    });

    return () => unsub();
  }, []);

  return null;
}
