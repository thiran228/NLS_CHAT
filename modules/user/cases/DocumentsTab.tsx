"use client";

/* Chat_page_layout_documents.png + Chat_page_layout_documents_empty.png */

const XIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

/* Empty state: blob/cloud shape with two overlapping documents + paperclip */
const EmptyIllustration = () => (
  <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
    {/* 4-petal cloud blob */}
    <path
      d="M80 20 C55 20 35 38 35 58 C35 68 40 76 40 86 C40 106 58 125 80 125 C102 125 120 106 120 86 C120 76 125 68 125 58 C125 38 105 20 80 20Z"
      fill="#E8E4F5"
    />
    {/* Back document */}
    <rect x="55" y="52" width="46" height="58" rx="4" fill="white" stroke="#C4B8E8" strokeWidth="1.5" transform="rotate(-6 55 52)"/>
    <line x1="64" y1="72" x2="88" y2="68" stroke="#C4B8E8" strokeWidth="1.5" strokeLinecap="round" transform="rotate(-6 64 72)"/>
    <line x1="64" y1="80" x2="88" y2="76" stroke="#C4B8E8" strokeWidth="1.5" strokeLinecap="round" transform="rotate(-6 64 80)"/>
    <circle cx="68" cy="92" r="3" fill="#C4B8E8" transform="rotate(-6 68 92)"/>
    {/* Front document */}
    <rect x="62" y="55" width="46" height="58" rx="4" fill="white" stroke="#C4B8E8" strokeWidth="1.5"/>
    <line x1="72" y1="72" x2="98" y2="72" stroke="#C4B8E8" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="72" y1="80" x2="98" y2="80" stroke="#C4B8E8" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="72" y1="88" x2="88" y2="88" stroke="#C4B8E8" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="76" cy="100" r="3.5" stroke="#C4B8E8" strokeWidth="1.5" fill="none"/>
    {/* Paperclip */}
    <path
      d="M100 48 C104 44 110 44 110 50 C110 54 106 58 100 64 L92 72 C86 78 78 78 78 72 C78 68 82 64 88 64 L102 50"
      stroke="#9B87D4" strokeWidth="2" strokeLinecap="round" fill="none"
    />
  </svg>
);

interface DocumentFile {
  id: string;
  name: string;
  size: string;
}

const FILES: DocumentFile[] = [
  { id: "1", name: "FL-bar-association-immigration.pdf",      size: "56kb" },
  { id: "2", name: "florida-good-standing-immigration.pdf",   size: "182kb" },
  { id: "3", name: "traffic-bar-association-FL.pdf",          size: "51kb" },
  { id: "4", name: "traffic-good-standing-FL.pdf",            size: "51kb" },
  { id: "5", name: "traffic-bar-association.pdf",             size: "51kb" },
  { id: "6", name: "traffic-good-standing.pdf",               size: "139kb" },
];

export default function DocumentsTab({ hasDocuments = true }: { hasDocuments?: boolean }) {
  if (!hasDocuments) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <EmptyIllustration />
        <p className="mt-5 text-[14px] text-[#1C1917] text-center">There's nothing here yet.</p>
        <p className="text-[13px] text-[#6B6661] mt-1 text-center">
          Once you upload your documents, they'll appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="py-2">
      {FILES.map((file) => (
        <div
          key={file.id}
          className="flex items-center gap-3 py-3"
          style={{ borderBottom: "1px solid #F0EDE8" }}
        >
          {/* PDF badge — gray rounded label */}
          <div
            className="flex-shrink-0 rounded-[5px] flex items-center justify-center"
            style={{
              width: 36, height: 40,
              background: "#EEECEA",
              border: "1px solid #E0DDD8",
            }}
          >
            <span className="text-[9px] font-semibold text-[#9A9590] tracking-wide">PDF</span>
          </div>

          {/* Name + size */}
          <div className="flex-1 min-w-0">
            <p className="text-[13px] text-[#1C1917] truncate">{file.name}</p>
            <p className="text-[11px] text-[#A09A95] mt-0.5">{file.size}</p>
          </div>

          {/* X — always visible, not hover */}
          <button className="flex-shrink-0 text-[#C0BCB8] hover:text-[#6B6661] transition-colors p-1">
            <XIcon />
          </button>
        </div>
      ))}
    </div>
  );
}
