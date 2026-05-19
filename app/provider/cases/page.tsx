"use client";

import { useState } from "react";
import ProviderShell from "@/modules/provider/shell/ProviderShell";

const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const ChevronDownIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);
const MessageIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
  </svg>
);
const FileIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
  </svg>
);

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  active:   { bg: "#E4F0EA", color: "#2A7D4F" },
  resolved: { bg: "#F0EDE8", color: "#6B6661" },
  pending:  { bg: "#FEF3CD", color: "#92660A" },
};

const URGENCY_COLOR: Record<string, string> = {
  P0: "#A0362A", P1: "#92660A", P2: "#5B5BD6", P3: "#9CA3AF",
};

const CASES = [
  {
    id: "c1", title: "Eviction Defense — Martinez", client: "Carlos Martinez", category: "Real Estate",
    urgency: "P1", status: "active", opened: "Apr 28, 2026", lastMsg: "2h ago",
    summary: "Tenant facing eviction after landlord claims non-payment. Client disputes the charge, has receipts. Court date set for May 20.",
    nextStep: "File response to unlawful detainer by May 12.",
    docs: ["Lease Agreement.pdf", "Payment Receipts.pdf"],
    messages: 14,
  },
  {
    id: "c2", title: "H-1B Visa Renewal — Chen", client: "Li Chen", category: "Immigration",
    urgency: "P1", status: "active", opened: "May 1, 2026", lastMsg: "30m ago",
    summary: "Software engineer with H-1B expiring June 15. Employer sponsoring renewal. I-129 petition needs to be filed immediately.",
    nextStep: "Collect employer support letter and submit I-129.",
    docs: ["Current H-1B.pdf", "Employment Letter.pdf", "Form I-129 Draft.pdf"],
    messages: 8,
  },
  {
    id: "c3", title: "Trademark Registration — Acme", client: "Acme Corp", category: "Corporate",
    urgency: "P2", status: "active", opened: "May 3, 2026", lastMsg: "1d ago",
    summary: "Tech startup seeking trademark for their brand name and logo. Prior art search complete — no conflicts found.",
    nextStep: "Submit USPTO application (use-in-commerce basis).",
    docs: ["Brand Guidelines.pdf", "Prior Art Search.pdf"],
    messages: 5,
  },
  {
    id: "c4", title: "DUI Defense — Morrison", client: "Jake Morrison", category: "Criminal",
    urgency: "P2", status: "resolved", opened: "Apr 10, 2026", lastMsg: "Apr 29, 2026",
    summary: "First-time DUI offense. Negotiated plea to reckless driving with 6-month license suspension and $800 fine.",
    nextStep: "Case closed.",
    docs: ["Police Report.pdf", "Plea Agreement.pdf"],
    messages: 22,
  },
  {
    id: "c5", title: "Wrongful Termination — Kim", client: "Sandra Kim", category: "Employment",
    urgency: "P1", status: "resolved", opened: "Mar 20, 2026", lastMsg: "Apr 25, 2026",
    summary: "Settlement reached with employer for $45,000. Client signed release. Case closed successfully.",
    nextStep: "Case closed.",
    docs: ["Settlement Agreement.pdf", "EEOC Filing.pdf"],
    messages: 31,
  },
];

