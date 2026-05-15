"use client";

import React, { Suspense, useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuthStore, useChatStore } from "@/lib/stores";

/* ── Logo components ── */

// Diamond mark only — used in collapsed desktop sidebar and tablet icon sidebar
const LogoDiamond = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="182 22 35.15 35.15" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M207.526 30.379L199.573 22.4233L191.617 30.379C192.079 31.6588 194.839 35.6828 199.573 35.6828C204.306 35.6828 207.064 31.6582 207.526 30.379Z" fill="currentColor"/>
    <path d="M207.526 49.6207L199.573 57.5764L191.617 49.6207C192.079 48.341 194.839 44.3169 199.573 44.3169C204.306 44.3169 207.064 48.3416 207.526 49.6207Z" fill="currentColor"/>
    <path d="M189.956 32.0437L182 39.9974L189.956 47.9531C191.235 47.491 195.259 44.7307 195.259 39.9974C195.259 35.2641 191.235 32.5058 189.956 32.0437Z" fill="currentColor"/>
    <path d="M209.198 32.0437L217.153 39.9974L209.198 47.9531C207.918 47.491 203.894 44.7307 203.894 39.9974C203.894 35.2641 207.918 32.5058 209.198 32.0437Z" fill="currentColor"/>
  </svg>
);

// Full NLS lockup (diamond + wordmark) — used in expanded desktop sidebar and drawer
const LogoFull = ({ height = 22 }: { height?: number }) => {
  const width = Math.round(height * (100 / 36));
  return (
    <svg width={width} height={height} viewBox="182 22 100 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M207.526 30.379L199.573 22.4233L191.617 30.379C192.079 31.6588 194.839 35.6828 199.573 35.6828C204.306 35.6828 207.064 31.6582 207.526 30.379Z" fill="currentColor"/>
      <path d="M207.526 49.6207L199.573 57.5764L191.617 49.6207C192.079 48.341 194.839 44.3169 199.573 44.3169C204.306 44.3169 207.064 48.3416 207.526 49.6207Z" fill="currentColor"/>
      <path d="M189.956 32.0437L182 39.9974L189.956 47.9531C191.235 47.491 195.259 44.7307 195.259 39.9974C195.259 35.2641 191.235 32.5058 189.956 32.0437Z" fill="currentColor"/>
      <path d="M209.198 32.0437L217.153 39.9974L209.198 47.9531C207.918 47.491 203.894 44.7307 203.894 39.9974C203.894 35.2641 207.918 32.5058 209.198 32.0437Z" fill="currentColor"/>
      <path d="M227.559 32.127H235.318L242.09 44.5848C242.482 45.1844 242.609 45.7112 242.682 46.1259H243.182V32.127H246.974V47.8551H239.279L232.663 35.6033C232.24 35.0047 231.981 34.2952 231.872 33.7478H231.35V47.8551H227.559V32.127Z" fill="currentColor"/>
      <path d="M252.862 32.127V42.7317C252.862 43.8399 252.244 44.0579 252.244 44.0579V44.4818H263.886V47.8551H248.919V32.127H252.862Z" fill="currentColor"/>
      <path d="M281.037 36.958H277.116C276.943 35.3982 275.229 34.6183 272.824 34.6183C270.113 34.6183 268.9 35.3116 268.9 36.4164C268.9 37.5863 269.831 37.7596 272.521 37.9979L275.881 38.3012C279.824 38.7345 281.731 40.1427 281.731 42.9157C281.731 46.3603 278.456 48.2667 272.932 48.2667C267.188 48.2667 264.372 46.3386 264.372 42.4174H268.402C268.38 44.3238 269.94 45.277 273.409 45.277C275.748 45.277 277.441 44.5621 277.441 43.3489C277.441 42.1358 276.03 41.8541 273.907 41.6375L270.771 41.3559C266.763 40.9442 264.74 39.6011 264.74 36.9364C264.74 33.9901 267.578 31.7153 272.759 31.7153C277.785 31.7153 281.037 33.6651 281.037 36.958Z" fill="currentColor"/>
    </svg>
  );
};

