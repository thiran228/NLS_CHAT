"use client";

/* Chat_page_layout_logged_in.png — left sidebar:
   - User avatar circle + name + "Account" role
   - New Request button
   - Active requests section
   - Bookmarks with secondary name (Daniel Thompson)
   - Draft Requests with secondary names
*/

const PlusIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const ACTIVE_REQUESTS = [
  { title: "Assistance with eviction from...", tag: "Created" },
];

const BOOKMARKS = [
  { title: "Expired working visa",        sub: "Daniel Thompson" },
  { title: "SSN and Work Permit in New-Y...", sub: "" },
];

const DRAFT_REQUESTS = [
  { title: "Expired working visa",                 sub: "" },
  { title: "SSN and Work Permit in New-Y...",      sub: "" },
  { title: "Marriage-Based Green Card De...",      sub: "Daniel Thompson" },
  { title: "DUI Defense in Florida",               sub: "" },
  { title: "SSN and Work Permit",                  sub: "" },
  { title: "Criminal Defense Strategies in Florida", sub: "" },
  { title: "Expired working visa",                 sub: "" },
  { title: "SSN and Work Permit in New-Y...",      sub: "" },
  { title: "Marriage-Based Green Card De...",      sub: "" },
  { title: "DUI Defense in Florida",               sub: "" },
  { title: "SSN and Work Permit",                  sub: "" },
  { title: "Criminal Defense Strategies in Florida", sub: "" },
];

interface ProviderSidebarProps {
  userName?: string;
  userRole?: string;
}

export default function ProviderSidebar({
  userName = "Steven Marshall",
  userRole = "Account",
}: ProviderSidebarProps) {
  const initials = userName.split(" ").map(n => n[0]).join("");

  return (
    <div
      className="flex flex-col h-full overflow-y-auto flex-shrink-0"
      style={{ width: 192, background: "#F0EDE8", borderRight: "1px solid #E8E4DF" }}
    >
      {/* User avatar + name */}
      <div className="px-4 pt-5 pb-3 flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-white text-[12px] font-semibold flex-shrink-0"
          style={{ background: "#9CA3AF", border: "2px solid #E0DDD8" }}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-[#1C1917] truncate">{userName}</p>
          <p className="text-[11px] text-[#A09A95]">{userRole}</p>
        </div>
      </div>

      {/* New Request */}
      <div className="px-3 mb-2">
        <button className="w-full flex items-center gap-2 px-3 py-2 rounded-[8px] text-[13px] text-[#6B6661] hover:bg-black/5 transition-colors text-left">
          <PlusIcon /> New Request
        </button>
      </div>

      <div className="mx-3 my-1" style={{ height: 1, background: "#E0DDD8" }} />

      {/* Active requests */}
      <div className="px-4 py-2">
        <p className="text-[10px] font-medium text-[#A09A95] uppercase tracking-wider mb-2">Active requests</p>
        {ACTIVE_REQUESTS.map((r, i) => (
          <div key={i} className="mb-1.5">
            <p className="text-[12px] text-[#1C1917] leading-snug">{r.title}</p>
            <span
              className="text-[10px] inline-block mt-0.5 px-1.5 py-0.5 rounded-[4px]"
              style={{ background: "#E8E4DF", color: "#6B6661" }}
            >
              {r.tag}
            </span>
          </div>
        ))}
      </div>

      <div className="mx-3 my-1" style={{ height: 1, background: "#E0DDD8" }} />

      {/* Bookmarks */}
      <div className="px-4 py-2">
        <p className="text-[10px] font-medium text-[#A09A95] uppercase tracking-wider mb-2">Bookmarks</p>
        {BOOKMARKS.map((b, i) => (
          <button key={i} className="w-full text-left py-1.5 block">
            <p className="text-[12px] text-[#1C1917] truncate leading-snug">{b.title}</p>
            {b.sub && <p className="text-[10px] text-[#A09A95]">{b.sub}</p>}
          </button>
        ))}
      </div>

      <div className="mx-3 my-1" style={{ height: 1, background: "#E0DDD8" }} />

      {/* Draft requests */}
      <div className="px-4 py-2 pb-6">
        <p className="text-[10px] font-medium text-[#A09A95] uppercase tracking-wider mb-2">Draft Requests</p>
        {DRAFT_REQUESTS.map((r, i) => (
          <button key={i} className="w-full text-left py-1.5 block">
            <p className="text-[12px] text-[#1C1917] truncate leading-snug">{r.title}</p>
            {r.sub && <p className="text-[10px] text-[#A09A95]">{r.sub}</p>}
          </button>
        ))}
      </div>
    </div>
  );
}
