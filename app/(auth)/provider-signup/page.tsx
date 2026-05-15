"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores";
import { register, login, getMe } from "@/lib/api/auth";
import { providersApi, firmsApi } from "@/lib/api";

const INDUSTRY_IDS: Record<string, string> = {
  "Legal":         "a0000000-0000-0000-0000-000000000001",
  "Finance":       "a0000000-0000-0000-0000-000000000002",
  "Healthcare":    "a0000000-0000-0000-0000-000000000003",
  "Mental Health": "a0000000-0000-0000-0000-000000000004",
  "Real Estate":   "a0000000-0000-0000-0000-000000000005",
  "Immigration":   "a0000000-0000-0000-0000-000000000006",
  "Accounting":    "a0000000-0000-0000-0000-000000000007",
};

const INDUSTRIES    = Object.keys(INDUSTRY_IDS);
const JURISDICTIONS = ["CA", "NY", "TX", "FL", "IL", "WA", "AU", "GB", "Other"];
const LANGUAGES     = ["English", "Spanish", "French", "Mandarin", "Arabic", "Hindi"];
const SPECIALTIES: Record<string, string[]> = {
  "Legal":         ["Family Law", "Criminal Defense", "Immigration", "Corporate", "Employment", "Real Estate Law", "IP", "Personal Injury"],
  "Finance":       ["Tax Advisory", "Financial Planning", "CPA Services", "Investment Advice"],
  "Healthcare":    ["General Practice", "Specialist Consultation", "Mental Health", "Telehealth"],
  "Mental Health": ["Therapy", "Counseling", "Psychiatry", "Group Therapy"],
  "Real Estate":   ["Residential", "Commercial", "Property Management", "Title & Escrow"],
  "Immigration":   ["Visa Applications", "Citizenship", "Asylum", "Work Permits"],
  "Accounting":    ["Tax Preparation", "Auditing", "Bookkeeping", "Payroll"],
};

const TOTAL = 2;

// ── UI Primitives ─────────────────────────────────────────────────────────────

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
      <div className="w-full max-w-[520px] rounded-[28px] px-5 py-8 sm:px-10 sm:py-10"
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
      className="px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all"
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

