"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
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

const LogOutIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
    <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

/* ── Empty personal info illustration ── */
const PersonalInfoIllustration = () => (
  <svg width="90" height="90" viewBox="0 0 90 90" fill="none">
    {/* Blob background */}
    <path
      d="M45 8C30 8 15 18 15 32C15 40 20 46 20 55C20 68 30 80 45 80C60 80 70 68 70 55C70 46 75 40 75 32C75 18 60 8 45 8Z"
      fill="#E8E4F5"
    />
    {/* Document back */}
    <rect x="20" y="28" width="34" height="42" rx="4" fill="white" stroke="#C4B8E8" strokeWidth="1.2" transform="rotate(-5 20 28)"/>
    <line x1="28" y1="44" x2="46" y2="41" stroke="#C4B8E8" strokeWidth="1.2" strokeLinecap="round" transform="rotate(-5 28 44)"/>
    <line x1="28" y1="51" x2="46" y2="48" stroke="#C4B8E8" strokeWidth="1.2" strokeLinecap="round" transform="rotate(-5 28 51)"/>
    {/* Document front */}
    <rect x="28" y="30" width="34" height="42" rx="4" fill="white" stroke="#C4B8E8" strokeWidth="1.2"/>
    <line x1="36" y1="44" x2="54" y2="44" stroke="#C4B8E8" strokeWidth="1.2" strokeLinecap="round"/>
    <line x1="36" y1="51" x2="54" y2="51" stroke="#C4B8E8" strokeWidth="1.2" strokeLinecap="round"/>
    <line x1="36" y1="58" x2="48" y2="58" stroke="#C4B8E8" strokeWidth="1.2" strokeLinecap="round"/>
    {/* Small grid icon at bottom */}
    <rect x="33" y="62" width="4" height="4" rx="0.5" fill="#C4B8E8"/>
    <rect x="39" y="62" width="4" height="4" rx="0.5" fill="#C4B8E8"/>
    <rect x="45" y="62" width="4" height="4" rx="0.5" fill="#C4B8E8"/>
  </svg>
);

/* ── Spinner ── */
const Spinner = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none"
    style={{ animation: "spin 0.8s linear infinite" }}>
    <circle cx="16" cy="16" r="12" stroke="#9CA3AF" strokeWidth="2.5" strokeDasharray="56" strokeDashoffset="20" strokeLinecap="round"/>
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </svg>
);

/* ── Field row — label above, value below ── */
function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[12px] text-[#9CA3AF] mb-0.5">{label}</p>
      <p className="text-[15px] text-[#1C1917] font-medium">{value}</p>
    </div>
  );
}