/* ── Icons ── */
const NewChatIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
);
const WorkspaceIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
);
const IntakeIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>
);
const LegalIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
);
const AISettingsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>
);
const UserIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);
const MenuIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
);
const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);
const ChevronLeftIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
);
const ChevronRightIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
);

const NAV_ITEMS = [
  { label: "New Chat",            href: "/dashboard",           icon: <NewChatIcon />,   isNewChat: true },
  { label: "Workspace",           href: "/workspace",           icon: <WorkspaceIcon /> },
  { label: "Intake",              href: "/intake",              icon: <IntakeIcon /> },
  { label: "Legal Professionals", href: "/legal-professionals", icon: <LegalIcon /> },
  { label: "AI Settings",         href: "/ai-settings",         icon: <AISettingsIcon /> },
];

const BOTTOM_NAV = [
  { label: "Chat",      href: "/dashboard",           icon: <NewChatIcon />,    isNewChat: true },
  { label: "Workspace", href: "/workspace",            icon: <WorkspaceIcon /> },
  { label: "Legal",     href: "/legal-professionals",  icon: <LegalIcon /> },
  { label: "Settings",  href: "/ai-settings",          icon: <AISettingsIcon /> },
  { label: "Account",   href: "/account",              icon: <UserIcon /> },
];

const SIDEBAR_MIN = 180;
const SIDEBAR_MAX = 360;
const SIDEBAR_DEFAULT = 220;
const SIDEBAR_ICON_W = 60;

const GLOBAL_CSS = `
  ._sb_resize_handle {
    position:absolute; top:0; right:-4px; width:8px; height:100%;
    cursor:col-resize; z-index:10;
  }
  ._sb_resize_handle::after {
    content:''; position:absolute; left:50%; top:50%; transform:translate(-50%,-50%);
    width:2px; height:48px; border-radius:2px;
    background:transparent; transition:background 0.15s;
  }
  ._sb_resize_handle:hover::after { background:#5B5BD6; }
`;