export default function ProviderSignupPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();

  const [step,     setStep]     = useState(0);
  const [loading,  setLoading]  = useState(false);
  const [apiError, setApiError] = useState("");
  const [errors,   setErrors]   = useState<Record<string, string>>({});

  // Step 0 — Account
  const [firstName, setFirstName] = useState("");
  const [lastName,  setLastName]  = useState("");
  const [email,     setEmail]     = useState("");
  const [password,  setPassword]  = useState("");
  const [phone,     setPhone]     = useState("");

  // Step 1 — Industry + Firm
  const [industry,  setIndustry]  = useState("");
  const [firmId,    setFirmId]    = useState("");
  const [validatingFirm, setValidatingFirm] = useState(false);

  // Step 2 — Profile
  const [title,        setTitle]        = useState("");
  const [bio,          setBio]          = useState("");
  const [specialties,  setSpecialties]  = useState<string[]>([]);
  const [jurisdictions,setJurisdictions]= useState<string[]>([]);
  const [languages,    setLanguages]    = useState<string[]>(["English"]);
  const [website,      setWebsite]      = useState("");
  const [linkedin,     setLinkedin]     = useState("");

  function setErr(f: string, m: string) { setErrors(p => ({ ...p, [f]: m })); }
  function clrErr(f: string) { setErrors(p => { const n = { ...p }; delete n[f]; return n; }); }
  function toggle<T>(arr: T[], item: T): T[] { return arr.includes(item) ? arr.filter(x => x !== item) : [...arr, item]; }

  // Pydantic v2 returns detail as an array of {type,loc,msg,input,ctx} objects.
  // Extract a readable string so React doesn't crash trying to render an object.
  function extractError(err: any): string {
    const raw = err?.detail ?? err?.message;
    if (!raw) return "Something went wrong. Please try again.";
    if (Array.isArray(raw)) return raw.map((e: any) => e?.msg ?? JSON.stringify(e)).join("; ");
    if (typeof raw === "string") return raw;
    return "Something went wrong. Please try again.";
  }

  async function validateAndNext() {
    // Account validation
    let ok = true;
    if (!firstName.trim()) { setErr("firstName", "Required"); ok = false; }
    if (!lastName.trim())  { setErr("lastName",  "Required"); ok = false; }
    if (!email.trim() || !email.includes("@")) { setErr("email", "Valid email required"); ok = false; }
    if (password.length < 8) { setErr("password", "At least 8 characters"); ok = false; }
    if (!industry) { setErr("industry", "Select an industry"); ok = false; }
    if (!firmId.trim()) { setErr("firmId", "Firm name or ID is required"); ok = false; }
    if (!ok) return;

    // Resolve firm name → UUID
    setValidatingFirm(true);
    try {
      let resolvedId = firmId.trim();
      try {
        const firm = await firmsApi.get(resolvedId);
        resolvedId = (firm as any).firm_id ?? (firm as any).id ?? resolvedId;
      } catch {
        const firms = await firmsApi.list();
        const input = firmId.trim().toLowerCase();
        const match = firms.find(f =>
          (f.name?.toLowerCase() ?? "") === input ||
          (f.name?.toLowerCase() ?? "").includes(input) ||
          (f.slug?.toLowerCase() ?? "") === input ||
          (f.slug?.toLowerCase() ?? "").includes(input)
        );
        const matchedId = match ? ((match as any).firm_id ?? (match as any).id) : undefined;
        if (!matchedId) { setErr("firmId", "Firm not found. Check the firm name and try again."); return; }
        resolvedId = matchedId;
      }
      setFirmId(resolvedId);
      clrErr("firmId");
      setApiError("");
      setStep(1);
    } catch {
      setErr("firmId", "Firm not found. Check the firm name and try again.");
    } finally {
      setValidatingFirm(false);
    }
  }

  async function handleSubmit() {
    if (!title.trim()) { setErr("title", "Title is required"); return; }
    if (!bio.trim())   { setErr("bio",   "Bio is required");   return; }
    if (!firmId)       { setErr("firmId", "Firm not resolved — go back and re-enter your firm name"); return; }

    setLoading(true); setApiError("");
    try {
      const industryId = INDUSTRY_IDS[industry];

      // 1. Register the user account — backend requires industry_id + firm_id for provider role
      await register({
        email,
        password,
        full_name:   `${firstName} ${lastName}`.trim(),
        role:        "provider",
        industry_id: industryId,
        firm_id:     firmId,
        phone:       phone || undefined,
      } as any);

      // 2. Login to get token
      const tokens = await login({ email, password });

      // 3. Create provider profile
      const providerRes = await providersApi.create({
        full_name:    `${firstName} ${lastName}`.trim(),
        industry_id:  industryId,
        firm_id:      firmId.trim(),
        title,
        bio,
        specialties,
        jurisdictions,
        languages,
        website_url:  website  || undefined,
        linkedin_url: linkedin || undefined,
      }, tokens.access_token);

      // 4. Get profile
      const profile = await getMe(tokens.access_token);

      // 5. Set auth
      setUser(
        { id: profile.id, name: profile.full_name, email: profile.email,
          role: "provider", provider_id: providerRes.provider_id ?? profile.provider_id },
        tokens.access_token,
        tokens.refresh_token,
      );

      router.push("/provider/dashboard");

    } catch (err: any) {
      setApiError(extractError(err));
    } finally {
      setLoading(false);
    }
  }

  // ── Step 0: Account + Industry + Firm ────────────────────────────────────
  if (step === 0) return (
    <Shell>
      <div className="flex items-center gap-2.5 mb-6"><NLSGem /><span className="text-[14px] font-bold text-[#2A7D4F]">Provider Registration</span></div>
      <StepDots current={0} />
      <h2 className="text-[22px] font-bold text-[#1C1917] mb-1">Create your account</h2>
      <p className="text-[13px] text-[#9CA3AF] mb-7">Account details and firm association</p>

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><Label text="First name" required /><Input value={firstName} onChange={v => { setFirstName(v); clrErr("firstName"); }} placeholder="Jane" autoFocus error={errors.firstName} /></div>
          <div><Label text="Last name" required /><Input value={lastName} onChange={v => { setLastName(v); clrErr("lastName"); }} placeholder="Smith" error={errors.lastName} /></div>
        </div>
        <div><Label text="Email" required /><Input type="email" value={email} onChange={v => { setEmail(v); clrErr("email"); }} placeholder="jane@yourfirm.com" error={errors.email} /></div>
        <div><Label text="Password" required /><PasswordInput value={password} onChange={v => { setPassword(v); clrErr("password"); }} error={errors.password} /></div>
        <div><Label text="Phone" /><Input type="tel" value={phone} onChange={setPhone} placeholder="+1 555 000 0000" /></div>

        <div style={{ borderTop: "1px solid #E8E4DF", paddingTop: 16 }}>
          <Label text="Industry" required />
          <div className="flex flex-wrap gap-2">
            {INDUSTRIES.map(ind => <Pill key={ind} label={ind} selected={industry === ind} onClick={() => { setIndustry(ind); setSpecialties([]); clrErr("industry"); }} />)}
          </div>
          {errors.industry && <p className="text-[12px] mt-1.5" style={{ color: "#C4540A" }}>{errors.industry}</p>}
        </div>

        <div>
          <Label text="Firm name" required />
          <Input value={firmId} onChange={v => { setFirmId(v); clrErr("firmId"); }}
            placeholder="e.g. Hartley & Associates" error={errors.firmId} />
          <p className="text-[11px] mt-1 pl-1" style={{ color: "#9CA3AF" }}>
            Enter your firm's name — ask your firm admin if unsure
          </p>
        </div>
      </div>

      {apiError && <p className="text-[13px] mt-4 text-center" style={{ color: "#C4540A" }}>{apiError}</p>}
      <NavButtons
        onContinue={validateAndNext}
        label={validatingFirm ? "Validating…" : "Continue"}
        disabled={validatingFirm}
      />

      <p className="text-center text-[12px] mt-4" style={{ color: "#9CA3AF" }}>
        Already have an account?{" "}
        <button onClick={() => router.push("/provider-email-login")} className="font-medium underline" style={{ color: "#2A7D4F" }}>Sign in</button>
      </p>
    </Shell>
  );

  // ── Step 1: Profile ───────────────────────────────────────────────────────
  return (
    <Shell>
      <div className="flex items-center gap-2.5 mb-6"><NLSGem /><span className="text-[14px] font-bold text-[#2A7D4F]">Provider Registration</span></div>
      <StepDots current={1} />
      <h2 className="text-[22px] font-bold text-[#1C1917] mb-1">Your profile</h2>
      <p className="text-[13px] text-[#9CA3AF] mb-7">This is what clients see when they find you</p>

      <div className="space-y-5">
        <div><Label text="Professional title" required /><Input value={title} onChange={v => { setTitle(v); clrErr("title"); }} placeholder="e.g. Family Law Attorney" autoFocus error={errors.title} /></div>

        <div>
          <Label text="Bio" required />
          <div className="rounded-[14px]" style={{ background: "white", border: `1.5px solid ${errors.bio ? "#F5C5A8" : "transparent"}` }}>
            <textarea rows={3} placeholder="Describe your experience and what sets you apart…"
              className="w-full px-4 py-3.5 bg-transparent outline-none text-[14px] resize-none" style={{ color: "#1C1917" }}
              value={bio} onChange={e => { setBio(e.target.value); clrErr("bio"); }}
              onFocus={e => { const p = e.currentTarget.parentElement; if (p) p.style.borderColor = "#2A7D4F"; }}
              onBlur={e => { const p = e.currentTarget.parentElement; if (p) p.style.borderColor = errors.bio ? "#F5C5A8" : "transparent"; }}
            />
          </div>
          {errors.bio && <p className="text-[12px] mt-1 pl-1" style={{ color: "#C4540A" }}>{errors.bio}</p>}
        </div>

        {industry && SPECIALTIES[industry] && (
          <div>
            <Label text="Specialties" />
            <div className="flex flex-wrap gap-2">
              {SPECIALTIES[industry].map(s => <Pill key={s} label={s} selected={specialties.includes(s)} onClick={() => setSpecialties(toggle(specialties, s))} />)}
            </div>
          </div>
        )}

        <div>
          <Label text="Jurisdictions" />
          <div className="flex flex-wrap gap-2">
            {JURISDICTIONS.map(j => <Pill key={j} label={j} selected={jurisdictions.includes(j)} onClick={() => setJurisdictions(toggle(jurisdictions, j))} />)}
          </div>
        </div>

        <div>
          <Label text="Languages" />
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map(l => <Pill key={l} label={l} selected={languages.includes(l)} onClick={() => setLanguages(toggle(languages, l))} />)}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><Label text="Website" /><Input value={website} onChange={setWebsite} placeholder="https://yoursite.com" /></div>
          <div><Label text="LinkedIn" /><Input value={linkedin} onChange={setLinkedin} placeholder="https://linkedin.com/in/…" /></div>
        </div>
      </div>

      {apiError && <p className="text-[13px] mt-5 text-center" style={{ color: "#C4540A" }}>{apiError}</p>}
      <NavButtons onBack={() => setStep(0)} onContinue={handleSubmit} label="Create Provider Account" loading={loading} />
    </Shell>
  );
}
