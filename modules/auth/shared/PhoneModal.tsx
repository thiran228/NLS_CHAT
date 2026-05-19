"use client";

import BaseModal from "./BaseModal";
import { AuthButton, AuthError, useAuthForm, validate } from "./AuthPrimitives";
import { useState } from "react";

const ShieldIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <circle cx="12" cy="12" r="2.5" fill="currentColor" opacity="0.25"/>
  </svg>
);

function formatDisplay(digits: string): string {
  const d = digits.slice(0, 10);
  if (d.length <= 3) return `+1 ${d}`;
  if (d.length <= 6) return `+1 ${d.slice(0, 3)} ${d.slice(3)}`;
  return `+1 ${d.slice(0, 3)} ${d.slice(3, 6)}-${d.slice(6)}`;
}

const BLOCKED = new Set(["3058792395", "13058792395"]);

interface PhoneModalProps {
  onClose: () => void;
  onNext: (phone: string) => void;
  showSubtitle?: boolean;
}

export default function PhoneModal({ onClose, onNext, showSubtitle = false }: PhoneModalProps) {
  const [digits, setDigits]       = useState("");
  const { loading, fieldErrors, formError, setFieldError, clearError, run } = useAuthForm();

  const hasValue = digits.length > 0;

  function handleChange(val: string) {
    const d = val.replace(/\D/g, "").slice(0, 10);
    setDigits(d);
    clearError("phone");
  }

  async function handleNext() {
    const baseErr = validate.phone(digits);
    if (baseErr) { setFieldError("phone", baseErr); return; }
    if (BLOCKED.has(digits)) { setFieldError("phone", "This number cannot be used."); return; }

    await run(async () => {
      // SMS sending would happen here via API
      onNext(digits);
    });
  }

  const phoneError = fieldErrors.phone;

  return (
    <BaseModal onClose={onClose}>
      <h2 className="text-[22px] font-medium text-center text-[#1C1917] mb-2 leading-tight">
        Enter your phone number
      </h2>

      {showSubtitle && (
        <p className="text-[13px] text-[#6B6661] text-center leading-relaxed mb-6 max-w-[320px] mx-auto">
          We'll create your account to save your questions and keep everything in one place
        </p>
      )}

      {/* Phone field */}
      <div
        role="group"
        aria-label="Phone number"
        className="flex items-stretch rounded-[14px] border-[1.5px] transition-all mt-4 mb-1"
        style={{
          background:  phoneError ? "#FEF0EA" : "white",
          borderColor: phoneError ? "#F5C5A8" : "transparent",
          minHeight: 54,
        }}
      >
        <div className="flex items-center px-4 border-r border-gray-100 text-[14px] font-medium text-[#6B6661] flex-shrink-0"
          aria-hidden="true">
          🇺🇸 +1
        </div>
        <div className="flex-1 flex flex-col justify-center px-4 py-2">
          {hasValue && (
            <span className="text-[11px] font-medium leading-none mb-0.5"
              style={{ color: phoneError ? "#C4540A" : "#A09A95" }}>
              Phone Number
            </span>
          )}
          <input
            type="tel"
            inputMode="numeric"
            aria-label="Phone number"
            aria-invalid={!!phoneError}
            aria-describedby={phoneError ? "phone-error" : undefined}
            className="bg-transparent outline-none text-[14px] text-[#1C1917] placeholder:text-[#A09A95] w-full leading-tight"
            placeholder={hasValue ? "" : "Phone Number"}
            value={hasValue ? formatDisplay(digits) : ""}
            onChange={e => handleChange(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleNext()}
            autoFocus
            disabled={loading}
          />
        </div>
      </div>

      {phoneError && (
        <p id="phone-error" role="alert" className="text-[12px] mt-1 pl-1" style={{ color: "#C4540A" }}>
          {phoneError}
        </p>
      )}

      <AuthError message={formError} />

      {/* Security note + Next */}
      <div className="flex items-start gap-3 mt-6">
        <div className="flex-shrink-0 text-[#A09A95] mt-0.5"><ShieldIcon /></div>
        <p className="text-[12px] text-[#6B6661] leading-relaxed flex-1">
          We never share your phone number — it's only used to confirm your identity.{" "}
          <span className="underline cursor-pointer text-[#1C1917]">Learn more</span>
        </p>
        <AuthButton onClick={handleNext} disabled={!hasValue} loading={loading}>
          Next
        </AuthButton>
      </div>
    </BaseModal>
  );
}
