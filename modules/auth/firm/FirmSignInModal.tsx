"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BaseModal from "@/modules/auth/shared/BaseModal";
import { useAuthStore } from "@/lib/stores";
import { login, getMe } from "@/lib/api/auth";

const NLSGem = () => (
  <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
    <path d="M12 2L3 8.5l9 13 9-13L12 2z" fill="#2A7D4F" opacity="0.12"/>
    <path d="M12 2L3 8.5h18L12 2z" fill="#2A7D4F"/>
    <path d="M3 8.5L12 21.5V8.5H3z" fill="#2A7D4F" opacity="0.55"/>
    <path d="M21 8.5L12 21.5V8.5h9z" fill="#2A7D4F" opacity="0.38"/>
  </svg>
);

function StyledInput({ type = "text", value, onChange, placeholder, autoFocus, onKeyDown }: {
  type?: string; value: string; onChange: (v: string) => void;
  placeholder?: string; autoFocus?: boolean; onKeyDown?: (e: React.KeyboardEvent) => void;
}) {
  return (
    <input type={type} autoFocus={autoFocus} placeholder={placeholder}
      value={value} onChange={e => onChange(e.target.value)} onKeyDown={onKeyDown}
      className="w-full px-4 py-3.5 rounded-[14px] text-[14px] outline-none transition-all"
      style={{ background: "white", border: "1.5px solid transparent", color: "#1C1917" }}
      onFocus={e => (e.currentTarget.style.border = "1.5px solid #2A7D4F")}
      onBlur={e => (e.currentTarget.style.border = "1.5px solid transparent")}
    />
  );
}

function PrimaryButton({ onClick, disabled, loading, label }: {
  onClick: () => void; disabled?: boolean; loading?: boolean; label: string;
}) {
  return (
    <button onClick={onClick} disabled={disabled || loading}
      className="w-full py-3.5 rounded-[14px] text-[14px] font-medium text-white transition-all mt-3"
      style={{ background: (disabled || loading) ? "#8FC9AB" : "#2A7D4F", cursor: (disabled || loading) ? "not-allowed" : "pointer" }}
      onMouseEnter={e => { if (!disabled && !loading) e.currentTarget.style.background = "#1E6040"; }}
      onMouseLeave={e => { if (!disabled && !loading) e.currentTarget.style.background = "#2A7D4F"; }}>
      {loading ? "Signing in…" : label}
    </button>
  );
}

interface FirmSignInModalProps {
  onClose: () => void;
  onEmailContinue: (signal: string) => void;
}

export default function FirmSignInModal({ onClose, onEmailContinue }: FirmSignInModalProps) {
  const router = useRouter();
  const { setUser } = useAuthStore();

  const [step,     setStep]     = useState<"email" | "password">("email");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  function handleEmailContinue() {
    if (!email.trim() || !email.includes("@")) { setError("Enter a valid email address."); return; }
    setError("");
    setStep("password");
  }

  async function handleSignIn() {
    setLoading(true); setError("");
    try {
      const tokens  = await login({ email, password });
      const profile = await getMe(tokens.access_token);

      if (tokens.role !== "admin") {
        setError("This account is not a firm admin account.");
        setLoading(false); return;
      }

      setUser(
        { id: profile.id, name: profile.full_name, email: profile.email,
          role: "firm_admin", firmName: (profile as any).firm_name },
        tokens.access_token,
        tokens.refresh_token,
      );
      onClose();
      router.push("/firm/dashboard");
    } catch (err: any) {
      setError(err?.detail ?? "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  /* ── Step 1: Email ── */
  if (step === "email") return (
    <BaseModal onClose={onClose} maxWidth="max-w-[400px]">
      <div className="flex flex-col items-center text-center px-2 py-2">
        <div className="mb-6"><NLSGem /></div>
        <h2 className="text-[20px] font-semibold text-[#1C1917] mb-1">Sign in with Email</h2>
        <p className="text-[13px] text-[#9CA3AF] mb-8">Enter your email address to continue</p>
        <div className="w-full space-y-3">
          <StyledInput type="email" value={email} onChange={v => { setEmail(v); setError(""); }}
            placeholder="Email address" autoFocus
            onKeyDown={e => e.key === "Enter" && handleEmailContinue()} />
          {error && <p className="text-[12px] text-left" style={{ color: "#C4540A" }}>{error}</p>}
          <PrimaryButton onClick={handleEmailContinue} disabled={!email.trim()} label="Continue" />
        </div>
        <div className="flex items-center gap-3 w-full my-5">
          <div className="flex-1 h-px" style={{ background: "#E8E4DF" }}/>
          <span className="text-[12px]" style={{ color: "#A09A95" }}>or</span>
          <div className="flex-1 h-px" style={{ background: "#E8E4DF" }}/>
        </div>
        <button onClick={() => { onClose(); router.push("/firm/signup"); }}
          className="w-full py-3 rounded-[14px] text-[14px] font-medium transition-colors"
          style={{ background: "white", border: "1.5px solid #E0DDD8", color: "#1C1917" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#2A7D4F"; e.currentTarget.style.color = "#2A7D4F"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#E0DDD8"; e.currentTarget.style.color = "#1C1917"; }}>
          Register a new firm
        </button>
      </div>
    </BaseModal>
  );

  /* ── Step 2: Password ── */
  return (
    <BaseModal onClose={onClose} maxWidth="max-w-[400px]">
      <div className="flex flex-col items-center text-center px-2 py-2">
        <div className="mb-6"><NLSGem /></div>
        <h2 className="text-[20px] font-semibold text-[#1C1917] mb-1">Enter your password</h2>
        <p className="text-[13px] mb-8" style={{ color: "#6B6661" }}>
          Signing in as <span className="font-semibold text-[#1C1917]">{email}</span>
        </p>
        <div className="w-full space-y-3">
          <StyledInput type="password" value={password} onChange={v => { setPassword(v); setError(""); }}
            placeholder="Password" autoFocus
            onKeyDown={e => e.key === "Enter" && handleSignIn()} />
          {error && <p className="text-[12px] text-left" style={{ color: "#C4540A" }}>{error}</p>}
          <PrimaryButton onClick={handleSignIn} disabled={!password.trim()} loading={loading} label="Sign In" />
        </div>
        <button onClick={() => { setStep("email"); setPassword(""); setError(""); }}
          className="mt-5 text-[13px] transition-colors" style={{ color: "#9CA3AF" }}
          onMouseEnter={e => (e.currentTarget.style.color = "#6B6661")}
          onMouseLeave={e => (e.currentTarget.style.color = "#9CA3AF")}>
          ← Different email
        </button>
      </div>
    </BaseModal>
  );
}
