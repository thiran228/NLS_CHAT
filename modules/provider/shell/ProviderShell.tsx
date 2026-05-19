"use client";

import { useState } from "react";
import { useAuthStore } from "@/lib/stores";
import ProviderSidebarRail from "@/modules/provider/shell/ProviderSidebarRail";
import ProviderCaseSidebar from "@/modules/provider/cases/ProviderCaseSidebar";
import ProviderAuthFlow   from "@/modules/auth/provider/ProviderAuthFlow";
import FirmAuthFlow       from "@/modules/auth/firm/FirmAuthFlow";

/* ── Shared gem logo ── */
const NLSGem = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
    <path d="M12 2C10 5 10 7 12 9C14 7 14 5 12 2Z" fill="#2A7D4F"/>
    <path d="M22 12C19 10 17 10 15 12C17 14 19 14 22 12Z" fill="#2A7D4F"/>
    <path d="M12 22C14 19 14 17 12 15C10 17 10 19 12 22Z" fill="#2A7D4F"/>
    <path d="M2 12C5 14 7 14 9 12C7 10 5 10 2 12Z" fill="#2A7D4F"/>
    <path d="M12 9C10 10 9 10 9 12C10 13 10 14 12 15C14 14 15 13 15 12C15 10 14 10 12 9Z" fill="#2A7D4F" opacity="0.45"/>
  </svg>
);

/* ── Portal type card ── */
function PortalCard({
  icon,
  title,
  description,
  cta,
  secondaryLink,
  secondaryLabel,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  cta: string;
  secondaryLink?: string;
  secondaryLabel?: string;
  onClick: () => void;
}) {
  return (
    <div
      className="flex flex-col items-center text-center p-8 rounded-[24px] transition-all"
      style={{
        background: "white",
        boxShadow: "0 2px 20px rgba(0,0,0,0.07)",
        minWidth: 260,
        maxWidth: 300,
        width: 300,
      }}
    >
      <div
        className="w-14 h-14 rounded-[16px] flex items-center justify-center mb-4 flex-shrink-0"
        style={{ background: "#EEF7F2" }}
      >
        {icon}
      </div>
      <h3 className="text-[17px] font-semibold text-[#1C1917] mb-2">{title}</h3>
      {/* flex-1 makes description area grow equally, pinning buttons to same vertical position */}
      <p className="text-[13px] text-[#6B6661] leading-relaxed flex-1">{description}</p>

      <div className="w-full mt-6">
        <button
          onClick={onClick}
          className="w-full py-3 rounded-[12px] text-[14px] font-medium text-white transition-colors mb-3"
          style={{ background: "#2A7D4F" }}
          onMouseEnter={e => (e.currentTarget.style.background = "#1E6040")}
          onMouseLeave={e => (e.currentTarget.style.background = "#2A7D4F")}
        >
          {cta}
        </button>

        {secondaryLink && secondaryLabel && (
          <a href={secondaryLink} className="text-[12px] text-[#2A7D4F] hover:underline">
            {secondaryLabel} →
          </a>
        )}
      </div>
    </div>
  );
}

/* ── Login gate: choose Provider or Firm ── */
type PortalType = "provider" | "firm" | null;

function LoginGate() {
  const { openModal } = useAuthStore();
  const [portalType, setPortalType] = useState<PortalType>(null);

  function selectPortal(type: PortalType) {
    setPortalType(type);
    setTimeout(() => openModal("signin"), 80);
  }

  return (
    <div
      className="flex-1 flex flex-col items-center justify-center gap-8 px-6"
      style={{ background: "#F5F2ED" }}
    >
      {/* Header */}
      <div className="flex flex-col items-center text-center">
        <NLSGem />
        <h2 className="text-[22px] font-semibold text-[#1C1917] mt-4 mb-1.5">
          Welcome to NLS
        </h2>
        <p className="text-[14px] text-[#6B6661] max-w-[380px] leading-relaxed">
          Sign in to access your portal — choose the account type that matches your role.
        </p>
      </div>

      {/* Portal cards */}
      <div className="flex flex-wrap items-stretch justify-center gap-4">

        {/* Provider card */}
        <PortalCard
          icon={
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2A7D4F" strokeWidth="1.6" strokeLinecap="round">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          }
          title="Provider portal"
          description="For independent legal professionals. Manage your cases, clients, and AI agent."
          cta="Sign in as Provider"
          secondaryLink="/provider/signup"
          secondaryLabel="Apply to become a provider"
          onClick={() => selectPortal("provider")}
        />

        {/* Divider */}
        <div className="flex items-center justify-center px-2">
          <div
            className="w-px"
            style={{
              background: "linear-gradient(to bottom, transparent, #D8D4CF 30%, #D8D4CF 70%, transparent)",
              minHeight: 180,
            }}
          />
        </div>

        {/* Firm card */}
        <PortalCard
          icon={
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2A7D4F" strokeWidth="1.6" strokeLinecap="round">
              <rect x="2" y="7" width="20" height="14" rx="2"/>
              <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
              <line x1="12" y1="12" x2="12" y2="16"/>
              <line x1="10" y1="14" x2="14" y2="14"/>
            </svg>
          }
          title="Firm portal"
          description="For law firms and their teams — attorneys, paralegals, and legal staff."
          cta="Sign in as Firm"
          secondaryLink="/firm/signup"
          secondaryLabel="Apply for firm access"
          onClick={() => selectPortal("firm")}
        />
      </div>

      {/* Auth flows — only one active depending on portalType */}
      {portalType === "provider" && <ProviderAuthFlow />}
      {portalType === "firm"     && <FirmAuthFlow />}
    </div>
  );
}

/* ── Main shell ── */
export default function ProviderShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, _hydrated } = useAuthStore();
  const isProvider = isAuthenticated && user?.role === "provider";

  if (!_hydrated) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ background: "#F5F2ED" }}>
        <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: "#2A7D4F", borderTopColor: "transparent" }} />
      </div>
    );
  }

  return (
    <div className="flex h-screen" style={{ background: "#F5F2ED" }}>
      <ProviderSidebarRail />
      {isProvider && <ProviderCaseSidebar />}
      {isProvider ? (
        <main className="flex-1 overflow-y-auto">{children}</main>
      ) : (
        <LoginGate />
      )}
    </div>
  );
}
