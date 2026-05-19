"use client";

import { useState } from "react";
import BaseModal from "../shared/BaseModal";
import PasswordStrengthInput from "../shared/PasswordStrengthInput";
import { AuthButton, AuthError, AuthField, useAuthForm, validate } from "../shared/AuthPrimitives";
import { register, login } from "@/lib/api/auth";

interface SignUpModalProps {
  phone: string;
  onClose: () => void;
  onBack: () => void;
  onSuccess: () => void;
  /** Called with real tokens after successful registration */
  onRegistered?: (accessToken: string, refreshToken: string, userId: string, role: string) => void;
}

function fmtPhone(digits: string) {
  if (!digits) return "your number";
  return `+1 ${digits.slice(0,3)} ${digits.slice(3,6)}-${digits.slice(6,10)}`;
}

function Checkbox({ checked, onChange, children, id }: {
  checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode; id: string;
}) {
  return (
    <label htmlFor={id} className="flex items-start gap-3 cursor-pointer select-none">
      <div
        id={id}
        role="checkbox"
        aria-checked={checked}
        tabIndex={0}
        onClick={() => onChange(!checked)}
        onKeyDown={e => e.key === " " && onChange(!checked)}
        className={`w-[20px] h-[20px] rounded-[4px] border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${checked ? "bg-[#A0362A] border-[#A0362A]" : "bg-white border-gray-300"}`}
      >
        {checked && (
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </div>
      <span className="text-[13px] text-[#6B6661] leading-snug">{children}</span>
    </label>
  );
}

export default function SignUpModal({ phone, onClose, onBack, onSuccess, onRegistered }: SignUpModalProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName,  setLastName]  = useState("");
  const [email,     setEmail]     = useState("");
  const [password,  setPassword]  = useState("");
  const [pwError,   setPwError]   = useState("");
  const [tos,       setTos]       = useState(false);
  const [privacy,   setPrivacy]   = useState(false);

  const { loading, formError, fieldErrors, setFieldError, clearError, run } = useAuthForm();

  function handlePwChange(val: string, err: string) {
    setPassword(val); setPwError(err);
  }

  async function handleSubmit() {
    // Validate all fields before submitting
    let hasErr = false;

    const fnErr = validate.name(firstName, "First name");
    if (fnErr) { setFieldError("firstName", fnErr); hasErr = true; }

    const lnErr = validate.name(lastName, "Last name");
    if (lnErr) { setFieldError("lastName", lnErr); hasErr = true; }

    const emErr = validate.email(email);
    if (emErr) { setFieldError("email", emErr); hasErr = true; }

    if (!password || pwError) {
      setFieldError("password", pwError || "Password is required");
      hasErr = true;
    }

    if (!tos)     { setFieldError("tos", "You must accept the Terms and Conditions"); hasErr = true; }
    if (!privacy) { setFieldError("privacy", "You must accept the Privacy Policy"); hasErr = true; }

    if (hasErr) return;

    await run(async () => {
      await register({
        email:     email.trim().toLowerCase(),
        password,
        full_name: `${firstName.trim()} ${lastName.trim()}`,
        phone,
        role:      "user",
      });
      // Auto-login to get tokens, then notify parent
      const tokens = await login({ email: email.trim().toLowerCase(), password });
      if (onRegistered) {
        onRegistered(tokens.access_token, tokens.refresh_token, tokens.user_id, tokens.role);
      } else {
        onSuccess();
      }
    });
  }

  const canSubmit = firstName && lastName && email && password && !pwError && tos && privacy;

  return (
    <BaseModal onClose={onClose} maxWidth="max-w-[560px]">
      <button
        onClick={onBack}
        className="absolute top-5 left-5 bg-white border border-gray-200 rounded-full px-4 py-1.5 text-[13px] text-[#6B6661] hover:bg-[#F0EDE8] transition-colors"
      >
        ← Back
      </button>

      <h2 className="text-[22px] font-medium text-center text-[#1C1917] mb-1.5">Create your account</h2>
      <p className="text-[13px] text-[#6B6661] text-center mb-6">
        Phone: <span className="font-medium text-[#1C1917]">{fmtPhone(phone)}</span>
      </p>

      <div className="space-y-3">
        {/* Name row */}
        <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-2.5">
          <AuthField
            label="First name"
            value={firstName}
            onChange={v => { setFirstName(v); clearError("firstName"); }}
            error={fieldErrors.firstName}
            autoFocus
            disabled={loading}
          />
          <AuthField
            label="Last name"
            value={lastName}
            onChange={v => { setLastName(v); clearError("lastName"); }}
            error={fieldErrors.lastName}
            disabled={loading}
          />
        </div>

        {/* Email */}
        <AuthField
          label="Email address"
          type="email"
          value={email}
          onChange={v => { setEmail(v); clearError("email"); }}
          error={fieldErrors.email}
          autoComplete="email"
          disabled={loading}
        />

        {/* Password with strength */}
        <PasswordStrengthInput
          value={password}
          onChange={handlePwChange}
          hasError={!!fieldErrors.password}
          errorMessage={fieldErrors.password || pwError}
          disabled={loading}
        />
      </div>

      {/* Checkboxes */}
      <div className="mt-5 space-y-3">
        <Checkbox id="tos" checked={tos} onChange={v => { setTos(v); clearError("tos"); }}>
          I agree to the{" "}
          <a href="/terms" target="_blank" className="underline underline-offset-2 text-[#1C1917]">
            Terms and Conditions
          </a>
        </Checkbox>
        {fieldErrors.tos && <p className="text-[12px] pl-8" style={{ color: "#C4540A" }}>{fieldErrors.tos}</p>}

        <Checkbox id="privacy" checked={privacy} onChange={v => { setPrivacy(v); clearError("privacy"); }}>
          I agree to the{" "}
          <a href="/privacy" target="_blank" className="underline underline-offset-2 text-[#1C1917]">
            Privacy Policy
          </a>
        </Checkbox>
        {fieldErrors.privacy && <p className="text-[12px] pl-8" style={{ color: "#C4540A" }}>{fieldErrors.privacy}</p>}
      </div>

      <AuthError message={formError} />

      <div className="flex justify-end mt-6">
        <AuthButton onClick={handleSubmit} loading={loading} disabled={!canSubmit}>
          Create Account
        </AuthButton>
      </div>
    </BaseModal>
  );
}
