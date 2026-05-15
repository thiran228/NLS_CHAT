"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores";
import { register, login, getMe } from "@/lib/api/auth";
import { firmsApi } from "@/lib/api";

const INDUSTRY_IDS: Record<string, string> = {
  "Legal":         "a0000000-0000-0000-0000-000000000001",
  "Finance":       "a0000000-0000-0000-0000-000000000002",
  "Healthcare":    "a0000000-0000-0000-0000-000000000003",
  "Mental Health": "a0000000-0000-0000-0000-000000000004",
  "Real Estate":   "a0000000-0000-0000-0000-000000000005",
  "Immigration":   "a0000000-0000-0000-0000-000000000006",
  "Accounting":    "a0000000-0000-0000-0000-000000000007",
};

const INDUSTRIES = Object.keys(INDUSTRY_IDS);
const COUNTRIES  = ["US", "AU", "GB", "CA", "NZ", "Other"];
const TOTAL      = 2;

// ── UI primitives ─────────────────────────────────────────────────────────────

const NLSGem = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
    <path d="M12 2L3 8.5l9 13 9-13L12 2z" fill="#2A7D4F" opacity="0.12"/>
    <path d="M12 2L3 8.5h18L12 2z" fill="#2A7D4F"/>
    <path d="M3 8.5L12 21.5V8.5H3z" fill="#2A7D4F" opacity="0.55"/>
    <path d="M21 8.5L12 21.5V8.5h9z" fill="#2A7D4F" opacity="0.38"/>
  </svg>
);

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10" style={{ background: "#EDEAE5" }}>
      <div className="w-full max-w-[500px] rounded-[28px] px-5 py-8 sm:px-10 sm:py-10"
        style={{ background: "#F5F2ED", boxShadow: "0 4px 32px rgba(0,0,0,0.10)" }}>
        {children}
      </div>
    </div>
  );
}

function StepDots({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-2 mb-7">
      {Array.from({ length: TOTAL }).map((_, i) => (
        <div key={i} className="rounded-full transition-all duration-300"
          style={{ width: i === current ? 28 : 8, height: 8,
            background: i === current ? "#2A7D4F" : i < current ? "#8FC9AB" : "#E0DDD8" }} />
      ))}
    </div>
  );
}

function Label({ text, required }: { text: string; required?: boolean }) {
  return (
    <p className="text-[13px] font-medium mb-1.5" style={{ color: "#6B6661" }}>
      {text}{required && <span className="ml-0.5" style={{ color: "#C4540A" }}>*</span>}
    </p>
  );
}

function Input({ value, onChange, placeholder, type = "text", autoFocus, error }: {
  value: string; onChange: (v: string) => void; placeholder?: string;
  type?: string; autoFocus?: boolean; error?: string;
}) {
  return (
    <div>
      <div className="rounded-[14px]" style={{ background: "white", border: `1.5px solid ${error ? "#F5C5A8" : "transparent"}`, minHeight: 50 }}>
        <input type={type} autoFocus={autoFocus} placeholder={placeholder} value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full px-4 py-3.5 bg-transparent outline-none text-[14px]" style={{ color: "#1C1917" }}
          onFocus={e => { const p = e.currentTarget.parentElement; if (p) p.style.borderColor = "#2A7D4F"; }}
          onBlur={e => { const p = e.currentTarget.parentElement; if (p) p.style.borderColor = error ? "#F5C5A8" : "transparent"; }}
        />
      </div>
      {error && <p className="text-[12px] mt-1 pl-1" style={{ color: "#C4540A" }}>{error}</p>}
    </div>
  );
}

