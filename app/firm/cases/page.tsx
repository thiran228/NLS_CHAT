"use client";

import { useState } from "react";
import FirmShell from "@/modules/firm/shell/FirmShell";

const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const URGENCY: Record<string, { bg: string; color: string }> = {
  P0: { bg: "#FEE2E2", color: "#A0362A" },
  P1: { bg: "#FEF3CD", color: "#92660A" },
  P2: { bg: "#EDEDF8", color: "#5B5BD6" },
  P3: { bg: "#F0EDE8", color: "#9CA3AF" },
};
const STATUS: Record<string, { bg: string; color: string }> = {
  active:   { bg: "#E4F0EA", color: "#2A7D4F" },
  routing:  { bg: "#EDEDF8", color: "#5B5BD6" },
  pending:  { bg: "#FEF3CD", color: "#92660A" },
  resolved: { bg: "#F0EDE8", color: "#6B6661" },
};

const ATTORNEYS = ["J. Patel", "S. Marshall", "L. Chen", "C. Reeves", "Unassigned"];

const ALL_CASES = [
  { id: "#4831", title: "H-1B Renewal — Li Chen",         client: "Li Chen",         category: "Immigration",  urgency: "P1", status: "active",   attorney: "J. Patel",    date: "May 7, 2026"  },
  { id: "#4830", title: "DUI Defense — Carlos Martinez",  client: "Carlos Martinez", category: "Criminal",     urgency: "P0", status: "active",   attorney: "S. Marshall", date: "May 6, 2026"  },
  { id: "#4828", title: "Custody Dispute — Williams",     client: "Amy Williams",    category: "Family Law",   urgency: "P1", status: "routing",  attorney: "Unassigned",  date: "May 6, 2026"  },
  { id: "#4825", title: "Trademark — Acme Corp",          client: "Acme Corp",       category: "Corporate",    urgency: "P2", status: "active",   attorney: "J. Patel",    date: "May 5, 2026"  },
  { id: "#4820", title: "Eviction Defense — Lopez",       client: "Maria Lopez",     category: "Real Estate",  urgency: "P2", status: "resolved", attorney: "S. Marshall", date: "May 4, 2026"  },
  { id: "#4815", title: "Wrongful Termination — Kim",     client: "Sandra Kim",      category: "Employment",   urgency: "P1", status: "active",   attorney: "C. Reeves",   date: "May 4, 2026"  },
  { id: "#4810", title: "Green Card — Petrov",            client: "Elena Petrov",    category: "Immigration",  urgency: "P2", status: "active",   attorney: "L. Chen",     date: "May 3, 2026"  },
  { id: "#4801", title: "Business Dissolution — TechCo", client: "TechCo LLC",      category: "Corporate",    urgency: "P3", status: "resolved", attorney: "J. Patel",    date: "May 2, 2026"  },
  { id: "#4798", title: "DUI Defense — Morrison",         client: "Jake Morrison",   category: "Criminal",     urgency: "P2", status: "pending",  attorney: "Unassigned",  date: "May 1, 2026"  },
];

export default function FirmCasesPage() {
  const [cases, setCases]   = useState(ALL_CASES);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const shown = cases.filter(c => {
    const ms = !search || c.title.toLowerCase().includes(search.toLowerCase()) || c.client.toLowerCase().includes(search.toLowerCase());
    const mf = filter === "all" || c.status === filter;
    return ms && mf;
  });

  function reassign(id: string, attorney: string) {
    setCases(prev => prev.map(c => c.id === id ? { ...c, attorney } : c));
  }

  return (
    <FirmShell>
      <div className="px-8 py-7">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold text-[#1C1917]">Cases</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">{ALL_CASES.length} total · {ALL_CASES.filter(c => c.status === "active").length} active</p>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-[320px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"><SearchIcon /></span>
            <input className="w-full pl-9 pr-4 py-2 text-[13px] rounded-xl outline-none"
              style={{ background: "white", border: "1px solid #E8E4DF", color: "#1C1917" }}
              placeholder="Search by title or client…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {["all", "active", "routing", "pending", "resolved"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="text-[12px] px-3.5 py-1.5 rounded-full capitalize transition-colors"
              style={{ background: filter === f ? "#2A7D4F" : "white", color: filter === f ? "white" : "#6B6661", border: "1px solid", borderColor: filter === f ? "#2A7D4F" : "#E8E4DF" }}>
              {f}
            </button>
          ))}
        </div>

        <div className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid #F0EDE8" }}>
                {["Case ID", "Title", "Client", "Category", "Urgency", "Assigned To", "Status", "Date"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((c, i) => (
                <tr key={c.id} style={{ borderBottom: i < shown.length - 1 ? "1px solid #F5F2ED" : "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FAFAF8")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <td className="px-4 py-3 text-[12px] font-mono text-[#9CA3AF]">{c.id}</td>
                  <td className="px-4 py-3 text-[13px] font-medium text-[#1C1917] max-w-[180px] truncate">{c.title}</td>
                  <td className="px-4 py-3 text-[12px] text-[#6B6661]">{c.client}</td>
                  <td className="px-4 py-3 text-[12px] text-[#6B6661]">{c.category}</td>
                  <td className="px-4 py-3">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full" style={URGENCY[c.urgency]}>{c.urgency}</span>
                  </td>
                  <td className="px-4 py-3">
                    <select value={c.attorney} onChange={e => reassign(c.id, e.target.value)}
                      className="text-[12px] rounded-lg px-2 py-1 outline-none cursor-pointer"
                      style={{ background: "#F5F2ED", border: "1px solid #E0DDD8", color: "#1C1917" }}>
                      {ATTORNEYS.map(a => <option key={a}>{a}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full capitalize" style={STATUS[c.status]}>{c.status}</span>
                  </td>
                  <td className="px-4 py-3 text-[12px] text-[#9CA3AF]">{c.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </FirmShell>
  );
}
