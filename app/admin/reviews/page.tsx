"use client";

import { useState } from "react";
import AdminShell from "@/modules/admin/shell/AdminShell";

const CheckIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
);
const XIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const ExternalIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
  </svg>
);

type ReviewStatus = "pending" | "approved" | "rejected";

interface Review {
  id: string; name: string; type: string; credential: string; number: string;
  jurisdiction: string; submitted: string; idCheck: string; bgCheck: string; status: ReviewStatus;
}

const INITIAL_REVIEWS: Review[] = [
  { id: "rv1", name: "Sarah Chen",      type: "Medical License",  credential: "Medical License", number: "CA-MD-44291", jurisdiction: "California",   submitted: "May 7, 2026",  idCheck: "pass", bgCheck: "pending", status: "pending"  },
  { id: "rv2", name: "James O'Brien",   type: "Bar License",      credential: "Bar License",     number: "NY-BA-89201", jurisdiction: "New York",     submitted: "May 7, 2026",  idCheck: "pass", bgCheck: "pass",    status: "pending"  },
  { id: "rv3", name: "Priya Sharma",    type: "CPA License",      credential: "CPA License",     number: "TX-CPA-6612", jurisdiction: "Texas",        submitted: "May 6, 2026",  idCheck: "pass", bgCheck: "pass",    status: "pending"  },
  { id: "rv4", name: "Marcus Williams", type: "Bar License",      credential: "Bar License",     number: "FL-BA-22109", jurisdiction: "Florida",      submitted: "May 6, 2026",  idCheck: "fail", bgCheck: "pending", status: "pending"  },
  { id: "rv5", name: "Lin Zhang",       type: "Medical License",  credential: "Medical License", number: "WA-MD-55021", jurisdiction: "Washington",   submitted: "May 5, 2026",  idCheck: "pass", bgCheck: "pass",    status: "approved" },
  { id: "rv6", name: "Anonymous",       type: "Bar License",      credential: "Bar License",     number: "CA-BA-00001", jurisdiction: "California",   submitted: "May 4, 2026",  idCheck: "fail", bgCheck: "fail",    status: "rejected" },
];

function CheckBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; bg: string; color: string }> = {
    pass:    { label: "Pass",    bg: "#E4F0EA", color: "#2A7D4F" },
    fail:    { label: "Fail",    bg: "#FEE2E2", color: "#A0362A" },
    pending: { label: "Pending", bg: "#FEF3CD", color: "#92660A" },
  };
  const s = map[status] ?? map.pending;
  return <span className="text-[11px] font-medium px-2 py-0.5 rounded-full" style={s}>{s.label}</span>;
}

