"use client";

import { useState } from "react";
import { login, register, getMe, AuthApiError } from "@/lib/api/auth";
import { useAuthStore } from "@/lib/stores";
import { useRouter } from "next/navigation";

/* ── Icons ── */
const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const EyeIcon = ({ off }: { off?: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {off
      ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></>
      : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
    }
  </svg>
);

/* ── Shared field ── */
function Field({
  label, type = "text", value, onChange, error, disabled, hint,
}: {
  label: string; type?: string; value: string;
  onChange: (v: string) => void; error?: string;
  disabled?: boolean; hint?: string;
}) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword ? (show ? "text" : "password") : type;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label style={{ fontSize: 12.5, color: "#333", fontWeight: 500 }}>{label}</label>
      <div style={{ position: "relative" }}>
        <input
          type={inputType}
          value={value}
          onChange={e => onChange(e.target.value)}
          disabled={disabled}
          autoComplete={isPassword ? "current-password" : type === "email" ? "email" : "off"}
          style={{
            width: "100%", border: `1px solid ${error ? "#f87171" : "#d5d5d0"}`,
            borderRadius: 8, padding: isPassword ? "9px 40px 9px 12px" : "9px 12px",
            fontSize: 13, color: "#111", background: disabled ? "#f9f9f9" : "#fff",
            outline: "none", fontFamily: "inherit", boxSizing: "border-box",
          }}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow(s => !s)}
            style={{
              position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", cursor: "pointer", color: "#aaa", padding: 2,
            }}
          >
            <EyeIcon off={!show} />
          </button>
        )}
      </div>
      {hint && !error && <p style={{ fontSize: 11, color: "#aaa" }}>{hint}</p>}
      {error && <p style={{ fontSize: 11.5, color: "#dc2626" }}>{error}</p>}
    </div>
  );
}

/* ── Sign In form ── */
function SignInForm({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors]     = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading]   = useState(false);

  const { setUser } = useAuthStore();
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!email.trim())    errs.email    = "Email is required";
    if (!password)         errs.password = "Password is required";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setFormError("");
    try {
      const res = await login({ email: email.trim().toLowerCase(), password });
      let name = "User", userEmail = email.trim().toLowerCase();
      try {
        const profile = await getMe(res.access_token);
        name = profile.full_name;
        userEmail = profile.email;
      } catch {}

      const role = res.role === "admin" ? "admin" : res.role === "provider" ? "provider" : "user";
      setUser({ id: res.user_id, name, email: userEmail, role }, res.access_token, res.refresh_token);

      onSuccess();
      if (role === "admin")    { router.push("/admin/dashboard"); return; }
      if (role === "provider") { router.push("/provider/dashboard"); return; }
    } catch (err) {
      setFormError(err instanceof AuthApiError ? err.detail : "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <Field label="Email address" type="email" value={email}
        onChange={v => { setEmail(v); setErrors(p => ({ ...p, email: "" })); }}
        error={errors.email} disabled={loading} />
      <Field label="Password" type="password" value={password}
        onChange={v => { setPassword(v); setErrors(p => ({ ...p, password: "" })); }}
        error={errors.password} disabled={loading} />

      {formError && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#dc2626" }}>
          {formError}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{
          width: "100%", padding: "11px", background: loading ? "#9ca3af" : "#111",
          color: "#fff", border: "none", borderRadius: 8,
          fontSize: 14, fontWeight: 500, cursor: loading ? "not-allowed" : "pointer",
          fontFamily: "inherit", marginTop: 4,
        }}
      >
        {loading ? "Signing in…" : "Sign In"}
      </button>
    </form>
  );
}

