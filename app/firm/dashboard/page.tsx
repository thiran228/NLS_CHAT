"use client";

import { useRouter } from "next/navigation";
import FirmShell from "@/components/firm/FirmShell";
import { useAuthStore } from "@/lib/stores";

/* ── Icons ── */
const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const TrendUpIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
    <polyline points="17 6 23 6 23 12"/>
  </svg>
);

/* ── Stat card — same white card style as rest of firm pages ── */
function StatCard({ label, value, sub, positive, extra }: {
  label: string; value: string; sub: string; positive?: boolean; extra?: string;
}) {
  return (
    <div className="rounded-2xl px-6 py-5" style={{ background: "white", border: "1px solid #F0EDE8" }}>
      <p className="text-[12px] font-medium text-[#9CA3AF] mb-2 uppercase tracking-wide">{label}</p>
      <p className="text-[30px] font-bold text-[#1C1917] leading-none mb-2">{value}</p>
      <div className="flex items-center gap-1.5">
        {positive !== undefined && (
          <span style={{ color: positive ? "#2A7D4F" : "#A0362A" }}>
            <TrendUpIcon />
          </span>
        )}
        <span className="text-[12px] text-[#9CA3AF]">{sub}</span>
        {extra && <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full ml-1"
          style={{ background: "#FEE2E2", color: "#A0362A" }}>{extra}</span>}
      </div>
    </div>
  );
}

/* ── Data ── */
const URGENCY: Record<string, { color: string }> = {
  P0: { color: "#A0362A" },
  P1: { color: "#92660A" },
  P2: { color: "#5B5BD6" },
  P3: { color: "#9CA3AF" },
};

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  active:   { bg: "#E4F0EA", color: "#2A7D4F"  },
  routing:  { bg: "#EDEDF8", color: "#5B5BD6"  },
  resolved: { bg: "#F0EDE8", color: "#6B6661"  },
  pending:  { bg: "#FEF3CD", color: "#92660A"  },
};

const ACTIVE_CASES = [
  { id: "c1", title: "H-1B Renewal — Li Chen",       attorney: "J. Patel",    status: "active",  urgency: "P1" },
  { id: "c2", title: "DUI Defense — Carlos M.",       attorney: "S. Marshall", status: "active",  urgency: "P0" },
  { id: "c3", title: "Custody — Amy Williams",        attorney: "L. Chen",     status: "routing", urgency: "P1" },
  { id: "c4", title: "Trademark — Acme Corp",         attorney: "J. Patel",    status: "active",  urgency: "P2" },
  { id: "c5", title: "Wrongful Term. — S. Kim",       attorney: "C. Reeves",   status: "active",  urgency: "P1" },
];

const MEMBERS = [
  { name: "Jennifer Patel",   email: "j.patel@hartley.law",    role: "Attorney",        cases: 8  },
  { name: "Steven Marshall",  email: "s.marshall@hartley.law",  role: "Attorney",        cases: 6  },
  { name: "Lisa Chen",        email: "l.chen@hartley.law",      role: "Attorney",        cases: 5  },
  { name: "Chris Reeves",     email: "c.reeves@hartley.law",    role: "Paralegal",       cases: 4  },
  { name: "Marcus Torres",    email: "m.torres@hartley.law",    role: "Legal Assistant", cases: 2  },
];

const AVATAR_COLORS = ["#2A7D4F", "#5B5BD6", "#A0362A", "#92660A", "#1C7B8A"];