function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  const map = { pending: { bg: "#FEF3CD", color: "#92660A" }, approved: { bg: "#E4F0EA", color: "#2A7D4F" }, rejected: { bg: "#FEE2E2", color: "#A0362A" } };
  const s = map[status];
  return <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full capitalize" style={s}>{status}</span>;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [filter, setFilter] = useState<"all" | ReviewStatus>("all");
  const [confirmAction, setConfirmAction] = useState<{ id: string; action: "approved" | "rejected" } | null>(null);

  function act(id: string, action: "approved" | "rejected") {
    setReviews(prev => prev.map(r => r.id === id ? { ...r, status: action } : r));
    setConfirmAction(null);
  }

  const shown = reviews.filter(r => filter === "all" || r.status === filter);
  const pendingCount = reviews.filter(r => r.status === "pending").length;

  return (
    <AdminShell>
      <div className="px-8 py-7">

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <h1 className="text-[22px] font-semibold text-[#1C1917]">Pending Reviews</h1>
            {pendingCount > 0 && (
              <span className="text-[12px] font-semibold px-2.5 py-0.5 rounded-full text-white" style={{ background: "#A0362A" }}>
                {pendingCount} pending
              </span>
            )}
          </div>
          <p className="text-[13px] text-[#9CA3AF] mt-0.5">Provider verification submissions awaiting admin action</p>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-2 mb-5">
          {(["all", "pending", "approved", "rejected"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="text-[12px] px-3.5 py-1.5 rounded-full capitalize transition-colors"
              style={{
                background:  filter === f ? "#1C1917" : "white",
                color:       filter === f ? "white"   : "#6B6661",
                border: "1px solid", borderColor: filter === f ? "#1C1917" : "#E8E4DF",
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Cards */}
        <div className="space-y-3">
          {shown.map(r => (
            <div key={r.id} className="rounded-2xl p-5" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
              <div className="flex items-start justify-between gap-4">

                {/* Left: identity */}
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[13px] font-bold flex-shrink-0"
                    style={{ background: "#1C1917" }}>
                    {r.name[0]}
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-[#1C1917]">{r.name}</p>
                    <p className="text-[12px] text-[#9CA3AF]">{r.type} · {r.jurisdiction} · Submitted {r.submitted}</p>
                  </div>
                </div>

                {/* Right: status + actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <ReviewStatusBadge status={r.status} />
                  {r.status === "pending" && (
                    <>
                      <button
                        onClick={() => setConfirmAction({ id: r.id, action: "rejected" })}
                        className="flex items-center gap-1.5 text-[12px] px-3 py-1.5 rounded-full transition-colors"
                        style={{ border: "1px solid #E8E4DF", color: "#6B6661" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "#FEE2E2")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                      >
                        <XIcon /> Reject
                      </button>
                      <button
                        onClick={() => setConfirmAction({ id: r.id, action: "approved" })}
                        className="flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5 rounded-full text-white transition-colors"
                        style={{ background: "#2A7D4F" }}
                        onMouseEnter={e => (e.currentTarget.style.background = "#1E6040")}
                        onMouseLeave={e => (e.currentTarget.style.background = "#2A7D4F")}
                      >
                        <CheckIcon /> Approve
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Credential details */}
              <div className="mt-4 grid grid-cols-4 gap-4 pt-4" style={{ borderTop: "1px solid #F0EDE8" }}>
                <div>
                  <p className="text-[11px] text-[#9CA3AF] mb-0.5">Credential</p>
                  <p className="text-[13px] font-medium text-[#1C1917]">{r.credential}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9CA3AF] mb-0.5">License Number</p>
                  <p className="text-[13px] font-mono text-[#1C1917]">{r.number}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#9CA3AF] mb-0.5">ID Check</p>
                  <CheckBadge status={r.idCheck} />
                </div>
                <div>
                  <p className="text-[11px] text-[#9CA3AF] mb-0.5">Background Check</p>
                  <CheckBadge status={r.bgCheck} />
                </div>
              </div>
            </div>
          ))}

          {shown.length === 0 && (
            <div className="rounded-2xl p-12 text-center" style={{ background: "white" }}>
              <p className="text-[14px] text-[#9CA3AF]">No reviews match this filter.</p>
            </div>
          )}
        </div>

        {/* Confirm dialog */}
        {confirmAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.35)" }}>
            <div className="rounded-2xl p-6 w-[360px]" style={{ background: "white", boxShadow: "0 8px 40px rgba(0,0,0,0.18)" }}>
              <p className="text-[15px] font-semibold text-[#1C1917] mb-1">
                {confirmAction.action === "approved" ? "Approve this provider?" : "Reject this provider?"}
              </p>
              <p className="text-[13px] text-[#9CA3AF] mb-5">This action will be recorded in the audit log.</p>
              <div className="flex gap-2 justify-end">
                <button onClick={() => setConfirmAction(null)}
                  className="text-[13px] px-4 py-2 rounded-full"
                  style={{ border: "1px solid #E0DDD8", color: "#6B6661" }}>
                  Cancel
                </button>
                <button
                  onClick={() => act(confirmAction.id, confirmAction.action)}
                  className="text-[13px] font-medium px-4 py-2 rounded-full text-white"
                  style={{ background: confirmAction.action === "approved" ? "#2A7D4F" : "#A0362A" }}>
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </AdminShell>
  );
}
