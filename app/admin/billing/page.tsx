"use client";

import AdminShell from "@/modules/admin/shell/AdminShell";

const TrendUpIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
);

function StatCard({ label, value, sub, positive }: { label: string; value: string; sub: string; positive?: boolean }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
      <p className="text-[12px] text-[#9CA3AF] mb-1">{label}</p>
      <p className="text-[28px] font-semibold text-[#1C1917] leading-tight">{value}</p>
      <div className="flex items-center gap-1 mt-2">
        {positive !== undefined && <span style={{ color: positive ? "#2A7D4F" : "#A0362A" }}><TrendUpIcon /></span>}
        <span className="text-[12px] text-[#9CA3AF]">{sub}</span>
      </div>
    </div>
  );
}

const TRANSACTIONS = [
  { id: "txn_001", user: "Acme Corp",        plan: "Firm Pro",       amount: "$299.00", date: "May 7, 2026",  status: "paid"   },
  { id: "txn_002", user: "Li Chen",          plan: "Pro",            amount: "$29.00",  date: "May 7, 2026",  status: "paid"   },
  { id: "txn_003", user: "TechGlobal Inc",   plan: "Firm Starter",   amount: "$99.00",  date: "May 6, 2026",  status: "paid"   },
  { id: "txn_004", user: "Sandra Kim",       plan: "Pro",            amount: "$29.00",  date: "May 6, 2026",  status: "paid"   },
  { id: "txn_005", user: "David Park",       plan: "Pro",            amount: "$29.00",  date: "May 5, 2026",  status: "failed" },
  { id: "txn_006", user: "Rivera Law Group", plan: "Firm Pro",       amount: "$299.00", date: "May 5, 2026",  status: "paid"   },
  { id: "txn_007", user: "Amy Williams",     plan: "Pro",            amount: "$29.00",  date: "May 4, 2026",  status: "refund" },
  { id: "txn_008", user: "Marcus Torres",    plan: "Ad Campaign",    amount: "$150.00", date: "May 4, 2026",  status: "paid"   },
  { id: "txn_009", user: "Elena Petrov",     plan: "Pro",            amount: "$29.00",  date: "May 3, 2026",  status: "paid"   },
  { id: "txn_010", user: "DataCo LLC",       plan: "Firm Starter",   amount: "$99.00",  date: "May 2, 2026",  status: "past_due"},
];

const PLAN_DIST = [
  { label: "Freemium",      count: 6841, pct: 77, color: "#E8E4DF" },
  { label: "Pro",           count: 1402, pct: 16, color: "#5B5BD6" },
  { label: "Firm Starter",  count: 412,  pct: 5,  color: "#2A7D4F" },
  { label: "Firm Pro",      count: 184,  pct: 2,  color: "#1C1917" },
];

const TX_STATUS: Record<string, { bg: string; color: string; label: string }> = {
  paid:     { bg: "#E4F0EA", color: "#2A7D4F", label: "Paid"     },
  failed:   { bg: "#FEE2E2", color: "#A0362A", label: "Failed"   },
  refund:   { bg: "#EDEDF8", color: "#5B5BD6", label: "Refunded" },
  past_due: { bg: "#FEF3CD", color: "#92660A", label: "Past Due" },
};

