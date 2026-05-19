"use client";

/* Chat_page_layout_summary.png + Chat_page_layout_summary_empty.png */

/* Empty state: 4-petal cloud blob with { NOTHING HERE YET } text inside */
const EmptyIllustration = () => (
  <svg width="140" height="140" viewBox="0 0 140 140" fill="none">
    {/* 4-petal cloud blob */}
    <path
      d="M70 15
         C70 15 95 15 95 40
         C95 40 120 40 120 65
         C120 65 120 90 95 90
         C95 90 95 115 70 115
         C70 115 45 115 45 90
         C45 90 20 90 20 65
         C20 65 20 40 45 40
         C45 40 45 15 70 15Z"
      fill="#E8E4F5"
    />
    {/* { NOTHING HERE YET } text */}
    <text x="70" y="60" textAnchor="middle" fontSize="8.5" fill="#7C6FB0" fontFamily="monospace" fontWeight="500" letterSpacing="0.5">NOTHING</text>
    <text x="70" y="74" textAnchor="middle" fontSize="8.5" fill="#7C6FB0" fontFamily="monospace" fontWeight="500" letterSpacing="0.5">HERE YET</text>
    {/* Left brace */}
    <path d="M36 52 L30 52 L30 88 L36 88" stroke="#9B87D4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    {/* Right brace */}
    <path d="M104 52 L110 52 L110 88 L104 88" stroke="#9B87D4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
  </svg>
);

interface SummaryTabProps {
  hasSummary?: boolean;
  summaryText?: string;
  meta?: {
    location?: string;
    language?: string;
    urgency?: string;
    communication?: string;
  };
}

export default function SummaryTab({
  hasSummary = true,
  summaryText = `The user is seeking help with a family-based immigration petition. They recently married a U.S. citizen and want to apply for a green card. They are currently in the U.S. on a tourist visa, which will expire in two months. They are unsure about the timeline, required documents, and whether they can adjust status without leaving the country. They are looking for a lawyer who can assist with the entire process, including preparing and submitting all forms.`,
  meta = {
    location:      "New York, NY",
    language:      "Spanish, English",
    urgency:       "Needs to begin within the next 2 weeks",
    communication: "Email or phone",
  },
}: SummaryTabProps) {
  if (!hasSummary) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <EmptyIllustration />
        <p className="mt-5 text-[14px] text-[#6B6661] text-center">No request summary yet.</p>
        <p className="text-[13px] text-[#A09A95] mt-1 text-center">
          Describe your situation in the chat to get started.
        </p>
      </div>
    );
  }

  const rows = [
    { label: "Location:",      value: meta.location },
    { label: "Language:",      value: meta.language },
    { label: "Urgency:",       value: meta.urgency },
    { label: "Communication:", value: meta.communication },
  ].filter(r => r.value);

  return (
    <div className="py-5">
      {/* Summary paragraph */}
      <p className="text-[14px] text-[#1C1917] leading-relaxed mb-7">{summaryText}</p>

      {/* Metadata — label left, value right, no divider */}
      <div className="space-y-3">
        {rows.map(({ label, value }) => (
          <div key={label} className="flex items-start gap-6">
            <span className="text-[13px] text-[#A09A95] w-36 flex-shrink-0">{label}</span>
            <span className="text-[13px] text-[#1C1917]">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
