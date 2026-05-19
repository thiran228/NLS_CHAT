"use client";

import { useState } from "react";
import FirmShell from "@/modules/firm/shell/FirmShell";
import { useAuthStore } from "@/lib/stores";

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!on)}
      className="w-10 h-5 rounded-full relative transition-colors duration-200 flex-shrink-0"
      style={{ background: on ? "#2A7D4F" : "#E0DDD8" }}>
      <span className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200"
        style={{ transform: on ? "translateX(20px)" : "translateX(0)" }} />
    </button>
  );
}

function Row({ label, desc, children }: { label: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-4" style={{ borderBottom: "1px solid #F5F2ED" }}>
      <div className="flex-1 mr-6">
        <p className="text-[13px] font-medium text-[#1C1917]">{label}</p>
        <p className="text-[12px] text-[#9CA3AF] mt-0.5">{desc}</p>
      </div>
      {children}
    </div>
  );
}

function Card({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl overflow-hidden mb-4" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
      <div className="px-6 pt-5 pb-4" style={{ borderBottom: "1px solid #F0EDE8" }}>
        <p className="text-[14px] font-semibold text-[#1C1917]">{title}</p>
        {sub && <p className="text-[12px] text-[#9CA3AF] mt-0.5">{sub}</p>}
      </div>
      <div className="px-6">{children}</div>
    </div>
  );
}

export default function FirmSettingsPage() {
  const { user } = useAuthStore();
  const [firmName, setFirmName] = useState(user?.firmName ?? "Hartley & Associates");
  const [website, setWebsite]   = useState("https://hartley.law");
  const [emailAlerts, setEmailAlerts]       = useState(true);
  const [caseNotifs, setCaseNotifs]         = useState(true);
  const [memberAlerts, setMemberAlerts]     = useState(true);
  const [autoAssign, setAutoAssign]         = useState(false);
  const [requireApproval, setRequireApproval] = useState(true);
  const [saved, setSaved]                   = useState(false);

  async function handleSave() {
    await new Promise(r => setTimeout(r, 700));
    setSaved(true); setTimeout(() => setSaved(false), 2500);
  }

  const inp = "w-full px-4 py-3 text-[14px] rounded-xl outline-none";
  const inpStyle = { background: "#F5F2ED", border: "1px solid #E0DDD8", color: "#1C1917" };

  return (
    <FirmShell>
      <div className="px-8 py-7 max-w-[720px] mx-auto">
        <div className="flex items-center justify-between mb-7">
          <div>
            <h1 className="text-[22px] font-semibold text-[#1C1917]">Firm Settings</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">Manage your firm's profile and preferences</p>
          </div>
          <button onClick={handleSave}
            className="text-[13px] font-medium text-white px-5 py-2.5 rounded-xl transition-all"
            style={{ background: saved ? "#2A7D4F" : "#1C1917" }}>
            {saved ? "✓ Saved" : "Save Changes"}
          </button>
        </div>

        {/* Profile */}
        <Card title="Firm Profile">
          <div className="space-y-4 py-5">
            <div>
              <p className="text-[12px] text-[#9CA3AF] mb-1.5">Firm Name</p>
              <input className={inp} style={inpStyle} value={firmName} onChange={e => setFirmName(e.target.value)} />
            </div>
            <div>
              <p className="text-[12px] text-[#9CA3AF] mb-1.5">Website</p>
              <input className={inp} style={inpStyle} value={website} onChange={e => setWebsite(e.target.value)} />
            </div>
          </div>
        </Card>

        {/* Case management */}
        <Card title="Case Management" sub="Control how cases are routed and assigned within your firm">
          <Row label="Auto-assign cases" desc="Automatically assign incoming cases to the attorney with the lowest workload">
            <Toggle on={autoAssign} onChange={setAutoAssign} />
          </Row>
          <Row label="Require managing partner approval" desc="New case assignments must be approved by a managing partner before attorneys are notified">
            <Toggle on={requireApproval} onChange={setRequireApproval} />
          </Row>
        </Card>

        {/* Notifications */}
        <Card title="Notifications">
          <Row label="Email alerts" desc="Receive email for critical firm events and case milestones">
            <Toggle on={emailAlerts} onChange={setEmailAlerts} />
          </Row>
          <Row label="Case notifications" desc="Notify all managing partners when a new case is matched to the firm">
            <Toggle on={caseNotifs} onChange={setCaseNotifs} />
          </Row>
          <Row label="Member alerts" desc="Get notified when a team member is invited, activated, or suspended">
            <Toggle on={memberAlerts} onChange={setMemberAlerts} />
          </Row>
        </Card>

        {/* Danger zone */}
        <div className="rounded-2xl overflow-hidden" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)", border: "1px solid #FEE2E2" }}>
          <div className="px-6 pt-5 pb-4" style={{ borderBottom: "1px solid #FEE2E2" }}>
            <p className="text-[14px] font-semibold" style={{ color: "#A0362A" }}>Danger Zone</p>
          </div>
          <div className="px-6">
            {[
              { label: "Remove all members", desc: "Suspend all team members immediately. Cases remain active." },
              { label: "Close firm account",  desc: "Permanently closes the firm account and cancels the subscription." },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between py-4" style={{ borderBottom: "1px solid #FEF2F2" }}>
                <div className="flex-1 mr-6">
                  <p className="text-[13px] font-medium text-[#1C1917]">{item.label}</p>
                  <p className="text-[12px] text-[#9CA3AF] mt-0.5">{item.desc}</p>
                </div>
                <button className="text-[12px] font-medium px-3.5 py-1.5 rounded-full transition-colors flex-shrink-0"
                  style={{ border: "1px solid #FCA5A5", color: "#A0362A" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#FEE2E2")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                  {item.label.split(" ")[0]}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </FirmShell>
  );
}