export default function AdminBillingPage() {
  return (
    <AdminShell>
      <div className="px-8 py-7 max-w-[1000px] mx-auto">

        <div className="mb-7">
          <h1 className="text-[22px] font-semibold text-[#1C1917]">Billing</h1>
          <p className="text-[13px] text-[#9CA3AF] mt-0.5">Revenue, subscriptions, and transactions</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatCard label="MRR"              value="$48,201"  sub="+11% vs last month" positive={true}  />
          <StatCard label="ARR (projected)"  value="$578K"    sub="Based on current MRR"               />
          <StatCard label="Active Paid Subs" value="1,998"    sub="+6% vs last month"  positive={true}  />
          <StatCard label="Failed Payments"  value="14"       sub="Last 30 days"       positive={false} />
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {/* Plan distribution */}
          <div className="rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
            <p className="text-[13px] font-semibold text-[#1C1917] mb-4">Plan Distribution</p>
            {PLAN_DIST.map(p => (
              <div key={p.label} className="mb-3">
                <div className="flex justify-between mb-1">
                  <span className="text-[12px] text-[#6B6661]">{p.label}</span>
                  <span className="text-[12px] font-medium text-[#1C1917]">{p.count.toLocaleString()}</span>
                </div>
                <div className="h-1.5 rounded-full" style={{ background: "#F0EDE8" }}>
                  <div className="h-1.5 rounded-full" style={{ width: `${p.pct}%`, background: p.color }} />
                </div>
              </div>
            ))}
          </div>

          {/* Ad revenue */}
          <div className="rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
            <p className="text-[13px] font-semibold text-[#1C1917] mb-4">Ad Revenue (30d)</p>
            <p className="text-[32px] font-semibold text-[#1C1917]">$6,840</p>
            <p className="text-[12px] text-[#9CA3AF] mt-1 mb-4">Across 18 active campaigns</p>
            <div style={{ height: 1, background: "#F0EDE8", marginBottom: 12 }} />
            {[
              { label: "Impressions",  value: "128,410" },
              { label: "Avg CPM",      value: "$5.32"   },
              { label: "Active camps", value: "18"      },
            ].map(r => (
              <div key={r.label} className="flex justify-between mb-2">
                <span className="text-[12px] text-[#9CA3AF]">{r.label}</span>
                <span className="text-[12px] font-medium text-[#1C1917]">{r.value}</span>
              </div>
            ))}
          </div>

          {/* Token revenue */}
          <div className="rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
            <p className="text-[13px] font-semibold text-[#1C1917] mb-4">Token Overages (30d)</p>
            <p className="text-[32px] font-semibold text-[#1C1917]">$2,190</p>
            <p className="text-[12px] text-[#9CA3AF] mt-1 mb-4">From 94 upgrade prompts triggered</p>
            <div style={{ height: 1, background: "#F0EDE8", marginBottom: 12 }} />
            {[
              { label: "Total tokens used", value: "2.1B"  },
              { label: "Cost / 1K tokens",  value: "$0.002" },
              { label: "Upgrades triggered",value: "94"    },
            ].map(r => (
              <div key={r.label} className="flex justify-between mb-2">
                <span className="text-[12px] text-[#9CA3AF]">{r.label}</span>
                <span className="text-[12px] font-medium text-[#1C1917]">{r.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Transactions */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid #F0EDE8" }}>
            <p className="text-[13px] font-semibold text-[#1C1917]">Recent Transactions</p>
            <button className="text-[12px] text-[#5B5BD6] hover:opacity-70 transition-opacity">Export →</button>
          </div>
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid #F0EDE8" }}>
                {["Transaction ID", "Customer", "Plan", "Amount", "Date", "Status"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TRANSACTIONS.map((t, i) => {
                const s = TX_STATUS[t.status];
                return (
                  <tr key={t.id} style={{ borderBottom: i < TRANSACTIONS.length - 1 ? "1px solid #F5F2ED" : "none" }}
                    onMouseEnter={e => (e.currentTarget.style.background = "#FAFAF8")}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                  >
                    <td className="px-4 py-3 text-[12px] font-mono text-[#9CA3AF]">{t.id}</td>
                    <td className="px-4 py-3 text-[13px] font-medium text-[#1C1917]">{t.user}</td>
                    <td className="px-4 py-3 text-[12px] text-[#6B6661]">{t.plan}</td>
                    <td className="px-4 py-3 text-[13px] font-semibold text-[#1C1917]">{t.amount}</td>
                    <td className="px-4 py-3 text-[12px] text-[#9CA3AF]">{t.date}</td>
                    <td className="px-4 py-3"><span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full" style={{ background: s.bg, color: s.color }}>{s.label}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
