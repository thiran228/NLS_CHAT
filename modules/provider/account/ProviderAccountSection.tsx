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
const ShieldCheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <polyline points="9 12 11 14 15 10"/>
  </svg>
);
const StarIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);
const PlusIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const GlobeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
    <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/>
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

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      className="w-full rounded-2xl overflow-hidden mb-4"
      style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}
    >
      <div className="px-6 pt-5 pb-4" style={{ borderBottom: "1px solid #F0EDE8" }}>
        <p className="text-[14px] font-semibold text-[#1C1917]">{title}</p>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

/* ── Badge pill ── */
function BadgePill({ label, verified }: { label: string; verified: boolean }) {
  return (
    <div
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium"
      style={{
        background: verified ? "#E4F0EA" : "#F5F2ED",
        color: verified ? "#2A7D4F" : "#9CA3AF",
        border: `1px solid ${verified ? "#B4D9C4" : "#E0DDD8"}`,
      }}
    >
      <ShieldCheckIcon />
      {label}
    </div>
  );
}

/* ── Credential row ── */
function CredentialRow({ type, number, jurisdiction, verified }: {
  type: string; number: string; jurisdiction: string; verified: boolean;
}) {
  return (
    <div
      className="flex items-center justify-between py-3"
      style={{ borderBottom: "1px solid #F5F2ED" }}
    >
      <div>
        <p className="text-[13px] font-medium text-[#1C1917]">{type}</p>
        <p className="text-[12px] text-[#9CA3AF]">{number} · {jurisdiction}</p>
      </div>
      <span
        className="text-[11px] font-medium px-2.5 py-1 rounded-full"
        style={{
          background: verified ? "#E4F0EA" : "#FEF3CD",
          color: verified ? "#2A7D4F" : "#92660A",
        }}
      >
        {verified ? "Verified" : "Pending"}
      </span>
    </div>
  );
}

/* ── Integration row ── */
function IntegrationRow({ name, status, lastSync }: { name: string; status: string; lastSync: string }) {
  const connected = status === "connected";
  return (
    <div
      className="flex items-center justify-between py-3"
      style={{ borderBottom: "1px solid #F5F2ED" }}
    >
      <div>
        <p className="text-[13px] font-medium text-[#1C1917] capitalize">{name}</p>
        <p className="text-[12px] text-[#9CA3AF]">Last sync: {lastSync}</p>
      </div>
      <button
        className="text-[12px] font-medium px-3 py-1.5 rounded-full transition-colors"
        style={{
          background: connected ? "#E4F0EA" : "#F5F2ED",
          color: connected ? "#2A7D4F" : "#6B6661",
          border: `1px solid ${connected ? "#B4D9C4" : "#E0DDD8"}`,
        }}
      >
        {connected ? "Connected" : "Connect"}
      </button>
    </div>
  );
}

