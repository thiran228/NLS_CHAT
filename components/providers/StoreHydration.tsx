"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/stores";
import { COOKIE_NAMES, TOKEN_TTL_SECONDS } from "@/constants";

function setCookie(token: string | null) {
  if (token) {
    document.cookie = `${COOKIE_NAMES.ACCESS_TOKEN}=${token}; path=/; SameSite=Strict; max-age=${TOKEN_TTL_SECONDS}`;
  } else {
    document.cookie = `${COOKIE_NAMES.ACCESS_TOKEN}=; path=/; SameSite=Strict; max-age=0`;
  }
}

function setRoleCookie(role: string | null) {
  if (role) {
    document.cookie = `${COOKIE_NAMES.USER_ROLE}=${role}; path=/; SameSite=Strict; max-age=${TOKEN_TTL_SECONDS}`;
  } else {
    document.cookie = `${COOKIE_NAMES.USER_ROLE}=; path=/; SameSite=Strict; max-age=0`;
  }
}

export default function StoreHydration() {
  useEffect(() => {
    useAuthStore.persist.rehydrate();

    const { token, user, isAuthenticated } = useAuthStore.getState();
    setCookie(isAuthenticated ? token : null);
    setRoleCookie(isAuthenticated ? (user?.role ?? null) : null);

    const unsub = useAuthStore.subscribe((state) => {
      setCookie(state.isAuthenticated ? state.token : null);
      setRoleCookie(state.isAuthenticated ? (state.user?.role ?? null) : null);
    });

    return () => unsub();
  }, []);

  return null;
}
