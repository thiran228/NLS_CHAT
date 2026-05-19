"use client";

import FirmShell from "@/modules/firm/shell/FirmShell";
import { useAuthStore } from "@/lib/stores";

export default function FirmAccountPage() {
  const { user } = useAuthStore();
  return (
    <FirmShell>
      <div className="px-8 py-7 max-w-[600px] mx-auto">
        <h1 className="text-[22px] font-semibold text-[#1C1917] mb-6">My Account</h1>
        <div className="rounded-2xl p-6" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full flex items-center justify-center text-white text-[18px] font-bold" style={{ background: "#2A7D4F" }}>
              {user?.name?.[0] ?? "F"}
            </div>
            <div>
              <p className="text-[18px] font-semibold text-[#1C1917]">{user?.name}</p>
              <p className="text-[13px] text-[#9CA3AF] capitalize">{user?.firmRole?.replace(/_/g, " ") ?? "Firm Admin"} · {user?.firmName}</p>
            </div>
          </div>
          {[
            { label: "Name",      value: user?.name ?? "Jane Hartley"                },
            { label: "Role",      value: user?.firmRole?.replace(/_/g, " ") ?? "Managing Partner" },
            { label: "Firm",      value: user?.firmName ?? "Hartley & Associates"    },
            { label: "Portal",    value: "Firm Admin"                                },
          ].map(r => (
            <div key={r.label} className="flex justify-between py-3" style={{ borderBottom: "1px solid #F5F2ED" }}>
              <span className="text-[12px] text-[#9CA3AF]">{r.label}</span>
              <span className="text-[13px] font-medium text-[#1C1917]">{r.value}</span>
            </div>
          ))}
        </div>
      </div>
    </FirmShell>
  );
}