export default function ProviderAccountSection() {
  const { user } = useAuthStore();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl ?? null);
  const [firstName, setFirstName] = useState("Steven");
  const [lastName, setLastName] = useState("Marshall");
  const [email, setEmail] = useState("s.marshall@legalfirm.com");
  const [title, setTitle] = useState("Family Law Attorney");
  const [firm, setFirm] = useState("Marshall & Associates");
  const [bio, setBio] = useState("Board-certified family law attorney with 12 years of experience in complex custody, divorce, and immigration cases across California and New York.");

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
    setFirstName("Steven"); setLastName("Marshall");
    setEmail("s.marshall@legalfirm.com");
    setTitle("Family Law Attorney"); setFirm("Marshall & Associates");
    setBio("Board-certified family law attorney with 12 years of experience in complex custody, divorce, and immigration cases across California and New York.");
    setIsEditing(false);
  }

  const inputStyle = {
    borderColor: "#E0DDD8",
    width: "100%",
    background: "transparent",
    outline: "none",
    borderBottom: "2px solid #E0DDD8",
    paddingBottom: 4,
    fontSize: 15,
    color: "#1C1917",
    fontWeight: 500,
  };

  return (
    <div className="w-full max-w-[700px] mx-auto">

      {/* ── Profile card ── */}
      <div
        className="w-full rounded-2xl overflow-hidden mb-4"
        style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}
      >
        <div
          className="flex items-start justify-between px-6 pt-5 pb-4"
          style={{ borderBottom: "1px solid #F0EDE8" }}
        >
          <div>
            <p className="text-[14px] font-semibold text-[#1C1917]">Provider Profile</p>
            <p className="text-[12px] text-[#9CA3AF] mt-0.5">Visible to clients who are matched with you</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 ml-4">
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
                  className="flex items-center gap-1.5 text-[13px] font-medium text-white px-4 py-1.5 rounded-full"
                  style={{ background: "#2A7D4F" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#1E6040")}
                  onMouseLeave={e => (e.currentTarget.style.background = "#2A7D4F")}
                >
                  <CheckIcon /> Save
                </button>
              </>
            )}
            {isSaving && (
              <>
                <button disabled className="flex items-center gap-1.5 text-[13px] text-[#C0BCB8] px-3 py-1.5 rounded-full" style={{ border: "1px solid #E8E4DF" }}>
                  <XIcon /> Cancel
                </button>
                <button disabled className="flex items-center gap-1.5 text-[13px] font-medium text-white px-4 py-1.5 rounded-full" style={{ background: "#8FC9AB" }}>
                  <CheckIcon /> Save
                </button>
              </>
            )}
          </div>
        </div>

        <div className="px-6 py-5 transition-opacity duration-300 relative" style={{ opacity: isSaving ? 0.45 : 1 }}>
          {isSaving && (
            <div className="absolute inset-0 flex items-center justify-center z-10"><Spinner /></div>
          )}

          {/* Avatar + rating row */}
          <div className="flex items-center gap-5 mb-6">
            <div
              className="w-[80px] h-[80px] rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden"
              style={{ background: avatarUrl ? "transparent" : "#2A7D4F" }}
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
                <p className="text-[14px] text-[#6B6661] mt-0.5">{title}</p>
                <p className="text-[13px] text-[#9CA3AF]">{firm}</p>
                <div className="flex items-center gap-1 mt-1.5">
                  {[1,2,3,4,5].map(i => (
                    <span key={i} style={{ color: i <= 4 ? "#F59E0B" : "#E0DDD8" }}><StarIcon /></span>
                  ))}
                  <span className="text-[12px] text-[#9CA3AF] ml-1">4.8 · 24 reviews</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fileRef.current?.click()}
                  className="text-[13px] text-[#6B6661] px-3.5 py-1.5 rounded-full transition-colors hover:bg-[#F5F2ED]"
                  style={{ background: "#F5F2ED", border: "1px solid #E0DDD8" }}
                >
                  Upload Photo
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

          {/* Fields */}
          {!isEditing ? (
            <div className="space-y-4 pt-2" style={{ borderTop: "1px solid #F0EDE8" }}>
              <div className="grid grid-cols-2 gap-6">
                <Field label="Full name" value={fullName} />
                <Field label="E-mail" value={email} />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <Field label="Title" value={title} />
                <Field label="Firm" value={firm} />
              </div>
              <div>
                <p className="text-[12px] text-[#9CA3AF] mb-0.5">Bio</p>
                <p className="text-[14px] text-[#1C1917] leading-relaxed">{bio}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 pt-2" style={{ borderTop: "1px solid #F0EDE8" }}>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-[12px] text-[#9CA3AF] mb-1">First name</p>
                  <input style={inputStyle} value={firstName} onChange={e => setFirstName(e.target.value)}
                    onFocus={e => (e.currentTarget.style.borderColor = "#2A7D4F")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#E0DDD8")}
                  />
                </div>
                <div>
                  <p className="text-[12px] text-[#9CA3AF] mb-1">Last name</p>
                  <input style={inputStyle} value={lastName} onChange={e => setLastName(e.target.value)}
                    onFocus={e => (e.currentTarget.style.borderColor = "#2A7D4F")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#E0DDD8")}
                  />
                </div>
              </div>
              <div>
                <p className="text-[12px] text-[#9CA3AF] mb-1">E-mail</p>
                <input type="email" style={inputStyle} value={email} onChange={e => setEmail(e.target.value)}
                  onFocus={e => (e.currentTarget.style.borderColor = "#2A7D4F")}
                  onBlur={e => (e.currentTarget.style.borderColor = "#E0DDD8")}
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-[12px] text-[#9CA3AF] mb-1">Title</p>
                  <input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)}
                    onFocus={e => (e.currentTarget.style.borderColor = "#2A7D4F")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#E0DDD8")}
                  />
                </div>
                <div>
                  <p className="text-[12px] text-[#9CA3AF] mb-1">Firm</p>
                  <input style={inputStyle} value={firm} onChange={e => setFirm(e.target.value)}
                    onFocus={e => (e.currentTarget.style.borderColor = "#2A7D4F")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#E0DDD8")}
                  />
                </div>
              </div>
              <div>
                <p className="text-[12px] text-[#9CA3AF] mb-1">Bio</p>
                <textarea
                  rows={3}
                  className="nls-textarea w-full text-[14px] text-[#1C1917] leading-relaxed border-b-2 bg-transparent pb-1 transition-colors"
                  style={{ borderColor: "#E0DDD8" }}
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  onFocus={e => (e.currentTarget.style.borderColor = "#2A7D4F")}
                  onBlur={e => (e.currentTarget.style.borderColor = "#E0DDD8")}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Verification badges ── */}
      <SectionCard title="Verification & Badges">
        <div className="flex flex-wrap gap-2 mb-4">
          <BadgePill label="Identity Verified" verified={true} />
          <BadgePill label="Bar Verified" verified={true} />
          <BadgePill label="Background Check" verified={false} />
        </div>
        <p className="text-[12px] text-[#9CA3AF]">
          Background check is pending. You'll receive an email once it completes.
        </p>
      </SectionCard>

      {/* ── Credentials ── */}
      <SectionCard title="Credentials">
        <div style={{ marginTop: -8 }}>
          <CredentialRow type="Bar License" number="CA-847291" jurisdiction="California" verified={true} />
          <CredentialRow type="Bar License" number="NY-562031" jurisdiction="New York" verified={false} />
        </div>
        <button
          className="mt-3 flex items-center gap-1.5 text-[13px] px-3.5 py-2 rounded-full transition-colors"
          style={{ background: "#F5F2ED", border: "1px solid #E0DDD8", color: "#6B6661" }}
          onMouseEnter={e => (e.currentTarget.style.background = "#EDEAD6")}
          onMouseLeave={e => (e.currentTarget.style.background = "#F5F2ED")}
        >
          <PlusIcon /> Add Credential
        </button>
      </SectionCard>

      {/* ── Integrations ── */}
      <SectionCard title="Integrations">
        <div style={{ marginTop: -8 }}>
          <IntegrationRow name="Clio" status="connected" lastSync="2 hours ago" />
          <IntegrationRow name="MyCase" status="disconnected" lastSync="Never" />
          <IntegrationRow name="NetDocuments" status="disconnected" lastSync="Never" />
        </div>
      </SectionCard>

      {/* ── Public page link ── */}
      <SectionCard title="Public Provider Page">
        <div className="flex items-center gap-3">
          <div
            className="flex-1 rounded-xl px-4 py-3 text-[13px] text-[#6B6661] font-mono"
            style={{ background: "#F5F2ED", border: "1px solid #E0DDD8" }}
          >
            nlschat.com/p/steven-marshall
          </div>
          <a
            href="/p/steven-marshall"
            className="flex items-center gap-1.5 text-[13px] font-medium px-4 py-3 rounded-xl transition-colors flex-shrink-0"
            style={{ background: "#2A7D4F", color: "white" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#1E6040")}
            onMouseLeave={e => (e.currentTarget.style.background = "#2A7D4F")}
          >
            <GlobeIcon /> View Page
          </a>
        </div>
      </SectionCard>

    </div>
  );
}
