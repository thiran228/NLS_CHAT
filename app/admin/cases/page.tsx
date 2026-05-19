"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AdminShell from "@/modules/admin/shell/AdminShell";

const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const FilterIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
  </svg>
);

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  draft:     { bg: "#F0EDE8", color: "#9CA3AF" },
  submitted: { bg: "#EDEDF8", color: "#5B5BD6" },
  routing:   { bg: "#FEF3CD", color: "#92660A" },
  matched:   { bg: "#DBEAFE", color: "#1D4ED8" },
  active:    { bg: "#E4F0EA", color: "#2A7D4F" },
  resolved:  { bg: "#F0EDE8", color: "#6B6661" },
  closed:    { bg: "#F0EDE8", color: "#9CA3AF" },
  abandoned: { bg: "#FEE2E2", color: "#A0362A" },
};

const URGENCY_COLORS: Record<string, string> = {
  P0: "#A0362A", P1: "#92660A", P2: "#5B5BD6", P3: "#9CA3AF",
};

const ALL_CASES = [
  { id: "#4831", title: "H-1B Visa Renewal",          user: "Li Chen",        category: "Immigration",  status: "routing",  urgency: "P1", provider: "—",           date: "May 7, 2026"  },
  { id: "#4830", title: "DUI Defense — 3rd offense",  user: "Carlos Martinez",category: "Criminal",     status: "active",   urgency: "P0", provider: "S. Marshall", date: "May 6, 2026"  },
  { id: "#4828", title: "Custody Dispute",            user: "Amy Williams",   category: "Family Law",   status: "routing",  urgency: "P1", provider: "—",           date: "May 6, 2026"  },
  { id: "#4825", title: "Trademark Registration",     user: "Acme Corp",      category: "Corporate",    status: "active",   urgency: "P2", provider: "J. Patel",    date: "May 5, 2026"  },
  { id: "#4820", title: "Eviction Defense",           user: "Maria Lopez",    category: "Real Estate",  status: "resolved", urgency: "P2", provider: "S. Marshall", date: "May 4, 2026"  },
  { id: "#4815", title: "Medical Malpractice Claim",  user: "Robert Nguyen",  category: "Healthcare",   status: "matched",  urgency: "P0", provider: "Dr. Kim",     date: "May 4, 2026"  },
  { id: "#4810", title: "Green Card Application",     user: "Elena Petrov",   category: "Immigration",  status: "active",   urgency: "P1", provider: "M. Torres",   date: "May 3, 2026"  },
  { id: "#4801", title: "Business Dissolution",       user: "TechCo LLC",     category: "Corporate",    status: "closed",   urgency: "P3", provider: "J. Patel",    date: "May 2, 2026"  },
  { id: "#4798", title: "DUI Defense",                user: "Jake Morrison",  category: "Criminal",     status: "abandoned",urgency: "P2", provider: "—",           date: "May 1, 2026"  },
  { id: "#4790", title: "Wrongful Termination",       user: "Sandra Kim",     category: "Employment",   status: "active",   urgency: "P1", provider: "C. Reeves",   date: "Apr 30, 2026" },
  { id: "#4785", title: "Divorce Proceedings",        user: "David Park",     category: "Family Law",   status: "resolved", urgency: "P2", provider: "L. Chen",     date: "Apr 28, 2026" },
  { id: "#4780", title: "Tax Fraud Defense",          user: "GlobalTech Inc", category: "Finance",      status: "active",   urgency: "P0", provider: "A. Singh",    date: "Apr 27, 2026" },
];

const STATUSES = ["all", "routing", "active", "matched", "resolved", "closed", "abandoned"];

function StatusPill({ status }: { status: string }) {
  const s = STATUS_COLORS[status] ?? STATUS_COLORS.draft;
  return <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full capitalize" style={s}>{status}</span>;
}

export default function AdminCasesPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeStatus, setActiveStatus] = useState("all");

  const filtered = ALL_CASES.filter(c => {
    const matchSearch = !search || c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.user.toLowerCase().includes(search.toLowerCase()) || c.id.includes(search);
    const matchStatus = activeStatus === "all" || c.status === activeStatus;
    return matchSearch && matchStatus;
  });

  return (
    <AdminShell>
      <div className="px-8 py-7">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold text-[#1C1917]">Cases</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">{ALL_CASES.length} total cases</p>
          </div>
          <button
            className="flex items-center gap-2 text-[13px] font-medium text-white px-4 py-2 rounded-xl"
            style={{ background: "#1C1917" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#2C2A28")}
            onMouseLeave={e => (e.currentTarget.style.background = "#1C1917")}
          >
            Export CSV
          </button>
        </div>

        {/* Search + filter bar */}
        <div className="flex items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-[360px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"><SearchIcon /></span>
            <input
              className="w-full pl-9 pr-4 py-2 text-[13px] rounded-xl outline-none"
              style={{ background: "white", border: "1px solid #E8E4DF", color: "#1C1917" }}
              placeholder="Search by title, user, or ID…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-1.5">
            {STATUSES.map(s => (
              <button
                key={s}
                onClick={() => setActiveStatus(s)}
                className="text-[12px] px-3 py-1.5 rounded-full capitalize transition-colors"
                style={{
                  background: activeStatus === s ? "#1C1917" : "white",
                  color:      activeStatus === s ? "white"   : "#6B6661",
                  border:     "1px solid",
                  borderColor: activeStatus === s ? "#1C1917" : "#E8E4DF",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid #F0EDE8" }}>
                {["Case ID", "Title", "User", "Category", "Urgency", "Provider", "Status", "Date"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr
                  key={c.id}
                  className="cursor-pointer transition-colors"
                  style={{ borderBottom: i < filtered.length - 1 ? "1px solid #F5F2ED" : "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FAFAF8")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                  onClick={() => router.push(`/admin/cases/${c.id.replace("#", "")}`)}
                >
                  <td className="px-4 py-3 text-[12px] font-mono text-[#9CA3AF]">{c.id}</td>
                  <td className="px-4 py-3 text-[13px] font-medium text-[#1C1917] max-w-[200px] truncate">{c.title}</td>
                  <td className="px-4 py-3 text-[12px] text-[#6B6661]">{c.user}</td>
                  <td className="px-4 py-3 text-[12px] text-[#6B6661]">{c.category}</td>
                  <td className="px-4 py-3">
                    <span className="text-[11px] font-bold" style={{ color: URGENCY_COLORS[c.urgency] }}>{c.urgency}</span>
                  </td>
                  <td className="px-4 py-3 text-[12px] text-[#6B6661]">{c.provider}</td>
                  <td className="px-4 py-3"><StatusPill status={c.status} /></td>
                  <td className="px-4 py-3 text-[12px] text-[#9CA3AF]">{c.date}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-[13px] text-[#9CA3AF]">No cases match your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
