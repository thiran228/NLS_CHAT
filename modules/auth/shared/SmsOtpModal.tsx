"use client";

import { useState, useEffect } from "react";
import BaseModal from "./BaseModal";
import { AuthButton, AuthError, AuthField, useAuthForm, validate } from "./AuthPrimitives";

interface SmsOtpModalProps {
  phone: string;
  onClose: () => void;
  onVerified: (isNewUser: boolean) => void;
}

function fmtPhone(digits: string) {
  if (!digits) return "your phone";
  return `+1 ${digits.slice(0,3)} ${digits.slice(3,6)}-${digits.slice(6,10)}`;
}

export default function SmsOtpModal({ phone, onClose, onVerified }: SmsOtpModalProps) {
  const [code,       setCode]       = useState("");
  const [timer,      setTimer]      = useState(59);
  const [canResend,  setCanResend]  = useState(false);
  const [resending,  setResending]  = useState(false);
  const [resentMsg,  setResentMsg]  = useState("");

  const { loading, formError, fieldErrors, setFieldError, clearError, setFormError, run } = useAuthForm();

  useEffect(() => {
    if (timer <= 0) { setCanResend(true); return; }
    const t = setTimeout(() => setTimer(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [timer]);

  async function handleResend() {
    if (!canResend || resending) return;
    setResending(true);
    setResentMsg("");
    // In production: call send-OTP API here
    await new Promise(r => setTimeout(r, 800));
    setCode(""); clearError("code"); setFormError("");
    setTimer(59); setCanResend(false);
    setResentMsg("A new code has been sent.");
    setResending(false);
  }

  async function handleVerify() {
    const err = validate.otp(code);
    if (err) { setFieldError("code", err); return; }

    await run(async () => {
      // Production: call POST /api/auth/verify-otp with { phone, code }
      // For now: "0000" = invalid code error, "9999" = returning user, else = new user
      if (code === "0000") throw new Error("Invalid code. Please check your SMS and try again.");
      onVerified(code !== "9999");
    });
  }

  return (
    <BaseModal onClose={onClose}>
      <div className="text-center">
        <h2 className="text-[22px] font-medium text-[#1C1917] mb-2">Enter the code from SMS</h2>
        <p className="text-[13px] text-[#6B6661] mb-6">
          A 6-digit code was sent to <span className="font-medium text-[#1C1917]">{fmtPhone(phone)}</span>
        </p>

        {/* Resend button */}
        <div className="flex justify-center mb-6">
          <button
            onClick={handleResend}
            disabled={!canResend || resending}
            aria-live="polite"
            className="inline-flex items-center gap-1.5 border rounded-full px-4 py-2 text-[13px] transition-colors"
            style={{
              borderColor: canResend ? "#C4897A" : "#E0DDD8",
              color:       canResend ? "#A0362A" : "#A09A95",
              cursor:      canResend ? "pointer"  : "default",
              background:  "white",
            }}
          >
            {resending ? "Sending…" : canResend ? "Resend code" : `Resend in ${timer}s`}
          </button>
        </div>

        {resentMsg && (
          <p className="text-[12px] mb-4" style={{ color: "#2A7D4F" }} role="status" aria-live="polite">
            {resentMsg}
          </p>
        )}

        {/* OTP field */}
        <AuthField
          label="SMS code"
          type="tel"
          inputMode="numeric"
          maxLength={6}
          value={code}
          onChange={v => { setCode(v.replace(/\D/g, "")); clearError("code"); }}
          error={fieldErrors.code}
          autoFocus
          autoComplete="one-time-code"
          onKeyDown={e => e.key === "Enter" && handleVerify()}
          disabled={loading}
        />

        <AuthError message={formError} />

        <div className="flex justify-end mt-5">
          <AuthButton onClick={handleVerify} loading={loading} disabled={code.length < 4}>
            Verify
          </AuthButton>
        </div>
      </div>
    </BaseModal>
  );
}
