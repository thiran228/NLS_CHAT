"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useSidebarStore, useAuthStore } from "@/lib/stores";

const PanelIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <rect x="3" y="3" width="18" height="18" rx="2.5"/><line x1="9" y1="3" x2="9" y2="21"/>
  </svg>
);
const LogOutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/>
    <line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);
const PlusIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
  </svg>
);
const SettingsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
  </svg>
);

type ItemId = "panel" | "logout" | "plus" | "settings";

interface SidebarItem {
  id: ItemId;
  icon: React.ReactElement;
  label: string;
  position: "top" | "bottom";
  danger?: boolean;
}

const ITEMS: SidebarItem[] = [
  { id: "panel",    icon: <PanelIcon />,    label: "Dashboard",  position: "top"    },
  { id: "logout",   icon: <LogOutIcon />,   label: "Log Out",    position: "top",   danger: true },
  { id: "plus",     icon: <PlusIcon />,     label: "New Request",position: "bottom" },
  { id: "settings", icon: <SettingsIcon />, label: "Settings",   position: "bottom" },
];

function getDashboard(role?: string) {
  if (role === "admin")    return "/admin/dashboard";
  if (role === "provider") return "/provider/dashboard";
  return "/user/dashboard";
}

export default function Sidebar({ active = "panel" }: { active?: ItemId }) {
  const router = useRouter();
  const [hovered, setHovered] = useState<ItemId | null>(null);
  const { isExpanded, setExpanded } = useSidebarStore();
  const { user, logoutAndClear } = useAuthStore();

  function handleClick(item: SidebarItem) {
    if (item.id === "logout") {
      logoutAndClear().then(() => router.push("/user/dashboard"));
      return;
    }
    if (item.id === "panel")    { router.push(getDashboard(user?.role)); return; }
    if (item.id === "plus")     { router.push("/user/dashboard");         return; }
    if (item.id === "settings") { router.push(getDashboard(user?.role)); return; }
  }

  function renderItem(item: SidebarItem) {
    const isActive = active === item.id;
    const isHov    = hovered === item.id;

    // Log out uses a red tint on hover instead of the usual indigo active style
    const bg = isActive
      ? "#5B5BD6"
      : isHov
        ? item.danger ? "rgba(160,54,42,0.35)" : "rgba(255,255,255,0.10)"
        : "transparent";

    const color = isActive
      ? "white"
      : isHov
        ? item.danger ? "#FF9B8A" : "rgba(255,255,255,0.85)"
        : "rgba(255,255,255,0.30)";

    return (
      <div key={item.id} className="relative flex items-center">
        <button
          onClick={() => handleClick(item)}
          onMouseEnter={() => setHovered(item.id)}
          onMouseLeave={() => setHovered(null)}
          className="flex items-center justify-center transition-all duration-200"
          style={{
            width: 32, height: 32,
            borderRadius: isActive ? "50%" : 8,
            background: bg,
            color,
            transform: isHov && !isActive ? "scale(1.12)" : "scale(1)",
            boxShadow: isActive ? "0 0 12px rgba(91,91,214,0.45)" : "none",
          }}
        >
          {item.icon}
        </button>

        {/* Tooltip when collapsed */}
        {!isExpanded && isHov && (
          <div className="absolute left-full ml-3 z-50 pointer-events-none"
            style={{ animation: "sidebarLabelIn 0.15s ease both" }}>
            <div
              className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-white"
              style={{
                background: item.danger ? "#A0362A" : "#1C1917",
                boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
              }}
            >
              {item.label}
              <span className="absolute top-1/2 -left-1 -translate-y-1/2 border-4 border-transparent"
                style={{ borderRightColor: item.danger ? "#A0362A" : "#1C1917" }} />
            </div>
          </div>
        )}

        {/* Expanded label */}
        {isExpanded && (
          <span
            className="ml-3 text-[13px] whitespace-nowrap overflow-hidden transition-all duration-200"
            style={{
              color: isActive
                ? "white"
                : item.danger && isHov
                  ? "#FF9B8A"
                  : "rgba(255,255,255,0.55)",
              fontWeight: isActive ? 500 : 400,
              maxWidth: 120,
              opacity: 1,
            }}
          >
            {item.label}
          </span>
        )}
      </div>
    );
  }

  return (
    <aside
      className="flex flex-col flex-shrink-0 relative overflow-hidden"
      style={{
        width: isExpanded ? 160 : 48,
        background: "#2A2826",
        paddingTop: 14, paddingBottom: 14,
        paddingLeft: 8, paddingRight: 8,
        transition: "width 0.25s cubic-bezier(0.4,0,0.2,1)",
      }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => { setExpanded(false); setHovered(null); }}
    >
      <div className="absolute right-0 top-0 bottom-0 w-[2px]"
        style={{ background: "#5B5BD6", opacity: isExpanded ? 0 : 0.5 }} />
      <div className="flex flex-col gap-1">
        {ITEMS.filter(i => i.position === "top").map(renderItem)}
      </div>
      <div className="flex-1" />
      <div className="flex flex-col gap-1">
        {ITEMS.filter(i => i.position === "bottom").map(renderItem)}
      </div>
    </aside>
  );
}