export default function ProviderCasesPage() {
  const [search, setSearch]   = useState("");
  const [filter, setFilter]   = useState<"all" | "active" | "resolved">("all");
  const [expanded, setExpanded] = useState<string | null>(null);

  const shown = CASES.filter(c => {
    const ms = !search || c.title.toLowerCase().includes(search.toLowerCase()) || c.client.toLowerCase().includes(search.toLowerCase());
    const mf = filter === "all" || c.status === filter;
    return ms && mf;
  });

  return (
    <ProviderShell>
      <div className="px-8 py-7">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold text-[#1C1917]">My Cases</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">
              {CASES.filter(c => c.status === "active").length} active · {CASES.filter(c => c.status === "resolved").length} resolved
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-[320px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"><SearchIcon /></span>
            <input
              className="w-full pl-9 pr-4 py-2 text-[13px] rounded-xl outline-none"
              style={{ background: "white", border: "1px solid #E8E4DF", color: "#1C1917" }}
              placeholder="Search by title or client…"
              value={search} onChange={e => setSearch(e.target.value)}
            />
          </div>
          {(["all", "active", "resolved"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="text-[12px] px-3.5 py-1.5 rounded-full capitalize transition-colors"
              style={{ background: filter === f ? "#2A7D4F" : "white", color: filter === f ? "white" : "#6B6661", border: "1px solid", borderColor: filter === f ? "#2A7D4F" : "#E8E4DF" }}>
              {f}
            </button>
          ))}
        </div>

        {/* Case cards */}
        <div className="space-y-3">
          {shown.map(c => {
            const isOpen = expanded === c.id;
            return (
              <div key={c.id} className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
                {/* Header row */}
                <button
                  className="w-full flex items-center gap-4 px-5 py-4 text-left transition-colors"
                  onMouseEnter={e => (e.currentTarget.style.background = "#FAFAF8")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                  onClick={() => setExpanded(isOpen ? null : c.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-bold" style={{ color: URGENCY_COLOR[c.urgency] }}>{c.urgency}</span>
                      <span className="text-[11px] text-[#9CA3AF]">{c.category}</span>
                    </div>
                    <p className="text-[14px] font-semibold text-[#1C1917]">{c.title}</p>
                    <p className="text-[12px] text-[#9CA3AF] mt-0.5">{c.client} · Opened {c.opened} · Last message {c.lastMsg}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="flex items-center gap-1 text-[12px] text-[#9CA3AF]">
                      <MessageIcon /> {c.messages}
                    </div>
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full capitalize" style={STATUS_STYLE[c.status]}>{c.status}</span>
                    <span className="transition-transform duration-200" style={{ transform: isOpen ? "rotate(180deg)" : "none", color: "#9CA3AF" }}>
                      <ChevronDownIcon />
                    </span>
                  </div>
                </button>

                {/* Expanded detail */}
                {isOpen && (
                  <div className="px-5 pb-5" style={{ borderTop: "1px solid #F0EDE8" }}>
                    <div className="grid grid-cols-3 gap-5 pt-4">
                      {/* Summary */}
                      <div className="col-span-2">
                        <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-2">Summary</p>
                        <p className="text-[13px] text-[#6B6661] leading-relaxed mb-4">{c.summary}</p>
                        <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-2">Next Step</p>
                        <div className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: "#2A7D4F" }} />
                          <p className="text-[13px] text-[#1C1917] font-medium">{c.nextStep}</p>
                        </div>
                      </div>
                      {/* Docs + actions */}
                      <div>
                        <p className="text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-2">Documents</p>
                        <div className="space-y-1.5 mb-4">
                          {c.docs.map(d => (
                            <div key={d} className="flex items-center gap-2 text-[12px] text-[#6B6661]">
                              <FileIcon /> {d}
                            </div>
                          ))}
                        </div>
                        {c.status === "active" && (
                          <div className="flex flex-col gap-2">
                            <button className="text-[12px] font-medium px-3.5 py-2 rounded-xl text-white text-center transition-colors"
                              style={{ background: "#2A7D4F" }}
                              onMouseEnter={e => (e.currentTarget.style.background = "#1E6040")}
                              onMouseLeave={e => (e.currentTarget.style.background = "#2A7D4F")}
                            >
                              Open Chat
                            </button>
                            <button className="text-[12px] px-3.5 py-2 rounded-xl text-center transition-colors"
                              style={{ border: "1px solid #E0DDD8", color: "#6B6661" }}
                              onMouseEnter={e => (e.currentTarget.style.background = "#F5F2ED")}
                              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                            >
                              Mark Resolved
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {shown.length === 0 && (
            <div className="rounded-2xl p-12 text-center" style={{ background: "white" }}>
              <p className="text-[14px] text-[#9CA3AF]">No cases match your search.</p>
            </div>
          )}
        </div>
      </div>
    </ProviderShell>
  );
}
