"use client";

import ProviderShell from "@/modules/provider/shell/ProviderShell";

const TrendUpIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
  </svg>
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

/* Mini bar chart */
function BarChart({ data, labels }: { data: number[]; labels: string[] }) {
  const max = Math.max(...data);
  return (
    <div className="flex items-end gap-2 h-24 mt-4">
      {data.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full rounded-t-md transition-all"
            style={{ height: `${(v / max) * 80}px`, background: i === data.length - 1 ? "#2A7D4F" : "#E4F0EA" }} />
          <span className="text-[9px] text-[#B0AAA5]">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

const PAYOUTS = [
  { id: "py1", period: "Apr 1 – 30, 2026",  cases: 6,  amount: "$2,840.00", status: "paid",    date: "May 3, 2026"  },
  { id: "py2", period: "Mar 1 – 31, 2026",  cases: 5,  amount: "$2,200.00", status: "paid",    date: "Apr 3, 2026"  },
  { id: "py3", period: "Feb 1 – 29, 2026",  cases: 4,  amount: "$1,750.00", status: "paid",    date: "Mar 3, 2026"  },
  { id: "py4", period: "Jan 1 – 31, 2026",  cases: 3,  amount: "$1,440.00", status: "paid",    date: "Feb 3, 2026"  },
  { id: "py5", period: "May 1 – 31, 2026",  cases: 8,  amount: "$3,240.00", status: "pending", date: "Jun 3, 2026"  },
];

const RECENT_EARNINGS = [
  { case: "H-1B Renewal — Chen",          date: "May 1, 2026",  amount: "+$600",  type: "Case fee"      },
  { case: "Eviction Defense — Martinez",  date: "Apr 28, 2026", amount: "+$480",  type: "Case fee"      },
  { case: "Trademark — Acme Corp",        date: "Apr 25, 2026", amount: "+$900",  type: "Flat fee"      },
  { case: "Consultation — Williams",      date: "Apr 22, 2026", amount: "+$150",  type: "Consultation"  },
  { case: "DUI Defense — Morrison",       date: "Apr 20, 2026", amount: "+$710",  type: "Case fee"      },
];

const MONTHLY_DATA = [1440, 1750, 2200, 2840, 3240];
const MONTHLY_LABELS = ["Jan", "Feb", "Mar", "Apr", "May"];

export default function ProviderEarningsPage() {
  return (
    <ProviderShell>
      <div className="px-8 py-7 max-w-[900px] mx-auto">

        <div className="mb-7">
          <h1 className="text-[22px] font-semibold text-[#1C1917]">Earnings</h1>
          <p className="text-[13px] text-[#9CA3AF] mt-0.5">Your revenue, payouts, and subscription plan</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatCard label="This month"      value="$3,240" sub="+14% vs April" positive={true} />
          <StatCard label="Last month"      value="$2,840" sub="+29% vs March" positive={true} />
          <StatCard label="Total (YTD)"     value="$11,470" sub="Jan – May 2026" />
          <StatCard label="Avg per case"    value="$582"   sub="Based on 8 cases" />
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {/* Revenue chart */}
          <div className="col-span-2 rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-[#1C1917]">Monthly Revenue</p>
              <span className="text-[12px] text-[#2A7D4F] font-medium">+127% YTD</span>
            </div>
            <BarChart data={MONTHLY_DATA} labels={MONTHLY_LABELS} />
          </div>

          {/* Subscription */}
          <div className="rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
            <p className="text-[13px] font-semibold text-[#1C1917] mb-3">Your Plan</p>
            <div className="rounded-xl p-3 mb-3" style={{ background: "#1C1917" }}>
              <p className="text-[12px] font-bold text-white">Pro Provider</p>
              <p className="text-[11px] text-[rgba(255,255,255,0.5)] mt-0.5">$29/month · Renews Jun 1</p>
            </div>
            <div className="space-y-2">
              {[
                "Priority case routing",
                "Custom AI agent",
                "3M tokens/month",
                "Ad campaign access",
                "Analytics dashboard",
              ].map(f => (
                <div key={f} className="flex items-center gap-2 text-[12px] text-[#6B6661]">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#2A7D4F" }} />{f}
                </div>
              ))}
            </div>
            <button className="w-full mt-4 text-[12px] font-medium py-2 rounded-xl transition-colors"
              style={{ border: "1px solid #E0DDD8", color: "#6B6661" }}
              onMouseEnter={e => (e.currentTarget.style.background = "#F5F2ED")}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
            >
              Manage Subscription
            </button>
          </div>
        </div>

        {/* Recent earnings */}
        <div className="rounded-2xl overflow-hidden mb-4" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid #F0EDE8" }}>
            <p className="text-[13px] font-semibold text-[#1C1917]">Recent Earnings</p>
          </div>
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid #F0EDE8" }}>
                {["Case", "Type", "Date", "Amount"].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {RECENT_EARNINGS.map((e, i) => (
                <tr key={i} style={{ borderBottom: i < RECENT_EARNINGS.length - 1 ? "1px solid #F5F2ED" : "none" }}
                  onMouseEnter={ev => (ev.currentTarget.style.background = "#FAFAF8")}
                  onMouseLeave={ev => (ev.currentTarget.style.background = "transparent")}
                >
                  <td className="px-5 py-3 text-[13px] font-medium text-[#1C1917]">{e.case}</td>
                  <td className="px-5 py-3 text-[12px] text-[#9CA3AF]">{e.type}</td>
                  <td className="px-5 py-3 text-[12px] text-[#9CA3AF]">{e.date}</td>
                  <td className="px-5 py-3 text-[13px] font-semibold" style={{ color: "#2A7D4F" }}>{e.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Payout history */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid #F0EDE8" }}>
            <p className="text-[13px] font-semibold text-[#1C1917]">Payout History</p>
          </div>
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid #F0EDE8" }}>
                {["Period", "Cases", "Amount", "Payout Date", "Status"].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...PAYOUTS].reverse().map((p, i) => (
                <tr key={p.id} style={{ borderBottom: i < PAYOUTS.length - 1 ? "1px solid #F5F2ED" : "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FAFAF8")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  <td className="px-5 py-3 text-[13px] text-[#1C1917]">{p.period}</td>
                  <td className="px-5 py-3 text-[12px] text-[#6B6661]">{p.cases}</td>
                  <td className="px-5 py-3 text-[13px] font-semibold text-[#1C1917]">{p.amount}</td>
                  <td className="px-5 py-3 text-[12px] text-[#9CA3AF]">{p.date}</td>
                  <td className="px-5 py-3">
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full capitalize"
                      style={p.status === "paid" ? { background: "#E4F0EA", color: "#2A7D4F" } : { background: "#FEF3CD", color: "#92660A" }}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </ProviderShell>
  );
}
