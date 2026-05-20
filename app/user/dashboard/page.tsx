"use client";

import React, { useEffect, useRef, Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import UserSidebar from "@/modules/user/shell/UserSidebar";
import CaseView    from "@/modules/user/cases/CaseView";
import ChatInput   from "@/modules/user/chat/ChatInput";

import { useAuthStore, useChatStore } from "@/lib/stores";
import type { ChatMessage } from "@/lib/stores";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api";

const DASHBOARD_CONV_ID = "dashboard";
const DASHBOARD_CASE_ID = "dashboard";

/* ── Icons ── */
const NLSGem = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 2C10 5 10 7 12 9C14 7 14 5 12 2Z" fill="#5A6070"/>
    <path d="M22 12C19 10 17 10 15 12C17 14 19 14 22 12Z" fill="#5A6070"/>
    <path d="M12 22C14 19 14 17 12 15C10 17 10 19 12 22Z" fill="#5A6070"/>
    <path d="M2 12C5 14 7 14 9 12C7 10 5 10 2 12Z" fill="#5A6070"/>
    <path d="M12 9C10 10 9 10 9 12C10 13 10 14 12 15C14 14 15 13 15 12C15 10 14 10 12 9Z" fill="#5A6070" opacity="0.5"/>
  </svg>
);
const AIAvatar = () => (
  <svg width="32" height="32" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0">
    <path d="M0 24C0 10.7452 10.7452 0 24 0C37.2548 0 48 10.7452 48 24C48 37.2548 37.2548 48 24 48C10.7452 48 0 37.2548 0 24Z" fill="#5D81E1"/>
    <path d="M29.4302 17.4316L23.9999 12L18.5684 17.4316C18.8839 18.3053 20.7684 21.0526 23.9999 21.0526C27.2315 21.0526 29.1147 18.3049 29.4302 17.4316Z" fill="white"/>
    <path d="M29.4302 30.5683L23.9999 35.9999L18.5684 30.5683C18.8839 29.6946 20.7684 26.9473 23.9999 26.9473C27.2315 26.9473 29.1147 29.695 29.4302 30.5683Z" fill="white"/>
    <path d="M17.4316 18.5693L12 23.9996L17.4316 29.4311C18.3053 29.1156 21.0526 27.2311 21.0526 23.9996C21.0526 20.768 18.3049 18.8848 17.4316 18.5693Z" fill="white"/>
    <path d="M30.5683 18.5693L35.9999 23.9996L30.5683 29.4311C29.6946 29.1156 26.9473 27.2311 26.9473 23.9996C26.9473 20.768 29.695 18.8848 30.5683 18.5693Z" fill="white"/>
  </svg>
);
const ChipGemIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
    <path d="M12 2C10 5 10 7 12 9C14 7 14 5 12 2Z" fill="#8B92A5"/>
    <path d="M22 12C19 10 17 10 15 12C17 14 19 14 22 12Z" fill="#8B92A5"/>
    <path d="M12 22C14 19 14 17 12 15C10 17 10 19 12 22Z" fill="#8B92A5"/>
    <path d="M2 12C5 14 7 14 9 12C7 10 5 10 2 12Z" fill="#8B92A5"/>
    <path d="M12 9C10 10 9 10 9 12C10 13 10 14 12 15C14 14 15 13 15 12C15 10 14 10 12 9Z" fill="#8B92A5" opacity="0.5"/>
  </svg>
);
const PartnerIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
  </svg>
);

const LogOutIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

/* ── Message action bar icons ── */
const CopyIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
  </svg>
);
const CheckIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const ThumbUpIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3H14z"/>
    <path d="M7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3"/>
  </svg>
);
const ThumbDownIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 15v4a3 3 0 003 3l4-9V2H5.72a2 2 0 00-2 1.7l-1.38 9a2 2 0 002 2.3H10z"/>
    <path d="M17 2h2.67A2.31 2.31 0 0122 4v7a2.31 2.31 0 01-2.33 2H17"/>
  </svg>
);
const ShareIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8"/>
    <polyline points="16 6 12 2 8 6"/>
    <line x1="12" y1="2" x2="12" y2="15"/>
  </svg>
);
const RegenerateIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10"/>
    <path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
  </svg>
);
const MoreIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none"/>
    <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>
    <circle cx="19" cy="12" r="1.2" fill="currentColor" stroke="none"/>
  </svg>
);

