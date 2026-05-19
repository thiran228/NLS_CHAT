"use client";

import { useState } from "react";

const NLSMark = () => (
  <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
    <path d="M12 2L3 8.5l9 13 9-13L12 2z" fill="#1C1917" opacity="0.10"/>
    <path d="M12 2L3 8.5h18L12 2z" fill="#1C1917"/>
    <path d="M3 8.5L12 21.5V8.5H3z" fill="#1C1917" opacity="0.55"/>
    <path d="M21 8.5L12 21.5V8.5h9z" fill="#1C1917" opacity="0.38"/>
  </svg>
);

export default function EmailVerifyPage() {
  const [code, setCode] = useState("");
  const hasValue = code.length >= 4;

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6"
      style={{ background: "#F0EDE8" }}
    >
      <div
        className="w-full max-w-[380px] text-center px-6 py-10 sm:px-12 sm:py-14"
        style={{ background: "#F5F2ED", borderRadius: 24, boxShadow: "0 2px 16px rgba(0,0,0,0.07)" }}
      >
        <div className="flex justify-center mb-5">
          <NLSMark />
        </div>

        <h2 className="text-[20px] font-medium text-[#1C1917] mb-2">Check your Email</h2>
        <p className="text-[13px] text-[#6B6661] mb-7 leading-relaxed">
          We sent the code to danielthompson@gmail.com
        </p>

        {/* Code input — centred large digits */}
        <div
          className="rounded-[14px] border-[1.5px] border-transparent bg-white focus-within:border-gray-300 transition-colors mb-3"
          style={{ minHeight: 52 }}
        >
          <input
            type="tel"
            inputMode="numeric"
            maxLength={6}
            className="w-full px-4 py-3.5 text-center text-[20px] tracking-[0.22em] text-[#1C1917] bg-transparent outline-none placeholder:text-[#A09A95] placeholder:text-base placeholder:tracking-normal"
            placeholder="Enter code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            autoFocus
          />
        </div>

        <button
          disabled={!hasValue}
          className="w-full py-3 rounded-[14px] text-[14px] font-medium text-white transition-colors"
          style={{
            background: hasValue ? "#A0362A" : "#C4897A",
            opacity: hasValue ? 1 : 0.65,
            cursor: hasValue ? "pointer" : "not-allowed",
          }}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
