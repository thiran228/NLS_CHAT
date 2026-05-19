"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ProviderShell from "@/modules/provider/shell/ProviderShell";
import { useAuthStore } from "@/lib/stores";

/* ── PRD feature: AI takeover toggle ── */
function AIToggle({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[12px] font-medium" style={{ color: active ? "#2A7D4F" : "#9CA3AF" }}>
        {active ? "AI Active" : "AI Paused"}
      </span>
      <button onClick={onToggle}
        className="w-10 h-5 rounded-full relative transition-colors duration-200 flex-shrink-0"
        style={{ background: active ? "#2A7D4F" : "#E0DDD8" }}>
        <span className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200"
          style={{ transform: active ? "translateX(20px)" : "translateX(0)" }} />
      </button>
    </div>
  );
}

/* ── PRD feature: token balance pill ── */
function TokenBadge({ used, total }: { used: string; total: string }) {
  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
      style={{ background: "#F0EDE8", border: "1px solid #E0DDD8" }}>
      <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#2A7D4F" }} />
      <span className="text-[12px] text-[#6B6661]">{used} <span className="text-[#B0AAA5]">/ {total}</span></span>
    </div>
  );
}

/* ── PRD feature: notification bell ── */
function NotificationBell({ count }: { count: number }) {
  return (
    <button className="relative w-8 h-8 rounded-full flex items-center justify-center transition-colors"
      onMouseEnter={e => (e.currentTarget.style.background = "rgba(0,0,0,0.05)")}
      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B6661" strokeWidth="1.6" strokeLinecap="round">
        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
        <path d="M13.73 21a2 2 0 01-3.46 0"/>
      </svg>
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold text-white"
          style={{ background: "#A0362A" }}>{count}</span>
      )}
    </button>
  );
}


const CheckIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
);
const XIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const ClockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const TrendUpIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
  </svg>
);

const URGENCY_COLOR: Record<string, { bg: string; color: string }> = {
  P0: { bg: "#FEE2E2", color: "#A0362A" },
  P1: { bg: "#FEF3CD", color: "#92660A" },
  P2: { bg: "#EDEDF8", color: "#5B5BD6" },
  P3: { bg: "#F0EDE8", color: "#9CA3AF" },
};

interface QueueItem {
  id: string; title: string; user: string; category: string;
  urgency: string; summary: string; time: string; status: "pending" | "accepted" | "declined";
}

const INITIAL_QUEUE: QueueItem[] = [
  { id: "q1", title: "DUI Defense — 3rd offense", user: "Carlos M.", category: "Criminal Law", urgency: "P0", summary: "Client facing 3rd DUI charge in Florida. Needs urgent representation before arraignment next Tuesday.", time: "2m ago", status: "pending" },
  { id: "q2", title: "Green Card Application Help", user: "Elena P.", category: "Immigration", urgency: "P1", summary: "EB-2 NIW green card applicant with pending priority date. Needs guidance on I-485 filing timeline.", time: "14m ago", status: "pending" },
  { id: "q3", title: "Custody Dispute Consultation", user: "Amy W.", category: "Family Law", urgency: "P1", summary: "Contested custody case. Father seeking sole custody. Requires immediate legal advice on documentation.", time: "1h ago", status: "pending" },
  { id: "q4", title: "Wrongful Termination Claim", user: "Sandra K.", category: "Employment", urgency: "P2", summary: "Terminated after reporting HR violation. Wants to understand EEOC filing process and timeline.", time: "3h ago", status: "pending" },
];

const STATS = [
  { label: "Cases this month", value: "8",   sub: "+3 vs last month", positive: true  },
  { label: "Avg. response time", value: "4m", sub: "Platform avg: 12m",  positive: true  },
  { label: "Rating",             value: "4.8", sub: "24 reviews",        positive: true  },
  { label: "Earnings (30d)",     value: "$3,240", sub: "+12% vs last month", positive: true },
];

