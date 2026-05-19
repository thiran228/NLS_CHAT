"use client";

import React, { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSidebarStore, useAuthStore } from "@/lib/stores";

const PanelIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <rect x="3" y="3" width="18" height="18" rx="2.5"/><line x1="9" y1="3" x2="9" y2="21"/>
  </svg>
);
const UserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
  </svg>
);
const ShieldIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const AlertIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);
const SettingsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
  </svg>
);
const LogOutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

interface SidebarItem {
  id: string;
  icon: React.ReactElement;
  label: string;
  href?: string;
  position: "top" | "bottom";
  badge?: number;
  danger?: boolean;
  action?: "logout";
}

const ITEMS: SidebarItem[] = [
  { id: "panel",     icon: <PanelIcon />,    label: "Overview",  href: "/admin/dashboard", position: "top"    },
  { id: "account",   icon: <UserIcon />,     label: "Account",   href: "/admin/account",   position: "top"    },
  { id: "providers", icon: <ShieldIcon />,   label: "Providers", href: "/admin/providers", position: "top"    },
  { id: "alerts",    icon: <AlertIcon />,    label: "Flags",     href: "/admin/reviews",   position: "bottom", badge: 5 },
  { id: "settings",  icon: <SettingsIcon />, label: "Settings",  href: "/admin/settings",  position: "bottom" },
  { id: "logout",    icon: <LogOutIcon />,   label: "Log Out",   position: "bottom", danger: true, action: "logout" },
];

export default function AdminSidebarRail({ active }: { active?: string }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [hovered, setHovered] = useState<string | null>(null);
  const { isExpanded, setExpanded } = useSidebarStore();
  const { logoutAndClear } = useAuthStore();

  function handleClick(item: SidebarItem) {
    if (item.action === "logout") { logoutAndClear().then(() => router.push("/admin/dashboard")); return; }
    if (item.href) router.push(item.href);
  }

  function isActive(item: SidebarItem) {
    if (!item.href) return false;
    return pathname ? pathname === item.href : active === item.id;
  }

  function renderItem(item: SidebarItem) {
    const active_ = isActive(item);
    const isHov   = hovered === item.id;

    const bg = active_
      ? "#FAFAF8"
      : isHov
        ? item.danger ? "rgba(160,54,42,0.35)" : "rgba(255,255,255,0.10)"
        : "transparent";

    const color = active_
      ? "#1C1917"
      : isHov
        ? item.danger ? "#FF9B8A" : "rgba(255,255,255,0.85)"
        : "rgba(255,255,255,0.30)";

    return (
      <div key={item.id} className="relative flex items-center">
        <button
          onClick={() => handleClick(item)}
          onMouseEnter={() => setHovered(item.id)}
          onMouseLeave={() => setHovered(null)}
          className="flex items-center justify-center transition-all duration-200 relative"
          style={{
            width: 32, height: 32,
            borderRadius: active_ ? "50%" : 8,
            background: bg, color,
            transform: isHov && !active_ ? "scale(1.12)" : "scale(1)",
            boxShadow: active_ ? "0 0 12px rgba(250,250,248,0.35)" : "none",
          }}
        >
          {item.icon}
          {item.badge && !isExpanded && (
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold text-white"
              style={{ background: "#A0362A" }}>{item.badge}</span>
          )}
        </button>

        {/* Tooltip */}
        {!isExpanded && isHov && (
          <div className="absolute left-full ml-3 z-50 pointer-events-none"
            style={{ animation: "sidebarLabelIn 0.15s ease both" }}>
            <div className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-white"
              style={{ background: item.danger ? "#A0362A" : "#1C1917", boxShadow: "0 4px 12px rgba(0,0,0,0.25)" }}>
              {item.label}{item.badge ? ` (${item.badge})` : ""}
              <span className="absolute top-1/2 -left-1 -translate-y-1/2 border-4 border-transparent"
                style={{ borderRightColor: item.danger ? "#A0362A" : "#1C1917" }} />
            </div>
          </div>
        )}

        {/* Expanded label */}
        {isExpanded && (
          <span className="ml-3 text-[13px] whitespace-nowrap overflow-hidden transition-all duration-200"
            style={{
              color: active_ ? "white" : item.danger && isHov ? "#FF9B8A" : "rgba(255,255,255,0.55)",
              fontWeight: active_ ? 500 : 400, maxWidth: 120, opacity: 1,
            }}>
            {item.label}
            {item.badge
              ? <span className="ml-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-full" style={{ background: "#A0362A", color: "white" }}>{item.badge}</span>
              : null}
          </span>
        )}
      </div>
    );
  }

  return (
    <aside className="flex flex-col flex-shrink-0 relative overflow-hidden"
      style={{ width: isExpanded ? 160 : 48, background: "#1C1917", paddingTop: 14, paddingBottom: 14, paddingLeft: 8, paddingRight: 8, transition: "width 0.25s cubic-bezier(0.4,0,0.2,1)" }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => { setExpanded(false); setHovered(null); }}>
      <div className="absolute right-0 top-0 bottom-0 w-[2px]" style={{ background: "#FAFAF8", opacity: isExpanded ? 0 : 0.15 }} />
      <div className="flex flex-col gap-1">{ITEMS.filter(i => i.position === "top").map(renderItem)}</div>
      <div className="flex-1" />
      <div className="flex flex-col gap-1">{ITEMS.filter(i => i.position === "bottom").map(renderItem)}</div>
    </aside>
  );
}
