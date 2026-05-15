"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import UserSidebar from "@/components/layout/UserSidebar";

const ISSUE_TYPES = [
  "Immigration", "Family Law", "Housing / Tenant Rights",
  "Criminal Defense", "Employment", "Civil Rights", "Other",
];

const LANGUAGES = ["English", "Spanish", "French", "Portuguese", "Mandarin", "Arabic", "Other"];

const URGENCY_OPTIONS = [
  { value: "Low",      label: "Low" },
  { value: "Normal",   label: "Normal" },
  { value: "Urgent",   label: "Urgent" },
  { value: "Emergency",label: "Emergency" },
];

const IntakeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="1"/>
    <path d="M9 12h6M9 16h4"/>
  </svg>
);

const ChevronDown = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const fieldStyle: React.CSSProperties = {
  width: "100%", padding: "10px 14px", fontSize: 14,
  border: "1px solid #e0e0dc", borderRadius: 8, color: "#111",
  background: "#fff", outline: "none", fontFamily: "inherit",
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  display: "block", fontSize: 13, fontWeight: 500, color: "#1C1917", marginBottom: 6,
};

const sectionLabelStyle: React.CSSProperties = {
  fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "#6B6661",
  textTransform: "uppercase", marginBottom: 16,
};

export default function IntakePage() {
  const router = useRouter();
  const [fullName,   setFullName]   = useState("");
  const [email,      setEmail]      = useState("");
  const [phone,      setPhone]      = useState("");
  const [language,   setLanguage]   = useState("");
  const [state,      setState]      = useState("");
  const [issueType,  setIssueType]  = useState("");
  const [urgency,    setUrgency]    = useState("Normal");
  const [description,setDescription]= useState("");
  const [hasDocs,    setHasDocs]    = useState<"yes" | "no" | "">("");
  const [loading,    setLoading]    = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    setLoading(false);
    router.push("/dashboard");
  }

  const canSubmit = fullName && email && issueType && description;

  return (
    <div className="flex h-screen bg-white">
      <UserSidebar />
      <main className="flex-1 overflow-y-auto ml-0 md:ml-[60px] lg:ml-[220px] pb-24 md:pb-10">
        <div className="max-w-[780px] mx-auto px-4 sm:px-8 pt-8 sm:pt-10">

          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <div style={{ width: 52, height: 52, borderRadius: 12, background: "#F5F2ED", display: "flex", alignItems: "center", justifyContent: "center", color: "#5A6070", flexShrink: 0 }}>
              <IntakeIcon />
            </div>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: "#111", marginBottom: 3 }}>Legal Intake Request</h1>
              <p style={{ fontSize: 13, color: "#16a34a" }}>Organize your issue for professional review.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* ── Personal Information ── */}
            <p style={sectionLabelStyle}>Personal Information</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 mb-5">
              <div>
                <label style={labelStyle}>Full Name <span style={{ color: "#A0362A" }}>*</span></label>
                <input style={fieldStyle} value={fullName} onChange={e => setFullName(e.target.value)}
                  onFocus={e => (e.target.style.borderColor = "#5B5BD6")}
                  onBlur={e  => (e.target.style.borderColor = "#e0e0dc")} />
              </div>
              <div>
                <label style={labelStyle}>Email <span style={{ color: "#A0362A" }}>*</span></label>
                <input type="email" style={fieldStyle} value={email} onChange={e => setEmail(e.target.value)}
                  onFocus={e => (e.target.style.borderColor = "#5B5BD6")}
                  onBlur={e  => (e.target.style.borderColor = "#e0e0dc")} />
              </div>
              <div>
                <label style={labelStyle}>Phone</label>
                <input type="tel" style={fieldStyle} value={phone} onChange={e => setPhone(e.target.value)}
                  onFocus={e => (e.target.style.borderColor = "#5B5BD6")}
                  onBlur={e  => (e.target.style.borderColor = "#e0e0dc")} />
              </div>
              <div>
                <label style={labelStyle}>Preferred Language</label>
                <div style={{ position: "relative" }}>
                  <select style={{ ...fieldStyle, appearance: "none", paddingRight: 36, color: language ? "#111" : "#aaa" }}
                    value={language} onChange={e => setLanguage(e.target.value)}>
                    <option value="" disabled>Select language</option>
                    {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                  <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "#888" }}><ChevronDown /></span>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label style={labelStyle}>State / Jurisdiction</label>
              <input style={fieldStyle} placeholder="e.g., California" value={state} onChange={e => setState(e.target.value)}
                onFocus={e => (e.target.style.borderColor = "#5B5BD6")}
                onBlur={e  => (e.target.style.borderColor = "#e0e0dc")} />
            </div>

            <div style={{ height: 1, background: "#F0EDE8", marginBottom: 24 }} />

            {/* ── Legal Issue Details ── */}
            <p style={sectionLabelStyle}>Legal Issue Details</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 mb-5">
              <div>
                <label style={labelStyle}>Type of Legal Issue <span style={{ color: "#A0362A" }}>*</span></label>
                <div style={{ position: "relative" }}>
                  <select style={{ ...fieldStyle, appearance: "none", paddingRight: 36, color: issueType ? "#111" : "#aaa" }}
                    value={issueType} onChange={e => setIssueType(e.target.value)}>
                    <option value="" disabled>Select issue type</option>
                    {ISSUE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "#888" }}><ChevronDown /></span>
                </div>
              </div>
              <div>
                <label style={labelStyle}>Urgency</label>
                <div style={{ position: "relative" }}>
                  <select style={{ ...fieldStyle, appearance: "none", paddingRight: 36 }}
                    value={urgency} onChange={e => setUrgency(e.target.value)}>
                    {URGENCY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                  <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "#888" }}><ChevronDown /></span>
                </div>
              </div>
            </div>

            <div className="mb-5">
              <label style={labelStyle}>Description <span style={{ color: "#A0362A" }}>*</span></label>
              <textarea rows={5} style={{ ...fieldStyle, resize: "vertical" }}
                value={description} onChange={e => setDescription(e.target.value)}
                onFocus={e => (e.target.style.borderColor = "#5B5BD6")}
                onBlur={e  => (e.target.style.borderColor = "#e0e0dc")} />
            </div>

            <div className="mb-7">
              <label style={labelStyle}>Have you uploaded documents?</label>
              <div style={{ display: "flex", gap: 24 }}>
                {(["yes", "no"] as const).map(val => (
                  <label key={val} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "#333", cursor: "pointer" }}>
                    <input type="radio" name="hasDocs" value={val} checked={hasDocs === val}
                      onChange={() => setHasDocs(val)}
                      style={{ width: 16, height: 16, accentColor: "#5B5BD6" }} />
                    {val === "yes" ? "Yes" : "No"}
                  </label>
                ))}
              </div>
            </div>

            <button type="submit" disabled={!canSubmit || loading}
              style={{
                width: "100%", padding: "13px 0", borderRadius: 9, fontSize: 14,
                fontWeight: 500, color: "#fff", fontFamily: "inherit",
                background: canSubmit && !loading ? "#555" : "#aaa",
                border: "none", cursor: canSubmit && !loading ? "pointer" : "not-allowed",
                transition: "background 0.15s",
              }}>
              {loading ? "Submitting…" : "Create Intake Request"}
            </button>

            <p style={{ textAlign: "center", fontSize: 12, color: "#aaa", marginTop: 14 }}>
              This is not legal advice and does not create an attorney-client relationship.
            </p>
          </form>
        </div>
      </main>
    </div>
  );
}
