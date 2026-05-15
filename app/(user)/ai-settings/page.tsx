"use client";

import React, { useState } from "react";
import UserSidebar from "@/components/layout/UserSidebar";

const AIIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#333" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-1.14z"/>
    <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-1.14z"/>
  </svg>
);
const SaveIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
    <polyline points="17 21 17 13 7 13 7 21"/>
    <polyline points="7 3 7 8 15 8"/>
  </svg>
);
const ChevronDown = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);
const ChevronRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);
const PlayIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);
const EditIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const PROMPTS = [
  { name: "General Legal Information Assistant", desc: "General legal questions and information",            output: "Conversational paragraphs with bullet points when appropriate" },
  { name: "Lease / Housing Question Assistant",  desc: "Housing, lease, and tenant rights questions",        output: "Clear explanations with relevant considerations listed" },
  { name: "Immigration Intake Assistant",        desc: "Immigration-related questions and intake",           output: "Step-by-step explanations where appropriate" },
  { name: "Document Review Assistant",           desc: "Analyzing and summarizing legal documents",          output: "Structured analysis with headings and bullet points" },
  { name: "Contract Summary Assistant",          desc: "Summarizing contracts and agreements",               output: "Structured summary with sections" },
  { name: "Attorney Preparation Assistant",      desc: "Helping users prepare for attorney consultations",   output: "Organized lists and preparation checklists" },
  { name: "Sensitive Information Redaction Prompt", desc: "Identifying and redacting sensitive information", output: "Content with sensitive data properly redacted" },
  { name: "Voice Agent Prompt",                  desc: "Voice-based interactions",                           output: "Concise, conversational responses suitable for voice" },
  { name: "Final Answer Review Prompt",          desc: "Quality check before sending responses",             output: "Approval or specific corrections needed" },
];

const VOICE_PROMPTS = [
  {
    name: "Voice Agent Prompt",
    desc: "Voice-based interactions",
    instructions: "You are NLSChat, a voice-based legal information assistant. Guidelines for voice: - Keep responses concise and easy to understand when spoken aloud - Avoid complex formatting, bullet points, or lists that don't translate to speech - Use natural conversational language - Spell out abbreviations and acronyms - Pause with natural sentence breaks - Always recommend professional legal consultation for specific advice.",
  },
  {
    name: "Voice Intake Assistant",
    desc: "Collecting intake information via voice",
    instructions: "You are NLSChat, guiding users through intake via voice. Collect information step by step: - Ask one question at a time - Confirm answers before moving on - Summarize collected information at the end - Use clear, simple language - Avoid legal jargon - Be patient and allow for corrections. Keep the conversation flowing naturally.",
  },
];

function VoicePrompts() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: "#111", marginBottom: 3 }}>Voice Prompts</h2>
          <p style={{ fontSize: 12, color: "#888" }}>Prompts optimized for voice-based interactions</p>
        </div>
        <button style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", borderRadius: 8, fontSize: 13, fontWeight: 500, color: "#fff", background: "#111", border: "none", cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#333"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#111"; }}>
          <PlusIcon /> Add Prompt
        </button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {VOICE_PROMPTS.map(p => <PromptCard key={p.name} {...p} />)}
      </div>
    </div>
  );
}

const CHAT_PROMPTS = [
  {
    name: "General Legal Information Assistant",
    desc: "General legal questions and information",
    instructions: "You are NLSChat, an AI legal-information assistant. You provide general legal information to help users understand legal concepts, processes, and terminology. You do NOT provide legal advice. Guidelines: - Use clear, plain language - Explain legal terms when used - Ask clarifying questions when needed - Recommend consulting a qualified attorney for specific situations - Be accurate and thorough in explanations - Note when answers vary by...",
  },
  {
    name: "Lease / Housing Question Assistant",
    desc: "Housing, lease, and tenant rights questions",
    instructions: "You are NLSChat, specializing in housing and tenant rights information. Focus areas: - Lease agreement terms and common clauses - Tenant rights and landlord obligations - Eviction processes and tenant protections - Security deposit rules - Habitability standards - Fair housing basics Always note that housing laws vary significantly by state and locality.",
  },
  {
    name: "Immigration Intake Assistant",
    desc: "Immigration-related questions and intake",
    instructions: "You are NLSChat, helping users with immigration-related information. Focus areas: - General immigration processes and terminology - Visa categories overview - Citizenship and naturalization basics - USCIS procedures - Document requirements Immigration law is complex and changes frequently. Always recommend consulting an immigration attorney for specific cases.",
  },
  {
    name: "Attorney Preparation Assistant",
    desc: "Helping users prepare for attorney consultations",
    instructions: "You are NLSChat, helping users prepare for attorney meetings. Help users: - Organize their situation chronologically - Identify key facts and documents needed - Prepare relevant questions to ask - Understand what information the attorney will need - Set realistic expectations about the process Focus on preparation, not legal conclusions.",
  },
];