function UserSidebarInner() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen]     = useState(false);
  const [drawerClosing, setDrawerClosing] = useState(false);
  const [collapsed, setCollapsed]       = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT);
  const [isDragging, setIsDragging]     = useState(false);
  const [mounted, setMounted]           = useState(false);
  const { isAuthenticated, openModal, user } = useAuthStore();
  const { clearMessages, setActiveTab } = useChatStore();

  const widthRef = useRef(SIDEBAR_DEFAULT);

  /* ── Persist preferences (runs after hydration to avoid server/client mismatch) ── */
  useEffect(() => {
    const w = localStorage.getItem("nls-sidebar-w");
    const c = localStorage.getItem("nls-sidebar-collapsed");
    if (w) { const n = Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, parseInt(w))); setSidebarWidth(n); widthRef.current = n; }
    if (c) setCollapsed(c === "true");
    setMounted(true);
  }, []);

  // Before mount, always use server-safe defaults to avoid hydration mismatch
  const effectiveCollapsed = mounted ? collapsed : false;
  const effectiveWidth = effectiveCollapsed ? SIDEBAR_ICON_W : (mounted ? sidebarWidth : SIDEBAR_DEFAULT);

  /* ── Inject global CSS + sync page margins (client-only to avoid hydration mismatch) ── */
  useEffect(() => {
    const getOrCreate = (id: string) => {
      const existing = document.getElementById(id);
      if (existing) return existing;
      const s = document.createElement("style");
      s.id = id;
      document.head.appendChild(s);
      return s;
    };

    getOrCreate("__nls_global_css").textContent = GLOBAL_CSS;

    getOrCreate("__nls_sidebar_style").textContent = `
      @media (min-width:1024px) {
        .lg\\:ml-\\[220px\\] {
          margin-left: ${effectiveWidth}px !important;
          transition: margin-left ${isDragging ? "0s" : "0.28s cubic-bezier(0.4,0,0.2,1)"} !important;
        }
      }
    `;
  }, [effectiveWidth, isDragging]);

  /* ── Drag-to-resize ── */
  const startResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = widthRef.current;
    setIsDragging(true);
    document.documentElement.style.cursor = "col-resize";
    document.documentElement.style.userSelect = "none";

    const onMove = (ev: MouseEvent) => {
      const next = Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, startW + ev.clientX - startX));
      widthRef.current = next;
      setSidebarWidth(next);
    };
    const onUp = () => {
      setIsDragging(false);
      document.documentElement.style.cursor = "";
      document.documentElement.style.userSelect = "";
      localStorage.setItem("nls-sidebar-w", String(widthRef.current));
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }, []);

  /* ── Collapse toggle ── */
  function toggleCollapsed() {
    const next = !effectiveCollapsed;
    setCollapsed(next);
    localStorage.setItem("nls-sidebar-collapsed", String(next));
  }

  /* ── Drawer open/close with animation ── */
  function openDrawer()  { setDrawerOpen(true); setDrawerClosing(false); }
  function closeDrawer() {
    setDrawerClosing(true);
    setTimeout(() => { setDrawerOpen(false); setDrawerClosing(false); }, 280);
  }

  /* ── Active detection ── */
  function isActive(href: string) {
    const [base, query] = href.split("?");
    if (base === "/dashboard") return pathname === "/dashboard";
    if (!pathname.startsWith(base)) return false;
    if (query) {
      const hp = new URLSearchParams(query);
      for (const [k, v] of hp) if (searchParams.get(k) !== v) return false;
      return true;
    }
    return !NAV_ITEMS.some(item => {
      const [ib, iq] = item.href.split("?");
      if (!iq || ib !== base) return false;
      const ip = new URLSearchParams(iq);
      for (const [k, v] of ip) if (searchParams.get(k) !== v) return false;
      return true;
    });
  }

  function handleNewChat() {
    clearMessages("dashboard");
    setActiveTab("dashboard", "request");
    router.push("/dashboard");
    closeDrawer();
  }

  /* ── Desktop nav item ── */
  function desktopItem(item: typeof NAV_ITEMS[0]) {
    const active = isActive(item.href);
    const isNewChat = "isNewChat" in item && item.isNewChat;

    const style: React.CSSProperties = {
      display: "flex", alignItems: "center",
      gap: effectiveCollapsed ? 0 : 10,
      padding: effectiveCollapsed ? "11px" : "11px 14px",
      justifyContent: effectiveCollapsed ? "center" : "flex-start",
      borderRadius: 8, fontSize: 14,
      color: active ? "#111" : "#555",
      fontWeight: active ? 600 : 400,
      background: active ? "#eeeeeb" : "transparent",
      textDecoration: "none", border: "none",
      cursor: "pointer", width: "100%", fontFamily: "inherit",
      overflow: "hidden", whiteSpace: "nowrap", position: "relative",
    };

    const iconEl = (
      <span style={{ flexShrink: 0, display: "flex", alignItems: "center", position: "relative" }}>
        {active && (
          <span style={{
            position: "absolute", left: -14, top: "50%", transform: "translateY(-50%)",
            width: 3, height: 14, borderRadius: 2, background: "#5B5BD6",
            opacity: effectiveCollapsed ? 0 : 1,
          }} />
        )}
        {item.icon}
      </span>
    );
    const labelEl = (
      <span style={{
        overflow: "hidden",
        opacity: effectiveCollapsed ? 0 : 1,
        maxWidth: effectiveCollapsed ? 0 : 200,
      }}>
        {item.label}
      </span>
    );

    const hoverProps = {
      onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
        if (!active) e.currentTarget.style.background = "#e8e8e6";
      },
      onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
        e.currentTarget.style.background = active ? "#eeeeeb" : "transparent";
      },
    };

    if (isNewChat) {
      return (
        <button key={item.href} onClick={handleNewChat} style={style} title={effectiveCollapsed ? item.label : undefined} {...hoverProps}>
          {iconEl}{labelEl}
        </button>
      );
    }
    return (
      <Link key={item.href} href={item.href} style={style} title={effectiveCollapsed ? item.label : undefined} {...hoverProps}>
        {iconEl}{labelEl}
      </Link>
    );
  }

  /* ── Drawer nav item ── */
  function drawerItem(item: typeof NAV_ITEMS[0]) {
    const active = isActive(item.href);
    const isNewChat = "isNewChat" in item && item.isNewChat; // still needed for routing logic
    const style: React.CSSProperties = {
      display: "flex", alignItems: "center", gap: 10,
      padding: "11px 14px", borderRadius: 8, fontSize: 14,
      color: active ? "#111" : "#555",
      fontWeight: active ? 600 : 400,
      background: active ? "#eeeeeb" : "transparent",
      textDecoration: "none", border: "none",
      cursor: "pointer", width: "100%", fontFamily: "inherit",
    };
    const content = (
      <>
        <span style={{ flexShrink: 0, display: "flex" }}>{item.icon}</span>
        {item.label}
      </>
    );
    const hoverProps = {
      onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
        if (!active) e.currentTarget.style.background = "#e8e8e6";
      },
      onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
        e.currentTarget.style.background = active ? "#eeeeeb" : "transparent";
      },
    };
    if (isNewChat) {
      return <button key={item.href} onClick={handleNewChat} style={style} {...hoverProps}>{content}</button>;
    }
    return <Link key={item.href} href={item.href} onClick={closeDrawer} style={style} {...hoverProps}>{content}</Link>;
  }

  const initials = user?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) ?? "?";

  /* ── Account element (desktop, adapts to collapsed) ── */
  const desktopAccount = isAuthenticated ? (
    <Link href="/account"
      style={{
        display: "flex", alignItems: "center", gap: effectiveCollapsed ? 0 : 9,
        padding: effectiveCollapsed ? "9px" : "9px 10px",
        justifyContent: effectiveCollapsed ? "center" : "flex-start",
        borderRadius: 7, border: "1px solid #e0e0db", fontSize: 13,
        color: "#333", background: "#fff", textDecoration: "none",
        overflow: "hidden",
      }}
      title={effectiveCollapsed ? user?.name : undefined}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#f5f5f3"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "#fff"; }}>
      <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#5B5BD6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{initials}</div>
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", opacity: effectiveCollapsed ? 0 : 1, maxWidth: effectiveCollapsed ? 0 : 160 }}>{user?.name}</span>
    </Link>
  ) : (
    <button onClick={() => openModal("signin")}
      style={{
        display: "flex", alignItems: "center", gap: effectiveCollapsed ? 0 : 9,
        padding: effectiveCollapsed ? "9px" : "9px 10px",
        justifyContent: effectiveCollapsed ? "center" : "flex-start",
        borderRadius: 7, border: "1px solid #e0e0db", cursor: "pointer",
        fontSize: 13, color: "#555", background: "#fff",
        width: "100%", fontFamily: "inherit",
        overflow: "hidden",
      }}
      title={effectiveCollapsed ? "Sign In" : undefined}
      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#f5f5f3"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}>
      <span style={{ flexShrink: 0, display: "flex" }}><UserIcon /></span>
      <span style={{ opacity: effectiveCollapsed ? 0 : 1, maxWidth: effectiveCollapsed ? 0 : 120, overflow: "hidden", whiteSpace: "nowrap" }}>Sign In</span>
    </button>
  );

  /* ── Drawer account element (always expanded) ── */
  const drawerAccount = isAuthenticated ? (
    <Link href="/account" onClick={closeDrawer}
      style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 10px", borderRadius: 7, border: "1px solid #e0e0db", fontSize: 13, color: "#333", background: "#fff", textDecoration: "none" }}>
      <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#5B5BD6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{initials}</div>
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.name}</span>
    </Link>
  ) : (
    <button onClick={() => { openModal("signin"); closeDrawer(); }}
      style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 10px", borderRadius: 7, border: "1px solid #e0e0db", cursor: "pointer", fontSize: 13, color: "#555", background: "#fff", width: "100%", fontFamily: "inherit" }}>
      <UserIcon /> Sign In
    </button>
  );

  return (
    <>
      {/* ── Desktop sidebar (lg+) ─────────────────────────────────── */}
      <aside
        className="hidden lg:flex"
        style={{
          width: effectiveWidth, minWidth: effectiveWidth,
          background: "#f7f7f5", borderRight: "1px solid #e5e5e0",
          flexDirection: "column",
          padding: `16px ${effectiveCollapsed ? 8 : 10}px 14px`,
          position: "fixed", top: 0, left: 0,
          height: "100vh", zIndex: 40,
          overflow: "hidden",
        }}
      >
        {/* Header — two layouts: expanded (logo + chevron side by side) vs collapsed (logo centered, chevron below) */}
        {effectiveCollapsed ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, marginBottom: 18 }}>
            <div style={{ height: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <LogoDiamond size={20} />
            </div>
            <button
              onClick={toggleCollapsed}
              title="Expand sidebar"
              style={{
                width: 22, height: 22, borderRadius: 5,
                border: "1px solid #e0e0db", background: "#fff",
                cursor: "pointer", display: "flex", alignItems: "center",
                justifyContent: "center", color: "#777",
                opacity: 0.55,
              }}
              onMouseEnter={e => { const b = e.currentTarget; b.style.opacity = "1"; b.style.background = "#ebebea"; }}
              onMouseLeave={e => { const b = e.currentTarget; b.style.opacity = "0.55"; b.style.background = "#fff"; }}
            >
              <ChevronRightIcon />
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 4px", marginBottom: 18, minHeight: 32 }}>
            <div style={{ height: 22, display: "flex", alignItems: "center" }}>
              <LogoFull height={22} />
            </div>
            <button
              onClick={toggleCollapsed}
              title="Collapse sidebar"
              style={{
                width: 22, height: 22, borderRadius: 5,
                border: "1px solid #e0e0db", background: "#fff",
                cursor: "pointer", display: "flex", alignItems: "center",
                justifyContent: "center", color: "#777", flexShrink: 0,
                opacity: 0.55,
              }}
              onMouseEnter={e => { const b = e.currentTarget; b.style.opacity = "1"; b.style.background = "#ebebea"; }}
              onMouseLeave={e => { const b = e.currentTarget; b.style.opacity = "0.55"; b.style.background = "#fff"; }}
            >
              <ChevronLeftIcon />
            </button>
          </div>
        )}

        {/* Nav items */}
        <nav style={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {NAV_ITEMS.map(item => desktopItem(item))}
        </nav>

        <div style={{ flex: 1 }} />
        {desktopAccount}

        {/* Drag resize handle (hidden when collapsed) */}
        {!effectiveCollapsed && (
          <div className="_sb_resize_handle" onMouseDown={startResize} />
        )}
      </aside>

      {/* ── Tablet sidebar (md → lg): icon-only ───────────────────── */}
      <aside
        className="hidden md:flex lg:hidden"
        style={{
          width: SIDEBAR_ICON_W, minWidth: SIDEBAR_ICON_W,
          background: "#f7f7f5", borderRight: "1px solid #e5e5e0",
          flexDirection: "column", alignItems: "center",
          paddingTop: 14, paddingBottom: 14,
          position: "fixed", top: 0, left: 0,
          height: "100vh", zIndex: 40, gap: 2,
        }}
      >
        <div style={{ marginBottom: 16, padding: 6, display: "flex", alignItems: "center", justifyContent: "center" }}><LogoDiamond size={20} /></div>
        {NAV_ITEMS.map(item => {
          const active = isActive(item.href);
          const iconWrap = (
            <div
              key={item.href}
              title={item.label}
              style={{
                width: 40, height: 40, display: "flex", alignItems: "center",
                justifyContent: "center", borderRadius: 8,
                background: active ? "#eeeeeb" : "transparent",
                color: active ? "#111" : "#666",
                cursor: "pointer", position: "relative",
              }}
              onMouseEnter={e => { if (!active) (e.currentTarget as HTMLElement).style.background = "#e8e8e6"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = active ? "#eeeeeb" : "transparent"; }}
            >
              {active && <span style={{ position: "absolute", left: 4, top: "50%", transform: "translateY(-50%)", width: 3, height: 14, borderRadius: 2, background: "#5B5BD6" }} />}
              {item.icon}
            </div>
          );
          if ("isNewChat" in item && item.isNewChat) {
            return <button key={item.href} onClick={handleNewChat} style={{ background: "none", border: "none", padding: 0 }}>{iconWrap}</button>;
          }
          return <Link key={item.href} href={item.href} style={{ textDecoration: "none" }}>{iconWrap}</Link>;
        })}
        <div style={{ flex: 1 }} />
        {isAuthenticated ? (
          <Link href="/account" title="Account"
            style={{ width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, textDecoration: "none" }}>
            <div style={{ width: 26, height: 26, borderRadius: "50%", background: "#5B5BD6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: "#fff" }}>
              {initials}
            </div>
          </Link>
        ) : (
          <button onClick={() => openModal("signin")} title="Sign In"
            style={{ width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 8, color: "#666", background: "none", border: "none", cursor: "pointer" }}>
            <UserIcon />
          </button>
        )}
      </aside>

      {/* ── Mobile drawer ─────────────────────────────────────────── */}
      {(drawerOpen || drawerClosing) && (
        <div className="fixed inset-0 z-50 flex md:hidden" onClick={closeDrawer}>
          <div
            className="absolute inset-0"
            style={{ background: "rgba(0,0,0,0.28)", backdropFilter: "blur(3px)" }}
          />
          <aside
            className="relative"
            onClick={e => e.stopPropagation()}
            style={{
              width: 265, background: "#f7f7f5", height: "100%",
              display: "flex", flexDirection: "column",
              padding: "20px 10px 24px", zIndex: 51,
              boxShadow: "6px 0 32px rgba(0,0,0,0.14)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 8px", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center" }}>
                <LogoFull height={22} />
              </div>
              <button
                onClick={closeDrawer}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#666", padding: 6, borderRadius: 7 }}
              >
                <CloseIcon />
              </button>
            </div>
            <nav style={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {NAV_ITEMS.map(item => drawerItem(item))}
            </nav>
            <div style={{ flex: 1 }} />
            {drawerAccount}
          </aside>
        </div>
      )}

      {/* ── Mobile bottom nav ─────────────────────────────────────── */}
      <nav
        className="flex md:hidden fixed bottom-0 left-0 right-0 z-40"
        style={{ background: "#f7f7f5", borderTop: "1px solid #e5e5e0", height: 60, paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div style={{ display: "flex", width: "100%", alignItems: "center", justifyContent: "space-around" }}>
          {BOTTOM_NAV.map(item => {
            const active = isActive(item.href);
            const inner = (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "4px 12px", minWidth: 52 }}>
                <div style={{ color: active ? "#1C1917" : "#9A9590" }}>
                  {item.icon}
                </div>
                <span style={{ fontSize: 10, color: active ? "#1C1917" : "#9A9590", fontWeight: active ? 600 : 400 }}>
                  {item.label}
                </span>
                <span style={{
                  width: 4, height: 4, borderRadius: "50%", background: "#5B5BD6",
                  opacity: active ? 1 : 0,
                }} />
              </div>
            );
            if ("isNewChat" in item && item.isNewChat) {
              return <button key={item.href} onClick={handleNewChat} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>{inner}</button>;
            }
            if (item.href === "/account" && !isAuthenticated) {
              return <button key={item.href} onClick={() => openModal("signin")} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}>{inner}</button>;
            }
            return <Link key={item.href} href={item.href} style={{ textDecoration: "none" }}>{inner}</Link>;
          })}
        </div>
      </nav>

      {/* ── Mobile hamburger button ────────────────────────────────── */}
      <button
        className="flex md:hidden fixed top-4 left-4 z-30 items-center justify-center rounded-xl"
        style={{
          width: 36, height: 36,
          background: "rgba(255,255,255,0.92)", border: "1px solid #e5e5e0",
          boxShadow: "0 1px 8px rgba(0,0,0,0.08)",
        }}
        onClick={openDrawer}
      >
        <MenuIcon />
      </button>
    </>
  );
}

export default function UserSidebar() {
  return (
    <Suspense fallback={null}>
      <UserSidebarInner />
    </Suspense>
  );
}
