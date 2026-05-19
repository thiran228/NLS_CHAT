"use client";

import { useState } from "react";
import AdminShell from "@/modules/admin/shell/AdminShell";

const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const StarIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);
const ShieldCheckIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>
  </svg>
);

type ProvStatus = "active" | "suspended" | "onboarding";

interface Provider {
  id: string; name: string; title: string; firm: string; industry: string;
  jurisdictions: string; rating: number; cases: number; verified: boolean;
  status: ProvStatus; joined: string;
}

const PROVIDERS: Provider[] = [
  { id: "p1", name: "Steven Marshall",  title: "Family Law Attorney",    firm: "Marshall & Associates", industry: "Legal",      jurisdictions: "CA, NY",    rating: 4.8, cases: 34, verified: true,  status: "active",     joined: "Oct 2025" },
  { id: "p2", name: "Jennifer Patel",   title: "Corporate Attorney",     firm: "Patel Law Group",       industry: "Legal",      jurisdictions: "TX, FL",    rating: 4.6, cases: 21, verified: true,  status: "active",     joined: "Dec 2025" },
  { id: "p3", name: "Dr. Sam Kim",      title: "Medical Consultant",     firm: "HealthAdvise LLC",      industry: "Healthcare", jurisdictions: "CA",        rating: 4.9, cases: 18, verified: true,  status: "active",     joined: "Jan 2026" },
  { id: "p4", name: "Marcus Torres",    title: "Immigration Attorney",   firm: "Torres Immigration",    industry: "Legal",      jurisdictions: "NY, NJ",    rating: 4.7, cases: 29, verified: true,  status: "active",     joined: "Nov 2025" },
  { id: "p5", name: "Aisha Singh",      title: "CPA & Tax Advisor",      firm: "Singh Financial",       industry: "Finance",    jurisdictions: "IL, WI",    rating: 4.5, cases: 12, verified: true,  status: "active",     joined: "Feb 2026" },
  { id: "p6", name: "Chris Reeves",     title: "Employment Attorney",    firm: "Reeves Law",            industry: "Legal",      jurisdictions: "WA, OR",    rating: 4.3, cases: 9,  verified: false, status: "onboarding", joined: "Apr 2026" },
  { id: "p7", name: "Dr. Lin Zhang",    title: "Medical Consultant",     firm: "Pacific Health",        industry: "Healthcare", jurisdictions: "WA",        rating: 4.9, cases: 0,  verified: false, status: "onboarding", joined: "May 2026" },
  { id: "p8", name: "John Doe",         title: "Attorney",               firm: "Self",                  industry: "Legal",      jurisdictions: "FL",        rating: 2.1, cases: 3,  verified: false, status: "suspended",  joined: "Mar 2026" },
];

const STATUS_STYLE: Record<ProvStatus, { bg: string; color: string }> = {
  active:     { bg: "#E4F0EA", color: "#2A7D4F" },
  suspended:  { bg: "#FEE2E2", color: "#A0362A" },
  onboarding: { bg: "#FEF3CD", color: "#92660A" },
};

