"use client";

import { useAuthStore } from "@/lib/stores";
import AdminSidebarRail from "@/modules/admin/shell/AdminSidebarRail";
import AdminCaseSidebar from "@/modules/admin/shell/AdminCaseSidebar";
import AdminAuthFlow    from "@/modules/auth/admin/AdminAuthFlow";

/* ── Login gate shown to unauthenticated visitors ── */
function LoginGate() {
  const { openModal } = useAuthStore();
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-5" style={{ background: "#F5F2ED" }}>
      {/* NLS gem — dark monochrome */}
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L3 8.5l9 13 9-13L12 2z" fill="#1C1917" opacity="0.12"/>
        <path d="M12 2L3 8.5h18L12 2z" fill="#1C1917"/>
        <path d="M3 8.5L12 21.5V8.5H3z" fill="#1C1917" opacity="0.55"/>
        <path d="M21 8.5L12 21.5V8.5h9z" fill="#1C1917" opacity="0.38"/>
      </svg>

      <div className="text-center max-w-[320px]">
        <p className="text-[18px] font-semibold text-[#1C1917] mb-1">Admin Console</p>
        <p className="text-[13px] text-[#9CA3AF] leading-relaxed">
          Restricted access. Sign in with your admin credentials to manage the platform.
        </p>
      </div>

      {/* Lock badge */}
      <div className="flex items-center gap-2 px-3.5 py-2 rounded-full"
        style={{ background: "#F0EDE8", border: "1px solid #E0DDD8" }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6B6661" strokeWidth="1.8" strokeLinecap="round">
          <rect x="3" y="11" width="18" height="11" rx="2"/>
          <path d="M7 11V7a5 5 0 0110 0v4"/>
        </svg>
        <span className="text-[12px] text-[#6B6661] font-medium">Secure admin area</span>
      </div>

      <button
        onClick={() => openModal("signin")}
        className="px-8 py-3 rounded-[14px] text-[14px] font-medium text-white transition-colors"
        style={{ background: "#1C1917" }}
        onMouseEnter={e => (e.currentTarget.style.background = "#2C2A28")}
        onMouseLeave={e => (e.currentTarget.style.background = "#1C1917")}
      >
        Sign in to Admin Console
      </button>

      <p className="text-[12px] text-[#B0AAA5] text-center">
        No admin account?{" "}
        <a href="mailto:support@nlschat.com" className="text-[#1C1917] hover:underline">
          Contact support@nlschat.com
        </a>
      </p>

      <AdminAuthFlow />
    </div>
  );
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, _hydrated } = useAuthStore();
  const isAdmin = isAuthenticated && user?.role === "admin";

  // Always show spinner until localStorage has fully rehydrated.
  // This prevents a flash of LoginGate on hard refresh for authenticated admins.
  if (!_hydrated) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ background: "#F5F2ED" }}>
        <div className="w-6 h-6 rounded-full border-2 animate-spin"
          style={{ borderColor: "#1C1917", borderTopColor: "transparent" }} />
      </div>
    );
  }

  return (
    <div className="flex h-screen" style={{ background: "#F5F2ED" }}>
      <AdminSidebarRail />
      {isAdmin && <AdminCaseSidebar />}
      {isAdmin ? (
        <main className="flex-1 overflow-y-auto">{children}</main>
      ) : (
        <LoginGate />
      )}
    </div>
  );
}