/* ── Sign Up form ── */
function SignUpForm({ onSuccess }: { onSuccess: () => void }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [errors, setErrors]     = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading]   = useState(false);

  const { setUser } = useAuthStore();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!fullName.trim())      errs.fullName = "Full name is required";
    if (!email.trim())         errs.email    = "Email is required";
    if (!password)             errs.password = "Password is required";
    else if (password.length < 8) errs.password = "Password must be at least 8 characters";
    if (confirm !== password)  errs.confirm  = "Passwords do not match";
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setFormError("");
    try {
      // Register
      await register({
        email: email.trim().toLowerCase(),
        password,
        full_name: fullName.trim(),
        role: "user",
      });

      // Auto-login after registration
      const res = await login({ email: email.trim().toLowerCase(), password });
      let name = fullName.trim(), userEmail = email.trim().toLowerCase();
      try {
        const profile = await getMe(res.access_token);
        name = profile.full_name;
        userEmail = profile.email;
      } catch {}

      setUser({ id: res.user_id, name, email: userEmail, role: "user" }, res.access_token, res.refresh_token);
      onSuccess();
    } catch (err) {
      setFormError(err instanceof AuthApiError ? err.detail : "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <Field label="Full name" value={fullName}
        onChange={v => { setFullName(v); setErrors(p => ({ ...p, fullName: "" })); }}
        error={errors.fullName} disabled={loading} />
      <Field label="Email address" type="email" value={email}
        onChange={v => { setEmail(v); setErrors(p => ({ ...p, email: "" })); }}
        error={errors.email} disabled={loading} />
      <Field label="Password" type="password" value={password}
        onChange={v => { setPassword(v); setErrors(p => ({ ...p, password: "" })); }}
        error={errors.password} disabled={loading}
        hint="At least 8 characters" />
      <Field label="Confirm password" type="password" value={confirm}
        onChange={v => { setConfirm(v); setErrors(p => ({ ...p, confirm: "" })); }}
        error={errors.confirm} disabled={loading} />

      {formError && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#dc2626" }}>
          {formError}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        style={{
          width: "100%", padding: "11px", background: loading ? "#9ca3af" : "#111",
          color: "#fff", border: "none", borderRadius: 8,
          fontSize: 14, fontWeight: 500, cursor: loading ? "not-allowed" : "pointer",
          fontFamily: "inherit", marginTop: 4,
        }}
      >
        {loading ? "Creating account…" : "Create Account"}
      </button>

      <p style={{ fontSize: 11.5, color: "#aaa", textAlign: "center", lineHeight: 1.5 }}>
        By creating an account you agree to our{" "}
        <a href="/terms" target="_blank" style={{ color: "#555", textDecoration: "underline" }}>Terms</a>
        {" "}and{" "}
        <a href="/privacy" target="_blank" style={{ color: "#555", textDecoration: "underline" }}>Privacy Policy</a>.
      </p>
    </form>
  );
}

/* ── Main modal ── */
type Tab = "signin" | "signup";

interface UserAuthModalProps {
  onClose: () => void;
  defaultTab?: Tab;
}

export default function UserAuthModal({ onClose, defaultTab = "signin" }: UserAuthModalProps) {
  const [tab, setTab] = useState<Tab>(defaultTab);

  function handleSuccess() {
    onClose();
  }

  return (
    /* Backdrop */
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 1000,
        background: "rgba(0,0,0,0.35)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 16,
      }}
    >
      {/* Modal */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "#fff", borderRadius: 14,
          width: "100%", maxWidth: 420,
          boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
          padding: "clamp(18px, 5vw, 28px) clamp(16px, 5vw, 28px) 24px",
          position: "relative",
          margin: "0 12px",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          style={{
            position: "absolute", top: 16, right: 16,
            background: "none", border: "none", cursor: "pointer",
            color: "#aaa", padding: 4, borderRadius: 6,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >
          <CloseIcon />
        </button>

        {/* Logo + title */}
        <div style={{ textAlign: "center", marginBottom: 22 }}>
          <div style={{
            width: 36, height: 36, border: "1.5px solid #1a1a1a",
            borderRadius: 6, display: "inline-flex", alignItems: "center",
            justifyContent: "center", fontSize: 18, marginBottom: 10,
          }}>◈</div>
          <h2 style={{ fontSize: 17, fontWeight: 600, color: "#111", marginBottom: 2 }}>NLSChat</h2>
          <p style={{ fontSize: 13, color: "#888" }}>
            {tab === "signin" ? "Welcome back — sign in to continue" : "Create your free account"}
          </p>
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex", borderRadius: 9,
          background: "#f3f3f1", padding: 3, marginBottom: 22,
        }}>
          {(["signin", "signup"] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1, padding: "8px 0", borderRadius: 7,
                fontSize: 13, fontWeight: tab === t ? 500 : 400,
                color: tab === t ? "#111" : "#777",
                background: tab === t ? "#fff" : "transparent",
                border: "none", cursor: "pointer", fontFamily: "inherit",
                boxShadow: tab === t ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                transition: "all 0.15s",
              }}
            >
              {t === "signin" ? "Sign In" : "Create Account"}
            </button>
          ))}
        </div>

        {tab === "signin" && <SignInForm onSuccess={handleSuccess} />}
        {tab === "signup" && <SignUpForm onSuccess={handleSuccess} />}
      </div>
    </div>
  );
}
