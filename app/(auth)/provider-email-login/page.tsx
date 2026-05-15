"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#EDEAE5" }}>
      <div className="w-full max-w-[400px] rounded-[24px] px-10 py-12 flex flex-col items-center text-center"
        style={{ background: "#F5F2ED", boxShadow: "0 4px 32px rgba(0,0,0,0.09)" }}>
        {children}
      </div>
    </div>
  );
}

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

function PrimaryButton({ onClick, disabled, loading, label }: { onClick: () => void; disabled?: boolean; loading?: boolean; label: string }) {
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

export default function ProviderEmailLoginPage() {
  const router = useRouter();
  const { setUser, closeModal } = useAuthStore();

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

      // Use the role from the token — don't hardcode
      const role = (tokens.role ?? profile.role) as "provider" | "admin" | "user";

      // Fetch provider_id from the provider service
      let providerId: string | undefined;
      if (role === "provider") {
        try {
          const provRes = await fetch("/api/providers/me", {
            headers: { Authorization: `Bearer ${tokens.access_token}` },
          });
          if (provRes.ok) {
            const prov = await provRes.json() as { id?: string };
            providerId = prov.id;
          }
        } catch {}
      }

      setUser(
        { id: profile.id, name: profile.full_name, email: profile.email,
          role: "provider", provider_id: providerId },
        tokens.access_token,
        tokens.refresh_token,
      );
      closeModal();

      // Redirect based on actual role from token
      if (role === "provider") { router.push("/provider/dashboard"); return; }
      if (role === "admin")    { router.push("/admin/dashboard");    return; }
      // Fallback — account exists but wrong role
      setError("This account is not a provider account. Please use the correct login portal.");
      setLoading(false); return;
    } catch (err: any) {
      setError(err?.detail ?? "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  if (step === "email") return (
    <Shell>
      <div className="mb-6"><NLSGem /></div>
      <h2 className="text-[20px] font-semibold text-[#1C1917] mb-1">Sign in with Email</h2>
      <p className="text-[13px] text-[#9CA3AF] mb-8">Enter your email address to continue</p>
      <div className="w-full space-y-3">
        <StyledInput type="email" value={email} onChange={setEmail} placeholder="Email address" autoFocus
          onKeyDown={e => e.key === "Enter" && handleEmailContinue()} />
        {error && <p className="text-[12px] text-left" style={{ color: "#C4540A" }}>{error}</p>}
        <PrimaryButton onClick={handleEmailContinue} disabled={!email.trim()} label="Continue" />
      </div>
      <button onClick={() => router.back()} className="mt-5 text-[13px] transition-colors" style={{ color: "#9CA3AF" }}
        onMouseEnter={e => (e.currentTarget.style.color = "#6B6661")}
        onMouseLeave={e => (e.currentTarget.style.color = "#9CA3AF")}>
        ← Back
      </button>
    </Shell>
  );

  return (
    <Shell>
      <div className="mb-6"><NLSGem /></div>
      <h2 className="text-[20px] font-semibold text-[#1C1917] mb-1">Enter your password</h2>
      <p className="text-[13px] mb-8" style={{ color: "#6B6661" }}>
        Signing in as <span className="font-semibold text-[#1C1917]">{email}</span>
      </p>
      <div className="w-full space-y-3">
        <StyledInput type="password" value={password} onChange={setPassword} placeholder="Password" autoFocus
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
    </Shell>
  );
}
