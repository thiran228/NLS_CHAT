"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

const MIN_WIDTH = 52;
const MAX_WIDTH = 320;
const COLLAPSE_THRESHOLD = 90;
const DEFAULT_WIDTH = 200;

/* ── Icons ── */
const UsersIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
  </svg>
);
const ShieldIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const FolderIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
  </svg>
);
const BarChartIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>
  </svg>
);
const AlertTriangleIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);
const CreditCardIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>
  </svg>
);
const SettingsIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
  </svg>
);
const UserCircleIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);
const ChevronLeftIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);
const ChevronRightIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

const NAV_SECTIONS = [
  {
    label: "Operations",
    items: [
      { icon: <BarChartIcon />,      label: "Overview",        href: "/admin/dashboard" },
      { icon: <FolderIcon />,        label: "Cases",           href: "/admin/cases",    badge: 12 },
      { icon: <AlertTriangleIcon />, label: "Pending Reviews", href: "/admin/reviews",  badge: 5  },
    ],
  },
  {
    label: "People",
    items: [
      { icon: <UsersIcon />,    label: "Users",     href: "/admin/users"     },
      { icon: <ShieldIcon />,   label: "Providers", href: "/admin/providers" },
    ],
  },
  {
    label: "Platform",
    items: [
      { icon: <CreditCardIcon />, label: "Billing",  href: "/admin/billing"  },
      { icon: <SettingsIcon />,   label: "Settings", href: "/admin/settings" },
      { icon: <UserCircleIcon />, label: "Account",  href: "/admin/account"  },
    ],
  },
];

const RECENT_FLAGS = [
  { text: "Provider verification failed — Chen", time: "3m"  },
  { text: "Case routing timeout — #4821",        time: "22m" },
  { text: "Suspicious login — user#8821",        time: "1h"  },
];

interface AdminSidebarProps {
  userName?: string;
  userRole?: string;
}

export default function AdminCaseSidebar({
  userName = "Admin User",
  userRole  = "Super Admin",
}: AdminSidebarProps) {
  const router   = useRouter();
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);
  const [width, setWidth]         = useState(DEFAULT_WIDTH);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX     = useRef(0);
  const dragStartWidth = useRef(0);

  const displayWidth = collapsed ? MIN_WIDTH : width;
  const initials     = userName.split(" ").map(n => n[0]).join("");

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragStartX.current     = e.clientX;
    dragStartWidth.current = collapsed ? MIN_WIDTH : width;
    setIsDragging(true);
  }, [collapsed, width]);

  useEffect(() => {
    if (!isDragging) return;
    const onMouseMove = (e: MouseEvent) => {
      const delta    = e.clientX - dragStartX.current;
      const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, dragStartWidth.current + delta));
      if (newWidth <= COLLAPSE_THRESHOLD) { setCollapsed(true); }
      else { setCollapsed(false); setWidth(newWidth); }
    };
    const onMouseUp = () => setIsDragging(false);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup",   onMouseUp);
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup",   onMouseUp);
    };
  }, [isDragging]);

  return (
    <div
      className="flex flex-col h-full overflow-y-auto overflow-x-hidden flex-shrink-0 relative"
      style={{
        width:      displayWidth,
        background: "#F0EDE8",
        borderRight:"1px solid #E8E4DF",
        transition: isDragging ? "none" : "width 0.2s ease",
        userSelect: isDragging ? "none" : undefined,
      }}
    >
      {/* Drag handle */}
      <div
        onMouseDown={onMouseDown}
        className="absolute top-0 right-0 h-full z-20 flex items-center"
        style={{ width: 8, cursor: "col-resize" }}
      >
        <div
          className="h-full w-[3px] ml-[2px] rounded-full transition-opacity duration-150"
          style={{ background: "#5B5BD6", opacity: isDragging ? 0.7 : 0 }}
        />
      </div>

      {/* Toggle */}
      <button
        onClick={() => setCollapsed(v => !v)}
        className="absolute top-3 right-3 z-10 w-6 h-6 rounded-full flex items-center justify-center transition-colors"
        style={{ color: "#A09A95" }}
        onMouseEnter={e => (e.currentTarget.style.background = "rgba(0,0,0,0.06)")}
        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
      >
        {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
      </button>

      {/* Avatar */}
      {collapsed ? (
        <div className="flex justify-center pt-3 pb-2 mt-6">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-semibold"
            style={{ background: "#1C1917" }}
            title={userName}
          >
            {initials}
          </div>
        </div>
      ) : (
        <div className="px-4 pt-5 pb-3 flex items-center gap-2.5 mt-4">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-semibold flex-shrink-0"
            style={{ background: "#1C1917" }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-[#1C1917] truncate">{userName}</p>
            <p className="text-[11px] text-[#A09A95] truncate">{userRole}</p>
          </div>
        </div>
      )}

      {/* Nav sections */}
      {NAV_SECTIONS.map((section) => (
        <div key={section.label} className="px-2 mt-1">
          {!collapsed && (
            <p className="text-[9px] font-semibold text-[#B0AAA5] uppercase tracking-widest px-2 mb-1 mt-2">
              {section.label}
            </p>
          )}
          {section.items.map((item) => {
            const isActive = pathname === item.href;
            return (
              <button
                key={item.label}
                title={collapsed ? item.label : undefined}
                onClick={() => router.push(item.href)}
                className="w-full flex items-center gap-2.5 px-2 py-2 rounded-[8px] text-[12px] transition-colors text-left relative"
                style={{
                  background:   isActive ? "rgba(0,0,0,0.07)" : "transparent",
                  color:        isActive ? "#1C1917"           : "#6B6661",
                  fontWeight:   isActive ? 600                  : 400,
                  justifyContent: collapsed ? "center" : undefined,
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "rgba(0,0,0,0.04)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = isActive ? "rgba(0,0,0,0.07)" : "transparent"; }}
              >
                {/* Active indicator bar */}
                {isActive && !collapsed && (
                  <span className="absolute left-0 top-1 bottom-1 w-[3px] rounded-full" style={{ background: "#1C1917" }} />
                )}
                <span className="flex-shrink-0" style={{ color: isActive ? "#1C1917" : "#6B6661" }}>
                  {item.icon}
                </span>
                {!collapsed && (
                  <span className="truncate flex-1">{item.label}</span>
                )}
                {!collapsed && item.badge && (
                  <span
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full"
                    style={{ background: "#A0362A", color: "white" }}
                  >
                    {item.badge}
                  </span>
                )}
                {collapsed && item.badge && (
                  <span
                    className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold text-white"
                    style={{ background: "#A0362A" }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}

      {!collapsed && (
        <>
          <div className="mx-3 my-2" style={{ height: 1, background: "#E8E4DF" }} />
          <div className="px-3 pb-4">
            <p className="text-[10px] font-medium text-[#A09A95] uppercase tracking-wider mb-1.5">Recent Flags</p>
            {RECENT_FLAGS.map((f, i) => (
              <button key={i} className="w-full text-left py-1.5 block group">
                <div className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: "#A0362A" }} />
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#1C1917] leading-snug truncate group-hover:text-[#A0362A] transition-colors">
                      {f.text}
                    </p>
                    <p className="text-[10px] text-[#A09A95]">{f.time} ago</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
