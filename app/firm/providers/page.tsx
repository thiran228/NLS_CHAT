"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import FirmShell from "@/modules/firm/shell/FirmShell";
import { useAuthStore } from "@/lib/stores";
import { providersApi } from "@/lib/api";

export default function FirmProvidersPage() {
  const router = useRouter();
  const { token } = useAuthStore();
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    providersApi.list()
      .then(setProviders)
      .catch(() => setProviders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <FirmShell>
      <div className="px-8 py-7">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold text-[#1C1917]">Providers</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">Manage providers registered under your firm</p>
          </div>
          <button onClick={() => router.push("/provider/signup")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-[14px] text-[13px] font-medium text-white transition-all"
            style={{ background: "#2A7D4F" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#1E6040")}
            onMouseLeave={e => (e.currentTarget.style.background = "#2A7D4F")}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Register Provider
          </button>
        </div>

        {/* Table */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
          {/* Column headers */}
          <div className="grid grid-cols-5 px-6 py-3" style={{ borderBottom: "1px solid #F0EDE8", background: "#FAFAF9" }}>
            {["Name", "Title", "Specialties", "Status", "Rating"].map(h => (
              <p key={h} className="text-[11px] font-semibold tracking-wide uppercase" style={{ color: "#9CA3AF" }}>{h}</p>
            ))}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-5 h-5 rounded-full border-2 animate-spin" style={{ borderColor: "#2A7D4F", borderTopColor: "transparent" }} />
            </div>
          ) : providers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "#F0EDE8" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
              </div>
              <p className="text-[14px] font-medium text-[#1C1917]">No providers yet</p>
              <p className="text-[13px] text-[#9CA3AF]">Register your first provider to get started</p>
              <button onClick={() => router.push("/provider/signup")}
                className="mt-2 px-5 py-2.5 rounded-[14px] text-[13px] font-medium text-white"
                style={{ background: "#2A7D4F" }}>
                Register Provider
              </button>
            </div>
          ) : (
            providers.map((p, i) => (
              <div key={p.id} className="grid grid-cols-5 px-6 py-4 items-center"
                style={{ borderBottom: i < providers.length - 1 ? "1px solid #F5F2ED" : "none" }}>
                <div>
                  <p className="text-[13px] font-semibold text-[#1C1917]">{p.full_name}</p>
                  <p className="text-[11px] text-[#9CA3AF]">{p.slug}</p>
                </div>
                <p className="text-[13px] text-[#6B6661]">{p.title ?? "—"}</p>
                <p className="text-[12px] text-[#6B6661] truncate">
                  {p.specialties?.slice(0, 2).join(", ") || "—"}
                </p>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full w-fit"
                  style={{
                    background: p.account_status === "verified" ? "#E4F0EA" : p.account_status === "onboarding" ? "#FEF3CD" : "#F0EDE8",
                    color:      p.account_status === "verified" ? "#2A7D4F" : p.account_status === "onboarding" ? "#92660A" : "#6B6661",
                  }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{
                    background: p.account_status === "verified" ? "#2A7D4F" : p.account_status === "onboarding" ? "#F59E0B" : "#9CA3AF"
                  }} />
                  {p.account_status ?? "—"}
                </span>
                <p className="text-[13px] text-[#6B6661]">
                  {p.rating_avg ? `⭐ ${p.rating_avg.toFixed(1)}` : "—"}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </FirmShell>
  );
}
