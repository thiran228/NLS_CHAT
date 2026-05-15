"use client";

import { useState } from "react";
import UserSidebar from "@/components/layout/UserSidebar";

const ShieldIcon = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

const cards = [
  {
    color: "blue" as const,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3a7fd5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    title: "Client Intake",
    desc: "Review and manage organized client intake requests with key details highlighted.",
  },
  {
    color: "green" as const,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2e9e5b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    ),
    title: "Document Organization",
    desc: "Access client-uploaded documents with AI-generated summaries and key points.",
  },
  {
    color: "purple" as const,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7c4dcc" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-1.14z"/>
        <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-1.14z"/>
      </svg>
    ),
    title: "AI-Assisted Preparation",
    desc: "Review AI chat summaries and prepared questions to streamline client consultations.",
  },
  {
    color: "orange" as const,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d4682a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
    title: "CRM / HubSpot Integration",
    desc: "Coming soon: Connect with your existing CRM for seamless workflow integration.",
  },
];

const iconBg: Record<string, string> = {
  blue: "#eaf2ff", green: "#eaf6ee", purple: "#f0eaff", orange: "#fff2ea",
};

export default function LegalProfessionalsPage() {
  const [form, setForm] = useState({ name: "", email: "", firm: "", role: "", message: "" });

  return (
    <div className="flex min-h-screen bg-white">
      <UserSidebar />
      <div className="flex flex-col flex-1 ml-0 md:ml-[60px] lg:ml-[220px]">
        {/* Header */}
        <div className="px-4 sm:px-7 pt-5 sm:pt-6 pb-4" style={{ borderBottom: "1px solid #eee" }}>
          <h1 style={{ fontSize: 20, fontWeight: 500, color: "#111", marginBottom: 4 }}>Legal Professionals &amp; Partners</h1>
          <p style={{ fontSize: 13, color: "#888" }}>Tools for attorneys, firms, nonprofits, intake teams, and legal-service partners.</p>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-7 py-5 pb-24 md:pb-7">
          {/* Hero */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, marginBottom: 28, textAlign: "center" }}>
            <div style={{ width: 72, height: 72, background: "#f0f0ee", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ShieldIcon />
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 500, color: "#111" }}>Professional Workspace</h2>
            <p style={{ fontSize: 13.5, color: "#777", maxWidth: 400, lineHeight: 1.6 }}>
              Access client intakes, review organized documents, and leverage AI-assisted preparation tools for your practice.
            </p>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {cards.map(card => (
              <div key={card.title}
                style={{ border: "1px solid #e5e5e0", borderRadius: 12, padding: 20, background: "#fff" }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#f7f7f5"; (e.currentTarget as HTMLElement).style.borderColor = "#d5d5d0"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "#fff"; (e.currentTarget as HTMLElement).style.borderColor = "#e5e5e0"; }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 8, background: iconBg[card.color], display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {card.icon}
                  </div>
                  <div>
                    <h3 style={{ fontSize: 14, fontWeight: 500, color: "#111", marginBottom: 4 }}>{card.title}</h3>
                    <p style={{ fontSize: 12.5, color: "#777", lineHeight: 1.5 }}>{card.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Access form */}
          <div style={{ border: "1px solid #e5e5e0", borderRadius: 12, padding: 22 }}>
            <h3 style={{ fontSize: 15, fontWeight: 500, color: "#111", marginBottom: 4 }}>Request Professional Access</h3>
            <p style={{ fontSize: 13, color: "#888", marginBottom: 18 }}>Submit your information to get access to the professional portal.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
              {[
                { key: "name",  label: "Name *",  placeholder: "Your full name" },
                { key: "email", label: "Email *", placeholder: "you@organization.com" },
              ].map(f => (
                <div key={f.key} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <label style={{ fontSize: 12.5, color: "#333" }}>{f.label}</label>
                  <input
                    value={form[f.key as keyof typeof form]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    style={{ border: "1px solid #d5d5d0", borderRadius: 8, padding: "8px 11px", fontSize: 13, color: "#111", outline: "none", fontFamily: "inherit" }}
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
              {[
                { key: "firm", label: "Firm / Organization", placeholder: "Your organization name" },
                { key: "role", label: "Role",                placeholder: "e.g., Attorney, Paralegal" },
              ].map(f => (
                <div key={f.key} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <label style={{ fontSize: 12.5, color: "#333" }}>{f.label}</label>
                  <input
                    value={form[f.key as keyof typeof form]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    style={{ border: "1px solid #d5d5d0", borderRadius: 8, padding: "8px 11px", fontSize: 13, color: "#111", outline: "none", fontFamily: "inherit" }}
                  />
                </div>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5, marginBottom: 16 }}>
              <label style={{ fontSize: 12.5, color: "#333" }}>Message</label>
              <textarea
                value={form.message}
                onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                placeholder="Tell us about your practice and how you plan to use NLSChat…"
                rows={4}
                style={{ border: "1px solid #d5d5d0", borderRadius: 8, padding: "8px 11px", fontSize: 13, color: "#111", outline: "none", fontFamily: "inherit", resize: "vertical" }}
              />
            </div>
            <button
              style={{ width: "100%", padding: 12, background: "#666", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#444"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#666"; }}>
              Request Professional Access
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