/* ── Per-message action bar ── */
function MessageActions({
  content,
  onRegenerate,
}: {
  content: string;
  onRegenerate: () => void;
}) {
  const [copied,   setCopied]   = useState(false);
  const [vote,     setVote]     = useState<"up" | "down" | null>(null);
  const [showMore, setShowMore] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showMore) return;
    const h = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setShowMore(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [showMore]);

  function handleCopy() {
    navigator.clipboard.writeText(content).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleShare() {
    if (navigator.share) {
      navigator.share({ text: content }).catch(() => {});
    } else {
      navigator.clipboard.writeText(content).catch(() => {});
    }
  }

  const base: React.CSSProperties = {
    display: "flex", alignItems: "center", justifyContent: "center",
    width: 26, height: 26, borderRadius: 6, border: "none",
    cursor: "pointer", background: "transparent",
    transition: "background 0.12s, color 0.12s",
  };

  const activeColor  = "#1C1917";
  const defaultColor = "#C0BCB8";
  const hoverBg      = "#EAE7E2";

  return (
    <div className="flex items-center gap-0.5 mt-2 pb-3">

      {/* Copy */}
      <button title={copied ? "Copied!" : "Copy"}
        style={{ ...base, color: copied ? "#5B5BD6" : defaultColor }}
        onClick={handleCopy}
        onMouseEnter={e => { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = activeColor; }}
        onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = copied ? "#5B5BD6" : defaultColor; }}>
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>

      {/* Thumbs up */}
      <button title="Good response"
        style={{ ...base, color: vote === "up" ? "#5B5BD6" : defaultColor }}
        onClick={() => setVote(v => v === "up" ? null : "up")}
        onMouseEnter={e => { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = vote === "up" ? "#5B5BD6" : activeColor; }}
        onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = vote === "up" ? "#5B5BD6" : defaultColor; }}>
        <ThumbUpIcon />
      </button>

      {/* Thumbs down */}
      <button title="Bad response"
        style={{ ...base, color: vote === "down" ? "#A0362A" : defaultColor }}
        onClick={() => setVote(v => v === "down" ? null : "down")}
        onMouseEnter={e => { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = vote === "down" ? "#A0362A" : activeColor; }}
        onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = vote === "down" ? "#A0362A" : defaultColor; }}>
        <ThumbDownIcon />
      </button>

      {/* Divider */}
      <span style={{ width: 1, height: 12, background: "#E0DDD8", margin: "0 3px", flexShrink: 0 }} />

      {/* Share */}
      <button title="Share"
        style={{ ...base, color: defaultColor }}
        onMouseEnter={e => { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = activeColor; }}
        onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = defaultColor; }}
        onClick={handleShare}>
        <ShareIcon />
      </button>

      {/* Regenerate */}
      <button title="Regenerate response"
        style={{ ...base, color: defaultColor }}
        onMouseEnter={e => { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = activeColor; }}
        onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = defaultColor; }}
        onClick={onRegenerate}>
        <RegenerateIcon />
      </button>

      {/* More */}
      <div ref={moreRef} className="relative">
        <button title="More"
          style={{ ...base, color: showMore ? activeColor : defaultColor, background: showMore ? hoverBg : "transparent" }}
          onMouseEnter={e => { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = activeColor; }}
          onMouseLeave={e => { e.currentTarget.style.background = showMore ? hoverBg : "transparent"; e.currentTarget.style.color = showMore ? activeColor : defaultColor; }}
          onClick={() => setShowMore(v => !v)}>
          <MoreIcon />
        </button>
        {showMore && (
          <div className="absolute bottom-full mb-1.5 left-0 z-50 rounded-xl py-1 min-w-[168px]"
            style={{ background: "white", boxShadow: "0 8px 24px rgba(0,0,0,0.10)", border: "1px solid #EAE7E2" }}>
            {[
              { label: "Copy as plain text", action: handleCopy },
              { label: "Save to Workspace",  action: () => {} },
              { label: "Report issue",        action: () => {} },
            ].map(item => (
              <button key={item.label}
                className="w-full text-left px-4 py-2 text-[12px] text-[#1C1917] transition-colors"
                onMouseEnter={e => (e.currentTarget.style.background = "#F5F2ED")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                onClick={() => { item.action(); setShowMore(false); }}>
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const TypingIndicator = () => (
  <div className="flex gap-3 py-4" style={{ animation: "msgIn 0.25s ease both" }}>
    <AIAvatar />
    <div className="flex items-center gap-1.5 pt-2">
      {[0, 1, 2].map(i => (
        <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#9A9590]"
          style={{ animation: `typingDot 1.2s ease ${i * 0.2}s infinite` }} />
      ))}
    </div>
  </div>
);

const CHIPS = ["Traffic ticket", "Visa extension", "Divorce", "Asylum cases", "Deportation"] as const;

/* ── Inline user menu ── */
function InlineUserMenu() {
  const router = useRouter();
  const { user, isAuthenticated, clearAuth, openModal } = useAuthStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  if (!isAuthenticated) {
    return (
      <button
        onClick={() => openModal("signin")}
        className="text-[12px] rounded-full px-3.5 py-1.5 transition-all hover:opacity-80"
        style={{ background: "rgba(90,96,112,0.08)", border: "1px solid rgba(90,96,112,0.18)", color: "#5A6070" }}
      >
        Log In
      </button>
    );
  }

  const initials = user?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) ?? "?";

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 rounded-full px-2 py-1 transition-all hover:opacity-80"
        style={{ background: "rgba(90,96,112,0.08)", border: "1px solid rgba(90,96,112,0.18)" }}
      >
        <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white flex-shrink-0"
          style={{ background: "#5B5BD6" }}>{initials}</div>
        <span className="text-[12px] text-[#5A6070] max-w-[80px] truncate hidden sm:block">{user?.name}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 z-50 rounded-2xl py-1.5 min-w-[180px]"
          style={{ background: "white", boxShadow: "0 8px 32px rgba(0,0,0,0.14)", border: "1px solid #F0EDE8" }}>
          <div className="px-4 py-2.5" style={{ borderBottom: "1px solid #F0EDE8" }}>
            <p className="text-[12px] font-semibold text-[#1C1917] truncate">{user?.name}</p>
            <p className="text-[10px] text-[#9CA3AF] capitalize">{user?.role}</p>
          </div>
          <button onClick={() => { setOpen(false); router.push("/user/account"); }}
            className="w-full text-left px-4 py-2 text-[13px] text-[#1C1917] transition-colors"
            onMouseEnter={e => (e.currentTarget.style.background = "#F5F2ED")}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
            Account
          </button>
          <button onClick={() => { setOpen(false); clearAuth(); }}
            className="w-full flex items-center gap-2 px-4 py-2 text-[13px] transition-colors"
            style={{ color: "#A0362A" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#FEF2F2")}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
            <LogOutIcon /> Log Out
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Message row ── */
function AIMessageRow({
  message,
  onRegenerate,
}: {
  message: ChatMessage;
  onRegenerate: () => void;
}) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end py-3" style={{ animation: "msgIn 0.3s ease both" }}>
        <div
          className="max-w-[75%] px-4 py-2.5 text-[14px] leading-relaxed"
          style={{
            background: "#F0EDE8",
            borderRadius: "18px 18px 4px 18px",
            color: "#1C1917",
          }}
        >
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div style={{ animation: "msgIn 0.3s ease both" }}>
      <div className="flex gap-3 pt-4">
        <AIAvatar />
        <div className="flex-1 min-w-0 pt-0.5">
          <p className="text-[14px] text-[#1C1917] leading-relaxed whitespace-pre-line">{message.content}</p>
          <MessageActions content={message.content} onRegenerate={onRegenerate} />
        </div>
      </div>
      <hr style={{ borderColor: "#EAE7E2" }} />
    </div>
  );
}

/* ── Main dashboard ── */
function DashboardInner() {
  const searchParams = useSearchParams();
  const didAutoSend  = useRef(false);
  const bottomRef    = useRef<HTMLDivElement>(null);

  // null = chat view, "ar1" etc = case view.
  const [activeCase,      setActiveCase]      = useState<string | null>(null);
  const [conversationId,  setConversationId]  = useState<string | null>(null);

  const { isAuthenticated, token } = useAuthStore();
  const { getMessages, addMessage, isTyping, setTyping, clearMessages } = useChatStore();

  function handleNewRequest() {
    clearMessages(DASHBOARD_CONV_ID);
    setActiveCase(null);
    setConversationId(null);
  }

  const messages = getMessages(DASHBOARD_CONV_ID);
  const typing    = isTyping(DASHBOARD_CASE_ID);
  const [storeReady, setStoreReady] = useState(false);

  // Rehydrate persisted stores after mount to avoid server/client mismatch
  useEffect(() => {
    useAuthStore.persist.rehydrate();
    useChatStore.persist.rehydrate();
    setStoreReady(true);
  }, []);

  useEffect(() => {
    if (didAutoSend.current) return;
    const topic = searchParams.get("topic");
    if (topic) { didAutoSend.current = true; handleSend(topic); setActiveCase(null); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  async function handleSend(msg: string) {
    if (!msg.trim()) return;
    setActiveCase(null);

    // Add user message immediately
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(), role: "user", content: msg,
      status: "ok", timestamp: new Date().toISOString(),
    };
    addMessage(DASHBOARD_CONV_ID, userMsg);
    setTyping(DASHBOARD_CASE_ID, true);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const history = messages.map(m => ({
        role:    m.role === "user" ? "user" : "assistant",
        content: m.content,
      }));

      const res = await fetch(`${API_BASE}/agents/chat`, {
        method:  "POST",
        headers,
        body: JSON.stringify({
          message:         msg,
          industry_id:     "legal",
          conversation_id: conversationId ?? undefined,
          history,
        }),
      });

      const data = await res.json() as {
        answer?: string;
        conversation_id?: string | null;
        detail?: string;
        error?: { message?: string };
      };

      if (!res.ok) throw new Error(data.detail ?? data.error?.message ?? "AI service error");
      if (data.conversation_id) setConversationId(data.conversation_id);

      const aiMsg: ChatMessage = {
        id:        crypto.randomUUID(),
        role:      "ai",
        content:   data.answer ?? "Sorry, I couldn't process that. Please try again.",
        status:    "ok",
        timestamp: new Date().toISOString(),
      };
      addMessage(DASHBOARD_CONV_ID, aiMsg);
    } catch (err) {
      const errMsg: ChatMessage = {
        id:        crypto.randomUUID(),
        role:      "ai",
        content:   err instanceof Error ? err.message : "I'm having trouble connecting right now. Please try again in a moment.",
        status:    "error",
        timestamp: new Date().toISOString(),
      };
      addMessage(DASHBOARD_CONV_ID, errMsg);
    } finally {
      setTyping(DASHBOARD_CASE_ID, false);
    }
  }

  return (
    <div className="flex h-screen" style={{ background: "#FAFAF8" }}>
      <UserSidebar />

      <main className="flex-1 flex flex-col overflow-hidden min-w-0 ml-0 md:ml-[220px]">

        {activeCase && isAuthenticated ? (
          <CaseView caseTitle="Traffic Ticket: Speeding Violation Assistance" currentStep={0} />
        ) : (
          <>
            {/* ── Scrollable chat area ── */}
            <div className="flex-1 overflow-y-auto pb-[60px] md:pb-0">
              <div className="max-w-[680px] w-full mx-auto px-4 sm:px-6">
                {!storeReady ? (
                  /* ── Loading skeleton while store rehydrates ── */
                  <div className="flex items-center justify-center min-h-[calc(100vh-180px)]">
                    <div style={{ width: 28, height: 28, borderRadius: "50%", border: "2.5px solid #e5e5e0", borderTopColor: "#5B5BD6", animation: "spin 0.7s linear infinite" }} />
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                  </div>
                ) : messages.length === 0 ? (
                  /* ── Empty state ── */
                  <div className="flex flex-col items-center justify-center min-h-[calc(100vh-180px)] py-12 text-center">
                    <div style={{ marginBottom: 16, animation: "fadeSlideUp 0.5s ease 0s both" }}>
                      <svg width="90" height="33" viewBox="182 22 100 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M207.526 30.379L199.573 22.4233L191.617 30.379C192.079 31.6588 194.839 35.6828 199.573 35.6828C204.306 35.6828 207.064 31.6582 207.526 30.379Z" fill="#1a1a1a"/>
                        <path d="M207.526 49.6207L199.573 57.5764L191.617 49.6207C192.079 48.341 194.839 44.3169 199.573 44.3169C204.306 44.3169 207.064 48.3416 207.526 49.6207Z" fill="#1a1a1a"/>
                        <path d="M189.956 32.0437L182 39.9974L189.956 47.9531C191.235 47.491 195.259 44.7307 195.259 39.9974C195.259 35.2641 191.235 32.5058 189.956 32.0437Z" fill="#1a1a1a"/>
                        <path d="M209.198 32.0437L217.153 39.9974L209.198 47.9531C207.918 47.491 203.894 44.7307 203.894 39.9974C203.894 35.2641 207.918 32.5058 209.198 32.0437Z" fill="#1a1a1a"/>
                        <path d="M227.559 32.127H235.318L242.09 44.5848C242.482 45.1844 242.609 45.7112 242.682 46.1259H243.182V32.127H246.974V47.8551H239.279L232.663 35.6033C232.24 35.0047 231.981 34.2952 231.872 33.7478H231.35V47.8551H227.559V32.127Z" fill="#1a1a1a"/>
                        <path d="M252.862 32.127V42.7317C252.862 43.8399 252.244 44.0579 252.244 44.0579V44.4818H263.886V47.8551H248.919V32.127H252.862Z" fill="#1a1a1a"/>
                        <path d="M281.037 36.958H277.116C276.943 35.3982 275.229 34.6183 272.824 34.6183C270.113 34.6183 268.9 35.3116 268.9 36.4164C268.9 37.5863 269.831 37.7596 272.521 37.9979L275.881 38.3012C279.824 38.7345 281.731 40.1427 281.731 42.9157C281.731 46.3603 278.456 48.2667 272.932 48.2667C267.188 48.2667 264.372 46.3386 264.372 42.4174H268.402C268.38 44.3238 269.94 45.277 273.409 45.277C275.748 45.277 277.441 44.5621 277.441 43.3489C277.441 42.1358 276.03 41.8541 273.907 41.6375L270.771 41.3559C266.763 40.9442 264.74 39.6011 264.74 36.9364C264.74 33.9901 267.578 31.7153 272.759 31.7153C277.785 31.7153 281.037 33.6651 281.037 36.958Z" fill="#1a1a1a"/>
                      </svg>
                    </div>
                    <h1 className="flex items-center gap-2.5 mb-2"
                      style={{ color: "#5A6070", animation: "fadeSlideUp 0.5s ease 0.05s both" }}>
                      <span className="text-[26px] sm:text-[30px] font-bold tracking-wide">NLS</span>
                      <span className="text-[26px] sm:text-[30px] font-normal">Chat</span>
                    </h1>

                    <p className="text-[13px] sm:text-[14px] text-[#6B6661] mb-4 leading-relaxed max-w-[340px]"
                      style={{ animation: "fadeSlideUp 0.5s ease 0.1s both" }}>
                      Ask a legal question, attach a document, or prepare for professional review.
                    </p>

                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] mb-5"
                      style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)", color: "#4B5563", animation: "fadeSlideUp 0.5s ease 0.15s both" }}>
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#22C55E" }} />
                      Model: Advanced
                    </div>

                    <div className="flex flex-wrap gap-2 justify-center max-w-[520px]"
                      style={{ animation: "fadeSlideUp 0.5s ease 0.25s both" }}>
                      {CHIPS.map((label, i) => (
                        <button key={label} onClick={() => handleSend(label)}
                          className="flex items-center gap-2 rounded-full px-4 py-2 text-[13px]"
                          style={{ background: "white", border: "1px solid #E8E5E1", color: "#6B6661", animation: `fadeSlideUp 0.4s ease ${0.3 + i * 0.07}s both` }}
                          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#E8E5E1"; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "white"; }}>
                          <ChipGemIcon /> {label}
                        </button>
                      ))}
                      <button className="flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium"
                        style={{ background: "#E8E6F5", border: "1px solid #D4D0ED", color: "#5B5BD6", animation: `fadeSlideUp 0.4s ease ${0.3 + CHIPS.length * 0.07}s both` }}
                        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#D4D0ED"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#E8E6F5"; }}>
                        <PartnerIcon /> Become a Partner
                      </button>
                    </div>
                  </div>
                ) : (
                  /* ── Messages ── */
                  <div className="pt-6 pb-44" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 11rem)" }}>
                    {messages.map((m, idx) => (
                      <AIMessageRow
                        key={m.id}
                        message={m}
                        onRegenerate={() => {
                          // Find the most recent user message before this AI message
                          const prevUser = [...messages].slice(0, idx).reverse().find(x => x.role === "user");
                          if (prevUser) handleSend(prevUser.content);
                        }}
                      />
                    ))}
                    {typing && <TypingIndicator />}
                    <div ref={bottomRef} />
                  </div>
                )}
              </div>
            </div>

            {/* ── Fixed chat input bar ── */}
            <div className="flex-shrink-0 px-4 sm:px-6 pt-3 pb-4 mb-[60px] md:mb-0"
              style={{ background: "linear-gradient(to top, #FAFAF8 75%, transparent)", paddingBottom: "calc(env(safe-area-inset-bottom) + 1rem)" }}>
              <div className="max-w-[680px] w-full mx-auto">
                <ChatInput onSend={handleSend} />
                <p className="text-center text-[11px] mt-2" style={{ color: "#B0ACA8" }}>
                  NLSChat provides general legal information, not legal advice.{" "}
                  <a href="/terms" className="underline" style={{ color: "#B0ACA8" }}>Terms of Service</a>
                </p>
              </div>
            </div>
          </>
        )}
      </main>

    </div>
  );
}

export default function DashboardPage() {
  return <Suspense><DashboardInner /></Suspense>;
}
