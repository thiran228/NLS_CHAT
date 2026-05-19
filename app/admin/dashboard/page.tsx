"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AdminShell from "@/modules/admin/shell/AdminShell";
import { useAuthStore } from "@/lib/stores";

/* ── PRD: Maintenance mode banner ── */
function MaintenanceBanner({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="w-full px-6 py-2.5 flex items-center justify-between"
      style={{ background: "#A0362A" }}>
      <div className="flex items-center gap-2">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
        <span className="text-[13px] font-medium text-white">Maintenance mode is active — users cannot access the platform</span>
      </div>
      <button onClick={onDismiss} className="text-white/70 hover:text-white text-[12px] font-medium transition-colors">Dismiss</button>
    </div>
  );
}

/* ── PRD: Platform health alert bar ── */
function AlertBar({ alerts }: { alerts: { text: string; level: "warning" | "error" }[] }) {
  if (!alerts.length) return null;
  return (
    <div className="flex items-center gap-3 px-6 py-2.5 flex-wrap"
      style={{ background: "#FEF3CD", borderBottom: "1px solid #F5E68A" }}>
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#92660A" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      {alerts.map((a, i) => (
        <span key={i} className="text-[12px] font-medium" style={{ color: "#92660A" }}>{a.text}</span>
      ))}
    </div>
  );
}

/* ── PRD: Admin identity topbar ── */
function AdminTopBar() {
  const { user, clearAuth } = useAuthStore();
  const router = useRouter();
  const initials = user?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) ?? "AU";
  return (
    <div className="flex items-center justify-between px-8 py-3 flex-shrink-0"
      style={{ borderBottom: "1px solid #F0EDE8", background: "white" }}>
      <div className="flex items-center gap-2">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L3 8.5l9 13 9-13L12 2z" fill="#1C1917" opacity="0.12"/>
          <path d="M12 2L3 8.5h18L12 2z" fill="#1C1917"/>
          <path d="M3 8.5L12 21.5V8.5H3z" fill="#1C1917" opacity="0.55"/>
          <path d="M21 8.5L12 21.5V8.5h9z" fill="#1C1917" opacity="0.38"/>
        </svg>
        <span className="text-[13px] font-semibold text-[#1C1917]">NLS Admin Console</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold"
            style={{ background: "#1C1917" }}>{initials}</div>
          <span className="text-[12px] text-[#6B6661]">{user?.name ?? "Admin"}</span>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full text-white" style={{ background: "#1C1917" }}>
            Super Admin
          </span>
        </div>
        <button onClick={() => { clearAuth(); router.push("/admin/dashboard"); }}
          className="text-[12px] text-[#9CA3AF] hover:text-[#A0362A] transition-colors">
          Log out
        </button>
      </div>
    </div>
  );
}


/* ── Tiny inline icons ── */
const TrendUpIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
);
const TrendDownIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>
);
const ArrowRightIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
);

/* ── Stat card ── */
function StatCard({ label, value, delta, deltaLabel, positive }: {
  label: string; value: string; delta: string; deltaLabel: string; positive: boolean;
}) {
  return (
    <div className="rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
      <p className="text-[12px] text-[#9CA3AF] mb-1">{label}</p>
      <p className="text-[28px] font-semibold text-[#1C1917] leading-tight">{value}</p>
      <div className="flex items-center gap-1 mt-2">
        <span style={{ color: positive ? "#2A7D4F" : "#A0362A" }}>
          {positive ? <TrendUpIcon /> : <TrendDownIcon />}
        </span>
        <span className="text-[12px] font-medium" style={{ color: positive ? "#2A7D4F" : "#A0362A" }}>{delta}</span>
        <span className="text-[12px] text-[#9CA3AF]">{deltaLabel}</span>
      </div>
    </div>
  );
}

