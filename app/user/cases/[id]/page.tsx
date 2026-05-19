"use client";

import { useState } from "react";
import Sidebar from "@/modules/user/shell/UserRailSidebar";
import ChatInput from "@/modules/user/chat/ChatInput";
import ConfirmDeletePopup from "@/modules/auth/shared/ConfirmDeletePopup";
import CaseSidebar from "@/modules/user/shell/CaseSidebar";
import ProviderSidebar from "@/modules/provider/shell/ProviderSidebar";
import DocumentsTab from "@/modules/user/cases/DocumentsTab";
import SummaryTab from "@/modules/user/cases/SummaryTab";
import CaseProgress from "@/modules/user/cases/CaseProgress";

/* ── NLS 4-petal gem — slate ── */
const NLSGem = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M12 2C10 5 10 7 12 9C14 7 14 5 12 2Z" fill="#5A6070"/>
    <path d="M22 12C19 10 17 10 15 12C17 14 19 14 22 12Z" fill="#5A6070"/>
    <path d="M12 22C14 19 14 17 12 15C10 17 10 19 12 22Z" fill="#5A6070"/>
    <path d="M2 12C5 14 7 14 9 12C7 10 5 10 2 12Z" fill="#5A6070"/>
    <path d="M12 9C10 10 9 10 9 12C10 13 10 14 12 15C14 14 15 13 15 12C15 10 14 10 12 9Z" fill="#5A6070" opacity="0.45"/>
  </svg>
);

/* AI Avatar — white gem on purple circle */
const AIAvatar = () => (
  <div className="flex-shrink-0 mt-0.5 rounded-full flex items-center justify-center"
    style={{ width: 32, height: 32, background: "#5B5BD6" }}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M12 2C10 5 10 7 12 9C14 7 14 5 12 2Z" fill="white"/>
      <path d="M22 12C19 10 17 10 15 12C17 14 19 14 22 12Z" fill="white"/>
      <path d="M12 22C14 19 14 17 12 15C10 17 10 19 12 22Z" fill="white"/>
      <path d="M2 12C5 14 7 14 9 12C7 10 5 10 2 12Z" fill="white"/>
      <path d="M12 9C10 10 9 10 9 12C10 13 10 14 12 15C14 14 15 13 15 12C15 10 14 10 12 9Z" fill="white" opacity="0.5"/>
    </svg>
  </div>
);

/* Tab icons */
const RequestIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
  </svg>
);
const DocumentsIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l8.57-8.57A4 4 0 1118 9.58l-8.59 8.57a2 2 0 01-2.83-2.83l8.49-8.48"/>
  </svg>
);
const SummaryTabIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M8 3H7a2 2 0 00-2 2v4a2 2 0 01-2 2 2 2 0 012 2v4a2 2 0 002 2h1"/>
    <path d="M16 3h1a2 2 0 012 2v4a2 2 0 002 2 2 2 0 00-2 2v4a2 2 0 01-2 2h-1"/>
  </svg>
);
const BookmarkIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/>
  </svg>
);
const XIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const AttachIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l8.57-8.57A4 4 0 1118 9.58l-8.59 8.57a2 2 0 01-2.83-2.83l8.49-8.48"/>
  </svg>
);

type ActiveTab = "request" | "documents" | "summary";
type SidebarMode = "user" | "provider" | "progress";

interface Message {
  id: string;
  role: "user" | "ai";
  content: React.ReactNode;
  attachment?: string;
}

const INITIAL_MESSAGES: Message[] = [
  { id: "1", role: "user", content: "I got a speeding ticket. What should I do?" },
  {
    id: "2", role: "ai",
    content: (
      <>
        Got it. I can help you with that. Let&apos;s go through a few quick questions so I can match you with the right legal assistance.
        <br /><br />
        <strong>Please answer these 5 questions</strong>
        <ol className="list-decimal ml-5 mt-2 space-y-1">
          <li>Where did the ticket occur? (City and state)</li>
          <li>What type of violation is listed on the ticket? (e.g. speeding, red light, no insurance)</li>
          <li>Do you have a court date already scheduled? (Yes/No)</li>
          <li>Have you had other traffic violations in the past year?</li>
          <li>Do you want to fight the ticket or just resolve it quickly?</li>
        </ol>
      </>
    ),
  },
  {
    id: "3", role: "user",
    content: "It happened in Miami, FL. I was going 15 over the limit. I do have a court date, it's July 18. First time this has happened to me. I'd rather fight it than just pay. Here is my ticket in attach.",
    attachment: "ATTl6f20bd29cfe.jpg",
  },
  {
    id: "4", role: "ai",
    content: (
      <>
        Thanks — I&apos;ve reviewed the ticket you attached.<br />
        It looks like you were cited for:
        <ul className="list-disc ml-5 mt-2 space-y-1">
          <li>Speeding (15 mph over limit) under Florida Statute 316.183</li>
          <li>The citation was issued by Miami-Dade PD, with a mandatory court appearance on July 18</li>
          <li>No additional violations listed</li>
        </ul>
        <br />
        <strong>Here are your options moving forward</strong>
        <ol className="list-decimal ml-5 mt-2 space-y-1.5">
          <li>Fight the ticket in court – A traffic attorney can help you challenge the citation or negotiate a reduced penalty.</li>
          <li>Pay the fine – This resolves the case but may result in license points and increased insurance.</li>
          <li>Check eligibility for traffic school – You may be able to reduce the impact, but this must be arranged through the county directly.</li>
        </ol>
        <br />
        Would you like us to find a legal expert to help you fight or review this ticket further?
      </>
    ),
  },
  { id: "5", role: "user", content: "Yeah, please connect me with someone who can help fight it" },
  {
    id: "6", role: "ai",
    content: (
      <>
        Got it — we&apos;ve created a case for your traffic ticket.<br />
        We&apos;re now reviewing available legal professionals who handle speeding violations in Miami-Dade. As soon as we match you with the right expert, we&apos;ll notify you here.
        <br /><br />
        If anything changes or you want to add more details — feel free to send a message anytime.
      </>
    ),
  },
];

