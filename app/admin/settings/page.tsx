"use client";

import { useState } from "react";
import AdminShell from "@/modules/admin/shell/AdminShell";

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className="flex-shrink-0 w-10 h-5 rounded-full relative transition-colors duration-200"
      style={{ background: enabled ? "#1C1917" : "#E0DDD8" }}
    >
      <span className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200"
        style={{ transform: enabled ? "translateX(20px)" : "translateX(0)" }} />
    </button>
  );
}

function SettingRow({ label, description, children }: { label: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-4" style={{ borderBottom: "1px solid #F5F2ED" }}>
      <div className="flex-1 mr-6">
        <p className="text-[13px] font-medium text-[#1C1917]">{label}</p>
        <p className="text-[12px] text-[#9CA3AF] mt-0.5">{description}</p>
      </div>
      {children}
    </div>
  );
}

function SectionCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl overflow-hidden mb-4" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
      <div className="px-6 pt-5 pb-4" style={{ borderBottom: "1px solid #F0EDE8" }}>
        <p className="text-[14px] font-semibold text-[#1C1917]">{title}</p>
        {subtitle && <p className="text-[12px] text-[#9CA3AF] mt-0.5">{subtitle}</p>}
      </div>
      <div className="px-6">{children}</div>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [aiActive,          setAiActive]          = useState(true);
  const [smsEnabled,        setSmsEnabled]         = useState(true);
  const [voiceEnabled,      setVoiceEnabled]       = useState(true);
  const [adBoostEnabled,    setAdBoostEnabled]     = useState(true);
  const [maintenanceMode,   setMaintenanceMode]    = useState(false);
  const [emailAlerts,       setEmailAlerts]        = useState(true);
  const [autoVerifyId,      setAutoVerifyId]       = useState(false);
  const [widgetApiOpen,     setWidgetApiOpen]      = useState(true);
  const [rateLimit,         setRateLimit]          = useState("120");
  const [maxBoost,          setMaxBoost]           = useState("10");
  const [freeTokens,        setFreeTokens]         = useState("3000000");
  const [saved,             setSaved]              = useState(false);

  async function handleSave() {
    await new Promise(r => setTimeout(r, 800));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  const inputClass = "text-[13px] font-medium text-[#1C1917] rounded-lg px-3 py-1.5 outline-none w-[140px]";
  const inputStyle = { background: "#F5F2ED", border: "1px solid #E0DDD8" };

  return (
    <AdminShell>
      <div className="px-8 py-7 max-w-[760px] mx-auto">

        <div className="flex items-center justify-between mb-7">
          <div>
            <h1 className="text-[22px] font-semibold text-[#1C1917]">Platform Settings</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">Global configuration for the NLS platform</p>
          </div>
          <button
            onClick={handleSave}
            className="text-[13px] font-medium text-white px-5 py-2 rounded-xl transition-all"
            style={{ background: saved ? "#2A7D4F" : "#1C1917" }}
            onMouseEnter={e => { if (!saved) e.currentTarget.style.background = "#2C2A28"; }}
            onMouseLeave={e => { if (!saved) e.currentTarget.style.background = "#1C1917"; }}
          >
            {saved ? "✓ Saved" : "Save Changes"}
          </button>
        </div>

        {/* AI & Channels */}
        <SectionCard title="AI & Channels" subtitle="Control which intake channels and AI features are active">
          <SettingRow label="AI Agent (Lydia)" description="Enable the AI intake agent across all conversations">
            <Toggle enabled={aiActive} onChange={setAiActive} />
          </SettingRow>
          <SettingRow label="SMS Intake" description="Allow users to initiate cases via SMS">
            <Toggle enabled={smsEnabled} onChange={setSmsEnabled} />
          </SettingRow>
          <SettingRow label="Voice Intake (Twilio)" description="Accept inbound calls for case intake via voice">
            <Toggle enabled={voiceEnabled} onChange={setVoiceEnabled} />
          </SettingRow>
          <SettingRow label="Embed Widget API" description="Allow developers to embed NLS chat widgets on external sites">
            <Toggle enabled={widgetApiOpen} onChange={setWidgetApiOpen} />
          </SettingRow>
        </SectionCard>

        {/* Tokens & Limits */}
        <SectionCard title="Tokens & Rate Limits" subtitle="Configure token quotas and API rate limits">
          <SettingRow label="Free Tier Token Allowance" description="Monthly token budget for freemium users (resets monthly)">
            <input className={inputClass} style={inputStyle} value={freeTokens} onChange={e => setFreeTokens(e.target.value)} />
          </SettingRow>
          <SettingRow label="API Rate Limit (req/min)" description="Max requests per minute per IP across all API routes">
            <input className={inputClass} style={inputStyle} value={rateLimit} onChange={e => setRateLimit(e.target.value)} />
          </SettingRow>
          <SettingRow label="Max Ad Boost (%)" description="Maximum score boost an ad campaign can apply to provider matching">
            <div className="flex items-center gap-1.5">
              <input className={inputClass} style={inputStyle} value={maxBoost} onChange={e => setMaxBoost(e.target.value)} />
              <span className="text-[13px] text-[#9CA3AF]">%</span>
            </div>
          </SettingRow>
        </SectionCard>

        {/* Verification */}
        <SectionCard title="Verification Automation" subtitle="Control which verification steps run automatically">
          <SettingRow label="Auto-approve ID checks" description="Automatically mark providers verified when Stripe Identity passes (no admin review needed)">
            <Toggle enabled={autoVerifyId} onChange={setAutoVerifyId} />
          </SettingRow>
          <SettingRow label="Ad Boost System" description="Enable the ad campaign boost component in provider matching scores">
            <Toggle enabled={adBoostEnabled} onChange={setAdBoostEnabled} />
          </SettingRow>
        </SectionCard>

        {/* Alerts & Maintenance */}
        <SectionCard title="Operations">
          <SettingRow label="Admin Alert Emails" description="Send platform error and flag alerts to all super admins">
            <Toggle enabled={emailAlerts} onChange={setEmailAlerts} />
          </SettingRow>
          <SettingRow label="Maintenance Mode" description="Take the platform offline for users while keeping admin access active">
            <div className="flex items-center gap-2">
              {maintenanceMode && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full" style={{ background: "#FEE2E2", color: "#A0362A" }}>
                  ACTIVE
                </span>
              )}
              <Toggle enabled={maintenanceMode} onChange={setMaintenanceMode} />
            </div>
          </SettingRow>
        </SectionCard>

        {/* Danger zone */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)", border: "1px solid #FEE2E2" }}>
          <div className="px-6 pt-5 pb-4" style={{ borderBottom: "1px solid #FEE2E2" }}>
            <p className="text-[14px] font-semibold" style={{ color: "#A0362A" }}>Danger Zone</p>
            <p className="text-[12px] text-[#9CA3AF] mt-0.5">Irreversible platform actions — proceed with extreme caution</p>
          </div>
          <div className="px-6">
            {[
              { label: "Flush AI context cache",       desc: "Clears all cached AI conversation contexts. Active conversations will lose memory." },
              { label: "Reset all token balances",     desc: "Resets every user and firm token balance to their plan defaults. Cannot be undone." },
              { label: "Purge unverified providers",   desc: "Permanently removes all providers still in onboarding after 90 days." },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between py-4" style={{ borderBottom: "1px solid #FEF2F2" }}>
                <div className="flex-1 mr-6">
                  <p className="text-[13px] font-medium text-[#1C1917]">{item.label}</p>
                  <p className="text-[12px] text-[#9CA3AF] mt-0.5">{item.desc}</p>
                </div>
                <button
                  className="text-[12px] font-medium px-3.5 py-1.5 rounded-full flex-shrink-0 transition-colors"
                  style={{ border: "1px solid #FCA5A5", color: "#A0362A" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FEE2E2")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  Run
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </AdminShell>
  );
}
