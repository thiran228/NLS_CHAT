/**
 * useAuthGuard
 * ============
 * Client-side auth + role enforcement hook.
 *
 * Usage:
 *   const { ready } = useAuthGuard("admin");
 *   if (!ready) return null; // shell renders spinner/gate instead
 *
 * What it does:
 *   1. Waits for store hydration (_hydrated) before checking auth state.
 *   2. If not authenticated → does nothing (shell's LoginGate handles UI).
 *   3. If authenticated with wrong role → redirects to the correct portal.
 *   4. Returns `ready: true` only when the user is authenticated with the correct role.
 *
 * This is a second layer of protection on top of the middleware.
 * The middleware handles hard navigation (full page loads / direct URL entry).
 * This hook handles client-side navigation where the middleware doesn't re-run.
 */
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores";
import type { AuthUser } from "@/lib/stores/authStore";

type AllowedRole = AuthUser["role"] | AuthUser["role"][];

const ROLE_HOME: Record<string, string> = {
  user:       "/dashboard",
  provider:   "/provider/dashboard",
  admin:      "/admin/dashboard",
  firm_admin: "/firm/dashboard",
};

interface GuardResult {
  /** True when hydrated AND the correct role is confirmed. Render protected content only when true. */
  ready: boolean;
  user: AuthUser | null;
  isAuthenticated: boolean;
}

export function useAuthGuard(requiredRole: AllowedRole): GuardResult {
  const router = useRouter();
  const { user, isAuthenticated, _hydrated } = useAuthStore();

  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
  const hasCorrectRole = !!user && roles.includes(user.role);

  useEffect(() => {
    if (!_hydrated) return;

    // Not authenticated — let the shell's LoginGate handle it
    if (!isAuthenticated || !user) return;

    // Authenticated but wrong role — redirect to their correct portal
    if (!hasCorrectRole) {
      const home = ROLE_HOME[user.role] ?? "/dashboard";
      router.replace(home);
    }
  }, [_hydrated, isAuthenticated, user, hasCorrectRole, router]);

  return {
    ready:           _hydrated && isAuthenticated && hasCorrectRole,
    user,
    isAuthenticated,
  };
}
