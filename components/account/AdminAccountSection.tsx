"use client";

import { useState, useRef } from "react";
import { useAuthStore } from "@/lib/stores";

/* ── Icons ── */
const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const XIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const CheckIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const KeyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
  </svg>
);
const ShieldIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const ClockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const BellIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>
  </svg>
);

const Spinner = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" style={{ animation: "spin 0.8s linear infinite" }}>
    <circle cx="16" cy="16" r="12" stroke="#9CA3AF" strokeWidth="2.5" strokeDasharray="56" strokeDashoffset="20" strokeLinecap="round"/>
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </svg>
);

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[12px] text-[#9CA3AF] mb-0.5">{label}</p>
      <p className="text-[15px] text-[#1C1917] font-medium">{value}</p>
    </div>
  );
}

function SectionCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div
      className="w-full rounded-2xl overflow-hidden mb-4"
      style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}
    >
      <div className="px-6 pt-5 pb-4" style={{ borderBottom: "1px solid #F0EDE8" }}>
        <p className="text-[14px] font-semibold text-[#1C1917]">{title}</p>
        {subtitle && <p className="text-[12px] text-[#9CA3AF] mt-0.5">{subtitle}</p>}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

/* ── Permission toggle ── */
function PermissionToggle({ label, description, enabled, onChange }: {
  label: string; description: string; enabled: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3" style={{ borderBottom: "1px solid #F5F2ED" }}>
      <div className="flex-1 mr-4">
        <p className="text-[13px] font-medium text-[#1C1917]">{label}</p>
        <p className="text-[12px] text-[#9CA3AF]">{description}</p>
      </div>
      <button
        onClick={() => onChange(!enabled)}
        className="flex-shrink-0 w-10 h-5 rounded-full relative transition-colors duration-200"
        style={{ background: enabled ? "#1C1917" : "#E0DDD8" }}
      >
        <span
          className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200"
          style={{ transform: enabled ? "translateX(20px)" : "translateX(0)" }}
        />
      </button>
    </div>
  );
}

/* ── Audit log row ── */
function AuditRow({ action, resource, actor, time }: {
  action: string; resource: string; actor: string; time: string;
}) {
  const isDestructive = action.includes("delete") || action.includes("suspend") || action.includes("reject");
  return (
    <div className="flex items-start gap-3 py-3" style={{ borderBottom: "1px solid #F5F2ED" }}>
      <div
        className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ background: isDestructive ? "#FEE2E2" : "#F0EDE8" }}
      >
        <ClockIcon />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[12px] text-[#1C1917] leading-snug">
          <span className="font-medium">{actor}</span> · {action}
        </p>
        <p className="text-[11px] text-[#9CA3AF] truncate">{resource}</p>
      </div>
      <p className="text-[11px] text-[#B0AAA5] flex-shrink-0">{time}</p>
    </div>
  );
}

