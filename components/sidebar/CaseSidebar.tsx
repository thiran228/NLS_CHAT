"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores";

const MIN_WIDTH = 52;
const MAX_WIDTH = 340;
const COLLAPSE_THRESHOLD = 90;
const DEFAULT_WIDTH = 210;

const PlusIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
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

const ACTIVE_REQUESTS = [
  { id: "ar1", title: "Assistance with speeding ticket", status: "Created" },
];

const BOOKMARKS = [
  { id: "bk1", title: "Expired working visa",            sub: "Daniel Thompson" },
  { id: "bk2", title: "SSN and Work Permit in New-Y...", sub: null },
];

const DRAFT_REQUESTS = [
  { id: "dr1",  title: "Expired working visa",                sub: null              },
  { id: "dr2",  title: "SSN and Work Permit in New-Y...",     sub: null              },
  { id: "dr3",  title: "Marriage-Based Green Card De...",     sub: "Daniel Thompson" },
  { id: "dr4",  title: "DUI Defense in Florida",              sub: null              },
  { id: "dr5",  title: "SSN and Work Permit",                 sub: null              },
  { id: "dr6",  title: "Criminal Defense Strategies in Florida", sub: null          },
  { id: "dr7",  title: "Expired working visa",                sub: null              },
  { id: "dr8",  title: "SSN and Work Permit in New-Y...",     sub: null              },
  { id: "dr9",  title: "Marriage-Based Green Card De...",     sub: null              },
  { id: "dr10", title: "DUI Defense in Florida",              sub: null              },
  { id: "dr11", title: "SSN and Work Permit",                 sub: null              },
  { id: "dr12", title: "Criminal Defense Strategies in Florida", sub: null          },
];

interface CaseSidebarProps {
  isLoggedIn?: boolean;
  onLoginClick?: () => void;
  onNewRequest?: () => void;
  onCaseSelect?: (id: string) => void;
  activeCaseId?: string | null;
}

