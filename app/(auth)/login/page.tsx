"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const NLSIcon = () => (
  <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
    <path d="M12 3L4 8v8l8 5 8-5V8L12 3z" fill="#1C1917" opacity="0.12"/>
    <path d="M12 3L4 8l8 5 8-5L12 3z" fill="#1C1917"/>
    <path d="M4 8v8l8 5V13L4 8z" fill="#1C1917" opacity="0.55"/>
    <path d="M20 8v8l-8 5V13l8-5z" fill="#1C1917" opacity="0.38"/>
  </svg>
);

const CameraIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9A8870" strokeWidth="1.5">
    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
);

export default function PartnerSignupPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const canContinue = firstName.trim() && lastName.trim();

  return (
    <div className="min-h-screen flex flex-col bg-[#F0EDE8]">
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div
          className="w-full max-w-sm text-center"
          style={{
            background: "#F5F2ED",
            borderRadius: "24px",
            padding: "clamp(24px, 6vw, 44px) clamp(20px, 5vw, 44px)",
            boxShadow: "0 2px 16px rgba(0,0,0,0.07)",
          }}
        >
          <div className="flex justify-center mb-5">
            <NLSIcon />
          </div>

          <h2 className="text-xl font-medium text-[#1C1917] mb-1.5">
            Lets start your partner application
          </h2>
          <p className="text-sm text-[#6B6661] mb-6">What should we call you?</p>

          {/* Avatar */}
          <div className="flex flex-col items-center mb-6">
            <div
              className="w-16 h-16 rounded-full bg-[#DDD5C4] flex items-center justify-center cursor-pointer mb-1.5"
              onClick={() => {}}
            >
              <CameraIcon />
            </div>
            <span className="text-xs text-[#6B6661] cursor-pointer">Upload avatar</span>
          </div>

          <div className="space-y-2.5">
            <input
              className="w-full rounded-[14px] border border-transparent bg-white px-4 py-3.5 text-sm text-[#1C1917] outline-none focus:border-gray-300 transition-colors placeholder:text-[#A09A95]"
              placeholder="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <input
              className="w-full rounded-[14px] border border-transparent bg-white px-4 py-3.5 text-sm text-[#1C1917] outline-none focus:border-gray-300 transition-colors placeholder:text-[#A09A95]"
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>

          <button
            disabled={!canContinue}
            className="mt-5 w-full py-3 rounded-[14px] text-sm font-medium text-white transition-colors"
            style={{
              background: canContinue ? "#A0362A" : "#C4897A",
              opacity: canContinue ? 1 : 0.65,
              cursor: canContinue ? "pointer" : "not-allowed",
            }}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