export default function FirmDashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <FirmShell>
      <div className="px-8 py-8">

        {/* ── Page header ── */}
        <div className="flex items-center justify-between mb-7">
          <div>
            <h1 className="text-[24px] font-bold text-[#1C1917]">Good morning, {firstName} 👋</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">
              {user?.firmName ?? "Your Firm"} · Firm Admin Dashboard
            </p>
          </div>
          <button
            onClick={() => router.push("/firm/members")}
            className="flex items-center gap-2 text-[13px] font-semibold px-4 py-2.5 rounded-xl text-white transition-colors"
            style={{ background: "#2A7D4F" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#1E6040")}
            onMouseLeave={e => (e.currentTarget.style.background = "#2A7D4F")}
          >
            <PlusIcon /> Invite Member
          </button>
        </div>

        {/* ── Stats row ── */}
        <div className="grid grid-cols-4 gap-4 mb-7">
          <StatCard label="Active Members"  value="12"     sub="+2 this month"    positive={true}  />
          <StatCard label="Open Cases"       value="23"     sub="this month"       positive={false} extra="5 urgent" />
          <StatCard label="Resolved Cases"   value="41"     sub="this month"       positive={true}  />
          <StatCard label="Token Usage"      value="14.2M"  sub="/ 50M firm quota"                  />
        </div>

        {/* ── Two-column tables ── */}
        <div className="grid grid-cols-2 gap-5">

          {/* Active Cases */}
          <div className="rounded-2xl overflow-hidden" style={{ background: "white", border: "1px solid #F0EDE8" }}>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4"
              style={{ borderBottom: "1px solid #F0EDE8" }}>
              <p className="text-[14px] font-bold text-[#1C1917]">Active Cases</p>
              <button onClick={() => router.push("/firm/cases")}
                className="text-[12px] font-medium transition-colors"
                style={{ color: "#2A7D4F" }}
                onMouseEnter={e => (e.currentTarget.style.opacity = "0.7")}
                onMouseLeave={e => (e.currentTarget.style.opacity = "1")}>
                View all →
              </button>
            </div>

            {/* Column headers */}
            <div className="grid px-6 py-2.5"
              style={{ gridTemplateColumns: "1fr 80px 70px 72px", borderBottom: "1px solid #F5F2ED" }}>
              {["TITLE", "ATTORNEY", "URGENCY", "STATUS"].map(h => (
                <p key={h} className="text-[11px] font-semibold text-[#9CA3AF] tracking-wide">{h}</p>
              ))}
            </div>

            {/* Rows */}
            {ACTIVE_CASES.map((c, i) => (
              <div key={c.id}
                className="grid items-center px-6 py-3 transition-colors cursor-pointer"
                style={{
                  gridTemplateColumns: "1fr 80px 70px 72px",
                  borderBottom: i < ACTIVE_CASES.length - 1 ? "1px solid #F5F2ED" : "none",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "#FAFAF8")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                onClick={() => router.push("/firm/cases")}
              >
                <p className="text-[13px] font-medium text-[#1C1917] truncate pr-3">{c.title}</p>
                <p className="text-[12px] text-[#9CA3AF] truncate">{c.attorney}</p>
                <p className="text-[12px] font-bold" style={{ color: URGENCY[c.urgency].color }}>{c.urgency}</p>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize w-fit"
                  style={STATUS_STYLE[c.status]}>
                  {c.status}
                </span>
              </div>
            ))}
          </div>

          {/* Team Members */}
          <div className="rounded-2xl overflow-hidden" style={{ background: "white", border: "1px solid #F0EDE8" }}>
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4"
              style={{ borderBottom: "1px solid #F0EDE8" }}>
              <p className="text-[14px] font-bold text-[#1C1917]">Team Members</p>
              <button onClick={() => router.push("/firm/members")}
                className="text-[12px] font-medium transition-colors"
                style={{ color: "#2A7D4F" }}
                onMouseEnter={e => (e.currentTarget.style.opacity = "0.7")}
                onMouseLeave={e => (e.currentTarget.style.opacity = "1")}>
                Manage →
              </button>
            </div>

            {/* Column headers */}
            <div className="grid px-6 py-2.5"
              style={{ gridTemplateColumns: "1fr 120px 60px", borderBottom: "1px solid #F5F2ED" }}>
              {["NAME", "ROLE", "CASES"].map(h => (
                <p key={h} className="text-[11px] font-semibold text-[#9CA3AF] tracking-wide">{h}</p>
              ))}
            </div>

            {/* Rows */}
            {MEMBERS.map((m, i) => (
              <div key={m.name}
                className="grid items-center px-6 py-3 transition-colors cursor-pointer"
                style={{
                  gridTemplateColumns: "1fr 120px 60px",
                  borderBottom: i < MEMBERS.length - 1 ? "1px solid #F5F2ED" : "none",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "#FAFAF8")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                onClick={() => router.push("/firm/members")}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0"
                    style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}>
                    {m.name[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[#1C1917] truncate leading-snug">{m.name}</p>
                    <p className="text-[11px] text-[#9CA3AF] truncate leading-snug">{m.email}</p>
                  </div>
                </div>
                <p className="text-[12px] text-[#6B6661]">{m.role}</p>
                <p className="text-[13px] font-semibold text-[#1C1917]">{m.cases}</p>
              </div>
            ))}
          </div>

        </div>

        {/* ── Provider Portal ── */}
        <div className="mt-5 rounded-2xl px-6 py-5 flex items-center justify-between"
          style={{ background: "white", border: "1px solid #F0EDE8" }}>
          <div>
            <p className="text-[14px] font-bold text-[#1C1917]">Provider Portal</p>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">
              Providers can register using your firm name: <span className="font-semibold text-[#1C1917]">{user?.firmName ?? "your firm"}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/provider-email-login")}
              className="px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-colors"
              style={{ background: "white", border: "1.5px solid #E0DDD8", color: "#1C1917" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#2A7D4F"; e.currentTarget.style.color = "#2A7D4F"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#E0DDD8"; e.currentTarget.style.color = "#1C1917"; }}
            >
              Provider Sign In
            </button>
            <button
              onClick={() => router.push("/provider-signup")}
              className="px-4 py-2.5 rounded-xl text-[13px] font-semibold text-white transition-colors"
              style={{ background: "#2A7D4F" }}
              onMouseEnter={e => (e.currentTarget.style.background = "#1E6040")}
              onMouseLeave={e => (e.currentTarget.style.background = "#2A7D4F")}
            >
              Register Provider
            </button>
          </div>
        </div>

      </div>
    </FirmShell>
  );
}
