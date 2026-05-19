"use client";

import { useState } from "react";
import BaseModal from "@/modules/auth/shared/BaseModal";

const NLSGem = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
    <path d="M12 2L3 8.5l9 13 9-13L12 2z" fill="#1C1917" opacity="0.12"/>
    <path d="M12 2L3 8.5h18L12 2z" fill="#1C1917"/>
    <path d="M3 8.5L12 21.5V8.5H3z" fill="#1C1917" opacity="0.55"/>
    <path d="M21 8.5L12 21.5V8.5h9z" fill="#1C1917" opacity="0.38"/>
  </svg>
);

const LockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <rect x="3" y="11" width="18" height="11" rx="2"/>
    <path d="M7 11V7a5 5 0 0110 0v4"/>
  </svg>
);

interface AdminSignInModalProps {
  onClose: () => void;
  onEmailContinue: (signal: string) => void;
}

export default function AdminSignInModal({ onClose, onEmailContinue }: AdminSignInModalProps) {
  const [email, setEmail] = useState("");
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  return (
    <BaseModal onClose={onClose} maxWidth="max-w-[400px]">
      {/* Header */}
      <div className="flex flex-col items-center text-center mb-6">
        <NLSGem />
        <h2 className="text-[20px] font-semibold text-[#1C1917] mt-3 mb-1">Admin Console</h2>
        <p className="text-[13px] text-[#6B6661] leading-snug">
          Restricted access — authorised personnel only
        </p>

        {/* Security badge */}
        <div className="flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-full"
          style={{ background: "#F0EDE8", border: "1px solid #E0DDD8" }}>
          <LockIcon />
          <span className="text-[11px] font-medium text-[#6B6661]">Secure admin login</span>
        </div>
      </div>

      {/* Email field */}
      <div className="mb-3">
        <p className="text-[12px] text-[#9CA3AF] mb-1.5">Admin email address</p>
        <div className="flex items-center rounded-[12px] bg-white transition-all"
          style={{ minHeight: 48, border: "1.5px solid transparent" }}
          onFocus={() => {}} >
          <input
            type="email"
            autoFocus
            className="flex-1 px-4 py-3 text-[14px] bg-transparent outline-none text-[#1C1917] placeholder:text-[#A09A95]"
            placeholder="admin@nlschat.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === "Enter" && isValid && onEmailContinue(email)}
            style={{ borderRadius: 12 }}
            onFocus={e => (e.currentTarget.parentElement!.style.borderColor = "#1C1917")}
            onBlur={e => (e.currentTarget.parentElement!.style.borderColor = "transparent")}
          />
        </div>
      </div>

      {/* Continue with email */}
      <button
        onClick={() => isValid && onEmailContinue(email)}
        className="w-full py-3 rounded-[12px] text-[14px] font-medium text-white transition-all mb-3"
        style={{ background: isValid ? "#1C1917" : "#9CA3AF", cursor: isValid ? "pointer" : "not-allowed" }}
        onMouseEnter={e => { if (isValid) e.currentTarget.style.background = "#2C2A28"; }}
        onMouseLeave={e => { if (isValid) e.currentTarget.style.background = "#1C1917"; }}
      >
        Continue with email
      </button>

      <div className="flex items-center gap-3 mb-3">
        <div className="flex-1 h-px bg-[#E8E4DF]"/>
        <span className="text-[12px] text-[#A09A95]">or</span>
        <div className="flex-1 h-px bg-[#E8E4DF]"/>
      </div>

      {/* Phone login */}
      <button
        onClick={() => onEmailContinue("__phone__")}
        className="w-full py-3 rounded-[12px] text-[14px] text-[#6B6661] bg-white border border-[#E8E4DF] hover:border-[#1C1917] hover:text-[#1C1917] transition-colors"
      >
        Continue with phone number
      </button>

      <p className="text-[11px] text-[#B0AAA5] text-center mt-4 leading-relaxed">
        Admin accounts are created by your system administrator.
        Contact <span className="text-[#1C1917] font-medium">support@nlschat.com</span> for access.
      </p>
    </BaseModal>
  );
}
