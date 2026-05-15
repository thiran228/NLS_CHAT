"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores";
import FirmAuthFlow from "@/components/auth/firm/FirmAuthFlow";

/* ─── Icons ─────────────────────────────────────────────────────────────────── */

const OverviewIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
    <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
  </svg>
);
const CasesIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
  </svg>
);
const MembersIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
  </svg>
);
const BillingIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <rect x="1" y="4" width="22" height="16" rx="2"/>
    <line x1="1" y1="10" x2="23" y2="10"/>
  </svg>
);
const SettingsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
  </svg>
);
const AccountIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <circle cx="12" cy="8" r="4"/>
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
  </svg>
);
const ProvidersIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
    <line x1="19" y1="8" x2="23" y2="8"/><line x1="21" y1="6" x2="21" y2="10"/>
  </svg>
);
const LogOutIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
/* ─── Nav structure ──────────────────────────────────────────────────────────── */

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactElement;
  badge?: number;
}

interface NavGroup {
  section: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    section: "OPERATIONS",
    items: [
      { label: "Overview",  href: "/firm/dashboard", icon: <OverviewIcon />, badge: undefined },
      { label: "Cases",     href: "/firm/cases",     icon: <CasesIcon />,   badge: 23 },
    ],
  },
  {
    section: "PEOPLE",
    items: [
      { label: "Members",   href: "/firm/members",   icon: <MembersIcon /> },
      { label: "Providers", href: "/firm/providers", icon: <ProvidersIcon /> },
    ],
  },
  {
    section: "PLATFORM",
    items: [
      { label: "Billing",   href: "/firm/billing",   icon: <BillingIcon />  },
      { label: "Settings",  href: "/firm/settings",  icon: <SettingsIcon /> },
      { label: "Account",   href: "/firm/account",   icon: <AccountIcon />  },
    ],
  },
];

const RECENT_FLAGS = [
  { text: "Pending invoice — May 2026",   time: "3m ago"  },
  { text: "Member invite accepted — S.Kim", time: "22m ago" },
  { text: "Case unassigned — #4828",      time: "1h ago"  },
];

/* ─── Sidebar ────────────────────────────────────────────────────────────────── */

