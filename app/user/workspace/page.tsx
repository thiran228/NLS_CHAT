"use client";

import { Suspense, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import UserSidebar from "@/modules/user/shell/UserSidebar";
import { useAuthStore } from "@/lib/stores";

type Tab = "documents" | "chats" | "intake" | "summaries" | "account";

/* ── Icons ── */
const DocIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
  </svg>
);
const ChatIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);
const IntakeIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
    <rect x="9" y="3" width="6" height="4" rx="1"/>
  </svg>
);
const SummaryIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>
  </svg>
);
const AccountIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);
const UploadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
);
const XSmallIcon = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const InfoIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c49b00" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);

/* ── Helpers ── */
function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes}b`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}kb`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}mb`;
}
function getExt(name: string) {
  return (name.split(".").pop() ?? "FILE").toUpperCase().slice(0, 4);
}

/* ── File card (same style as chat) ── */
function FileCard({ file, onRemove }: { file: File; onRemove: () => void }) {
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="flex items-center gap-3 px-3 py-2.5 rounded-[12px]"
      style={{ background: "white", border: "1px solid #EEECEA", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="flex-shrink-0 rounded-[6px] object-cover" style={{ width: 36, height: 36 }} />
      ) : (
        <div className="flex-shrink-0 rounded-[6px] flex items-center justify-center"
          style={{ width: 36, height: 36, background: "#EEECEA", border: "1px solid #E0DDD8" }}>
          <span className="text-[8px] font-bold tracking-wide" style={{ color: "#9A9590" }}>{getExt(file.name)}</span>
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-[12px] font-medium text-[#1C1917] truncate">{file.name}</p>
        <p className="text-[11px] text-[#A09A95] mt-0.5">{formatBytes(file.size)}</p>
      </div>
      <button onClick={onRemove}
        className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-colors"
        style={{ background: "#F5F2ED", color: "#9A9590" }}
        onMouseEnter={e => { e.currentTarget.style.background = "#EAE7E2"; e.currentTarget.style.color = "#1C1917"; }}
        onMouseLeave={e => { e.currentTarget.style.background = "#F5F2ED"; e.currentTarget.style.color = "#9A9590"; }}>
        <XSmallIcon />
      </button>
    </div>
  );
}


const TABS: { id: Tab; label: string; icon: React.ReactElement }[] = [
  { id: "documents",  label: "Documents",  icon: <DocIcon />     },
  { id: "chats",      label: "Chats",      icon: <ChatIcon />    },
  { id: "intake",     label: "Intake",     icon: <IntakeIcon />  },
  { id: "summaries",  label: "Summaries",  icon: <SummaryIcon /> },
  { id: "account",    label: "Account",    icon: <AccountIcon /> },
];

function WorkspacePageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>(() => {
    const tab = searchParams.get("tab");
    return (tab as Tab) ?? "documents";
  });
  const { isAuthenticated, openModal } = useAuthStore();

  // Upload state
  const [files, setFiles] = useState<File[]>([]);
  const [draggingPage, setDraggingPage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) setActiveTab(tab as Tab);
  }, [searchParams]);

  function handleTabChange(tab: Tab) {
    setActiveTab(tab);
    router.replace(`/user/workspace?tab=${tab}`, { scroll: false });
  }

  function addFiles(incoming: File[]) {
    setFiles(prev => {
      const names = new Set(prev.map(f => f.name));
      return [...prev, ...incoming.filter(f => !names.has(f.name))];
    });
  }

  function removeFile(index: number) {
    setFiles(prev => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="flex h-screen bg-white">
      <UserSidebar />
      <div className="flex flex-col flex-1 overflow-hidden ml-0 md:ml-[220px]">
        {/* Page header */}
        <div className="px-4 sm:px-7 pt-5 sm:pt-6">
          <h1 style={{ fontSize: 20, fontWeight: 500, color: "#111", marginBottom: 4 }}>My Workspace</h1>
          <p style={{ fontSize: 13, color: "#888" }}>Manage documents, chats, intake details, and saved summaries.</p>
        </div>

        {/* Tabs */}
        <div className="flex px-4 sm:px-7 mt-4 overflow-x-auto" style={{ borderBottom: "1px solid #e5e5e0" }}>
          {TABS.map(tab => (
            tab.id === "intake" ? (
              <Link key={tab.id} href="/user/intake" style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "9px 14px", fontSize: 13,
                color: "#777", cursor: "pointer",
                borderBottom: "2px solid transparent", marginBottom: -1,
                textDecoration: "none", borderRadius: "6px 6px 0 0",
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#f0f0ee"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "none"; }}>
                {tab.icon}{tab.label}
              </Link>
            ) : tab.id === "account" ? (
              <Link key={tab.id} href="/user/account" style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "9px 14px", fontSize: 13,
                color: "#777", cursor: "pointer",
                borderBottom: "2px solid transparent", marginBottom: -1,
                textDecoration: "none", borderRadius: "6px 6px 0 0",
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#f0f0ee"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "none"; }}>
                {tab.icon}{tab.label}
              </Link>
            ) : (
              <button key={tab.id} onClick={() => handleTabChange(tab.id)} style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "9px 14px", fontSize: 13,
                color: activeTab === tab.id ? "#111" : "#777",
                fontWeight: activeTab === tab.id ? 500 : 400,
                background: "none", border: "none",
                borderBottom: activeTab === tab.id ? "2px solid #111" : "2px solid transparent",
                marginBottom: -1,
                cursor: "pointer", fontFamily: "inherit",
                borderRadius: "6px 6px 0 0",
              }}
              onMouseEnter={e => { if (activeTab !== tab.id) (e.currentTarget as HTMLElement).style.background = "#f0f0ee"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "none"; }}>
                {tab.icon}{tab.label}
              </button>
            )
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-7 py-5 pb-24 md:pb-7">
          {activeTab === "documents" && (
            <>
              {/* Guest alert */}
              {!isAuthenticated && (
                <div style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  background: "#fffdf0", border: "1px solid #e8d88a",
                  borderRadius: 8, padding: "12px 16px", marginBottom: 16,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "#7a6500" }}>
                    <InfoIcon />
                    Guest documents are saved only in this browser.
                  </div>
                  <button onClick={() => openModal("signin")} style={{
                    fontSize: 12, fontWeight: 500, color: "#111",
                    background: "#fff", border: "1px solid #ccc",
                    borderRadius: 7, padding: "6px 14px", cursor: "pointer",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#f5f5f3"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}>
                    Sign In
                  </button>
                </div>
              )}

              {/* Drop zone */}
              <div
                className="rounded-xl flex flex-col items-center justify-center py-10 mb-6 transition-colors cursor-pointer"
                style={{
                  border: `2px dashed ${draggingPage ? "#5B5BD6" : "#E0DDD8"}`,
                  background: draggingPage ? "#F0EFFE" : "#FAFAF8",
                }}
                onDragOver={e => { e.preventDefault(); setDraggingPage(true); }}
                onDragLeave={() => setDraggingPage(false)}
                onDrop={e => { e.preventDefault(); setDraggingPage(false); addFiles(Array.from(e.dataTransfer.files)); }}
                onClick={() => fileInputRef.current?.click()}
              >
                <input ref={fileInputRef} type="file" multiple className="hidden"
                  accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
                  onChange={e => { if (e.target.files) addFiles(Array.from(e.target.files)); e.target.value = ""; }} />
                <div className="w-10 h-10 rounded-full flex items-center justify-center mb-3"
                  style={{ background: draggingPage ? "#E8E6F5" : "#F0EDE8" }}>
                  <UploadIcon />
                </div>
                <p className="text-[13px] font-medium text-[#1C1917] mb-1">Drop files here or click to upload</p>
                <p className="text-[12px] text-[#A09A95]">PDF, DOCX, TXT, PNG, JPG up to 20MB</p>
              </div>

              {/* Uploaded file cards */}
              {files.length > 0 ? (
                <div className="space-y-2">
                  {files.map((f, i) => (
                    <FileCard key={`${f.name}-${i}`} file={f} onRemove={() => removeFile(i)} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 py-6" style={{ color: "#ccc" }}>
                  <DocIcon />
                  <p style={{ fontSize: 13, color: "#aaa" }}>No documents yet. Upload a file to get started.</p>
                </div>
              )}
            </>
          )}

          {activeTab === "chats" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "40px 0" }}>
              <ChatIcon />
              <p style={{ fontSize: 14, color: "#888" }}>No saved chats yet. Start a conversation on the homepage.</p>
              <Link href="/user/dashboard" style={{
                fontSize: 13, color: "#555", background: "#f0f0ee",
                border: "1px solid #ddd", borderRadius: 8, padding: "8px 16px",
                textDecoration: "none",
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = "#e8e8e6"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = "#f0f0ee"; }}>Go to New Chat</Link>
            </div>
          )}

          {activeTab === "summaries" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "40px 0" }}>
              <SummaryIcon />
              <p style={{ fontSize: 14, color: "#888" }}>No summaries yet. Summaries appear after document analysis.</p>
            </div>
          )}
        </div>

        <div className="text-center text-xs pb-6 pt-3 px-4 hidden md:block" style={{ color: "#bbb" }}>
          Attach documents here, then ask NLSChat what you want to do with them.
        </div>
      </div>
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense fallback={null}>
      <WorkspacePageInner />
    </Suspense>
  );
}
