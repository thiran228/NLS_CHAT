"use client";

import { useState } from "react";
import AdminShell from "@/modules/admin/shell/AdminShell";

const SearchIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

type UserStatus = "active" | "suspended" | "deleted";

interface UserRow {
  id: string; name: string; email: string; phone: string;
  cases: number; tokens: string; joined: string; status: UserStatus;
}

const USERS: UserRow[] = [
  { id: "u1",  name: "Li Chen",           email: "li.chen@gmail.com",       phone: "+1 415 555 0192", cases: 3,  tokens: "1.2M", joined: "Jan 12, 2026", status: "active"    },
  { id: "u2",  name: "Carlos Martinez",   email: "cmart@hotmail.com",       phone: "+1 305 555 0144", cases: 1,  tokens: "340K", joined: "Feb 3, 2026",  status: "active"    },
  { id: "u3",  name: "Amy Williams",      email: "amy.w@outlook.com",       phone: "+1 212 555 0177", cases: 5,  tokens: "2.8M", joined: "Nov 5, 2025",  status: "active"    },
  { id: "u4",  name: "Maria Lopez",       email: "mlopez@yahoo.com",        phone: "+1 786 555 0133", cases: 2,  tokens: "890K", joined: "Dec 20, 2025", status: "active"    },
  { id: "u5",  name: "Robert Nguyen",     email: "rnguyen@proton.me",       phone: "+1 503 555 0109", cases: 4,  tokens: "1.9M", joined: "Mar 1, 2026",  status: "active"    },
  { id: "u6",  name: "Elena Petrov",      email: "elena.p@gmail.com",       phone: "+1 206 555 0188", cases: 2,  tokens: "720K", joined: "Apr 8, 2026",  status: "active"    },
  { id: "u7",  name: "Jake Morrison",     email: "jake.m@gmail.com",        phone: "+1 813 555 0121", cases: 1,  tokens: "210K", joined: "Apr 15, 2026", status: "suspended" },
  { id: "u8",  name: "Sandra Kim",        email: "s.kim@company.com",       phone: "+1 650 555 0166", cases: 3,  tokens: "1.4M", joined: "Feb 28, 2026", status: "active"    },
  { id: "u9",  name: "David Park",        email: "dpark@icloud.com",        phone: "+1 310 555 0199", cases: 6,  tokens: "3.1M", joined: "Oct 14, 2025", status: "active"    },
  { id: "u10", name: "Anon User #8821",   email: "anon8821@tempmail.io",    phone: "—",               cases: 0,  tokens: "12K",  joined: "May 5, 2026",  status: "suspended" },
];

function StatusBadge({ status }: { status: UserStatus }) {
  const map = {
    active:    { bg: "#E4F0EA", color: "#2A7D4F" },
    suspended: { bg: "#FEF3CD", color: "#92660A" },
    deleted:   { bg: "#FEE2E2", color: "#A0362A" },
  };
  return <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full capitalize" style={map[status]}>{status}</span>;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>(USERS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | UserStatus>("all");
  const [selected, setSelected] = useState<string | null>(null);

  const shown = users.filter(u => {
    const matchSearch = !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || u.status === filter;
    return matchSearch && matchFilter;
  });

  function toggleStatus(id: string) {
    setUsers(prev => prev.map(u => u.id === id
      ? { ...u, status: u.status === "active" ? "suspended" : "active" }
      : u
    ));
    setSelected(null);
  }

  return (
    <AdminShell>
      <div className="px-8 py-7">

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold text-[#1C1917]">Users</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">{users.filter(u => u.status === "active").length} active · {users.length} total</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3 mb-5">
          <div className="relative flex-1 max-w-[340px]">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]"><SearchIcon /></span>
            <input
              className="w-full pl-9 pr-4 py-2 text-[13px] rounded-xl outline-none"
              style={{ background: "white", border: "1px solid #E8E4DF", color: "#1C1917" }}
              placeholder="Search by name or email…"
              value={search} onChange={e => setSearch(e.target.value)}
            />
          </div>
          {(["all", "active", "suspended"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className="text-[12px] px-3.5 py-1.5 rounded-full capitalize transition-colors"
              style={{ background: filter === f ? "#1C1917" : "white", color: filter === f ? "white" : "#6B6661", border: "1px solid", borderColor: filter === f ? "#1C1917" : "#E8E4DF" }}>
              {f}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid #F0EDE8" }}>
                {["Name", "Email", "Phone", "Cases", "Tokens Used", "Joined", "Status", ""].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((u, i) => (
                <tr key={u.id}
                  style={{ borderBottom: i < shown.length - 1 ? "1px solid #F5F2ED" : "none" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FAFAF8")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0"
                        style={{ background: "#5B5BD6" }}>{u.name[0]}</div>
                      <span className="text-[13px] font-medium text-[#1C1917]">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[12px] text-[#6B6661]">{u.email}</td>
                  <td className="px-4 py-3 text-[12px] text-[#6B6661]">{u.phone}</td>
                  <td className="px-4 py-3 text-[12px] text-[#1C1917] font-medium">{u.cases}</td>
                  <td className="px-4 py-3 text-[12px] text-[#6B6661]">{u.tokens}</td>
                  <td className="px-4 py-3 text-[12px] text-[#9CA3AF]">{u.joined}</td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setSelected(selected === u.id ? null : u.id)}
                      className="text-[12px] px-3 py-1.5 rounded-full transition-colors"
                      style={{ border: "1px solid #E8E4DF", color: "#6B6661" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "#F5F2ED")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      Actions
                    </button>
                    {selected === u.id && (
                      <div className="absolute z-10 mt-1 rounded-xl py-1 shadow-lg" style={{ background: "white", border: "1px solid #E8E4DF", minWidth: 160 }}>
                        <button
                          onClick={() => toggleStatus(u.id)}
                          className="w-full text-left px-4 py-2 text-[13px] hover:bg-[#F5F2ED] transition-colors"
                          style={{ color: u.status === "active" ? "#A0362A" : "#2A7D4F" }}
                        >
                          {u.status === "active" ? "Suspend user" : "Reactivate user"}
                        </button>
                        <button className="w-full text-left px-4 py-2 text-[13px] text-[#6B6661] hover:bg-[#F5F2ED] transition-colors">
                          View cases
                        </button>
                        <button className="w-full text-left px-4 py-2 text-[13px] text-[#6B6661] hover:bg-[#F5F2ED] transition-colors">
                          Send email
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-[13px] text-[#9CA3AF]">No users match your search.</td></tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </AdminShell>
  );
}