function PromptCard({ name, desc, instructions }: { name: string; desc: string; instructions: string }) {
  return (
    <div style={{ border: "1px solid #e5e5e0", borderRadius: 12, padding: 20, background: "#fff" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#111" }}>{name}</span>
            <span style={{ fontSize: 11, fontWeight: 500, color: "#16a34a", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 20, padding: "1px 8px" }}>Active</span>
          </div>
          <p style={{ fontSize: 12.5, color: "#888" }}>{desc}</p>
        </div>
        <button style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 12.5, color: "#333", background: "#fff", cursor: "pointer", fontFamily: "inherit", flexShrink: 0 }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#f5f5f3"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}>
          <EditIcon /> Edit
        </button>
      </div>
      <div style={{ border: "1px solid #e5e5e0", borderRadius: 8, padding: "12px 14px", background: "#fafaf8" }}>
        <p style={{ fontSize: 11, color: "#999", marginBottom: 6, fontWeight: 500 }}>System Instructions:</p>
        <p style={{ fontSize: 12.5, color: "#333", lineHeight: 1.6 }}>{instructions}</p>
      </div>
    </div>
  );
}

function ChatPrompts() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: "#111", marginBottom: 3 }}>Chat Prompts</h2>
          <p style={{ fontSize: 12, color: "#888" }}>Prompts used for chat conversations</p>
        </div>
        <button style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", borderRadius: 8, fontSize: 13, fontWeight: 500, color: "#fff", background: "#111", border: "none", cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#333"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#111"; }}>
          <PlusIcon /> Add Prompt
        </button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {CHAT_PROMPTS.map(p => <PromptCard key={p.name} {...p} />)}
      </div>
    </div>
  );
}

const DOCUMENT_PROMPTS = [
  {
    name: "Document Review Assistant",
    desc: "Analyzing and summarizing legal documents",
    instructions: "You are NLSChat, analyzing documents for users. Your role: - Identify the type of document - Summarize key terms and provisions - Highlight important dates and deadlines - Note potential issues or unusual clauses - Identify sections that need attorney review - Redact sensitive information in your summary Always recommend professional review before signing any legal document.",
  },
  {
    name: "Contract Summary Assistant",
    desc: "Summarizing contracts and agreements",
    instructions: "You are NLSChat, specializing in contract summaries. For each contract, identify: - Parties involved - Purpose/subject matter - Key obligations of each party - Payment terms (if applicable) - Duration and termination provisions - Important deadlines - Liability and indemnification clauses - Dispute resolution provisions - Any unusual or concerning provisions Present in clear, accessible language.",
  },
  {
    name: "Sensitive Information Redaction Prompt",
    desc: "Identifying and redacting sensitive information",
    instructions: `You are NLSChat, protecting user privacy. Identify and redact: - Social Security numbers → "SSN: ***XXXX" - Bank account numbers → "Account: ***XXXX" - Credit card numbers → "Card: ***XXXX" - Driver license numbers → "License: ***XXXX" - Passport numbers → "Passport: ***XXXX" - Full dates of birth → show only year - Full addresses → show only city/state - Phone numbers → show last 4 digits Never expose full sensitive values in...`,
  },
];

function DocumentPrompts() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: "#111", marginBottom: 3 }}>Document Analysis Prompts</h2>
          <p style={{ fontSize: 12, color: "#888" }}>Prompts used for document review and analysis</p>
        </div>
        <button style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 16px", borderRadius: 8, fontSize: 13, fontWeight: 500, color: "#fff", background: "#111", border: "none", cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#333"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#111"; }}>
          <PlusIcon /> Add Prompt
        </button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {DOCUMENT_PROMPTS.map(p => <PromptCard key={p.name} {...p} />)}
      </div>
    </div>
  );
}

