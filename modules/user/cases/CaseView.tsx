"use client";

import { useState } from "react";

/* ── NLS logo (top-right, matches screenshot) ── */
const NLSLogo = () => (
  <div className="flex items-center gap-2">
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
      <path d="M12 2C10 5 10 7 12 9C14 7 14 5 12 2Z" fill="#5A6070"/>
      <path d="M22 12C19 10 17 10 15 12C17 14 19 14 22 12Z" fill="#5A6070"/>
      <path d="M12 22C14 19 14 17 12 15C10 17 10 19 12 22Z" fill="#5A6070"/>
      <path d="M2 12C5 14 7 14 9 12C7 10 5 10 2 12Z" fill="#5A6070"/>
      <path d="M12 9C10 10 9 10 9 12C10 13 10 14 12 15C14 14 15 13 15 12C15 10 14 10 12 9Z" fill="#5A6070" opacity="0.5"/>
    </svg>
    <span className="text-[18px] font-semibold tracking-wide" style={{ color: "#5A6070" }}>NLS</span>
  </div>
);

/* ── Progress stepper — matches Image 1 exactly ── */
const STEPS = ["Case created", "Partner found", "In Progress", "Complite"];

function CaseProgressStepper({ currentStep = 0 }: { currentStep?: number }) {
  return (
    <div className="flex items-center gap-0 mt-1 mb-6">
      {STEPS.map((step, i) => {
        const isDone    = i < currentStep;
        const isCurrent = i === currentStep;
        const isLast    = i === STEPS.length - 1;
        return (
          <div key={step} className="flex items-center flex-1 min-w-0">
            <div className="flex flex-col items-center flex-shrink-0">
              {/* Label */}
              <span
                className="text-[12px] mb-1.5 whitespace-nowrap"
                style={{
                  color:      isCurrent ? "#1C1917" : "#A09A95",
                  fontWeight: isCurrent ? 500 : 400,
                }}
              >
                {step}
              </span>
              {/* Dot + line */}
              <div className="flex items-center w-full">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: isCurrent || isDone ? "#1C1917" : "#D4D0CB" }}
                />
              </div>
            </div>
            {/* Connector line */}
            {!isLast && (
              <div
                className="flex-1 h-[2px] mx-1 rounded-full"
                style={{ background: isDone ? "#1C1917" : "#D4D0CB", marginTop: 18 }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ── AI badge pill ── */
function AIBadge() {
  return (
    <span
      className="text-[9px] font-bold px-1.5 py-0.5 rounded-[4px] tracking-wide"
      style={{ background: "#5B5BD6", color: "white" }}
    >
      AI
    </span>
  );
}

/* ── Draft item icons ── */
const EmailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);
const MessageIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
  </svg>
);
const FileIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
  </svg>
);
const DotsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>
  </svg>
);

interface Draft {
  id: string;
  icon: React.ReactElement;
  title: string;
  subtitle: string;
  body: string;
}

const DRAFTS: Draft[] = [
  {
    id: "d1",
    icon: <EmailIcon />,
    title: "Email for Alexey Balalaikin",
    subtitle: "Prepared by",
    body: "Sub: Retainer Agreement – Ready for Your Signature",
  },
  {
    id: "d2",
    icon: <MessageIcon />,
    title: "Message Reminder for Zhang Wei",
    subtitle: "Prepared by",
    body: "Missing Tax Document Follow-Up",
  },
  {
    id: "d3",
    icon: <FileIcon />,
    title: "Letter to USCIS for Ahmed Khan",
    subtitle: "Prepared by",
    body: "I-140 Packet Approved",
  },
];

interface CaseViewProps {
  caseTitle?: string;
  currentStep?: number;
}

export default function CaseView({
  caseTitle = "Traffic Ticket: Speeding Violation Assistance",
  currentStep = 0,
}: CaseViewProps) {
  const [dismissed, setDismissed] = useState(false);

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto px-8 py-7">

      {/* ── Top row: title + NLS logo ── */}
      <div className="flex items-start justify-between mb-5">
        <h1 className="text-[20px] font-semibold text-[#1C1917] leading-snug max-w-[520px]">
          {caseTitle}
        </h1>
        <div className="flex-shrink-0 ml-6 mt-0.5">
          <NLSLogo />
        </div>
      </div>

      {/* ── Progress stepper ── */}
      <CaseProgressStepper currentStep={currentStep} />

      {/* ── Drafts ready to send card ── */}
      {!dismissed && (
        <div
          className="rounded-2xl overflow-hidden"
          style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}
        >
          {/* Card header */}
          <div
            className="flex items-center justify-between px-5 py-3.5"
            style={{ borderBottom: "1px solid #F0EDE8" }}
          >
            <div className="flex items-center gap-2">
              <p className="text-[13px] font-semibold text-[#1C1917]">Drafts ready to send</p>
              <span
                className="text-[11px] font-semibold w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: "#1C1917", color: "white" }}
              >
                {DRAFTS.length}
              </span>
            </div>
            <button
              onClick={() => setDismissed(true)}
              className="transition-colors"
              style={{ color: "#B0AAA5" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#6B6661")}
              onMouseLeave={e => (e.currentTarget.style.color = "#B0AAA5")}
            >
              <DotsIcon />
            </button>
          </div>

          {/* Draft rows */}
          {DRAFTS.map((d, i) => (
            <div
              key={d.id}
              className="flex items-start gap-4 px-5 py-4 transition-colors cursor-pointer"
              style={{ borderBottom: i < DRAFTS.length - 1 ? "1px solid #F5F2ED" : "none" }}
              onMouseEnter={e => (e.currentTarget.style.background = "#FAFAF8")}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
            >
              {/* Icon */}
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: "#F0EDE8", color: "#6B6661" }}
              >
                {d.icon}
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-[#1C1917] mb-0.5">{d.title}</p>
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-[11px] text-[#9CA3AF]">{d.subtitle}</span>
                  <AIBadge />
                </div>
                <p className="text-[12px] text-[#6B6661]">{d.body}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