export default function AdminAccountSection() {
  const { user } = useAuthStore();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl ?? null);
  const [firstName, setFirstName] = useState("Admin");
  const [lastName, setLastName] = useState("User");
  const [email, setEmail] = useState("admin@nlschat.com");

  // Permissions state
  const [canVerifyProviders, setCanVerifyProviders] = useState(true);
  const [canOverrideCases, setCanOverrideCases] = useState(true);
  const [canManageBilling, setCanManageBilling] = useState(false);
  const [canViewAuditLogs, setCanViewAuditLogs] = useState(true);
  const [alertsEnabled, setAlertsEnabled] = useState(true);

  const fileRef = useRef<HTMLInputElement>(null);
  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
  const fullName = `${firstName} ${lastName}`.trim();

  function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUrl(URL.createObjectURL(file));
  }

  async function handleSave() {
    setIsSaving(true);
    await new Promise(res => setTimeout(res, 1800));
    setIsSaving(false);
    setIsEditing(false);
  }

  function handleCancel() {
    setFirstName("Admin"); setLastName("User"); setEmail("admin@nlschat.com");
    setIsEditing(false);
  }

  const inputFocusStyle = (e: React.FocusEvent<HTMLInputElement>) => (e.currentTarget.style.borderColor = "#1C1917");
  const inputBlurStyle = (e: React.FocusEvent<HTMLInputElement>) => (e.currentTarget.style.borderColor = "#E0DDD8");

  return (
    <div className="w-full max-w-[700px] mx-auto">

      {/* ── Admin profile card ── */}
      <div
        className="w-full rounded-2xl overflow-hidden mb-4"
        style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}
      >
        <div
          className="flex items-start justify-between px-6 pt-5 pb-4"
          style={{ borderBottom: "1px solid #F0EDE8" }}
        >
          <div>
            <p className="text-[14px] font-semibold text-[#1C1917]">Admin Account</p>
            <p className="text-[12px] text-[#9CA3AF] mt-0.5">Internal use only — not visible to users or providers</p>
          </div>

          {/* Role badge */}
          <div className="flex items-center gap-2 flex-shrink-0 ml-4">
            <span
              className="flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full"
              style={{ background: "#1C1917", color: "white" }}
            >
              <ShieldIcon /> Super Admin
            </span>
          </div>
        </div>

        <div className="px-6 py-5 transition-opacity duration-300 relative" style={{ opacity: isSaving ? 0.45 : 1 }}>
          {isSaving && (
            <div className="absolute inset-0 flex items-center justify-center z-10"><Spinner /></div>
          )}

          {/* Avatar + name row */}
          <div className="flex items-center gap-5 mb-6">
            <div
              className="w-[80px] h-[80px] rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden"
              style={{ background: avatarUrl ? "transparent" : "#1C1917" }}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover"/>
              ) : (
                <span className="text-white text-[26px] font-bold">{initials}</span>
              )}
            </div>

            {!isEditing ? (
              <div>
                <p className="text-[24px] font-semibold text-[#1C1917] leading-tight">{fullName}</p>
                <p className="text-[14px] text-[#6B6661] mt-0.5">{email}</p>
                <p className="text-[12px] text-[#9CA3AF] mt-0.5">Last login: Today at 9:14 AM</p>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="text-[13px] text-[#6B6661] px-3.5 py-1.5 rounded-full transition-colors hover:bg-[#F5F2ED]"
                  style={{ background: "#F5F2ED", border: "1px solid #E0DDD8" }}
                >
                  Upload
                </button>
                {avatarUrl && (
                  <button
                    onClick={() => setAvatarUrl(null)}
                    className="text-[13px] text-[#6B6661] px-3.5 py-1.5 rounded-full transition-colors hover:bg-[#F5F2ED]"
                    style={{ background: "#F5F2ED", border: "1px solid #E0DDD8" }}
                  >
                    Remove
                  </button>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload}/>
              </div>
            )}
          </div>

          {/* Action row */}
          <div className="flex items-center gap-2 mb-5">
            {!isEditing && !isSaving && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1.5 text-[13px] text-[#6B6661] px-3 py-1.5 rounded-full transition-colors hover:bg-[#F5F2ED]"
                style={{ border: "1px solid #E0DDD8" }}
              >
                <EditIcon /> Edit
              </button>
            )}
            {isEditing && !isSaving && (
              <>
                <button
                  onClick={handleCancel}
                  className="flex items-center gap-1.5 text-[13px] text-[#6B6661] px-3 py-1.5 rounded-full transition-colors hover:bg-[#F5F2ED]"
                  style={{ border: "1px solid #E0DDD8" }}
                >
                  <XIcon /> Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-1.5 text-[13px] font-medium text-white px-4 py-1.5 rounded-full transition-colors"
                  style={{ background: "#1C1917" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#2C2A28")}
                  onMouseLeave={e => (e.currentTarget.style.background = "#1C1917")}
                >
                  <CheckIcon /> Save
                </button>
              </>
            )}
            <button
              className="flex items-center gap-1.5 text-[13px] text-[#6B6661] px-3 py-1.5 rounded-full transition-colors hover:bg-[#F5F2ED]"
              style={{ border: "1px solid #E0DDD8" }}
            >
              <KeyIcon /> Change Password
            </button>
          </div>

          {/* Fields */}
          {!isEditing ? (
            <div className="grid grid-cols-2 gap-6 pt-2" style={{ borderTop: "1px solid #F0EDE8" }}>
              <Field label="Full name" value={fullName} />
              <Field label="E-mail" value={email} />
            </div>
          ) : (
            <div className="space-y-4 pt-2" style={{ borderTop: "1px solid #F0EDE8" }}>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-[12px] text-[#9CA3AF] mb-1">First name</p>
                  <input
                    className="w-full text-[15px] text-[#1C1917] font-medium bg-transparent outline-none border-b-2 pb-1"
                    style={{ borderColor: "#E0DDD8" }}
                    value={firstName} onChange={e => setFirstName(e.target.value)}
                    onFocus={inputFocusStyle} onBlur={inputBlurStyle}
                  />
                </div>
                <div>
                  <p className="text-[12px] text-[#9CA3AF] mb-1">Last name</p>
                  <input
                    className="w-full text-[15px] text-[#1C1917] font-medium bg-transparent outline-none border-b-2 pb-1"
                    style={{ borderColor: "#E0DDD8" }}
                    value={lastName} onChange={e => setLastName(e.target.value)}
                    onFocus={inputFocusStyle} onBlur={inputBlurStyle}
                  />
                </div>
              </div>
              <div>
                <p className="text-[12px] text-[#9CA3AF] mb-1">E-mail</p>
                <input
                  type="email"
                  className="w-full text-[15px] text-[#1C1917] font-medium bg-transparent outline-none border-b-2 pb-1"
                  style={{ borderColor: "#E0DDD8" }}
                  value={email} onChange={e => setEmail(e.target.value)}
                  onFocus={inputFocusStyle} onBlur={inputBlurStyle}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Permissions ── */}
      <SectionCard title="Permissions" subtitle="Controls what this admin account can do on the platform">
        <div style={{ marginTop: -8 }}>
          <PermissionToggle
            label="Verify Providers" description="Approve or reject provider verification submissions"
            enabled={canVerifyProviders} onChange={setCanVerifyProviders}
          />
          <PermissionToggle
            label="Override Case Routing" description="Manually reassign or override AI case routing decisions"
            enabled={canOverrideCases} onChange={setCanOverrideCases}
          />
          <PermissionToggle
            label="Manage Billing" description="Access Stripe dashboard, issue refunds, modify subscriptions"
            enabled={canManageBilling} onChange={setCanManageBilling}
          />
          <PermissionToggle
            label="View Audit Logs" description="Access full platform audit trail and actor history"
            enabled={canViewAuditLogs} onChange={setCanViewAuditLogs}
          />
        </div>
      </SectionCard>

      {/* ── Notifications ── */}
      <SectionCard title="Admin Alerts">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BellIcon />
            <div>
              <p className="text-[13px] font-medium text-[#1C1917]">Platform alert emails</p>
              <p className="text-[12px] text-[#9CA3AF]">Receive emails for critical platform events, flags, and failures</p>
            </div>
          </div>
          <button
            onClick={() => setAlertsEnabled(v => !v)}
            className="flex-shrink-0 w-10 h-5 rounded-full relative transition-colors duration-200"
            style={{ background: alertsEnabled ? "#1C1917" : "#E0DDD8" }}
          >
            <span
              className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200"
              style={{ transform: alertsEnabled ? "translateX(20px)" : "translateX(0)" }}
            />
          </button>
        </div>
      </SectionCard>

      {/* ── Audit log ── */}
      <SectionCard title="Recent Activity" subtitle="Your last 5 actions on this account">
        <div style={{ marginTop: -8 }}>
          <AuditRow action="verified provider" resource="Sarah Chen — Medical License CA-44291" actor="You" time="2h ago" />
          <AuditRow action="overrode case routing" resource="Case #4821 — DUI Defense, Florida" actor="You" time="5h ago" />
          <AuditRow action="suspended provider" resource="John Doe — account suspended" actor="You" time="Yesterday" />
          <AuditRow action="approved provider" resource="Maria Lopez — Bar License TX-99201" actor="You" time="2d ago" />
          <AuditRow action="rejected verification" resource="Anonymous Provider — ID check failed" actor="You" time="3d ago" />
        </div>
        <button
          className="mt-4 text-[12px] text-[#9CA3AF] hover:text-[#1C1917] transition-colors"
        >
          View full audit log →
        </button>
      </SectionCard>

    </div>
  );
}
