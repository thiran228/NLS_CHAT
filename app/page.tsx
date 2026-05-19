"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores";

/**
 * Root route — role-based redirect after hydration.
 *
 * Waits for _hydrated before reading persisted auth state to avoid
 * briefly redirecting an authenticated user to /dashboard.
 */
export default function Home() {
  const router = useRouter();
  const { user, isAuthenticated, _hydrated } = useAuthStore();

  useEffect(() => {
    // Don't redirect until localStorage has rehydrated into the store
    if (!_hydrated) return;

    if (!isAuthenticated || !user) {
      router.replace("/user/dashboard");
      return;
    }

    switch (user.role) {
      case "admin":      router.replace("/admin/dashboard");    break;
      case "provider":   router.replace("/provider/dashboard"); break;
      case "firm_admin": router.replace("/firm/dashboard");     break;
      default:           router.replace("/user/dashboard");     break;
    }
  }, [_hydrated, isAuthenticated, user, router]);

  // Blank while waiting for hydration — no flash
  return null;
}