function PasswordInput({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
  const [show, setShow] = useState(false);
  const strength = [value.length >= 8, /[A-Z]/.test(value), /[0-9]/.test(value), /[^A-Za-z0-9]/.test(value)].filter(Boolean).length;
  const barColor = strength <= 1 ? "#EF4444" : strength === 2 ? "#F97316" : strength === 3 ? "#EAB308" : "#22C55E";
  return (
    <div>
      <div className="relative rounded-[14px]" style={{ background: "white", border: `1.5px solid ${error ? "#F5C5A8" : "transparent"}`, minHeight: 50 }}>
        <input type={show ? "text" : "password"} placeholder="Create a password" value={value}
          onChange={e => onChange(e.target.value)}
          className="w-full px-4 py-3.5 pr-16 bg-transparent outline-none text-[14px]" style={{ color: "#1C1917" }}
          onFocus={e => { const p = e.currentTarget.parentElement; if (p) p.style.borderColor = "#2A7D4F"; }}
          onBlur={e => { const p = e.currentTarget.parentElement; if (p) p.style.borderColor = "transparent"; }}
        />
        <button type="button" onClick={() => setShow(s => !s)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[12px] font-semibold" style={{ color: "#6B6661" }}>
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {value.length > 0 && (
        <div className="flex gap-1 mt-1.5">
          {[1,2,3,4].map(i => <div key={i} className="flex-1 h-1.5 rounded-full" style={{ background: strength >= i ? barColor : "#E0DDD8" }} />)}
        </div>
      )}
      {error && <p className="text-[12px] mt-1 pl-1" style={{ color: "#C4540A" }}>{error}</p>}
    </div>
  );
}

function Pill({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className="px-4 py-2 rounded-full text-[13px] font-medium transition-all"
      style={{ background: selected ? "#2A7D4F" : "white", color: selected ? "white" : "#6B6661",
        border: "1.5px solid", borderColor: selected ? "#2A7D4F" : "#E0DDD8" }}>
      {label}
    </button>
  );
}

function NavButtons({ onBack, onContinue, label = "Continue", disabled, loading }: {
  onBack?: () => void; onContinue: () => void; label?: string; disabled?: boolean; loading?: boolean;
}) {
  return (
    <div className="flex gap-3 mt-8">
      {onBack && (
        <button type="button" onClick={onBack}
          className="px-5 py-3 rounded-[14px] text-[14px] font-medium flex-shrink-0"
          style={{ background: "white", border: "1.5px solid #E0DDD8", color: "#6B6661" }}>
          ← Back
        </button>
      )}
      <button type="button" onClick={onContinue} disabled={disabled || loading}
        className="flex-1 py-3.5 rounded-[14px] text-[14px] font-semibold text-white transition-all"
        style={{ background: (disabled || loading) ? "#8FC9AB" : "#2A7D4F", cursor: (disabled || loading) ? "not-allowed" : "pointer" }}
        onMouseEnter={e => { if (!disabled && !loading) e.currentTarget.style.background = "#1E6040"; }}
        onMouseLeave={e => { if (!disabled && !loading) e.currentTarget.style.background = "#2A7D4F"; }}>
        {loading ? "Please wait…" : label}
      </button>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function FirmSignupPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();

  const [step,    setStep]    = useState(0);
  const [loading, setLoading] = useState(false);
  const [apiError,setApiError]= useState("");
  const [errors,  setErrors]  = useState<Record<string, string>>({});

  // Step 0 — Admin account
  const [firstName, setFirstName] = useState("");
  const [lastName,  setLastName]  = useState("");
  const [email,     setEmail]     = useState("");
  const [password,  setPassword]  = useState("");
  const [phone,     setPhone]     = useState("");

  // Step 1 — Firm details
  const [firmName,    setFirmName]    = useState("");
  const [industry,    setIndustry]    = useState("");
  const [description, setDescription] = useState("");
  const [website,     setWebsite]     = useState("");
  const [city,        setCity]        = useState("");
  const [country,     setCountry]     = useState("US");

  function setErr(f: string, m: string) { setErrors(p => ({ ...p, [f]: m })); }
  function clrErr(f: string) { setErrors(p => { const n = { ...p }; delete n[f]; return n; }); }

  function validateStep0() {
    let ok = true;
    if (!firstName.trim()) { setErr("firstName", "First name is required"); ok = false; }
    if (!lastName.trim())  { setErr("lastName",  "Last name is required");  ok = false; }
    if (!email.trim() || !email.includes("@")) { setErr("email", "Valid email is required"); ok = false; }
    if (password.length < 8) { setErr("password", "At least 8 characters"); ok = false; }
    return ok;
  }

  function validateStep1() {
    let ok = true;
    if (!firmName.trim()) { setErr("firmName", "Firm name is required"); ok = false; }
    if (!industry)        { setErr("industry", "Select an industry");    ok = false; }
    return ok;
  }

  async function handleSubmit() {
    if (!validateStep1()) return;
    setLoading(true); setApiError("");

    try {
      // 1. Register as admin — only role that can create firms
      await register({
        email,
        password,
        full_name:  `${firstName} ${lastName}`.trim(),
        role:       "admin",
        admin_role: "moderator",
        phone:      phone || undefined,
      });

      // 2. Login to get token
      const tokens = await login({ email, password });

      // 3. Create the firm using the new admin token
      await firmsApi.create({
        name:        firmName,
        industry_id: INDUSTRY_IDS[industry],
        description: description || undefined,
        website_url: website     || undefined,
        city:        city        || undefined,
        country,
        email,
      }, tokens.access_token);

      // 4. Get profile
      const profile = await getMe(tokens.access_token);

      // 5. Set auth state and redirect to firm dashboard
      setUser(
        { id: profile.id, name: profile.full_name, email: profile.email,
          role: "firm_admin", firmName },
        tokens.access_token,
        tokens.refresh_token,
      );

      // Set the role cookie directly so middleware allows /firm routes.
      // Firm admins have JWT role "admin" (backend limitation), so the cookie
      // is the only way the middleware can distinguish them from system admins.
      document.cookie = "nls-user-role=firm_admin; path=/; SameSite=Strict; max-age=900";
      // Use location.href to bypass any cached middleware redirects in the router.
      window.location.href = "/firm/dashboard";

    } catch (err: any) {
      setApiError(err?.detail ?? err?.message ?? "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // ── Step 0: Admin account ─────────────────────────────────────────────────
  if (step === 0) return (
    <Shell>
      <div className="flex items-center gap-2.5 mb-6"><NLSGem /><span className="text-[14px] font-bold text-[#2A7D4F]">Firm Registration</span></div>
      <StepDots current={0} />
      <h2 className="text-[22px] font-bold text-[#1C1917] mb-1">Create your account</h2>
      <p className="text-[13px] text-[#9CA3AF] mb-7">This will be the admin account for your firm</p>

      <div className="space-y-4">
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-3">
          <div>
            <Label text="First name" required />
            <Input value={firstName} onChange={v => { setFirstName(v); clrErr("firstName"); }}
              placeholder="Jane" autoFocus error={errors.firstName} />
          </div>
          <div>
            <Label text="Last name" required />
            <Input value={lastName} onChange={v => { setLastName(v); clrErr("lastName"); }}
              placeholder="Hartley" error={errors.lastName} />
          </div>
        </div>

        <div>
          <Label text="Email" required />
          <Input type="email" value={email} onChange={v => { setEmail(v); clrErr("email"); }}
            placeholder="jane@yourfirm.com" error={errors.email} />
        </div>

        <div>
          <Label text="Password" required />
          <PasswordInput value={password} onChange={v => { setPassword(v); clrErr("password"); }} error={errors.password} />
        </div>

        <div>
          <Label text="Phone" />
          <Input type="tel" value={phone} onChange={setPhone} placeholder="+1 555 000 0000" />
        </div>
      </div>

      <NavButtons
        onContinue={() => { if (validateStep0()) { setApiError(""); setStep(1); } }}
        label="Continue"
      />

      <p className="text-center text-[12px] mt-4" style={{ color: "#9CA3AF" }}>
        Already have an account?{" "}
        <button onClick={() => router.push("/firm-email-login")} className="font-medium underline" style={{ color: "#2A7D4F" }}>
          Sign in
        </button>
      </p>
    </Shell>
  );

  // ── Step 1: Firm details ──────────────────────────────────────────────────
  return (
    <Shell>
      <div className="flex items-center gap-2.5 mb-6"><NLSGem /><span className="text-[14px] font-bold text-[#2A7D4F]">Firm Registration</span></div>
      <StepDots current={1} />
      <h2 className="text-[22px] font-bold text-[#1C1917] mb-1">About your firm</h2>
      <p className="text-[13px] text-[#9CA3AF] mb-7">Enter your firm's details to complete registration</p>

      <div className="space-y-5">
        <div>
          <Label text="Firm name" required />
          <Input value={firmName} onChange={v => { setFirmName(v); clrErr("firmName"); }}
            placeholder="e.g. Hartley & Associates" autoFocus error={errors.firmName} />
        </div>

        <div>
          <Label text="Industry" required />
          <div className="flex flex-wrap gap-2">
            {INDUSTRIES.map(ind => (
              <Pill key={ind} label={ind} selected={industry === ind}
                onClick={() => { setIndustry(ind); clrErr("industry"); }} />
            ))}
          </div>
          {errors.industry && <p className="text-[12px] mt-1.5" style={{ color: "#C4540A" }}>{errors.industry}</p>}
        </div>

        <div>
          <Label text="Description" />
          <div className="rounded-[14px]" style={{ background: "white", border: "1.5px solid transparent" }}>
            <textarea rows={3} placeholder="What does your firm do?"
              className="w-full px-4 py-3.5 bg-transparent outline-none text-[14px] resize-none" style={{ color: "#1C1917" }}
              value={description} onChange={e => setDescription(e.target.value)}
              onFocus={e => { const p = e.currentTarget.parentElement; if (p) p.style.borderColor = "#2A7D4F"; }}
              onBlur={e => { const p = e.currentTarget.parentElement; if (p) p.style.borderColor = "transparent"; }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <Label text="Website" />
            <Input value={website} onChange={setWebsite} placeholder="https://yourfirm.com" />
          </div>
          <div>
            <Label text="City" />
            <Input value={city} onChange={setCity} placeholder="e.g. New York" />
          </div>
        </div>

        <div>
          <Label text="Country" />
          <div className="flex flex-wrap gap-2">
            {COUNTRIES.map(c => <Pill key={c} label={c} selected={country === c} onClick={() => setCountry(c)} />)}
          </div>
        </div>
      </div>

      {apiError && <p className="text-[13px] mt-5 text-center" style={{ color: "#C4540A" }}>{apiError}</p>}

      <NavButtons
        onBack={() => setStep(0)}
        onContinue={handleSubmit}
        label="Create Firm Account"
        loading={loading}
        disabled={!firmName.trim() || !industry}
      />
    </Shell>
  );
}
