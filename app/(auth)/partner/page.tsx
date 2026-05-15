"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

const NLSGem = () => (
  <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
    <path d="M12 2L3 8.5l9 13 9-13L12 2z" fill="#5A6070" opacity="0.12"/>
    <path d="M12 2L3 8.5h18L12 2z" fill="#5A6070"/>
    <path d="M3 8.5L12 21.5V8.5H3z" fill="#5A6070" opacity="0.55"/>
    <path d="M21 8.5L12 21.5V8.5h9z" fill="#5A6070" opacity="0.38"/>
  </svg>
);

export default function PartnerPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName,  setLastName]  = useState("");
  const [avatar,    setAvatar]    = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const canContinue = firstName.trim() && lastName.trim();

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatar(URL.createObjectURL(file));
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: "#F0EDE8" }}
    >
      <div
        className="w-full max-w-[420px] flex flex-col items-center text-center py-14 px-10"
        style={{
          background: "#F5F2ED",
          borderRadius: 24,
          boxShadow: "0 2px 20px rgba(0,0,0,0.07)",
        }}
      >
        {/* Gem */}
        <div className="mb-5">
          <NLSGem />
        </div>

        {/* Heading */}
        <h2 className="text-[20px] font-medium mb-1.5" style={{ color: "#1C1917" }}>
          Lets start your partner application
        </h2>
        <p className="text-[13px] mb-7" style={{ color: "#6B6661" }}>
          What should we call you?
        </p>

        {/* Avatar upload */}
        <div className="flex flex-col items-center mb-6">
          <button
            onClick={() => fileRef.current?.click()}
            className="w-16 h-16 rounded-full overflow-hidden mb-2 transition-opacity hover:opacity-85 active:scale-95"
            style={{ background: avatar ? "transparent" : "#DDD5C4", flexShrink: 0 }}
          >
            {avatar ? (
              <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              /* Empty circle — matches the screenshot exactly (no icon inside, just the tan circle) */
              <span />
            )}
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="text-[13px] transition-colors"
            style={{ color: "#6B6661" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#1C1917")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "#6B6661")}
          >
            Upload avatar
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />
        </div>

        {/* Name fields */}
        <div className="w-full space-y-2.5 mb-5">
          <div
            className="w-full rounded-[14px] transition-all"
            style={{ background: "white", border: "1.5px solid transparent", minHeight: 52 }}
            onFocus={() => {}}
          >
            <input
              className="w-full px-4 py-3.5 text-[14px] bg-transparent outline-none rounded-[14px]"
              style={{ color: "#1C1917" }}
              placeholder="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
          </div>
          <div
            className="w-full rounded-[14px] transition-all"
            style={{ background: "white", border: "1.5px solid transparent", minHeight: 52 }}
          >
            <input
              className="w-full px-4 py-3.5 text-[14px] bg-transparent outline-none rounded-[14px]"
              style={{ color: "#1C1917" }}
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && canContinue && router.push("/provider/dashboard")}
            />
          </div>
        </div>

        {/* Continue */}
        <button
          disabled={!canContinue}
          onClick={() => canContinue && router.push("/provider/dashboard")}
          className="w-full py-3 rounded-[14px] text-[14px] font-medium text-white transition-all"
          style={{
            background: canContinue ? "#A0362A" : "#C4897A",
            opacity:    canContinue ? 1 : 0.65,
            cursor:     canContinue ? "pointer" : "not-allowed",
          }}
          onMouseEnter={(e) => { if (canContinue) e.currentTarget.style.background = "#8C2E24"; }}
          onMouseLeave={(e) => { if (canContinue) e.currentTarget.style.background = "#A0362A"; }}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
