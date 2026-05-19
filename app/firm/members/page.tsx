"use client";

import { useState } from "react";
import FirmShell from "@/modules/firm/shell/FirmShell";

const PlusIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

type MemberStatus = "active" | "invited" | "suspended";

interface Member {
  id: string; name: string; email: string; role: string;
  cases: number; joined: string; status: MemberStatus;
  canAcceptCases: boolean; canViewCases: boolean; canManageCalendar: boolean;
}

const INITIAL: Member[] = [
  { id: "m1", name: "Jennifer Patel",    email: "j.patel@hartley.law",    role: "Attorney",        cases: 8, joined: "Jan 2026", status: "active",    canAcceptCases: true,  canViewCases: true,  canManageCalendar: true  },
  { id: "m2", name: "Steven Marshall",   email: "s.marshall@hartley.law",  role: "Attorney",        cases: 6, joined: "Nov 2025", status: "active",    canAcceptCases: true,  canViewCases: true,  canManageCalendar: true  },
  { id: "m3", name: "Lisa Chen",         email: "l.chen@hartley.law",      role: "Attorney",        cases: 5, joined: "Feb 2026", status: "active",    canAcceptCases: true,  canViewCases: true,  canManageCalendar: false },
  { id: "m4", name: "Chris Reeves",      email: "c.reeves@hartley.law",    role: "Paralegal",       cases: 4, joined: "Mar 2026", status: "active",    canAcceptCases: false, canViewCases: true,  canManageCalendar: false },
  { id: "m5", name: "Marcus Torres",     email: "m.torres@hartley.law",    role: "Legal Assistant", cases: 2, joined: "Apr 2026", status: "active",    canAcceptCases: false, canViewCases: false, canManageCalendar: false },
  { id: "m6", name: "Sandra Kim",        email: "s.kim@hartley.law",       role: "Attorney",        cases: 0, joined: "May 2026", status: "invited",   canAcceptCases: true,  canViewCases: true,  canManageCalendar: true  },
  { id: "m7", name: "John Doe",          email: "j.doe@hartley.law",       role: "Paralegal",       cases: 0, joined: "Feb 2026", status: "suspended", canAcceptCases: false, canViewCases: false, canManageCalendar: false },
];

const STATUS_STYLE: Record<MemberStatus, { bg: string; color: string }> = {
  active:    { bg: "#E4F0EA", color: "#2A7D4F" },
  invited:   { bg: "#FEF3CD", color: "#92660A" },
  suspended: { bg: "#FEE2E2", color: "#A0362A" },
};

const ROLES = ["All", "Attorney", "Paralegal", "Legal Assistant"];

