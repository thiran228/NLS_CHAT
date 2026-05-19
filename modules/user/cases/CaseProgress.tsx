"use client";

/* Chat_page_layout_logged_in.png:
   - Progress bar: Case created (green underline/active) → Partner found → In Progress → Complete
   - Progress is a horizontal step bar with underlines per step (not dots)
   - Drafts ready to send card with icon per draft type (email, message, document)
*/

type Step = { label: string };

const STEPS: Step[] = [
  { label: "Case created" },
  { label: "Partner found" },
  { label: "In Progress" },
  { label: "Complete" },  // Note: "Complite" in screenshot but fixing typo
];

/* Draft type icons */
const EmailIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <path d="M2 7l10 7 10-7"/>
  </svg>
);
const MessageIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
  </svg>
);
const DocIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="9" y1="13" x2="15" y2="13"/>
    <line x1="9" y1="17" x2="13" y2="17"/>
  </svg>
);
const DotsIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>
  </svg>
);

/* AI badge */
const AIBadge = () => (
  <span
    className="text-[9px] font-bold px-1.5 py-0.5 rounded-[4px] text-white"
    style={{ background: "#5B5BD6" }}
  >
    AI
  </span>
);

interface DraftItem {
  id: string;
  type: "email" | "message" | "doc";
  title: string;
  subtitle: string;
}

const DRAFTS: DraftItem[] = [
  { id: "1", type: "email",   title: "Email for Alexey Balalaikin",  subtitle: "Sub: Retainer Agreement – Ready for Your Signature" },
  { id: "2", type: "message", title: "Message Reminder for Zhang Wei", subtitle: "Missing Tax Document Follow-Up" },
  { id: "3", type: "doc",     title: "Letter to USCIS for Ahmed Khan", subtitle: "I-140 Packet Approved" },
];

function DraftIcon({ type }: { type: DraftItem["type"] }) {
  if (type === "email")   return <EmailIcon />;
  if (type === "message") return <MessageIcon />;
  return <DocIcon />;
}

interface CaseProgressProps {
  currentStep?: number; // 0-indexed
  draftsCount?: number;
}

export default function CaseProgress({ currentStep = 0, draftsCount = 3 }: CaseProgressProps) {
  return (
    <div className="flex-1 overflow-y-auto">

      {/* ── Step progress bar — horizontal underlines ── */}
      <div
        className="flex items-end px-4 pt-0 pb-0 gap-0"
        style={{ borderBottom: "1px solid #E8E4DF" }}
      >
        {STEPS.map((step, i) => {
          const isActive = i === currentStep;
          const isDone   = i < currentStep;
          return (
            <button
              key={step.label}
              className="flex-1 pb-2 pt-3 text-left relative transition-colors"
              style={{
                borderBottom: isActive ? "2px solid #4CAF50" : "2px solid transparent",
                marginBottom: -1,
              }}
            >
              <span
                className="text-[11px] leading-tight block"
                style={{
                  color: isActive ? "#1C1917" : isDone ? "#6B6661" : "#A09A95",
                  fontWeight: isActive ? 500 : 400,
                }}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Drafts ready to send card ── */}
      <div className="px-4 pt-4 pb-6">
        <div
          className="rounded-[12px] overflow-hidden"
          style={{ border: "1px solid #E8E4DF", background: "white" }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom: "1px solid #F0EDE8" }}
          >
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-medium text-[#1C1917]">Drafts ready to send</span>
              {draftsCount > 0 && (
                <span
                  className="text-[11px] font-medium text-[#1C1917] px-1.5 py-0.5 rounded-full"
                  style={{ background: "#F0EDE8" }}
                >
                  {draftsCount}
                </span>
              )}
            </div>
            <button className="text-[#A09A95] hover:text-[#6B6661] transition-colors">
              <DotsIcon />
            </button>
          </div>

          {/* Draft items */}
          {DRAFTS.map((draft, i) => (
            <div
              key={draft.id}
              className="flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors"
              style={{ borderBottom: i < DRAFTS.length - 1 ? "1px solid #F5F2EF" : "none" }}
            >
              {/* Type icon */}
              <div className="flex-shrink-0 mt-0.5 text-[#A09A95]">
                <DraftIcon type={draft.type} />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-medium text-[#1C1917] leading-snug">{draft.title}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] text-[#A09A95]">Prepared by</span>
                  <AIBadge />
                </div>
                <p className="text-[11px] text-[#6B6661] mt-0.5 truncate">{draft.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