export default function CaseSidebar({ isLoggedIn = false, onLoginClick, onNewRequest, onCaseSelect, activeCaseId }: CaseSidebarProps) {
  const { user } = useAuthStore();
  const router = useRouter();

  const [collapsed,    setCollapsed]   = useState(false);
  const [width,        setWidth]       = useState(DEFAULT_WIDTH);
  const [isDragging,   setIsDragging]  = useState(false);
  const dragStartX     = useRef(0);
  const dragStartWidth = useRef(0);

  const displayWidth = collapsed ? MIN_WIDTH : width;
  const displayName  = user?.name ?? "Daniel Thompson";
  const initials     = displayName.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragStartX.current     = e.clientX;
    dragStartWidth.current = collapsed ? MIN_WIDTH : width;
    setIsDragging(true);
  }, [collapsed, width]);

  useEffect(() => {
    if (!isDragging) return;
    const move = (e: MouseEvent) => {
      const w = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, dragStartWidth.current + (e.clientX - dragStartX.current)));
      if (w <= COLLAPSE_THRESHOLD) setCollapsed(true);
      else { setCollapsed(false); setWidth(w); }
    };
    const up = () => setIsDragging(false);
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
    return () => { document.removeEventListener("mousemove", move); document.removeEventListener("mouseup", up); };
  }, [isDragging]);

  /* ─── Collapsed ─────────────────────────────────────────── */
  if (collapsed) {
    return (
      <div className="flex flex-col h-full flex-shrink-0 relative"
        style={{ width: MIN_WIDTH, background: "#F0EDE8", borderRight: "1px solid #E8E4DF" }}>
        <div onMouseDown={onMouseDown} className="absolute top-0 right-0 h-full z-20" style={{ width: 8, cursor: "col-resize" }} />
        <button onClick={() => setCollapsed(false)}
          className="absolute top-3 right-3 z-10 w-6 h-6 rounded-full flex items-center justify-center"
          style={{ color: "#A09A95" }}>
          <ChevronRightIcon />
        </button>
        <div className="flex justify-center pt-3 pb-2 mt-6">
          {isLoggedIn
            ? <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-semibold" style={{ background: "#5B5BD6" }}>{initials}</div>
            : <button onClick={onLoginClick} className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-semibold" style={{ background: "#5B5BD6" }}>?</button>
          }
        </div>
        <div className="flex justify-center mt-3">
          <button onClick={onNewRequest} title="New Request"
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
            style={{ background: "white", color: "#6B6661" }}>
            <PlusIcon />
          </button>
        </div>
      </div>
    );
  }

  /* ─── Expanded ───────────────────────────────────────────── */
  return (
    <div className="flex flex-col h-full overflow-y-auto overflow-x-hidden flex-shrink-0 relative"
      style={{
        width: displayWidth,
        background: "#F0EDE8",
        borderRight: "1px solid #E8E4DF",
        transition: isDragging ? "none" : "width 0.2s ease",
        userSelect: isDragging ? "none" : undefined,
      }}>

      {/* Drag handle */}
      <div onMouseDown={onMouseDown} className="absolute top-0 right-0 h-full z-20 flex items-center" style={{ width: 8, cursor: "col-resize" }}>
        <div className="h-full w-[3px] ml-[2px] rounded-full" style={{ background: "#5B5BD6", opacity: isDragging ? 0.7 : 0 }} />
      </div>

      {/* Collapse button */}
      <button onClick={() => setCollapsed(true)}
        className="absolute top-3 right-3 z-10 w-6 h-6 rounded-full flex items-center justify-center"
        style={{ color: "#A09A95" }}
        onMouseEnter={e => (e.currentTarget.style.background = "rgba(0,0,0,0.06)")}
        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
        <ChevronLeftIcon />
      </button>

      {/* ── User block ── */}
      {isLoggedIn ? (
        <div className="px-4 pt-5 pb-2 mt-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-semibold flex-shrink-0"
              style={{ background: "#5B5BD6" }}>
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-[#1C1917] truncate leading-tight">{displayName}</p>
              <button onClick={() => router.push("/account")}
                className="text-[11px] transition-colors text-left"
                style={{ color: "#A09A95" }}
                onMouseEnter={e => (e.currentTarget.style.color = "#5B5BD6")}
                onMouseLeave={e => (e.currentTarget.style.color = "#A09A95")}>
                Account
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button onClick={onLoginClick}
          className="mx-3 mt-8 mb-2 rounded-[10px] px-3 py-2.5 text-left"
          style={{ background: "#5B5BD6" }}>
          <p className="text-[12px] font-semibold text-white leading-tight">Sign in or create an account</p>
          <p className="text-[10px] text-white/60 mt-0.5">Unlock all NLS features</p>
        </button>
      )}

      {/* ── New Request ── */}
      <div className="px-3 mt-2 mb-2">
        <button onClick={onNewRequest}
          className="w-full flex items-center gap-2 px-2 py-2 rounded-[8px] text-[13px] text-[#1C1917] font-medium transition-colors text-left"
          onMouseEnter={e => (e.currentTarget.style.background = "rgba(0,0,0,0.05)")}
          onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
          <PlusIcon /> New Request
        </button>
      </div>

      {/* ── Active requests ── */}
      {isLoggedIn && (
        <>
          <div className="px-3 mb-1">
            <p className="text-[10px] font-semibold text-[#A09A95] uppercase tracking-wider px-1 mb-1">Active requests</p>
            {ACTIVE_REQUESTS.map(r => (
              <button key={r.id}
                onClick={() => onCaseSelect?.(r.id)}
                className="w-full text-left px-2 py-1.5 rounded-[8px] transition-colors"
                style={{ background: activeCaseId === r.id ? "rgba(0,0,0,0.06)" : "transparent" }}
                onMouseEnter={e => { if (activeCaseId !== r.id) e.currentTarget.style.background = "rgba(0,0,0,0.03)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = activeCaseId === r.id ? "rgba(0,0,0,0.06)" : "transparent"; }}>
                <p className="text-[12px] font-medium text-[#1C1917] truncate">{r.title}</p>
                <p className="text-[10px] text-[#A09A95]">{r.status}</p>
              </button>
            ))}
          </div>
          <div className="mx-3 my-1.5" style={{ height: 1, background: "#E8E4DF" }} />
        </>
      )}

      {/* ── Bookmarks ── */}
      {isLoggedIn && (
        <>
          <div className="px-3 mb-1">
            <p className="text-[10px] font-semibold text-[#A09A95] uppercase tracking-wider px-1 mb-1">Bookmarks</p>
            {BOOKMARKS.map(b => (
              <button key={b.id}
                className="w-full text-left px-2 py-1.5 rounded-[8px] transition-colors"
                onMouseEnter={e => (e.currentTarget.style.background = "rgba(0,0,0,0.03)")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                <p className="text-[12px] text-[#1C1917] truncate">{b.title}</p>
                {b.sub && <p className="text-[10px] text-[#A09A95]">{b.sub}</p>}
              </button>
            ))}
          </div>
          <div className="mx-3 my-1.5" style={{ height: 1, background: "#E8E4DF" }} />
        </>
      )}

      {/* ── Draft Requests ── */}
      <div className="px-3 pb-6">
        <p className="text-[10px] font-semibold text-[#A09A95] uppercase tracking-wider px-1 mb-1">
          {isLoggedIn ? "Draft Requests" : "Last Requests"}
        </p>
        {DRAFT_REQUESTS.map(d => (
          <button key={d.id}
            className="w-full text-left px-2 py-1.5 rounded-[8px] transition-colors"
            onMouseEnter={e => (e.currentTarget.style.background = "rgba(0,0,0,0.03)")}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
            <p className="text-[12px] text-[#1C1917] truncate">{d.title}</p>
            {d.sub && <p className="text-[10px] text-[#A09A95]">{d.sub}</p>}
          </button>
        ))}
      </div>
    </div>
  );
}
