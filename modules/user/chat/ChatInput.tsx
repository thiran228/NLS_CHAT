"use client";

import { useState, useRef, useEffect, useCallback } from "react";

/* ── Icons ── */
const MicIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/>
    <path d="M19 10v2a7 7 0 01-14 0v-2"/>
    <line x1="12" y1="19" x2="12" y2="23"/>
    <line x1="8" y1="23" x2="16" y2="23"/>
  </svg>
);

const AttachIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l8.57-8.57A4 4 0 1118 9.58l-8.59 8.57a2 2 0 01-2.83-2.83l8.49-8.48"/>
  </svg>
);

const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="11" cy="11" r="8"/>
    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);

const SendIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 2 15 22 11 13 2 9 22 2" fill="currentColor"/>
  </svg>
);

const XSmallIcon = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const UploadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>
);

const ImageIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <rect x="3" y="3" width="18" height="18" rx="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
);

/* ── Helpers ── */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}b`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}kb`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}mb`;
}

function getExt(name: string): string {
  return (name.split(".").pop() ?? "FILE").toUpperCase().slice(0, 4);
}

function isImage(file: File): boolean {
  return file.type.startsWith("image/");
}

/* ── File badge (JPG / PDF / etc.) ── */
function FileBadge({ file }: { file: File }) {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!isImage(file)) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (preview) {
    return (
      <div className="flex-shrink-0 rounded-[6px] overflow-hidden"
        style={{ width: 36, height: 36 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={preview} alt="" className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div
      className="flex-shrink-0 rounded-[6px] flex items-center justify-center"
      style={{ width: 36, height: 36, background: "#EEECEA", border: "1px solid #E0DDD8" }}
    >
      <span className="text-[8px] font-bold tracking-wide" style={{ color: "#9A9590" }}>
        {getExt(file.name)}
      </span>
    </div>
  );
}

/* ── Attachment pill ── */
function AttachmentPill({ file, onRemove }: { file: File; onRemove: () => void }) {
  const [preview, setPreview] = useState<string | null>(null);
  const isImg = file.type.startsWith("image/");

  useEffect(() => {
    if (!isImg) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, isImg]);

  return (
    <div
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] flex-shrink-0"
      style={{
        background: isImg ? "rgba(91,91,214,0.08)" : "#F5F2ED",
        border: `1px solid ${isImg ? "rgba(91,91,214,0.25)" : "#E0DDD8"}`,
        animation: "attachIn 0.2s ease both",
        maxWidth: 180,
      }}
    >
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="" className="w-5 h-5 rounded object-cover flex-shrink-0" />
      ) : (
        <span className="text-[8px] font-bold px-1 py-0.5 rounded flex-shrink-0"
          style={{ background: "#E0DDD8", color: "#6B6661" }}>
          {getExt(file.name)}
        </span>
      )}
      <span className="text-[11px] font-medium truncate" style={{ color: isImg ? "#5B5BD6" : "#1C1917" }}>
        {file.name}
      </span>
      <span className="text-[10px] flex-shrink-0" style={{ color: isImg ? "#8B8BD6" : "#A09A95" }}>
        {formatBytes(file.size)}
      </span>
      <button onClick={onRemove} className="flex-shrink-0 ml-0.5" style={{ color: isImg ? "#8B8BD6" : "#A09A95" }}>
        <XSmallIcon />
      </button>
    </div>
  );
}

interface ChatInputProps {
  onSend: (message: string, files?: File[]) => void;
  placeholder?: string;
}

export default function ChatInput({ onSend, placeholder = "Tell us about your issue" }: ChatInputProps) {
  const [value, setValue] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [showPopup, setShowPopup] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLInputElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const attachBtnRef = useRef<HTMLButtonElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (!showPopup) return;
    function onDown(e: MouseEvent) {
      if (
        popupRef.current && !popupRef.current.contains(e.target as Node) &&
        attachBtnRef.current && !attachBtnRef.current.contains(e.target as Node)
      ) setShowPopup(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [showPopup]);

  const toggleMic = useCallback(() => {
    if (listening) { recognitionRef.current?.stop(); return; }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    if (!SR) {
      setMicError("Speech recognition not supported in this browser.");
      setTimeout(() => setMicError(null), 3000);
      return;
    }
    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    recognitionRef.current = rec;
    rec.onstart = () => setListening(true);
    rec.onend = () => setListening(false);
    rec.onerror = () => {
      setListening(false);
      setMicError("Couldn't access microphone.");
      setTimeout(() => setMicError(null), 3000);
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (e: any) => {
      const transcript = Array.from(e.results as any[]).map((r: any) => r[0].transcript).join("");
      setValue(prev => { const base = prev.trimEnd(); return base ? `${base} ${transcript}` : transcript; });
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
      }
    };
    rec.start();
  }, [listening]);

  function addFiles(incoming: FileList | null) {
    if (!incoming) return;
    const next = Array.from(incoming);
    setFiles(prev => {
      const names = new Set(prev.map(f => f.name));
      return [...prev, ...next.filter(f => !names.has(f.name))];
    });
    if (fileRef.current) fileRef.current.value = "";
    if (imageRef.current) imageRef.current.value = "";
  }

  function removeFile(index: number) {
    setFiles(prev => prev.filter((_, i) => i !== index));
  }

  function handleSend() {
    const trimmed = value.trim();
    if (!trimmed && files.length === 0) return;
    onSend(trimmed, files.length > 0 ? files : undefined);
    setValue("");
    setFiles([]);
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  function handleInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setValue(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }

  function pickFiles(list: FileList | null) {
    addFiles(list);
    setShowPopup(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }

  const hasValue = value.trim().length > 0 || files.length > 0;

  return (
    <div className="relative">
        {/* ── File popup ── */}
        {showPopup && (
          <div
            ref={popupRef}
            className="absolute bottom-full mb-2 right-0 z-50 w-72 rounded-2xl overflow-hidden"
            style={{
              background: "white",
              boxShadow: "0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)",
              border: "1px solid #F0EDE8",
            }}
          >
            <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: "1px solid #F0EDE8" }}>
              <span className="text-[13px] font-medium text-[#1C1917]">Add files</span>
              <button
                onClick={() => setShowPopup(false)}
                className="w-6 h-6 rounded-full flex items-center justify-center text-[#A09A95] hover:bg-gray-100 transition-colors"
              >
                <XSmallIcon />
              </button>
            </div>

            {/* Drop zone */}
            <div
              className="mx-3 mt-3 rounded-xl flex flex-col items-center justify-center py-6 transition-colors"
              style={{
                border: `2px dashed ${dragging ? "#5B5BD6" : "#E0DDD8"}`,
                background: dragging ? "#F0EFFE" : "#FAFAF8",
              }}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <div className="w-9 h-9 rounded-full flex items-center justify-center mb-2"
                style={{ background: dragging ? "#E8E6F5" : "#F0EDE8" }}>
                <UploadIcon />
              </div>
              <p className="text-[12px] text-[#6B6661] text-center leading-relaxed">
                Drag & drop a file here<br />
                <span className="text-[#A09A95]">or choose an option below</span>
              </p>
            </div>

            <div className="px-3 py-3 space-y-1">
              <input ref={fileRef} type="file" multiple className="hidden" onChange={e => pickFiles(e.target.files)} />
              <button
                onClick={() => fileRef.current?.click()}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-[#1C1917] hover:bg-[#F5F2ED] transition-colors text-left"
              >
                <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "#F0EDE8", color: "#6B6661" }}>
                  <UploadIcon />
                </span>
                <div>
                  <p className="font-medium text-[13px]">Upload from computer</p>
                  <p className="text-[11px] text-[#A09A95]">PDF, DOCX, TXT and more</p>
                </div>
              </button>

              <input ref={imageRef} type="file" accept="image/*" multiple className="hidden" onChange={e => pickFiles(e.target.files)} />
              <button
                onClick={() => imageRef.current?.click()}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-[#1C1917] hover:bg-[#F5F2ED] transition-colors text-left"
              >
                <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "#F0EDE8", color: "#6B6661" }}>
                  <ImageIcon />
                </span>
                <div>
                  <p className="font-medium text-[13px]">Upload image</p>
                  <p className="text-[11px] text-[#A09A95]">JPG, PNG, HEIC and more</p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* ── Input card ── */}
        <div
          className="bg-white rounded-2xl px-4 pt-3.5 pb-3"
          style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F0EDE8" }}
        >
          <textarea
            ref={textareaRef}
            className="nls-textarea w-full resize-none text-[14px] text-[#1C1917] placeholder:text-[#B8B4AF] bg-transparent leading-relaxed"
            style={{ minHeight: 36, maxHeight: 160, overflowY: "auto" }}
            placeholder={placeholder}
            value={value}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            rows={1}
          />

          {/* Attachment pills */}
          {files.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2 mb-1">
              {files.map((f, i) => (
                <AttachmentPill key={`${f.name}-${i}`} file={f} onRemove={() => removeFile(i)} />
              ))}
            </div>
          )}

          {/* Bottom action row */}
          <div className="flex items-center gap-1 mt-1 pt-2" style={{ borderTop: "1px solid #F0EDE8" }}>
            <button className="w-7 h-7 rounded-lg flex items-center justify-center text-[#C0BCB8] hover:bg-gray-100 hover:text-[#6B6661] transition-colors">
              <SearchIcon />
            </button>
            <div className="flex-1" />

            <button
              ref={attachBtnRef}
              onClick={() => setShowPopup(v => !v)}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-[#F0EFFE]"
              style={{ color: files.length > 0 || showPopup ? "#5B5BD6" : "#C0BCB8", background: showPopup ? "#F0EFFE" : "transparent" }}
              title="Add files"
            >
              <AttachIcon />
            </button>

            <div className="relative">
              <button
                onClick={toggleMic}
                title={listening ? "Stop recording" : "Speak your message"}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors hover:bg-gray-100"
                style={{ color: listening ? "white" : "#C0BCB8", background: listening ? "#A0362A" : "transparent" }}
              >
                {listening ? (
                  <span className="w-3 h-3 rounded-sm bg-white" style={{ animation: "pulse 1s ease-in-out infinite" }} />
                ) : (
                  <MicIcon />
                )}
              </button>
              {micError && (
                <div className="absolute bottom-full mb-2 right-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-[11px] text-white"
                  style={{ background: "#1C1917" }}>
                  {micError}
                </div>
              )}
            </div>

            <button
              onClick={handleSend}
              className="w-8 h-8 rounded-full flex items-center justify-center text-white transition-colors ml-0.5 hover:opacity-80"
              style={{ background: hasValue ? "#A0362A" : "#C4897A" }}
            >
              <SendIcon />
            </button>
          </div>
        </div>
      </div>
  );
}
