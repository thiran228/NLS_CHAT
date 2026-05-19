"use client";

import { useState, useEffect, useRef } from "react";
import ProviderShell from "@/modules/provider/shell/ProviderShell";
import { useAuthStore } from "@/lib/stores";
import { agentsApi, type Agent, type IntakeQuestion } from "@/lib/api";

type ChatMsg = { role: "user" | "ai"; text: string };

const PlusIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);
const BotIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/>
    <path d="M12 7v4M8 15h.01M16 15h.01"/>
  </svg>
);

function SectionCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl overflow-hidden mb-4" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)" }}>
      <div className="px-6 pt-5 pb-4" style={{ borderBottom: "1px solid #F0EDE8" }}>
        <p className="text-[14px] font-semibold text-[#1C1917]">{title}</p>
        {subtitle && <p className="text-[12px] text-[#9CA3AF] mt-0.5">{subtitle}</p>}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

type SaveState = "idle" | "saving" | "saved" | "error";

export default function ProviderAgentPage() {
  const { user, token } = useAuthStore();
  const [providerId, setProviderId] = useState<string | undefined>(user?.provider_id);

  const [agentId,   setAgentId]   = useState<string | null>(null);
  const [loading,   setLoading]   = useState(true);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [errorMsg,  setErrorMsg]  = useState("");

  const [agentName,  setAgentName]  = useState("");
  const [welcomeMsg, setWelcomeMsg] = useState("");
  const [prompt,     setPrompt]     = useState("");
  const [published,  setPublished]  = useState(false);
  const [questions,  setQuestions]  = useState<{ id: string; text: string }[]>([]);
  const [newQ,       setNewQ]       = useState("");

  // Live preview chat
  const [chatMsgs,   setChatMsgs]   = useState<ChatMsg[]>([]);
  const [chatInput,  setChatInput]  = useState("");
  const [chatBusy,   setChatBusy]   = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Resolve provider_id — from store or by fetching /api/providers/me
  useEffect(() => {
    if (providerId) return;
    if (!token) { setLoading(false); return; }
    fetch("/api/providers/me", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : null)
      .then((p: { id?: string } | null) => { if (p?.id) setProviderId(p.id); else setLoading(false); })
      .catch(() => setLoading(false));
  }, [providerId, token]);

  useEffect(() => {
    if (!providerId) return;
    agentsApi.list(providerId)
      .then((agents) => {
        if (agents.length > 0) {
          const a = agents[0];
          setAgentId(a.id);
          setAgentName(a.agent_name);
          setWelcomeMsg(a.welcome_message ?? "");
          setPrompt(a.system_prompt ?? "");
          setPublished(a.is_published);
          setQuestions((a.intake_questions ?? []).map((q) => ({ id: String(q.id), text: q.question })));
        }
      })
      .catch(() => setErrorMsg("Failed to load agent data."))
      .finally(() => setLoading(false));
  }, [providerId]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMsgs, chatBusy]);

  async function sendChat() {
    const msg = chatInput.trim();
    if (!msg || !providerId || chatBusy) return;
    setChatInput("");
    setChatMsgs(prev => [...prev, { role: "user", text: msg }]);
    setChatBusy(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`/api/agents/providers/${providerId}/chat`, {
        method: "POST", headers,
        body: JSON.stringify({ message: msg, is_first_message: chatMsgs.length === 0 }),
      });
      const data = await res.json() as { answer?: string; error?: { message?: string }; detail?: string };
      if (!res.ok) {
        const detail = data.detail ?? data.error?.message ?? "";
        const isUnpublished = res.status === 404 || detail.toLowerCase().includes("published");
        setChatMsgs(prev => [...prev, {
          role: "ai",
          text: isUnpublished
            ? "⚠️ No published agent found. Fill in Agent Identity, then click Save Changes → Publish to activate your agent."
            : detail || "Something went wrong.",
        }]);
        return;
      }
      const reply = data.answer ?? "No response.";
      setChatMsgs(prev => [...prev, { role: "ai", text: reply }]);
    } catch {
      setChatMsgs(prev => [...prev, { role: "ai", text: "Connection error. Please try again." }]);
    } finally {
      setChatBusy(false);
    }
  }

  async function handleSave() {
    if (!providerId) return;
    setSaveState("saving"); setErrorMsg("");
    const payload = {
      agent_name:       agentName,
      welcome_message:  welcomeMsg,
      system_prompt:    prompt,
      is_published:     published,
      intake_questions: questions.map((q, i) => ({ id: i + 1, question: q.text })),
    };
    try {
      if (agentId) {
        await agentsApi.update(providerId, agentId, payload);
      } else {
        const created = await agentsApi.create(providerId, payload);
        setAgentId(created.id);
      }
      setSaveState("saved");
      setTimeout(() => setSaveState("idle"), 2500);
    } catch (err: any) {
      setSaveState("error");
      setErrorMsg(err?.message ?? "Failed to save.");
      setTimeout(() => setSaveState("idle"), 3000);
    }
  }

  async function handleTogglePublish() {
    const next = !published;
    setPublished(next);
    if (providerId && agentId) {
      try { await agentsApi.update(providerId, agentId, { is_published: next }); }
      catch { setPublished(!next); }
    }
  }

  function addQuestion() {
    if (!newQ.trim()) return;
    setQuestions((prev) => [...prev, { id: `q${Date.now()}`, text: newQ.trim() }]);
    setNewQ("");
  }

  const inputBase    = "w-full text-[13px] text-[#1C1917] bg-transparent outline-none border-b-2 pb-1 transition-colors";
  const textareaBase = "w-full text-[13px] text-[#1C1917] rounded-xl px-4 py-3 outline-none resize-none transition-colors";

  if (loading) return (
    <ProviderShell>
      <div className="flex items-center justify-center h-64">
        <p className="text-[14px] text-[#9CA3AF]">Loading agent…</p>
      </div>
    </ProviderShell>
  );

  if (!providerId) return (
    <ProviderShell>
      <div className="flex items-center justify-center h-64">
        <p className="text-[14px] text-[#9CA3AF]">No provider profile linked to your account.</p>
      </div>
    </ProviderShell>
  );

  return (
    <ProviderShell>
      <div className="px-8 py-7 max-w-[1040px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-[22px] font-semibold text-[#1C1917]">My Agent</h1>
            <p className="text-[13px] text-[#9CA3AF] mt-0.5">
              {agentId ? "Edit your AI intake assistant" : "Create your AI intake assistant"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {errorMsg && <p className="text-[12px] text-[#C4540A]">{errorMsg}</p>}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full"
              style={{ background: published ? "#E4F0EA" : "#F0EDE8", border: `1px solid ${published ? "#B4D9C4" : "#E0DDD8"}` }}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: published ? "#2A7D4F" : "#9CA3AF" }} />
              <span className="text-[12px] font-medium" style={{ color: published ? "#2A7D4F" : "#9CA3AF" }}>
                {published ? "Published" : "Draft"}
              </span>
            </div>
            <button onClick={handleTogglePublish}
              className="text-[13px] px-4 py-2 rounded-xl transition-colors"
              style={{ border: "1px solid #E0DDD8", color: "#6B6661" }}
              onMouseEnter={e => (e.currentTarget.style.background = "#F5F2ED")}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
              {published ? "Unpublish" : "Publish"}
            </button>
            <button onClick={handleSave} disabled={saveState === "saving"}
              className="text-[13px] font-medium px-5 py-2 rounded-xl text-white transition-all"
              style={{ background: saveState === "saved" ? "#2A7D4F" : saveState === "error" ? "#C4540A" : "#1C1917", opacity: saveState === "saving" ? 0.7 : 1 }}>
              {saveState === "saving" ? "Saving…" : saveState === "saved" ? "✓ Saved" : saveState === "error" ? "Error" : agentId ? "Save Changes" : "Create Agent"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-4">
          <div className="col-span-3">
            <SectionCard title="Agent Identity" subtitle="How the agent introduces itself to clients">
              <div className="space-y-5">
                <div>
                  <p className="text-[12px] text-[#9CA3AF] mb-1">Agent name</p>
                  <input className={inputBase} style={{ borderColor: "#E0DDD8" }} value={agentName}
                    onChange={e => setAgentName(e.target.value)}
                    onFocus={e => (e.currentTarget.style.borderColor = "#2A7D4F")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#E0DDD8")} />
                </div>
                <div>
                  <p className="text-[12px] text-[#9CA3AF] mb-1">Welcome message</p>
                  <textarea className={textareaBase} rows={2}
                    style={{ background: "#F5F2ED", border: "1px solid #E0DDD8" }}
                    value={welcomeMsg} onChange={e => setWelcomeMsg(e.target.value)}
                    onFocus={e => (e.currentTarget.style.borderColor = "#2A7D4F")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#E0DDD8")} />
                </div>
                <div>
                  <p className="text-[12px] text-[#9CA3AF] mb-1">System prompt</p>
                  <textarea className={textareaBase} rows={5}
                    style={{ background: "#F5F2ED", border: "1px solid #E0DDD8" }}
                    value={prompt} onChange={e => setPrompt(e.target.value)}
                    onFocus={e => (e.currentTarget.style.borderColor = "#2A7D4F")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#E0DDD8")} />
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Intake Questions" subtitle="The agent asks these before routing to you">
              <div className="space-y-2 mb-4">
                {questions.map((q, i) => (
                  <div key={q.id} className="flex items-center gap-3 py-2 group" style={{ borderBottom: "1px solid #F5F2ED" }}>
                    <span className="text-[11px] text-[#B0AAA5] w-4 flex-shrink-0">{i + 1}.</span>
                    <p className="flex-1 text-[13px] text-[#1C1917]">{q.text}</p>
                    <button onClick={() => setQuestions(prev => prev.filter(x => x.id !== q.id))}
                      className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" style={{ color: "#A0362A" }}>
                      <TrashIcon />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input className="flex-1 text-[13px] rounded-xl px-3 py-2 outline-none"
                  style={{ background: "#F5F2ED", border: "1px solid #E0DDD8", color: "#1C1917" }}
                  placeholder="Add a new intake question…"
                  value={newQ} onChange={e => setNewQ(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && addQuestion()} />
                <button onClick={addQuestion}
                  className="flex items-center gap-1.5 text-[13px] font-medium px-3.5 py-2 rounded-xl text-white flex-shrink-0"
                  style={{ background: "#2A7D4F" }}>
                  <PlusIcon /> Add
                </button>
              </div>
            </SectionCard>
          </div>

          <div className="col-span-2">
            <div className="sticky top-6">
              <div className="rounded-2xl overflow-hidden flex flex-col" style={{ background: "white", boxShadow: "0 1px 12px rgba(0,0,0,0.07)", maxHeight: 520 }}>
                {/* Header */}
                <div className="px-4 py-3 flex items-center gap-2 flex-shrink-0" style={{ background: "#1E2825", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                  <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: "#2A7D4F" }}>
                    <BotIcon />
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-white">{agentName || "Your Agent"}</p>
                    <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.4)" }}>AI Assistant · Test chat</p>
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    <button onClick={() => setChatMsgs([])}
                      className="text-[10px] px-2 py-0.5 rounded-md transition-colors"
                      style={{ color: "rgba(255,255,255,0.4)", border: "1px solid rgba(255,255,255,0.12)" }}
                      onMouseEnter={e => (e.currentTarget.style.color = "rgba(255,255,255,0.7)")}
                      onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.4)")}>
                      Clear
                    </button>
                    <div className="flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: published ? "#2A7D4F" : "#9CA3AF" }} />
                      <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.5)" }}>{published ? "Online" : "Draft"}</span>
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ minHeight: 240 }}>
                  {chatMsgs.length === 0 && (
                    <div className="flex justify-start">
                      <div className="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[12px] leading-relaxed"
                        style={{ background: "#F5F2ED", color: "#1C1917", borderRadius: "18px 18px 18px 4px" }}>
                        {welcomeMsg || "Hi! How can I help you today?"}
                      </div>
                    </div>
                  )}
                  {chatMsgs.map((m, i) => (
                    <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[12px] leading-relaxed whitespace-pre-line"
                        style={{ background: m.role === "user" ? "#1C1917" : "#F5F2ED", color: m.role === "user" ? "white" : "#1C1917",
                          borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px" }}>
                        {m.text}
                      </div>
                    </div>
                  ))}
                  {chatBusy && (
                    <div className="flex justify-start">
                      <div className="rounded-2xl px-4 py-3 flex items-center gap-1" style={{ background: "#F5F2ED", borderRadius: "18px 18px 18px 4px" }}>
                        {[0,1,2].map(i => (
                          <div key={i} className="w-1.5 h-1.5 rounded-full" style={{ background: "#9CA3AF", animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite` }} />
                        ))}
                      </div>
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>

                {/* Input */}
                <div className="px-3 pb-3 pt-2 flex-shrink-0" style={{ borderTop: "1px solid #F0EDE8" }}>
                  <div className="flex gap-2">
                    <input
                      className="flex-1 text-[12px] rounded-xl px-3 py-2 outline-none"
                      style={{ background: "#F5F2ED", border: "1px solid #E0DDD8", color: "#1C1917" }}
                      placeholder="Type a message to test your agent…"
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendChat()}
                      disabled={chatBusy}
                    />
                    <button onClick={sendChat} disabled={chatBusy || !chatInput.trim()}
                      className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-colors"
                      style={{ background: chatBusy || !chatInput.trim() ? "#E0DDD8" : "#2A7D4F" }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
              <style>{`@keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-4px)} }`}</style>
              <p className="text-[11px] text-[#B0AAA5] text-center mt-3">Live test · Talks to your real agent</p>
            </div>
          </div>
        </div>
      </div>
    </ProviderShell>
  );
}