/* ── Mini bar chart (pure CSS) ── */
function MiniBarChart({ data }: { data: number[] }) {
  const max = Math.max(...data);
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <div className="flex items-end gap-1.5 h-16">
      {data.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full rounded-t-sm transition-all"
            style={{ height: `${(v / max) * 52}px`, background: i === data.length - 2 ? "#1C1917" : "#E8E4DF" }}
          />
          <span className="text-[9px] text-[#B0AAA5]">{days[i]}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Activity row ── */
function ActivityRow({ actor, action, target, time, type }: {
  actor: string; action: string; target: string; time: string; type: "success" | "warning" | "error" | "info";
}) {
  const colors = { success: "#2A7D4F", warning: "#92660A", error: "#A0362A", info: "#5B5BD6" };
  const bgs    = { success: "#E4F0EA", warning: "#FEF3CD", error: "#FEE2E2", info: "#EDEDF8" };
  return (
    <div className="flex items-start gap-3 py-3" style={{ borderBottom: "1px solid #F5F2ED" }}>
      <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5"
        style={{ background: bgs[type], color: colors[type] }}>
        {actor[0]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] text-[#1C1917] leading-snug">
          <span className="font-medium">{actor}</span> {action}{" "}
          <span className="font-medium">{target}</span>
        </p>
      </div>
      <p className="text-[11px] text-[#B0AAA5] flex-shrink-0 mt-0.5">{time}</p>
    </div>
  );
}

/* ── Case status pill ── */
function StatusPill({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    active:   { bg: "#E4F0EA", color: "#2A7D4F" },
    routing:  { bg: "#EDEDF8", color: "#5B5BD6" },
    pending:  { bg: "#FEF3CD", color: "#92660A" },
    resolved: { bg: "#F0EDE8", color: "#6B6661" },
  };
  const s = map[status] ?? map.pending;
  return (
    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full capitalize" style={s}>{status}</span>
  );
}

const STATS = [
  { label: "Total Cases (30d)",     value: "1,284", delta: "+12%", deltaLabel: "vs last month", positive: true  },
  { label: "Active Users",          value: "8,921", delta: "+4%",  deltaLabel: "vs last month", positive: true  },
  { label: "Verified Providers",    value: "342",   delta: "+8",   deltaLabel: "this week",     positive: true  },
  { label: "Avg. Match Time",       value: "3.2m",  delta: "-18%", deltaLabel: "vs last month", positive: true  },
  { label: "Pending Reviews",       value: "17",    delta: "+5",   deltaLabel: "since yesterday",positive: false },
  { label: "Token Usage (30d)",     value: "2.1B",  delta: "+22%", deltaLabel: "vs last month", positive: false },
];

const CASE_CHART_DATA = [42, 58, 51, 73, 68, 91, 84];

const RECENT_ACTIVITY = [
  { actor: "Sarah Chen",     action: "verified by admin —",  target: "Medical License CA-44291",  time: "2m ago",  type: "success" as const },
  { actor: "System",         action: "routing timeout on",   target: "Case #4821 — DUI Florida",  time: "14m ago", type: "warning" as const },
  { actor: "Admin User",     action: "suspended provider —", target: "John Doe",                  time: "1h ago",  type: "error"   as const },
  { actor: "Maria Lopez",    action: "submitted case —",     target: "H-1B visa renewal",         time: "2h ago",  type: "info"    as const },
  { actor: "Steven Marshall",action: "accepted case —",      target: "Case #4799 — Eviction",     time: "3h ago",  type: "success" as const },
  { actor: "System",         action: "flagged login from",   target: "user#8821 — new IP",        time: "5h ago",  type: "error"   as const },
];

const RECENT_CASES = [
  { id: "#4831", title: "H-1B Renewal — Chen",        category: "Immigration",  status: "routing",  provider: "Unassigned"       },
  { id: "#4830", title: "DUI Defense — Martinez",     category: "Criminal",     status: "active",   provider: "S. Marshall"      },
  { id: "#4828", title: "Custody Dispute — Williams", category: "Family Law",   status: "pending",  provider: "Unassigned"       },
  { id: "#4825", title: "Trademark Filing — Acme",    category: "Corporate",    status: "active",   provider: "J. Patel"         },
  { id: "#4820", title: "Eviction Defense — Lopez",   category: "Real Estate",  status: "resolved", provider: "S. Marshall"      },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [showMaintBanner, setShowMaintBanner] = useState(true);

  const PLATFORM_ALERTS = [
    { text: "3 routing timeouts in last hour", level: "warning" as const },
    { text: "Stripe webhook failures: 2", level: "warning" as const },
  ];

  return (
    <AdminShell>
      {maintenanceMode && showMaintBanner && (
        <MaintenanceBanner onDismiss={() => setShowMaintBanner(false)} />
      )}
      <AlertBar alerts={PLATFORM_ALERTS} />
      <AdminTopBar />
      <div className="px-8 py-7 max-w-[1100px] mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-7">
          <div>
            <h1 className="text-[22px] font-semibold text-[#1C1917]">Overview</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">Platform health at a glance — last 30 days</p>
          </div>
          <button onClick={() => router.push("/firm/signup")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-[14px] text-[13px] font-medium text-white transition-all"
            style={{ background: "#2A7D4F" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#1E6040")}
            onMouseLeave={e => (e.currentTarget.style.background = "#2A7D4F")}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Register a Firm
          </button>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {STATS.map(s => <StatCard key={s.label} {...s} />)}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {/* Case volume bar chart */}
          <div className="col-span-2 rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[13px] font-semibold text-[#1C1917]">Case Volume</p>
                <p className="text-[12px] text-[#9CA3AF]">New cases submitted per day this week</p>
              </div>
              <span className="text-[12px] text-[#5B5BD6] font-medium">91 today</span>
            </div>
            <MiniBarChart data={CASE_CHART_DATA} />
          </div>

          {/* Industry breakdown */}
          <div className="rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
            <p className="text-[13px] font-semibold text-[#1C1917] mb-4">By Industry</p>
            {[
              { label: "Legal",      pct: 62, color: "#5B5BD6" },
              { label: "Healthcare", pct: 21, color: "#2A7D4F" },
              { label: "Finance",    pct: 11, color: "#92660A" },
              { label: "Real Estate",pct: 6,  color: "#A0362A" },
            ].map(row => (
              <div key={row.label} className="mb-3">
                <div className="flex justify-between mb-1">
                  <span className="text-[12px] text-[#6B6661]">{row.label}</span>
                  <span className="text-[12px] font-medium text-[#1C1917]">{row.pct}%</span>
                </div>
                <div className="h-1.5 rounded-full" style={{ background: "#F0EDE8" }}>
                  <div className="h-1.5 rounded-full" style={{ width: `${row.pct}%`, background: row.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-2 gap-4">
          {/* Recent cases */}
          <div className="rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[13px] font-semibold text-[#1C1917]">Recent Cases</p>
              <button onClick={() => router.push("/admin/cases")}
                className="flex items-center gap-1 text-[12px] text-[#5B5BD6] hover:opacity-70 transition-opacity">
                View all <ArrowRightIcon />
              </button>
            </div>
            <div style={{ marginTop: -8 }}>
              {RECENT_CASES.map(c => (
                <div key={c.id} className="flex items-center gap-3 py-3" style={{ borderBottom: "1px solid #F5F2ED" }}>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-[#1C1917] truncate">{c.title}</p>
                    <p className="text-[11px] text-[#9CA3AF]">{c.id} · {c.category} · {c.provider}</p>
                  </div>
                  <StatusPill status={c.status} />
                </div>
              ))}
            </div>
          </div>

          {/* Activity feed */}
          <div className="rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-[13px] font-semibold text-[#1C1917]">Activity Feed</p>
              <button onClick={() => router.push("/admin/account")}
                className="flex items-center gap-1 text-[12px] text-[#5B5BD6] hover:opacity-70 transition-opacity">
                Full log <ArrowRightIcon />
              </button>
            </div>
            <div style={{ marginTop: -8 }}>
              {RECENT_ACTIVITY.map((a, i) => <ActivityRow key={i} {...a} />)}
            </div>
          </div>
        </div>

      </div>
    </AdminShell>
  );
}
