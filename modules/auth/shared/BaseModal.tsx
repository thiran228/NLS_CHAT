"use client";

import { useEffect } from "react";

interface BaseModalProps {
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}

export default function BaseModal({ onClose, children, maxWidth = "max-w-[520px]" }: BaseModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center nls-overlay"
      style={{ background: "rgba(28,25,23,0.65)", backdropFilter: "blur(4px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`relative w-full mx-5 bg-[#F5F2ED] rounded-[28px] shadow-nls-lg nls-modal ${maxWidth}`}>
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full flex items-center justify-center text-[#A09A95] hover:bg-black/6 transition-colors z-10"
          aria-label="Close"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
        <div className="p-6 sm:p-10">{children}</div>
      </div>
    </div>
  );
}