function FirmSidebar() {
  const pathname          = usePathname();
  const router            = useRouter();
  const { user, logoutAndClear } = useAuthStore();

  const initials  = user?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) ?? "FA";
  const firmName  = user?.firmName ?? "Firm Portal";
  const userName  = user?.name ?? "Firm Admin";
  const userRole  = user?.firmRole?.replace(/_/g, " ") ?? "Managing Partner";

  return (
    <aside
      className="flex flex-col flex-shrink-0 h-full overflow-y-auto"
      style={{
        width: 240,
        background: "#F5F2ED",
        borderRight: "1px solid #E8E4DF",
      }}
    >
      {/* ── User block ── */}
      <div className="flex items-center justify-between px-4 pt-5 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          {/* Avatar */}
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0"
            style={{ background: "#1C1917" }}
          >
            {initials}
          </div>
          {/* Name + role */}
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#1C1917] truncate leading-tight">{userName}</p>
            <p className="text-[12px] capitalize truncate leading-tight" style={{ color: "#9CA3AF" }}>
              {userRole}
            </p>
          </div>
        </div>
        {/* Collapse chevron — decorative to match screenshot */}
        <button className="flex-shrink-0 text-[#B0AAA5] hover:text-[#6B6661] transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
      </div>

      {/* ── Nav groups ── */}
      <div className="flex-1 pb-2">
        {NAV_GROUPS.map(group => (
          <div key={group.section} className="mb-3">
            {/* Section label */}
            <p
              className="px-4 pt-3 pb-1.5 text-[10px] font-semibold tracking-widest"
              style={{ color: "#A09A95" }}
            >
              {group.section}
            </p>

            {/* Items */}
            {group.items.map(item => {
              const isActive = pathname === item.href;
              return (
                <button
                  key={item.href}
                  onClick={() => router.push(item.href)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 relative text-left transition-colors"
                  style={{
                    background: isActive ? "rgba(0,0,0,0.05)" : "transparent",
                    color:      isActive ? "#1C1917" : "#6B6661",
                  }}
                  onMouseEnter={e => {
                    if (!isActive) e.currentTarget.style.background = "rgba(0,0,0,0.03)";
                    if (!isActive) e.currentTarget.style.color = "#1C1917";
                  }}
                  onMouseLeave={e => {
                    if (!isActive) e.currentTarget.style.background = "transparent";
                    if (!isActive) e.currentTarget.style.color = "#6B6661";
                  }}
                >
                  {/* Active left border */}
                  {isActive && (
                    <span
                      className="absolute left-0 top-1 bottom-1 w-[3px] rounded-r-full"
                      style={{ background: "#1C1917" }}
                    />
                  )}
                  {/* Icon */}
                  <span className="flex-shrink-0" style={{ color: isActive ? "#1C1917" : "#9CA3AF" }}>
                    {item.icon}
                  </span>
                  {/* Label */}
                  <span className="flex-1 text-[13px] font-medium">{item.label}</span>
                  {/* Badge */}
                  {item.badge !== undefined && (
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center"
                      style={{ background: "#A0362A", color: "white" }}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* ── Recent flags ── */}
      <div className="px-4 py-4" style={{ borderTop: "1px solid #E8E4DF" }}>
        <p
          className="text-[10px] font-semibold tracking-widest mb-3"
          style={{ color: "#A09A95" }}
        >
          RECENT FLAGS
        </p>
        <div className="space-y-3">
          {RECENT_FLAGS.map((f, i) => (
            <div key={i} className="flex items-start gap-2.5">
              {/* Red dot */}
              <span className="mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full" style={{ background: "#A0362A" }} />
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-[#1C1917] truncate leading-snug">{f.text}</p>
                <p className="text-[11px]" style={{ color: "#A09A95" }}>{f.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Log out ── */}
      <button
        onClick={() => logoutAndClear().then(() => router.push("/firm/dashboard"))}
        className="w-full flex items-center gap-3 px-4 py-4 text-left transition-colors"
        style={{ borderTop: "1px solid #E8E4DF", color: "#9CA3AF" }}
        onMouseEnter={e => { e.currentTarget.style.color = "#A0362A"; e.currentTarget.style.background = "#FEF2F2"; }}
        onMouseLeave={e => { e.currentTarget.style.color = "#9CA3AF"; e.currentTarget.style.background = "transparent"; }}
      >
        <LogOutIcon />
        <span className="text-[13px] font-medium">Log out</span>
      </button>
    </aside>
  );
}

/* ─── Login gate ─────────────────────────────────────────────────────────────── */

function LoginGate() {
  const { openModal } = useAuthStore();
  const router = useRouter();
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-5" style={{ background: "#F5F2ED" }}>
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: "#E4F0EA" }}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#2A7D4F" strokeWidth="1.4" strokeLinecap="round">
          <rect x="2" y="7" width="20" height="14" rx="2"/>
          <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
        </svg>
      </div>
      <div className="text-center max-w-[340px]">
        <p className="text-[20px] font-semibold text-[#1C1917] mb-2">Firm Admin Portal</p>
        <p className="text-[14px] text-[#9CA3AF] leading-relaxed">
          For law firms and their teams — manage attorneys, paralegals, cases, and billing from one place.
        </p>
      </div>
      <div className="flex flex-col gap-3 w-full max-w-[280px]">
        <button onClick={() => openModal("signin")}
          className="w-full px-8 py-3.5 rounded-[14px] text-[14px] font-medium text-white transition-colors"
          style={{ background: "#2A7D4F" }}
          onMouseEnter={e => (e.currentTarget.style.background = "#1E6040")}
          onMouseLeave={e => (e.currentTarget.style.background = "#2A7D4F")}>
          Sign in to firm portal
        </button>
        <button onClick={() => router.push("/firm-signup")}
          className="w-full px-8 py-3.5 rounded-[14px] text-[14px] font-medium transition-colors"
          style={{ background: "white", border: "1.5px solid #E0DDD8", color: "#1C1917" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#2A7D4F"; e.currentTarget.style.color = "#2A7D4F"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#E0DDD8"; e.currentTarget.style.color = "#1C1917"; }}>
          Register a new firm
        </button>
      </div>
      <FirmAuthFlow />
    </div>
  );
}

/* ─── Main shell ─────────────────────────────────────────────────────────────── */

export default function FirmShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, _hydrated } = useAuthStore();
  const isFirm = isAuthenticated && (user?.role === "firm_admin" || user?.role === "admin");

  if (!_hydrated) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ background: "#F5F2ED" }}>
        <div className="w-6 h-6 rounded-full border-2 animate-spin"
          style={{ borderColor: "#2A7D4F", borderTopColor: "transparent" }} />
      </div>
    );
  }

  if (!isFirm) {
    return (
      <div className="flex h-screen" style={{ background: "#F5F2ED" }}>
        <LoginGate />
      </div>
    );
  }

  return (
    <div className="flex h-screen" style={{ background: "#F5F2ED" }}>
      <FirmSidebar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
