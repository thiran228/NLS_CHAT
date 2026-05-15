"use client";

import { useState } from "react";
import BaseModal from "./BaseModal";

const NLSMark = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
    <path d="M12 2L3 8.5l9 13 9-13L12 2z" fill="#1C1917" opacity="0.10"/>
    <path d="M12 2L3 8.5h18L12 2z" fill="#1C1917"/>
    <path d="M3 8.5L12 21.5V8.5H3z" fill="#1C1917" opacity="0.55"/>
    <path d="M21 8.5L12 21.5V8.5h9z" fill="#1C1917" opacity="0.38"/>
  </svg>
);

/* ─── Step 1: Enter email ─────────────────────────────────────────────────── */
function EmailStep({
  onClose,
  onSent,
}: {
  onClose: () => void;
  onSent: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  function handleContinue() {
    if (!email.trim()) { setError("Enter your email address"); return; }
    if (!isValid) { setError("Wrong email format"); return; }
    onSent(email.trim());
  }

  return (
    <>
      <div className="flex justify-center mb-5">
        <NLSMark />
      </div>

      <h2 className="text-[22px] font-medium text-center text-[#1C1917] mb-2">
        Sign in with Email
      </h2>
      <p className="text-[13px] text-[#6B6661] text-center mb-7 leading-relaxed">
        Enter your email and we'll send you a code to log in
      </p>

      {/* Email field */}
      <div
        className={`rounded-[14px] border-[1.5px] transition-all mb-1 ${
          error
            ? "border-[#F5C5A8] bg-[#FEF0EA]"
            : "border-transparent bg-white focus-within:border-gray-300"
        }`}
        style={{ minHeight: 54 }}
      >
        {email && (
          <div className="px-4 pt-3 pb-0">
            <span className={`text-[11px] font-medium ${error ? "text-[#C4540A]" : "text-[#A09A95]"}`}>
              Email
            </span>
          </div>
        )}
        <input
          type="email"
          autoFocus
          className={`w-full px-4 bg-transparent outline-none text-[14px] text-[#1C1917] placeholder:text-[#A09A95] ${
            email ? "pb-3" : "py-3.5"
          }`}
          placeholder="Email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(""); }}
          onKeyDown={(e) => e.key === "Enter" && handleContinue()}
        />
      </div>
      {error && <p className="text-[13px] text-[#C4540A] mt-1 mb-1">{error}</p>}

      <button
        onClick={handleContinue}
        disabled={!email}
        className="w-full mt-4 py-3 rounded-[14px] text-[14px] font-medium text-white transition-colors"
        style={{
          background: isValid ? "#A0362A" : "#C4897A",
          opacity: email ? 1 : 0.6,
          cursor: email ? "pointer" : "not-allowed",
        }}
      >
        Continue
      </button>
    </>
  );
}

/* ─── Step 2: Check email / enter code ───────────────────────────────────── */
function CodeStep({
  email,
  onBack,
  onSuccess,
}: {
  email: string;
  onBack: () => void;
  onSuccess: () => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const hasValue = code.length >= 4;
  const isActive = hasValue && !error;

  function handleContinue() {
    if (code === "0000") { setError("Invalid code. Please try again."); return; }
    onSuccess();
  }

  return (
    <>
      <div className="flex justify-center mb-5">
        <NLSMark />
      </div>

      <h2 className="text-[22px] font-medium text-center text-[#1C1917] mb-2">
        Check your Email
      </h2>
      <p className="text-[13px] text-[#6B6661] text-center mb-8 leading-relaxed">
        We sent the code to{" "}
        <span className="text-[#1C1917] font-medium">{email}</span>
      </p>

      {/* Code input — large centred digits, matches Email_login.png */}
      <div
        className={`rounded-[14px] border-[1.5px] transition-all mb-1 text-center ${
          error
            ? "border-[#F5C5A8] bg-[#FEF0EA]"
            : "border-transparent bg-white focus-within:border-gray-300"
        }`}
        style={{ minHeight: 58 }}
      >
        {code && (
          <div className="px-4 pt-3 pb-0 text-left">
            <span className={`text-[11px] font-medium ${error ? "text-[#C4540A]" : "text-[#A09A95]"}`}>
              Code
            </span>
          </div>
        )}
        <input
          type="tel"
          inputMode="numeric"
          maxLength={6}
          autoFocus
          className={`w-full px-4 bg-transparent outline-none text-[20px] tracking-[0.22em] text-[#1C1917] text-center placeholder:text-[#A09A95] placeholder:text-[16px] placeholder:tracking-normal ${
            code ? "pb-3" : "py-3.5"
          }`}
          placeholder="Enter code"
          value={code}
          onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setError(""); }}
          onKeyDown={(e) => e.key === "Enter" && handleContinue()}
        />
      </div>
      {error && <p className="text-[13px] text-[#C4540A] mt-1">{error}</p>}

      <button
        onClick={handleContinue}
        disabled={!hasValue}
        className="w-full mt-4 py-3 rounded-[14px] text-[14px] font-medium text-white transition-colors"
        style={{
          background: isActive ? "#A0362A" : "#C4897A",
          opacity: hasValue ? 1 : 0.6,
          cursor: hasValue ? "pointer" : "not-allowed",
        }}
      >
        Continue
      </button>

      <button
        onClick={onBack}
        className="w-full mt-3 py-2 text-[13px] text-[#6B6661] hover:text-[#1C1917] transition-colors"
      >
        ← Use a different email
      </button>
    </>
  );
}

/* ─── Main exported component ────────────────────────────────────────────── */
type Step = "email" | "code";

interface EmailLoginModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function EmailLoginModal({ onClose, onSuccess }: EmailLoginModalProps) {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");

  return (
    <BaseModal onClose={onClose}>
      {step === "email" && (
        <EmailStep
          onClose={onClose}
          onSent={(e) => { setEmail(e); setStep("code"); }}
        />
      )}
      {step === "code" && (
        <CodeStep
          email={email}
          onBack={() => setStep("email")}
          onSuccess={onSuccess}
        />
      )}
    </BaseModal>
  );
}