export default function ProviderDashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [aiActive, setAiActive] = useState(true);
  const firstName = user?.name?.split(" ")[0] ?? "Steven";
  const [queue, setQueue] = useState<QueueItem[]>(INITIAL_QUEUE);

  function act(id: string, action: "accepted" | "declined") {
    setQueue(prev => prev.map(q => q.id === id ? { ...q, status: action } : q));
    if (action === "accepted") setTimeout(() => router.push("/provider/cases"), 600);
  }

  const pending  = queue.filter(q => q.status === "pending");
  const resolved = queue.filter(q => q.status !== "pending");

  return (
    <ProviderShell>
      <div className="px-8 py-7 max-w-[1000px] mx-auto">

        {/* Header */}
        <div className="mb-7">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-[22px] font-semibold text-[#1C1917]">Good morning, {firstName} 👋</h1>
            <div className="flex items-center gap-3">
              <TokenBadge used="1.2M" total="3M" />
              <AIToggle active={aiActive} onToggle={() => setAiActive(v => !v)} />
              <NotificationBell count={pending.length} />
            </div>
          </div>
          <p className="text-[13px] text-[#9CA3AF]">
            You have <span className="font-semibold text-[#2A7D4F]">{pending.length} new requests</span> waiting for your response.
            {!aiActive && <span className="ml-2 text-[#A0362A] font-medium">· AI agent is paused — you're handling intake manually</span>}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {STATS.map(s => (
            <div key={s.label} className="rounded-2xl p-4" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
              <p className="text-[11px] text-[#9CA3AF] mb-1">{s.label}</p>
              <p className="text-[22px] font-semibold text-[#1C1917]">{s.value}</p>
              <div className="flex items-center gap-1 mt-1">
                {s.positive && <span style={{ color: "#2A7D4F" }}><TrendUpIcon /></span>}
                <span className="text-[11px] text-[#9CA3AF]">{s.sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Intake queue */}
        <div className="mb-2">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-[15px] font-semibold text-[#1C1917]">Intake Queue</h2>
            {pending.length > 0 && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full text-white" style={{ background: "#2A7D4F" }}>{pending.length}</span>
            )}
          </div>

          <div className="space-y-3">
            {pending.map(item => (
              <div key={item.id} className="rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={URGENCY_COLOR[item.urgency]}>{item.urgency}</span>
                      <span className="text-[11px] text-[#9CA3AF]">{item.category}</span>
                      <span className="text-[11px] text-[#B0AAA5] flex items-center gap-1"><ClockIcon />{item.time}</span>
                    </div>
                    <p className="text-[14px] font-semibold text-[#1C1917] mb-1">{item.title}</p>
                    <p className="text-[12px] text-[#6B6661] mb-1">From: <span className="font-medium text-[#1C1917]">{item.user}</span></p>
                    <p className="text-[13px] text-[#6B6661] leading-relaxed">{item.summary}</p>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <button
                      onClick={() => act(item.id, "accepted")}
                      className="flex items-center gap-1.5 text-[12px] font-medium px-4 py-2 rounded-xl text-white transition-colors"
                      style={{ background: "#2A7D4F" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "#1E6040")}
                      onMouseLeave={e => (e.currentTarget.style.background = "#2A7D4F")}
                    >
                      <CheckIcon /> Accept
                    </button>
                    <button
                      onClick={() => act(item.id, "declined")}
                      className="flex items-center gap-1.5 text-[12px] px-4 py-2 rounded-xl transition-colors"
                      style={{ border: "1px solid #E0DDD8", color: "#6B6661" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "#F5F2ED")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      <XIcon /> Decline
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {pending.length === 0 && (
              <div className="rounded-2xl p-10 text-center" style={{ background: "white" }}>
                <p className="text-[14px] text-[#9CA3AF]">No pending requests — check back soon.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recently handled */}
        {resolved.length > 0 && (
          <div className="mt-8">
            <h2 className="text-[14px] font-semibold text-[#1C1917] mb-3">Recently Handled</h2>
            <div className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
              {resolved.map((item, i) => (
                <div key={item.id} className="flex items-center gap-4 px-5 py-3"
                  style={{ borderBottom: i < resolved.length - 1 ? "1px solid #F5F2ED" : "none" }}>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-[#1C1917] truncate">{item.title}</p>
                    <p className="text-[11px] text-[#9CA3AF]">{item.user} · {item.time}</p>
                  </div>
                  <span
                    className="text-[11px] font-medium px-2.5 py-0.5 rounded-full capitalize"
                    style={item.status === "accepted"
                      ? { background: "#E4F0EA", color: "#2A7D4F" }
                      : { background: "#F0EDE8", color: "#9CA3AF" }}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </ProviderShell>
  );
}
