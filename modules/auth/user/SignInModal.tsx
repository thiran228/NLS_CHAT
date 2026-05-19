"use client";

import { useState } from "react";
import BaseModal from "../shared/BaseModal";
import { AuthField, AuthButton, AuthError, AuthDivider, useAuthForm, validate } from "../shared/AuthPrimitives";

const NLSGem = () => (
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
    <path d="M12 2C10 5 10 7 12 9C14 7 14 5 12 2Z" fill="#5A6070"/>
    <path d="M22 12C19 10 17 10 15 12C17 14 19 14 22 12Z" fill="#5A6070"/>
    <path d="M12 22C14 19 14 17 12 15C10 17 10 19 12 22Z" fill="#5A6070"/>
    <path d="M2 12C5 14 7 14 9 12C7 10 5 10 2 12Z" fill="#5A6070"/>
    <path d="M12 9C10 10 9 10 9 12C10 13 10 14 12 15C14 14 15 13 15 12C15 10 14 10 12 9Z" fill="#5A6070" opacity="0.45"/>
  </svg>
);
const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#fff"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#fff" opacity=".85"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#fff" opacity=".7"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#fff" opacity=".9"/>
  </svg>
);
const AppleIcon = () => (
  <svg width="16" height="18" viewBox="0 0 814 1000" fill="currentColor">
    <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105.4-57.9-155.5-127.7C46 459.2 0 341.2 0 228.5c0-127.9 83.6-196 164.6-196 77.3 0 122.6 51.9 163.8 51.9 39.5 0 101.3-55 190.5-55 35.9 0 161.5 2.6 247.6 121.5zm-209.3-188.1c37.6-44.7 64.4-106.6 64.4-168.5 0-8.3-.6-16.7-1.9-23.7-61 2.3-133.7 40.8-177.3 91.6-34.3 38.3-67.9 100.2-67.9 163.1 0 9 1.3 18 1.9 20.7 3.9.6 9.7 1.3 15.4 1.3 55.1 0 122-36.9 165.4-84.5z"/>
  </svg>
);

interface SignInModalProps {
  onClose: () => void;
  onEmailContinue: (signal: string) => void;
  onSuccess?: () => void;
}

export default function SignInModal({ onClose, onEmailContinue }: SignInModalProps) {
  const [email, setEmail] = useState("");
  const { fieldErrors, setFieldError, clearError, formError } = useAuthForm();

  function handleEmailContinue() {
    const err = validate.email(email);
    if (err) { setFieldError("email", err); return; }
    onEmailContinue(email.trim());
  }

  return (
    <BaseModal onClose={onClose} maxWidth="max-w-[400px]">
      <div className="flex justify-center mb-5"><NLSGem /></div>
      <h2 className="text-[17px] font-medium text-center mb-6" style={{ color: "#1C1917" }}>
        Sign in or create an account
      </h2>

      {/* Social */}
      <button className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-full text-[14px] font-medium text-white mb-3 transition-opacity hover:opacity-90 active:scale-[0.98]"
        style={{ background: "#A0362A" }}>
        <GoogleIcon /> Continue with Google
      </button>
      <button className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-full text-[14px] font-medium mb-5 transition-opacity hover:opacity-90 active:scale-[0.98]"
        style={{ background: "#EDE8DF", color: "#1C1917" }}>
        <AppleIcon /> Continue with Apple
      </button>

      {/* Email */}
      <AuthField
        label="Email address"
        type="email"
        value={email}
        onChange={v => { setEmail(v); clearError("email"); }}
        error={fieldErrors.email}
        autoComplete="email"
        onKeyDown={e => e.key === "Enter" && handleEmailContinue()}
        autoFocus
      />

      <AuthError message={formError} />

      <div className="mt-3">
        <AuthButton fullWidth onClick={handleEmailContinue} accentColor="#7B8FBF">
          Continue with email
        </AuthButton>
      </div>

      <AuthDivider />

      <button
        onClick={() => onEmailContinue("__phone__")}
        className="w-full py-3 rounded-full text-[14px] text-[#6B6661] bg-white border border-gray-200 hover:border-gray-300 hover:text-[#1C1917] transition-colors"
      >
        Continue with phone number
      </button>
    </BaseModal>
  );
}