interface Tab { id: ActiveTab; label: string; icon: React.ReactElement; }

const TABS: Tab[] = [
  { id: "request",   label: "Request",   icon: <RequestIcon /> },
  { id: "documents", label: "Documents", icon: <DocumentsIcon /> },
  { id: "summary",   label: "Summary",   icon: <SummaryTabIcon /> },
];

export default function CasePage() {
  const [messages, setMessages]       = useState<Message[]>(INITIAL_MESSAGES);
  const [showBanner, setShowBanner]   = useState(true);
  const [showDeletePopup, setShowDeletePopup] = useState(false);
  const [activeTab, setActiveTab]     = useState<ActiveTab>("request");
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>("user");
  const [hasDocuments, setHasDocuments] = useState(true);
  const [hasSummary, setHasSummary]     = useState(true);

  function handleSend(text: string, _file?: File[]) {
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);

    setTimeout(() => {
      const reply: Message = {
        id: (Date.now() + 1).toString(),
        role: "ai",
        content: (
          <>
            Got it — I can help with that. To point you in the right direction, a few quick questions:
            <ol className="list-decimal ml-5 mt-2 space-y-1">
              <li>What&apos;s the main issue you&apos;re dealing with? (e.g. speeding ticket, visa status, injury claim)</li>
              <li>Which state are you currently in?</li>
              <li>Is there a court date or deadline involved?</li>
              <li>Have you spoken with an attorney about this before?</li>
            </ol>
            <br />
            Share as much detail as you&apos;re comfortable with and I&apos;ll find the best path forward for you.
          </>
        ),
      };
      setMessages(prev => [...prev, reply]);
    }, 800);
  }

  return (
    <div className="flex h-screen" style={{ background: "#FAFAF8" }}>
      <div className="flex flex-1 overflow-hidden">
        <Sidebar active="panel" />

        {/* Left panel */}
        {sidebarMode === "user"     && <CaseSidebar isLoggedIn={false} onLoginClick={() => {}} />}
        {sidebarMode === "provider" && <ProviderSidebar />}
        {sidebarMode === "progress" && (
          <div className="flex flex-col overflow-hidden flex-shrink-0"
            style={{ width: 192, background: "#F0EDE8", borderRight: "1px solid #E8E4DF" }}>
            {/* User header */}
            <div className="px-4 pt-5 pb-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#9CA3AF] flex items-center justify-center text-white text-[12px] font-semibold flex-shrink-0">SM</div>
              <div>
                <p className="text-[13px] font-medium text-[#1C1917]">Steven Marshall</p>
                <p className="text-[11px] text-[#A09A95]">Account</p>
              </div>
            </div>
            <CaseProgress currentStep={0} draftsCount={3} />
          </div>
        )}

        {/* Main content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-[700px] mx-auto px-8">

              {/* ── Sticky header ── */}
              <div className="sticky top-0 z-20 pt-5" style={{ background: "#FAFAF8" }}>

                {/* "Request to / Daniel Thompson" — Chat_page_layout_3.png */}
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-9 h-9 rounded-full flex-shrink-0"
                    style={{ border: "1.5px solid #D8D4CF", background: "transparent" }}
                  />
                  <div>
                    <p className="text-[11px] text-[#A09A95] leading-tight">Request to</p>
                    <p className="text-[13px] font-medium text-[#1C1917] leading-tight">Daniel Thompson</p>
                  </div>
                </div>

                {/* Title + NLS logo */}
                <div className="flex items-center justify-between mb-3">
                  <h1 className="text-[17px] font-medium text-[#1C1917]">
                    Traffic Ticket: Speeding Violation Assistance
                  </h1>
                  <div className="flex items-center gap-1.5 flex-shrink-0 ml-4">
                    <NLSGem />
                    <span className="text-[15px] font-semibold" style={{ color: "#5A6070" }}>NLS</span>
                  </div>
                </div>

                {/* Tabs row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {TABS.map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className="flex items-center gap-1.5 px-3 py-2 text-[13px] transition-colors"
                        style={{
                          color: activeTab === tab.id ? "#1C1917" : "#9A9590",
                          fontWeight: activeTab === tab.id ? 500 : 400,
                          borderBottom: activeTab === tab.id ? "2px solid #1C1917" : "2px solid transparent",
                        }}
                      >
                        {tab.icon} {tab.label}
                      </button>
                    ))}
                  </div>
                  <button className="text-[#C0BCB8] hover:text-[#6B6661] transition-colors">
                    <BookmarkIcon />
                  </button>
                </div>

                {/* Full-width divider */}
                <div style={{ height: 1, background: "#E8E4DF" }} />
              </div>

              {/* ── REQUEST TAB ── */}
              {activeTab === "request" && (
                <>
                  {showBanner && (
                    <div className="flex items-center justify-between rounded-xl px-5 py-3.5 mt-5 mb-2"
                      style={{ background: "white", border: "1px solid #EAE7E2", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
                      <div>
                        <p className="text-[13px] font-medium text-[#1C1917]">You ran out of Pro use</p>
                        <p className="text-[12px] text-[#A09A95] mt-0.5">Upgrade to Worldcare Pro to increase your daily limit</p>
                      </div>
                      <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                        <button
                          className="text-white text-[13px] font-medium px-4 py-2 rounded-full"
                          style={{ background: "#A0362A" }}
                        >
                          Upgrade to Pro
                        </button>
                        <button onClick={() => setShowBanner(false)} className="text-[#C0BCB8] hover:text-[#6B6661]">
                          <XIcon />
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="pb-40 mt-4">
                    {messages.map((msg, i) => (
                      <div key={msg.id}>
                        {msg.role === "user" ? (
                          <div className="py-4 text-[14px] text-[#1C1917] leading-relaxed">
                            {msg.content}
                            {msg.attachment && (
                              <div className="inline-flex flex-col mt-3 px-3 py-2 rounded-[10px]"
                                style={{ border: "1px solid #E0DDD8", background: "white" }}>
                                <span className="flex items-center gap-1.5 text-[11px] text-[#A09A95] mb-0.5">
                                  <AttachIcon /> Attachment
                                </span>
                                <span className="text-[12px] text-[#1C1917]">{msg.attachment}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex gap-3 py-4">
                            <AIAvatar />
                            <div className="text-[14px] text-[#1C1917] leading-relaxed flex-1 pt-0.5">
                              {msg.content}
                            </div>
                          </div>
                        )}
                        {i < messages.length - 1 && <hr style={{ borderColor: "#EAE7E2" }} />}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {activeTab === "documents" && <div className="mt-4"><DocumentsTab hasDocuments={hasDocuments} /></div>}
              {activeTab === "summary"   && <div className="mt-4"><SummaryTab hasSummary={hasSummary} /></div>}
            </div>
          </div>

          {activeTab === "request" && (
            <div className="pb-5 pt-4 px-8 flex-shrink-0"
              style={{ background: "linear-gradient(to top, #FAFAF8 65%, transparent)" }}>
              <div className="max-w-[700px] mx-auto">
                <ChatInput onSend={handleSend} />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Demo controls */}
      <div className="fixed bottom-4 left-60 z-50 flex gap-2 flex-wrap">
        <button onClick={() => setSidebarMode(m => m === "user" ? "provider" : m === "provider" ? "progress" : "user")}
          className="text-[11px] bg-[#1C1917] text-white rounded-full px-3 py-1.5">
          Sidebar: {sidebarMode} →
        </button>
        {activeTab === "documents" && (
          <button onClick={() => setHasDocuments(v => !v)}
            className="text-[11px] bg-[#5B5BD6] text-white rounded-full px-3 py-1.5">
            Docs: {hasDocuments ? "filled" : "empty"} →
          </button>
        )}
        {activeTab === "summary" && (
          <button onClick={() => setHasSummary(v => !v)}
            className="text-[11px] bg-[#5B5BD6] text-white rounded-full px-3 py-1.5">
            Summary: {hasSummary ? "filled" : "empty"} →
          </button>
        )}
        <button onClick={() => setShowDeletePopup(true)}
          className="text-[11px] bg-[#A0362A] text-white rounded-full px-3 py-1.5">
          Delete popup
        </button>
      </div>

      {showDeletePopup && (
        <ConfirmDeletePopup onClose={() => setShowDeletePopup(false)} onConfirm={() => setShowDeletePopup(false)} />
      )}
    </div>
  );
}