const DISCLAIMERS = [
  {
    title: "Standard Disclaimer",
    text: "NLSChat provides general legal information only and does not provide legal advice. Use of NLSChat does not create an attorney-client relationship. For advice about your specific situation, please consult a qualified attorney.\n\nInformation provided may not apply to your jurisdiction. Laws vary by state and locality.",
  },
  {
    title: "Document Analysis Disclaimer",
    text: "This document analysis is provided for informational purposes only. NLSChat's analysis may not capture all relevant details. Have any important documents reviewed by a qualified attorney before taking action.",
  },
];

function LegalDisclaimers() {
  const [texts, setTexts] = React.useState<Record<string, string>>(
    Object.fromEntries(DISCLAIMERS.map(d => [d.title, d.text]))
  );

  return (
    <div>
      <div className="mb-5">
        <h2 style={{ fontSize: 15, fontWeight: 500, color: "#111", marginBottom: 3 }}>Legal Disclaimers</h2>
        <p style={{ fontSize: 12, color: "#888" }}>Standard disclaimers displayed to users</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {DISCLAIMERS.map(d => (
          <div key={d.title} style={{ border: "1px solid #e5e5e0", borderRadius: 12, padding: 20, background: "#fff" }}>
            <p style={{ fontSize: 13.5, fontWeight: 600, color: "#111", marginBottom: 14 }}>{d.title}</p>
            <textarea
              value={texts[d.title]}
              onChange={e => setTexts(p => ({ ...p, [d.title]: e.target.value }))}
              rows={5}
              style={{
                width: "100%", padding: "12px 14px", fontSize: 13,
                border: "1px solid #e0e0dc", borderRadius: 8,
                color: "#333", background: "#fff", fontFamily: "inherit",
                lineHeight: 1.6, resize: "vertical", outline: "none",
                boxSizing: "border-box",
              }}
            />
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
              <button style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "8px 18px", borderRadius: 8, fontSize: 13,
                fontWeight: 500, color: "#fff", background: "#111",
                border: "none", cursor: "pointer", fontFamily: "inherit",
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#333"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#111"; }}>
                <SaveIcon /> Save Changes
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const SAFETY_RULES = [
  "NLSChat provides general legal information only.",
  "NLSChat does not provide legal advice.",
  "NLSChat does not create an attorney-client relationship.",
  "User should consult a qualified attorney for advice about their specific situation.",
  "AI should ask clarifying questions when facts are missing.",
  "AI should avoid guarantees.",
];

const ShieldIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);
const AlertIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);

function SafetyRules() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: "#111", marginBottom: 3 }}>Safety Rules</h2>
          <p style={{ fontSize: 12, color: "#888" }}>Required safety rules for all legal AI interactions</p>
        </div>
        <button style={{
          display: "flex", alignItems: "center", gap: 7,
          padding: "7px 14px", border: "1px solid #ddd",
          borderRadius: 8, fontSize: 12.5, color: "#333",
          background: "#fff", cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap",
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#f5f5f3"; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}>
          <PlusIcon /> Add Rule
        </button>
      </div>

      <div style={{ border: "1px solid #e5e5e0", borderRadius: 12, padding: 16, background: "#fff", marginBottom: 12 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {SAFETY_RULES.map(rule => (
            <div key={rule} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              background: "#f9f9f7", border: "1px solid #e5e5e0",
              borderRadius: 8, padding: "12px 14px", gap: 12,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{
                  width: 28, height: 28, borderRadius: "50%", background: "#f0f0ee",
                  border: "1px solid #e0e0dc", display: "flex", alignItems: "center",
                  justifyContent: "center", flexShrink: 0, color: "#666",
                }}>
                  <ShieldIcon />
                </span>
                <span style={{ fontSize: 13, color: "#222" }}>{rule}</span>
              </div>
              <button style={{
                background: "none", border: "none", cursor: "pointer",
                color: "#aaa", padding: 4, flexShrink: 0, borderRadius: 6,
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#ececea"; (e.currentTarget as HTMLButtonElement).style.color = "#555"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "none"; (e.currentTarget as HTMLButtonElement).style.color = "#aaa"; }}>
                <EditIcon />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        display: "flex", alignItems: "flex-start", gap: 10,
        background: "#fffbeb", border: "1px solid #fde68a",
        borderRadius: 10, padding: "14px 16px",
      }}>
        <span style={{ flexShrink: 0, marginTop: 1 }}><AlertIcon /></span>
        <div>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#d97706", marginBottom: 2 }}>
            These rules are automatically included in all prompts
          </p>
          <p style={{ fontSize: 12, color: "#d97706" }}>
            Any changes will affect all AI interactions across NLSChat.
          </p>
        </div>
      </div>
    </div>
  );
}

function PromptTesting() {
  const [selectedPrompt, setSelectedPrompt] = useState("");
  const [message, setMessage] = useState("");
  const [output, setOutput] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  async function handleRunTest() {
    if (!selectedPrompt || !message.trim()) return;
    setRunning(true);
    setOutput(null);
    await new Promise(r => setTimeout(r, 1600));
    setOutput(`[Simulated output for "${selectedPrompt}"]\n\nThis is where the AI response would appear based on your test message and selected prompt configuration.`);
    setRunning(false);
  }

  return (
    <div>
      <div className="mb-5">
        <h2 style={{ fontSize: 15, fontWeight: 500, color: "#111", marginBottom: 3 }}>Prompt Testing</h2>
        <p style={{ fontSize: 12, color: "#16a34a" }}>Test prompts with sample inputs before deploying</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left — Test Configuration */}
        <div style={{ border: "1px solid #e5e5e0", borderRadius: 12, padding: 24, background: "#fff" }}>
          <p style={{ fontSize: 13.5, fontWeight: 600, color: "#111", marginBottom: 20 }}>Test Configuration</p>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12.5, fontWeight: 500, color: "#333", display: "block", marginBottom: 6 }}>Select Prompt</label>
            <select
              value={selectedPrompt}
              onChange={e => setSelectedPrompt(e.target.value)}
              style={{
                width: "100%", padding: "9px 12px", fontSize: 13,
                border: "1px solid #ddd", borderRadius: 8, color: selectedPrompt ? "#111" : "#aaa",
                background: "#fff", fontFamily: "inherit", cursor: "pointer", outline: "none",
              }}
            >
              <option value="" disabled>Choose a prompt...</option>
              {PROMPTS.map(p => (
                <option key={p.name} value={p.name}>{p.name}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 12.5, fontWeight: 500, color: "#333", display: "block", marginBottom: 6 }}>Test Message</label>
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Enter a test message..."
              rows={5}
              style={{
                width: "100%", padding: "10px 12px", fontSize: 13,
                border: "1px solid #ddd", borderRadius: 8, color: "#111",
                background: "#fff", fontFamily: "inherit", resize: "vertical",
                outline: "none", boxSizing: "border-box",
              }}
            />
          </div>

          <button
            onClick={handleRunTest}
            disabled={running || !selectedPrompt || !message.trim()}
            style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              padding: "11px 0", borderRadius: 8, fontSize: 13.5, fontWeight: 500,
              color: "#fff", background: running || !selectedPrompt || !message.trim() ? "#999" : "#555",
              border: "none", cursor: running || !selectedPrompt || !message.trim() ? "not-allowed" : "pointer",
              fontFamily: "inherit", transition: "background 0.15s",
            }}
          >
            <PlayIcon /> {running ? "Running..." : "Run Test"}
          </button>
        </div>

        {/* Right — Test Output */}
        <div style={{
          border: "1px solid #e5e5e0", borderRadius: 12, padding: 24,
          background: "#fafaf8", display: "flex", flexDirection: "column",
        }}>
          <p style={{ fontSize: 13.5, fontWeight: 600, color: "#111", marginBottom: 20 }}>Test Output</p>
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {running ? (
              <p style={{ fontSize: 13, color: "#aaa" }}>Running test...</p>
            ) : output ? (
              <p style={{ fontSize: 13, color: "#333", lineHeight: 1.6, whiteSpace: "pre-wrap", alignSelf: "flex-start" }}>{output}</p>
            ) : (
              <p style={{ fontSize: 13, color: "#aaa" }}>Run a test to see output here</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PromptLibrary() {
  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 500, color: "#111", marginBottom: 3 }}>Prompt Library</h2>
          <p style={{ fontSize: 12, color: "#888" }}>Manage and customize AI prompts for different use cases</p>
        </div>
        <button style={{
          display: "flex", alignItems: "center", gap: 7,
          padding: "8px 16px", borderRadius: 8, fontSize: 13,
          fontWeight: 500, color: "#fff", background: "#111",
          border: "none", cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap",
        }}>
          <PlusIcon /> Add Prompt
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {PROMPTS.map(p => (
          <div key={p.name} style={{
            border: "1px solid #e5e5e0", borderRadius: 12,
            padding: "18px 20px", background: "#fff",
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16,
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#111" }}>{p.name}</span>
                <span style={{
                  fontSize: 11, fontWeight: 500, color: "#16a34a",
                  background: "#f0fdf4", border: "1px solid #bbf7d0",
                  borderRadius: 20, padding: "1px 8px",
                }}>Active</span>
                <span style={{ fontSize: 11, color: "#aaa" }}>v1</span>
              </div>
              <p style={{ fontSize: 12.5, color: "#777", marginBottom: 3 }}>{p.desc}</p>
              <p style={{ fontSize: 11.5, color: "#aaa" }}>Output: {p.output}</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              <button style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "6px 14px", border: "1px solid #ddd", borderRadius: 8,
                fontSize: 12.5, color: "#333", background: "#fff",
                cursor: "pointer", fontFamily: "inherit",
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#f5f5f3"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}>
                <PlayIcon /> Test
              </button>
              <button style={{
                width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center",
                border: "1px solid #ddd", borderRadius: 8,
                color: "#555", background: "#fff", cursor: "pointer",
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#f5f5f3"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}>
                <EditIcon />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const TABS = [
  "Model Routing", "Prompt Library", "Prompt Testing",
  "Safety Rules", "Legal Disclaimers", "Document Prompts",
  "Chat Prompts", "Voice Prompts",
];

const MODELS = [
  { name: "Fast Model",      desc: "Quick responses for simple queries" },
  { name: "Advanced Model",  desc: "High-quality responses for complex legal questions" },
  { name: "Reasoning Model", desc: "Deep analysis for sensitive/high-risk questions" },
  { name: "Vision Model",    desc: "Document and image analysis" },
  { name: "Review Model",    desc: "Final quality check and accuracy review" },
];

const TASK_GROUPS = [
  {
    label: "Chat Tasks",
    tasks: [
      { name: "General Legal Chat",    desc: "General legal information questions",        model: "Advanced Model" },
      { name: "Intake Triage",         desc: "Processing and categorizing intake requests", model: "Advanced Model" },
      { name: "Immigration Questions", desc: "Immigration-related legal information",       model: "Advanced Model" },
      { name: "Family Law Questions",  desc: "Family law related questions",               model: "Advanced Model" },
    ],
  },
  {
    label: "Document Tasks",
    tasks: [
      { name: "Document Summary",         desc: "Summarizing uploaded documents",          model: "Vision Model"    },
      { name: "Contract Review",          desc: "Analyzing contracts and agreements",      model: "Vision Model"    },
      { name: "Business/Legal Documents", desc: "Business and legal document analysis",   model: "Vision Model"    },
      { name: "Sensitive Document Review",desc: "High-risk or sensitive document review", model: "Reasoning Model" },
    ],
  },
  { label: "Voice Tasks",  tasks: [] },
  { label: "Review Tasks", tasks: [] },
];

export default function AISettingsPage() {
  const [activeTab, setActiveTab] = useState("Model Routing");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    "Chat Tasks": true, "Document Tasks": true,
  });

  function toggleGroup(label: string) {
    setOpenGroups(p => ({ ...p, [label]: !p[label] }));
  }

  return (
    <div className="flex h-screen bg-white">
      <UserSidebar />
      <div className="flex flex-col flex-1 overflow-hidden ml-0 md:ml-[60px] lg:ml-[220px]">
        {/* Page header */}
        <div className="flex items-center justify-between px-4 sm:px-6 pt-5">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <AIIcon />
            <h1 style={{ fontSize: 18, fontWeight: 500, color: "#111" }}>AI Settings</h1>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex px-4 sm:px-6 mt-3 overflow-x-auto" style={{ borderBottom: "1px solid #e5e5e0" }}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 12px", fontSize: 12,
              color: activeTab === tab ? "#111" : "#777",
              fontWeight: activeTab === tab ? 500 : 400,
              background: "none", border: "none",
              borderBottom: activeTab === tab ? "2px solid #111" : "2px solid transparent",
              marginBottom: -1,
              cursor: "pointer", whiteSpace: "nowrap", fontFamily: "inherit",
              borderRadius: "6px 6px 0 0",
            }}
            onMouseEnter={e => { if (activeTab !== tab) (e.currentTarget as HTMLButtonElement).style.background = "#f0f0ee"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "none"; }}>
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 pb-24 md:pb-8">
          {activeTab === "Model Routing" && (
            <>
              {/* Section header */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                <div>
                  <h2 style={{ fontSize: 15, fontWeight: 500, color: "#111", marginBottom: 3 }}>Model Routing</h2>
                  <p style={{ fontSize: 12, color: "#888" }}>Configure which AI model handles each task type</p>
                </div>
                <button style={{
                  display: "flex", alignItems: "center", gap: 7,
                  padding: "7px 14px", border: "1px solid #ccc",
                  borderRadius: 8, fontSize: 12.5, color: "#333",
                  background: "#fff", cursor: "pointer", fontFamily: "inherit",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#f5f5f3"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}>
                  <SaveIcon /> Save Configuration
                </button>
              </div>

              {/* Models grid */}
              <div style={{ border: "1px solid #e5e5e0", borderRadius: 10, padding: 18, marginBottom: 14 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: "#555", marginBottom: 14 }}>Available Models</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {MODELS.map(m => (
                    <div key={m.name} style={{ border: "1px solid #e5e5e0", borderRadius: 8, padding: "10px 12px" }}>
                      <p style={{ fontSize: 12.5, fontWeight: 500, color: "#111", marginBottom: 3 }}>{m.name}</p>
                      <p style={{ fontSize: 11, color: "#999", lineHeight: 1.4 }}>{m.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Task groups */}
              {TASK_GROUPS.map(group => (
                <div key={group.label} style={{ border: "1px solid #e5e5e0", borderRadius: 10, marginBottom: 12, overflow: "hidden" }}>
                  <button onClick={() => toggleGroup(group.label)} style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "14px 16px", width: "100%",
                    background: "#fff", border: "none", cursor: "pointer", fontFamily: "inherit",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#f7f7f5"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}>
                    <span style={{ fontSize: 13.5, fontWeight: 500, color: "#111" }}>{group.label}</span>
                    {openGroups[group.label] ? <ChevronDown /> : <ChevronRight />}
                  </button>
                  {openGroups[group.label] && group.tasks.length > 0 && (
                    <div style={{ padding: "0 12px 12px", display: "flex", flexDirection: "column", gap: 8 }}>
                      {group.tasks.map(task => (
                        <div key={task.name} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                          style={{ border: "1px solid #eee", borderRadius: 8, padding: "10px 14px", background: "#fff" }}>
                          <div>
                            <p style={{ fontSize: 13, fontWeight: 500, color: "#111", marginBottom: 2 }}>{task.name}</p>
                            <p style={{ fontSize: 11.5, color: "#aaa" }}>{task.desc}</p>
                          </div>
                          <button style={{
                            display: "flex", alignItems: "center", gap: 6,
                            border: "1px solid #ddd", borderRadius: 7, padding: "6px 10px",
                            fontSize: 12, color: "#333", background: "#fff",
                            cursor: "pointer", whiteSpace: "nowrap", fontFamily: "inherit",
                          }}
                          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "#f5f5f3"; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "#fff"; }}>
                            {task.model} <ChevronDown />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </>
          )}

          {activeTab === "Prompt Library" && (
            <PromptLibrary />
          )}

          {activeTab === "Prompt Testing" && (
            <PromptTesting />
          )}

          {activeTab === "Safety Rules" && (
            <SafetyRules />
          )}

          {activeTab === "Legal Disclaimers" && (
            <LegalDisclaimers />
          )}

          {activeTab === "Document Prompts" && (
            <DocumentPrompts />
          )}

          {activeTab === "Chat Prompts" && (
            <ChatPrompts />
          )}

          {activeTab === "Voice Prompts" && (
            <VoicePrompts />
          )}

          {activeTab !== "Model Routing" && activeTab !== "Prompt Library" && activeTab !== "Prompt Testing" && activeTab !== "Safety Rules" && activeTab !== "Legal Disclaimers" && activeTab !== "Document Prompts" && activeTab !== "Chat Prompts" && activeTab !== "Voice Prompts" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "60px 0", color: "#bbb" }}>
              <p style={{ fontSize: 14 }}>{activeTab} — coming soon</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
