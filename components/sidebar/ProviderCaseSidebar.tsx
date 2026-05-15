"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

const MIN_WIDTH = 52;
const MAX_WIDTH = 320;
const COLLAPSE_THRESHOLD = 90;
const DEFAULT_WIDTH = 192;

const InboxIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/>
    <path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z"/>
  </svg>
);
const CalendarIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
const BriefcaseIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
  </svg>
);
const DollarIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
  </svg>
);
const AgentIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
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

const NAV_ITEMS = [
  { icon: <InboxIcon />,     label: "Intake Queue", href: "/provider/dashboard", badge: 3 },
  { icon: <BriefcaseIcon />, label: "Active Cases", href: "/provider/cases"                },
  { icon: <CalendarIcon />,  label: "Calendar",     href: "/provider/calendar"             },
  { icon: <AgentIcon />,     label: "My Agent",     href: "/provider/agent"                },
  { icon: <DollarIcon />,    label: "Earnings",     href: "/provider/earnings"             },
];

const ACTIVE_CASES = [
  { id: "c1", title: "Eviction defense — Martinez" },
  { id: "c2", title: "H-1B visa renewal — Chen"    },
];

const INTAKE_QUEUE = [
  { id: "q1", title: "DUI defense request",          time: "2m ago"  },
  { id: "q2", title: "Green card application help",  time: "14m ago" },
  { id: "q3", title: "Custody dispute consultation", time: "1h ago"  },
];

export default function ProviderCaseSidebar({
  userName = "Steven Marshall",
  userRole  = "Attorney",
}: { userName?: string; userRole?: string }) {
  const router   = useRouter();
  const pathname = usePathname();

  const [collapsed, setCollapsed]   = useState(false);
  const [width, setWidth]           = useState(DEFAULT_WIDTH);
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
      const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, dragStartWidth.current + (e.clientX - dragStartX.current)));
      if (newWidth <= COLLAPSE_THRESHOLD) setCollapsed(true);
      else { setCollapsed(false); setWidth(newWidth); }
    };
    const onMouseUp = () => setIsDragging(false);
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup",   onMouseUp);
    return () => { document.removeEventListener("mousemove", onMouseMove); document.removeEventListener("mouseup", onMouseUp); };
  }, [isDragging]);

  return (
    <div
      className="flex flex-col h-full overflow-y-auto overflow-x-hidden flex-shrink-0 relative"
      style={{ width: displayWidth, background: "#F0EDE8", borderRight: "1px solid #E8E4DF", transition: isDragging ? "none" : "width 0.2s ease", userSelect: isDragging ? "none" : undefined }}
    >
      {/* Drag handle */}
      <div onMouseDown={onMouseDown} className="absolute top-0 right-0 h-full z-20 flex items-center" style={{ width: 8, cursor: "col-resize" }}>
        <div className="h-full w-[3px] ml-[2px] rounded-full transition-opacity duration-150" style={{ background: "#2A7D4F", opacity: isDragging ? 0.7 : 0 }} />
      </div>

      {/* Toggle */}
      <button onClick={() => setCollapsed(v => !v)}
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
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-semibold" style={{ background: "#2A7D4F" }} title={userName}>{initials}</div>
        </div>
      ) : (
        <div className="px-4 pt-5 pb-3 flex items-center gap-2.5 mt-4">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-semibold flex-shrink-0" style={{ background: "#2A7D4F" }}>{initials}</div>
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-[#1C1917] truncate">{userName}</p>
            <p className="text-[11px] text-[#A09A95] truncate">{userRole}</p>
          </div>
        </div>
      )}

      {/* Nav items */}
      <div className="px-2 mt-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <button
              key={item.label}
              title={collapsed ? item.label : undefined}
              onClick={() => router.push(item.href)}
              className="w-full flex items-center gap-2.5 px-2 py-2 rounded-[8px] text-[12px] transition-colors text-left relative"
              style={{
                background:     isActive ? "rgba(42,125,79,0.10)" : "transparent",
                color:          isActive ? "#2A7D4F"              : "#6B6661",
                fontWeight:     isActive ? 600                     : 400,
                justifyContent: collapsed ? "center"               : undefined,
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "rgba(0,0,0,0.04)"; }}
              onMouseLeave={e => { e.currentTarget.style.background = isActive ? "rgba(42,125,79,0.10)" : "transparent"; }}
            >
              {isActive && !collapsed && (
                <span className="absolute left-0 top-1 bottom-1 w-[3px] rounded-full" style={{ background: "#2A7D4F" }} />
              )}
              <span className="flex-shrink-0" style={{ color: isActive ? "#2A7D4F" : "#6B6661" }}>{item.icon}</span>
              {!collapsed && <span className="truncate flex-1">{item.label}</span>}
              {!collapsed && item.badge && (
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full" style={{ background: "#2A7D4F", color: "white" }}>{item.badge}</span>
              )}
              {collapsed && item.badge && (
                <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold text-white" style={{ background: "#2A7D4F" }}>{item.badge}</span>
              )}
            </button>
          );
        })}
      </div>

      {!collapsed && (
        <>
          <div className="mx-3 my-2" style={{ height: 1, background: "#E8E4DF" }} />

          {/* Intake queue preview */}
          <div className="px-3 mb-1">
            <p className="text-[10px] font-medium text-[#A09A95] uppercase tracking-wider mb-1.5">Intake Queue</p>
            {INTAKE_QUEUE.map((q) => (
              <button key={q.id} onClick={() => router.push("/provider/dashboard")} className="w-full text-left py-1.5 block group">
                <div className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: "#2A7D4F" }} />
                  <div className="min-w-0">
                    <p className="text-[12px] text-[#1C1917] truncate leading-snug group-hover:text-[#2A7D4F] transition-colors">{q.title}</p>
                    <p className="text-[10px] text-[#A09A95]">{q.time}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="mx-3 my-2" style={{ height: 1, background: "#E8E4DF" }} />

          {/* Active cases preview */}
          <div className="px-3 pb-4">
            <p className="text-[10px] font-medium text-[#A09A95] uppercase tracking-wider mb-1.5">Active Cases</p>
            {ACTIVE_CASES.map((c) => (
              <button key={c.id} onClick={() => router.push("/provider/cases")} className="w-full text-left py-1.5 block group">
                <p className="text-[12px] text-[#1C1917] truncate leading-snug group-hover:text-[#2A7D4F] transition-colors">{c.title}</p>
                <span className="text-[10px] inline-block mt-0.5 px-1.5 py-0.5 rounded-[4px]" style={{ background: "#E4F0EA", color: "#2A7D4F" }}>Active</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