/* ── Main component ── */
export default function AccountSection() {
  const router = useRouter();
  const { user, logoutAndClear } = useAuthStore();

  const [isEditing, setIsEditing]   = useState(false);
  const [isSaving,  setIsSaving]    = useState(false);
  const [avatarUrl, setAvatarUrl]   = useState<string | null>(user?.avatarUrl ?? null);
  const [firstName, setFirstName]   = useState(user?.name?.split(" ")[0] ?? "Daniel");
  const [lastName,  setLastName]    = useState(user?.name?.split(" ")[1] ?? "Thompson");
  const [email,     setEmail]       = useState(user?.email ?? "dthompson@gmail.com");

  const fileRef = useRef<HTMLInputElement>(null);

  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase();
  const fullName = `${firstName} ${lastName}`.trim();

  function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAvatarUrl(url);
  }

  function handleRemoveAvatar() {
    setAvatarUrl(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function handleEdit() {
    setIsEditing(true);
  }

  function handleCancel() {
    // Reset fields back to current user values
    setFirstName(user?.name?.split(" ")[0] ?? "Daniel");
    setLastName(user?.name?.split(" ")[1]  ?? "Thompson");
    setEmail(user?.email ?? "dthompson@gmail.com");
    setAvatarUrl(user?.avatarUrl ?? null);
    setIsEditing(false);
  }

  async function handleSave() {
    setIsSaving(true);
    // Simulated save — replace with real API call later
    await new Promise(res => setTimeout(res, 1800));
    setIsSaving(false);
    setIsEditing(false);
  }

  return (
    <div
      className="w-full max-w-[700px] mx-auto rounded-2xl overflow-hidden"
      style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}
    >
      {/* ── Header ── */}
      <div
        className="flex items-start justify-between px-6 pt-5 pb-4"
        style={{ borderBottom: "1px solid #F0EDE8" }}
      >
        <div>
          <p className="text-[14px] font-semibold text-[#1C1917]">Account details</p>
          <p className="text-[12px] text-[#9CA3AF] mt-0.5">
            Drag and drop hubs you want to see in your menu for quick access
          </p>
        </div>

        {/* Right side buttons — change based on mode */}
        <div className="flex items-center gap-2 flex-shrink-0 ml-4">
          {!isEditing && !isSaving && (
            <button
              onClick={handleEdit}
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
                style={{ background: "#A0362A" }}
                onMouseEnter={e => (e.currentTarget.style.background = "#8A2D22")}
                onMouseLeave={e => (e.currentTarget.style.background = "#A0362A")}
              >
                <CheckIcon /> Save
              </button>
            </>
          )}

          {/* Saving state — muted buttons */}
          {isSaving && (
            <>
              <button
                disabled
                className="flex items-center gap-1.5 text-[13px] text-[#C0BCB8] px-3 py-1.5 rounded-full"
                style={{ border: "1px solid #E8E4DF" }}
              >
                <XIcon /> Cancel
              </button>
              <button
                disabled
                className="flex items-center gap-1.5 text-[13px] font-medium text-white px-4 py-1.5 rounded-full"
                style={{ background: "#E8A89E" }}
              >
                <CheckIcon /> Save
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Body — fades when saving ── */}
      <div
        className="px-6 py-5 transition-opacity duration-300 relative"
        style={{ opacity: isSaving ? 0.45 : 1 }}
      >
        {/* Spinner overlay when saving */}
        {isSaving && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <Spinner />
          </div>
        )}

        {/* ── Avatar row ── */}
        <div className="flex items-center gap-5 mb-6">
          {/* Avatar circle */}
          <div
            className="w-[80px] h-[80px] rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden"
            style={{ background: avatarUrl ? "transparent" : "#A0362A" }}
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover"/>
            ) : (
              <span className="text-white text-[26px] font-bold">{initials}</span>
            )}
          </div>

          {/* View mode: name + email */}
          {!isEditing && (
            <div>
              <p className="text-[26px] font-semibold text-[#1C1917] leading-tight">{fullName}</p>
              <p className="text-[14px] text-[#6B6661] mt-1">{email}</p>
            </div>
          )}

          {/* Edit mode: Upload (+ Remove if avatar exists) */}
          {isEditing && (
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
                  onClick={handleRemoveAvatar}
                  className="text-[13px] text-[#6B6661] px-3.5 py-1.5 rounded-full transition-colors hover:bg-[#F5F2ED]"
                  style={{ background: "#F5F2ED", border: "1px solid #E0DDD8" }}
                >
                  Remove
                </button>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
            </div>
          )}
        </div>

        {/* ── Empty personal info card ── */}
        <div
          className="flex items-center gap-5 rounded-xl p-5 mb-6"
          style={{ border: "1px solid #E8E4DF", background: "#FAFAF8" }}
        >
          <div className="flex-shrink-0">
            <PersonalInfoIllustration />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[16px] font-medium text-[#1C1917] mb-2">
              This is currently empty
            </p>
            <p className="text-[13px] text-[#6B6661] leading-relaxed mb-4">
              Add personal information or allow NLS settings to collect and fill it in for you.
              This information will help the lawyer to better understand the essence of your case
              and will be requested every time you create a new request.
            </p>
            <button
              className="text-white text-[13px] font-medium px-5 py-2.5 rounded-full transition-colors"
              style={{ background: "#A0362A" }}
              onMouseEnter={e => (e.currentTarget.style.background = "#8A2D22")}
              onMouseLeave={e => (e.currentTarget.style.background = "#A0362A")}
            >
              Add Personal Information
            </button>
          </div>
        </div>

        {/* ── Fields ── */}
        {/* View mode: Full name + E-mail in 2-col */}
        {!isEditing && (
          <div className="grid grid-cols-2 gap-6 pt-2" style={{ borderTop: "1px solid #F0EDE8" }}>
            <Field label="Full name" value={fullName} />
            <Field label="E-mail"    value={email}    />
          </div>
        )}

        {/* Edit mode: First / Last / Email editable */}
        {isEditing && (
          <div className="space-y-4 pt-2" style={{ borderTop: "1px solid #F0EDE8" }}>
            <div className="grid grid-cols-2 gap-6">
              {/* First name */}
              <div>
                <p className="text-[12px] text-[#9CA3AF] mb-1">First name</p>
                <input
                  className="w-full text-[15px] text-[#1C1917] font-medium bg-transparent outline-none border-b-2 pb-1 transition-colors"
                  style={{ borderColor: "#E0DDD8" }}
                  value={firstName}
                  onChange={e => setFirstName(e.target.value)}
                  onFocus={e => (e.currentTarget.style.borderColor = "#A0362A")}
                  onBlur={e  => (e.currentTarget.style.borderColor = "#E0DDD8")}
                />
              </div>
              {/* Last name */}
              <div>
                <p className="text-[12px] text-[#9CA3AF] mb-1">Last name</p>
                <input
                  className="w-full text-[15px] text-[#1C1917] font-medium bg-transparent outline-none border-b-2 pb-1 transition-colors"
                  style={{ borderColor: "#E0DDD8" }}
                  value={lastName}
                  onChange={e => setLastName(e.target.value)}
                  onFocus={e => (e.currentTarget.style.borderColor = "#A0362A")}
                  onBlur={e  => (e.currentTarget.style.borderColor = "#E0DDD8")}
                />
              </div>
            </div>
            {/* Email */}
            <div>
              <p className="text-[12px] text-[#9CA3AF] mb-1">E-mail</p>
              <input
                type="email"
                className="w-full text-[15px] text-[#1C1917] font-medium bg-transparent outline-none border-b-2 pb-1 transition-colors"
                style={{ borderColor: "#E0DDD8" }}
                value={email}
                onChange={e => setEmail(e.target.value)}
                onFocus={e => (e.currentTarget.style.borderColor = "#A0362A")}
                onBlur={e  => (e.currentTarget.style.borderColor = "#E0DDD8")}
              />
            </div>
          </div>
        )}

        {/* ── Sign out ── */}
        <div className="mt-6 pt-4" style={{ borderTop: "1px solid #F0EDE8" }}>
          <button
            onClick={async () => { await logoutAndClear(); router.push("/user/dashboard"); }}
            className="flex items-center gap-2 text-[13px] px-4 py-2 rounded-full transition-colors"
            style={{ color: "#A0362A", border: "1px solid #F5C5BE", background: "#FEF2F2" }}
            onMouseEnter={e => (e.currentTarget.style.background = "#FDE8E4")}
            onMouseLeave={e => (e.currentTarget.style.background = "#FEF2F2")}
          >
            <LogOutIcon /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