export default function AdminProvidersPage() {
  const [providers, setProviders] = useState<Provider[]>(PROVIDERS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | ProvStatus>("all");
  const [actionMenu, setActionMenu] = useState<string | null>(null);

  const shown = providers.filter(p => {
    const ms = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.industry.toLowerCase().includes(search.toLowerCase());
    const mf = filter === "all" || p.status === filter;
    return ms && mf;
  });

  function toggleStatus(id: string) {
    setProviders(prev => prev.map(p => p.id === id
      ? { ...p, status: p.status === "active" ? "suspended" : "active" }
      : p));
    setActionMenu(null);
  }

  return (
    <AdminShell>
      <div className="px-8 py-7">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold text-[#1C1917]">Providers</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">
              {providers.filter(p => p.status === "active").length} active ·{" "}
              {providers.filter(p => p.status === "onboarding").length} onboarding ·{" "}
              {providers.filter(p => p.status === "suspended").length} suspended
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-[340px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"><SearchIcon /></span>
            <input
              className="w-full pl-9 pr-4 py-2 text-[13px] rounded-xl outline-none"
              style={{ background: "white", border: "1px solid #E8E4DF", color: "#1C1917" }}
              placeholder="Search by name or industry…"
              value={search} onChange={e => setSearch(e.target.value)}
            />
          </div>
          {(["all", "active", "onboarding", "suspended"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="text-[12px] px-3.5 py-1.5 rounded-full capitalize transition-colors"
              style={{ background: filter === f ? "#1C1917" : "white", color: filter === f ? "white" : "#6B6661", border: "1px solid", borderColor: filter === f ? "#1C1917" : "#E8E4DF" }}>
              {f}
            </button>
          ))}
        </div>

        {/* Provider cards grid */}
        <div className="grid grid-cols-2 gap-4">
          {shown.map(p => (
            <div key={p.id} className="rounded-2xl p-5 relative" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0"
                    style={{ background: p.status === "suspended" ? "#9CA3AF" : "#2A7D4F" }}>
                    {p.name[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-[14px] font-semibold text-[#1C1917]">{p.name}</p>
                      {p.verified && (
                        <span className="text-[#2A7D4F]"><ShieldCheckIcon /></span>
                      )}
                    </div>
                    <p className="text-[12px] text-[#9CA3AF]">{p.title} · {p.firm}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full capitalize" style={STATUS_STYLE[p.status]}>{p.status}</span>
                  <div className="relative">
                    <button
                      onClick={() => setActionMenu(actionMenu === p.id ? null : p.id)}
                      className="text-[12px] px-3 py-1.5 rounded-full transition-colors"
                      style={{ border: "1px solid #E8E4DF", color: "#6B6661" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "#F5F2ED")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      •••
                    </button>
                    {actionMenu === p.id && (
                      <div className="absolute right-0 top-full mt-1 z-10 rounded-xl py-1 shadow-lg" style={{ background: "white", border: "1px solid #E8E4DF", minWidth: 160 }}>
                        <button onClick={() => toggleStatus(p.id)}
                          className="w-full text-left px-4 py-2 text-[13px] hover:bg-[#F5F2ED] transition-colors"
                          style={{ color: p.status === "active" ? "#A0362A" : "#2A7D4F" }}>
                          {p.status === "active" ? "Suspend" : "Reactivate"}
                        </button>
                        <button className="w-full text-left px-4 py-2 text-[13px] text-[#6B6661] hover:bg-[#F5F2ED] transition-colors">
                          View profile
                        </button>
                        <button className="w-full text-left px-4 py-2 text-[13px] text-[#6B6661] hover:bg-[#F5F2ED] transition-colors">
                          View cases
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-4 gap-3 pt-4" style={{ borderTop: "1px solid #F0EDE8" }}>
                <div>
                  <p className="text-[10px] text-[#9CA3AF] mb-0.5">Industry</p>
                  <p className="text-[12px] font-medium text-[#1C1917]">{p.industry}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#9CA3AF] mb-0.5">Jurisdictions</p>
                  <p className="text-[12px] font-medium text-[#1C1917]">{p.jurisdictions}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#9CA3AF] mb-0.5">Rating</p>
                  <div className="flex items-center gap-1">
                    <span style={{ color: "#F59E0B" }}><StarIcon /></span>
                    <span className="text-[12px] font-medium text-[#1C1917]">{p.rating}</span>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] text-[#9CA3AF] mb-0.5">Cases</p>
                  <p className="text-[12px] font-medium text-[#1C1917]">{p.cases}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {shown.length === 0 && (
          <div className="rounded-2xl p-12 text-center" style={{ background: "white" }}>
            <p className="text-[14px] text-[#9CA3AF]">No providers match your search.</p>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
