"use client";

import FirmShell from "@/modules/firm/shell/FirmShell";

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
      <p className="text-[12px] text-[#9CA3AF] mb-1">{label}</p>
      <p className="text-[26px] font-semibold text-[#1C1917] leading-tight">{value}</p>
      <p className="text-[12px] text-[#9CA3AF] mt-1">{sub}</p>
    </div>
  );
}

function TokenBar({ used, total }: { used: number; total: number }) {
  const pct = Math.round((used / total) * 100);
  const color = pct > 80 ? "#A0362A" : pct > 60 ? "#92660A" : "#2A7D4F";
  return (
    <div>
      <div className="flex justify-between mb-1.5">
        <span className="text-[12px] text-[#6B6661]">Token usage this month</span>
        <span className="text-[12px] font-semibold text-[#1C1917]">{pct}%</span>
      </div>
      <div className="h-2.5 rounded-full" style={{ background: "#F0EDE8" }}>
        <div className="h-2.5 rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-[11px] text-[#9CA3AF]">{used}M used</span>
        <span className="text-[11px] text-[#9CA3AF]">{total}M total</span>
      </div>
    </div>
  );
}

const MEMBER_USAGE = [
  { name: "Jennifer Patel",  role: "Attorney",  tokens: "4.2M", pct: 29 },
  { name: "Steven Marshall", role: "Attorney",  tokens: "3.8M", pct: 26 },
  { name: "Lisa Chen",       role: "Attorney",  tokens: "2.9M", pct: 20 },
  { name: "Chris Reeves",    role: "Paralegal", tokens: "1.9M", pct: 13 },
  { name: "Marcus Torres",   role: "Legal Asst",tokens: "1.4M", pct: 10 },
];

const INVOICES = [
  { id: "inv_001", period: "May 2026",  plan: "Firm Pro",     amount: "$299.00", status: "pending" },
  { id: "inv_002", period: "Apr 2026",  plan: "Firm Pro",     amount: "$299.00", status: "paid"    },
  { id: "inv_003", period: "Mar 2026",  plan: "Firm Starter", amount: "$99.00",  status: "paid"    },
  { id: "inv_004", period: "Feb 2026",  plan: "Firm Starter", amount: "$99.00",  status: "paid"    },
];

export default function FirmBillingPage() {
  return (
    <FirmShell>
      <div className="px-8 py-7 max-w-[900px] mx-auto">
        <div className="mb-7">
          <h1 className="text-[22px] font-semibold text-[#1C1917]">Billing</h1>
          <p className="text-[13px] text-[#9CA3AF] mt-0.5">Subscription, token usage, and invoices</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <StatCard label="Monthly Plan"  value="$299"   sub="Firm Pro · renews Jun 1" />
          <StatCard label="Team Members"  value="12"     sub="5 attorneys · 7 support" />
          <StatCard label="Token Pool"    value="50M"    sub="14.2M used this month" />
        </div>

        {/* Token breakdown */}
        <div className="rounded-2xl p-5 mb-4" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
          <p className="text-[13px] font-semibold text-[#1C1917] mb-5">Token Pool Usage</p>
          <TokenBar used={14.2} total={50} />
          <div className="mt-5 space-y-3">
            {MEMBER_USAGE.map(m => (
              <div key={m.name} className="flex items-center gap-4">
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold flex-shrink-0" style={{ background: "#2A7D4F" }}>{m.name[0]}</div>
                <div className="w-32 flex-shrink-0">
                  <p className="text-[12px] font-medium text-[#1C1917] truncate">{m.name}</p>
                  <p className="text-[10px] text-[#9CA3AF]">{m.role}</p>
                </div>
                <div className="flex-1 h-1.5 rounded-full" style={{ background: "#F0EDE8" }}>
                  <div className="h-1.5 rounded-full" style={{ width: `${m.pct}%`, background: "#2A7D4F" }} />
                </div>
                <span className="text-[12px] text-[#6B6661] w-12 text-right flex-shrink-0">{m.tokens}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Plan card */}
        <div className="rounded-2xl p-5 mb-4" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-[13px] font-semibold text-[#1C1917]">Current Plan</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[20px] font-bold text-[#1C1917]">Firm Pro</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full text-white" style={{ background: "#2A7D4F" }}>Active</span>
              </div>
            </div>
            <button className="text-[13px] px-4 py-2 rounded-xl transition-colors"
              style={{ border: "1px solid #E0DDD8", color: "#6B6661" }}
              onMouseEnter={e => (e.currentTarget.style.background = "#F5F2ED")}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
              Upgrade Plan
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["50M shared tokens/month", "Unlimited members", "Priority case routing", "Custom AI agents per member", "Firm analytics dashboard", "Dedicated support"].map(f => (
              <div key={f} className="flex items-center gap-2 text-[12px] text-[#6B6661]">
                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#2A7D4F" }} />{f}
              </div>
            ))}
          </div>
        </div>

        {/* Invoices */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid #F0EDE8" }}>
            <p className="text-[13px] font-semibold text-[#1C1917]">Invoice History</p>
          </div>
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid #F0EDE8" }}>
                {["Invoice", "Period", "Plan", "Amount", "Status"].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {INVOICES.map((inv, i) => (
                <tr key={inv.id} style={{ borderBottom: i < INVOICES.length - 1 ? "1px solid #F5F2ED" : "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FAFAF8")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <td className="px-5 py-3 text-[12px] font-mono text-[#9CA3AF]">{inv.id}</td>
                  <td className="px-5 py-3 text-[13px] text-[#1C1917]">{inv.period}</td>
                  <td className="px-5 py-3 text-[12px] text-[#6B6661]">{inv.plan}</td>
                  <td className="px-5 py-3 text-[13px] font-semibold text-[#1C1917]">{inv.amount}</td>
                  <td className="px-5 py-3">
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full capitalize"
                      style={inv.status === "paid" ? { background: "#E4F0EA", color: "#2A7D4F" } : { background: "#FEF3CD", color: "#92660A" }}>
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </FirmShell>
  );
}
