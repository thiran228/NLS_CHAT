"use client";

import { useState } from "react";
import BaseModal from "./BaseModal";
import { AuthField, AuthButton, AuthError, useAuthForm, validate } from "./AuthPrimitives";

interface PasswordModalProps {
  phone: string;
  onClose: () => void;
  onSuccess: () => void;
  onLogin?: (email: string, password: string) => Promise<boolean>;
  loading?: boolean;
  error?: string;
  onSignUp?: () => void;
}

function fmtPhone(digits: string) {
  if (!digits) return "";
  return `+1 ${digits.slice(0,3)} ${digits.slice(3,6)}-${digits.slice(6,10)}`;
}

const EyeIcon = ({ open }: { open: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    {open ? (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
      </>
    ) : (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
        <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
      </>
    )}
  </svg>
);

export default function PasswordModal({
  phone, onClose, onSuccess, onLogin,
  loading: externalLoading = false,
  error: externalError = "",
  onSignUp,
}: PasswordModalProps) {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [remember, setRemember] = useState(false);

  const { loading: internalLoading, fieldErrors, formError, setFieldError, clearError, run } = useAuthForm();
  const loading   = externalLoading || internalLoading;
  const netError  = externalError || formError;

  async function handleSubmit() {
    let hasErr = false;
    const emailErr = validate.email(email);
    if (emailErr) { setFieldError("email", emailErr); hasErr = true; }
    const passErr  = validate.required(password, "Password");
    if (passErr)  { setFieldError("password", passErr); hasErr = true; }
    if (hasErr) return;

    if (onLogin) {
      await run(async () => {
        const ok = await onLogin(email.trim().toLowerCase(), password);
        if (!ok) throw new Error("Invalid email or password. Please try again.");
      });
    } else {
      // Demo fallback
      if (password !== "password123") {
        setFieldError("password", "Wrong password. Try 'password123' in demo mode.");
      } else {
        onSuccess();
      }
    }
  }

  const canSubmit = email.trim() && password.trim() && !loading;

  return (
    <BaseModal onClose={onClose}>
      <h2 className="text-[22px] font-medium text-center text-[#1C1917] mb-2">
        Sign in to your account
      </h2>
      <p className="text-[13px] text-[#6B6661] text-center mb-6">
        {phone ? `Account phone: ${fmtPhone(phone)}` : "Enter your credentials to continue"}
      </p>

      <div className="space-y-3">
        <AuthField
          label="Email address"
          type="email"
          value={email}
          onChange={v => { setEmail(v); clearError("email"); }}
          error={fieldErrors.email}
          autoFocus
          autoComplete="email"
          onKeyDown={e => e.key === "Enter" && handleSubmit()}
          disabled={loading}
        />

        <AuthField
          label="Password"
          type={showPw ? "text" : "password"}
          value={password}
          onChange={v => { setPassword(v); clearError("password"); }}
          error={fieldErrors.password}
          autoComplete="current-password"
          onKeyDown={e => e.key === "Enter" && handleSubmit()}
          disabled={loading}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPw(s => !s)}
              aria-label={showPw ? "Hide password" : "Show password"}
              className="text-[#6B6661] hover:text-[#1C1917] transition-colors"
            >
              <EyeIcon open={showPw} />
            </button>
          }
        />
      </div>

      <AuthError message={netError} />

      <div className="flex items-center justify-between mt-4">
        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <div
            onClick={() => setRemember(r => !r)}
            role="checkbox"
            aria-checked={remember}
            tabIndex={0}
            onKeyDown={e => e.key === " " && setRemember(r => !r)}
            className={`w-[18px] h-[18px] rounded border-2 flex items-center justify-center transition-colors cursor-pointer ${remember ? "bg-[#A0362A] border-[#A0362A]" : "bg-white border-gray-300"}`}
          >
            {remember && (
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            )}
          </div>
          <span className="text-[13px] text-[#6B6661]">Remember me</span>
        </label>
        <button className="text-[13px] text-[#1C1917] underline underline-offset-2 hover:opacity-70 transition-opacity">
          Forgot password?
        </button>
      </div>

      <div className="flex justify-end mt-6">
        <AuthButton onClick={handleSubmit} loading={loading} disabled={!canSubmit}>
          Sign In
        </AuthButton>
      </div>

      {onSignUp && (
        <p className="text-center text-[13px] mt-5" style={{ color: "#6B6661" }}>
          Don&apos;t have an account?{" "}
          <button
            onClick={onSignUp}
            className="underline underline-offset-2 transition-opacity hover:opacity-70"
            style={{ color: "#1C1917", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", fontSize: "inherit" }}
          >
            Create one
          </button>
        </p>
      )}
    </BaseModal>
  );
}
