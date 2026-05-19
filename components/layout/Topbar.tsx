"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores";

/* ── Icons ── */
const NLSGemWhite = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M12 2C10 5 10 7 12 9C14 7 14 5 12 2Z" fill="white"/>
    <path d="M22 12C19 10 17 10 15 12C17 14 19 14 22 12Z" fill="white"/>
    <path d="M12 22C14 19 14 17 12 15C10 17 10 19 12 22Z" fill="white"/>
    <path d="M2 12C5 14 7 14 9 12C7 10 5 10 2 12Z" fill="white"/>
    <path d="M12 9C10 10 9 10 9 12C10 13 10 14 12 15C14 14 15 13 15 12C15 10 14 10 12 9Z" fill="white" opacity="0.5"/>
  </svg>
);
const UserIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <circle cx="12" cy="8" r="4"/>
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
  </svg>
);
const LogOutIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
const AccountIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);
const ChevronDownIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

export type TopbarVariant = "loggedout" | "loggedin" | "partner";

interface TopbarProps {
  variant?: TopbarVariant;
  onLoginClick?: () => void;
}

function UserDropdown() {
  const router    = useRouter();
  const { user, clearAuth } = useAuthStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const initials = user?.name
    ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  function goAccount() {
    setOpen(false);
    const role = user?.role;
    if (role === "admin")    router.push("/admin/account");
    else if (role === "provider") router.push("/provider/account");
    else router.push("/user/account");
  }

  function handleLogout() {
    setOpen(false);
    clearAuth();
    router.push("/user/dashboard");
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1 transition-colors"
        style={{ background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.15)" }}
        onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.18)")}
        onMouseLeave={e => (e.currentTarget.style.background = open ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.10)")}
      >
        {/* Avatar */}
        {user?.avatarUrl ? (
          <img src={user.avatarUrl} alt="avatar" className="w-6 h-6 rounded-full object-cover" />
        ) : (
          <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
            style={{ background: "rgba(255,255,255,0.22)" }}>
            {initials}
          </div>
        )}
        <span className="text-white text-[12px] font-medium max-w-[120px] truncate hidden sm:block">
          {user?.name ?? "Account"}
        </span>
        <span className="text-white/60"><ChevronDownIcon /></span>
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="absolute right-0 top-full mt-2 z-50 rounded-2xl py-1.5 min-w-[200px]"
          style={{ background: "white", boxShadow: "0 8px 32px rgba(0,0,0,0.18)", border: "1px solid #F0EDE8" }}
        >
          {/* User info header */}
          <div className="px-4 py-3" style={{ borderBottom: "1px solid #F0EDE8" }}>
            <p className="text-[13px] font-semibold text-[#1C1917] truncate">{user?.name}</p>
            <p className="text-[11px] text-[#9CA3AF] mt-0.5 capitalize">{user?.role ?? "user"}</p>
          </div>

          {/* Account link */}
          <button
            onClick={goAccount}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-[13px] text-[#1C1917] transition-colors"
            onMouseEnter={e => (e.currentTarget.style.background = "#F5F2ED")}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
          >
            <AccountIcon /> Account
          </button>

          {/* Log out */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-[13px] transition-colors"
            style={{ color: "#A0362A" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#FEF2F2")}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
          >
            <LogOutIcon /> Log Out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Topbar({ variant = "loggedout", onLoginClick }: TopbarProps) {
  const { isAuthenticated } = useAuthStore();

  // Auto-switch variant based on auth state (overrides prop)
  const resolvedVariant = variant === "partner"
    ? "partner"
    : isAuthenticated ? "loggedin" : "loggedout";

  return (
    <nav
      className="flex items-center justify-between px-5 sticky top-0 z-50 flex-shrink-0"
      style={{ height: 52, background: "#2A2826" }}
    >
      {/* Left: NLS gem + wordmark */}
      <div className="flex items-center gap-2 text-white">
        <NLSGemWhite />
        <span className="text-[14px] font-semibold tracking-wide text-white">NLS</span>

        {resolvedVariant === "partner" && (
          <div className="flex items-center gap-1.5 ml-1">
            <span className="text-white/25 mx-0.5">•</span>
            <span className="text-[12px] text-white/45">Partners</span>
            <span className="text-white/25 mx-0.5">•</span>
            <span className="text-[12px] text-white/45">Application submission</span>
          </div>
        )}
      </div>

      {/* Right */}
      {resolvedVariant === "loggedout" && (
        <button
          onClick={onLoginClick}
          className="flex items-center gap-1.5 text-white text-[12px] rounded-full px-3.5 py-1.5 transition-colors"
          style={{ background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.15)" }}
          onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.18)")}
          onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.10)")}
        >
          <UserIcon /> Log In
        </button>
      )}

      {resolvedVariant === "loggedin" && <UserDropdown />}

      {resolvedVariant === "partner" && (
        <button
          className="text-white/60 text-[12px] rounded-full px-3.5 py-1.5 transition-colors"
          style={{ border: "1px solid rgba(255,255,255,0.18)" }}
          onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}
          onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
        >
          Cancel
        </button>
      )}
    </nav>
  );
}