export default function FirmMembersPage() {
  const [members, setMembers] = useState<Member[]>(INITIAL);
  const [search, setSearch]   = useState("");
  const [filter, setFilter]   = useState("All");
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole]   = useState("Attorney");

  const shown = members.filter(m => {
    const ms = !search || m.name.toLowerCase().includes(search.toLowerCase()) || m.email.toLowerCase().includes(search.toLowerCase());
    const mf = filter === "All" || m.role === filter;
    return ms && mf;
  });

  function toggleStatus(id: string) {
    setMembers(prev => prev.map(m => m.id === id
      ? { ...m, status: m.status === "active" ? "suspended" : "active" }
      : m
    ));
  }

  function sendInvite() {
    if (!inviteEmail.trim()) return;
    const newM: Member = {
      id: `m${Date.now()}`, name: inviteEmail.split("@")[0], email: inviteEmail,
      role: inviteRole, cases: 0, joined: "May 2026", status: "invited",
      canAcceptCases: inviteRole === "Attorney", canViewCases: true, canManageCalendar: inviteRole === "Attorney",
    };
    setMembers(prev => [...prev, newM]);
    setInviteEmail(""); setShowInvite(false);
  }

  return (
    <FirmShell>
      <div className="px-8 py-7">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold text-[#1C1917]">Team Members</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">
              {members.filter(m => m.status === "active").length} active · {members.filter(m => m.status === "invited").length} invited
            </p>
          </div>
          <button onClick={() => setShowInvite(true)}
            className="flex items-center gap-2 text-[13px] font-medium px-4 py-2.5 rounded-xl text-white"
            style={{ background: "#2A7D4F" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#1E6040")}
            onMouseLeave={e => (e.currentTarget.style.background = "#2A7D4F")}>
            <PlusIcon /> Invite Member
          </button>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-[320px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"><SearchIcon /></span>
            <input className="w-full pl-9 pr-4 py-2 text-[13px] rounded-xl outline-none"
              style={{ background: "white", border: "1px solid #E8E4DF", color: "#1C1917" }}
              placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {ROLES.map(r => (
            <button key={r} onClick={() => setFilter(r)}
              className="text-[12px] px-3.5 py-1.5 rounded-full transition-colors"
              style={{ background: filter === r ? "#2A7D4F" : "white", color: filter === r ? "white" : "#6B6661", border: "1px solid", borderColor: filter === r ? "#2A7D4F" : "#E8E4DF" }}>
              {r}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid #F0EDE8" }}>
                {["Name", "Role", "Cases", "Accept Cases", "View Cases", "Calendar", "Status", ""].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((m, i) => (
                <tr key={m.id} style={{ borderBottom: i < shown.length - 1 ? "1px solid #F5F2ED" : "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FAFAF8")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0" style={{ background: "#2A7D4F" }}>{m.name[0]}</div>
                      <div>
                        <p className="text-[13px] font-medium text-[#1C1917]">{m.name}</p>
                        <p className="text-[11px] text-[#9CA3AF]">{m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[12px] text-[#6B6661]">{m.role}</td>
                  <td className="px-4 py-3 text-[12px] font-medium text-[#1C1917]">{m.cases}</td>
                  {[m.canAcceptCases, m.canViewCases, m.canManageCalendar].map((v, ci) => (
                    <td key={ci} className="px-4 py-3">
                      <span className="text-[12px]" style={{ color: v ? "#2A7D4F" : "#E0DDD8" }}>{v ? "✓" : "—"}</span>
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full capitalize" style={STATUS_STYLE[m.status]}>{m.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    {m.status !== "invited" && (
                      <button onClick={() => toggleStatus(m.id)}
                        className="text-[12px] px-3 py-1.5 rounded-full transition-colors"
                        style={{ border: "1px solid #E8E4DF", color: m.status === "active" ? "#A0362A" : "#2A7D4F" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "#F5F2ED")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                        {m.status === "active" ? "Suspend" : "Reactivate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Invite modal */}
        {showInvite && (
          <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.35)" }}>
            <div className="rounded-2xl p-6 w-[380px]" style={{ background: "white", boxShadow: "0 8px 40px rgba(0,0,0,0.18)" }}>
              <p className="text-[15px] font-semibold text-[#1C1917] mb-4">Invite Team Member</p>
              <div className="space-y-3 mb-5">
                <input className="w-full px-4 py-3 text-[14px] rounded-xl outline-none"
                  style={{ background: "#F5F2ED", border: "1px solid #E0DDD8", color: "#1C1917" }}
                  placeholder="Email address" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} />
                <select className="w-full px-4 py-3 text-[14px] rounded-xl outline-none"
                  style={{ background: "#F5F2ED", border: "1px solid #E0DDD8", color: "#1C1917" }}
                  value={inviteRole} onChange={e => setInviteRole(e.target.value)}>
                  <option>Attorney</option>
                  <option>Paralegal</option>
                  <option>Legal Assistant</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setShowInvite(false)}
                  className="flex-1 py-2.5 rounded-xl text-[13px]"
                  style={{ border: "1px solid #E0DDD8", color: "#6B6661" }}>Cancel</button>
                <button onClick={sendInvite}
                  className="flex-1 py-2.5 rounded-xl text-[13px] font-medium text-white"
                  style={{ background: "#2A7D4F" }}>Send Invite</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </FirmShell>
  );
}
