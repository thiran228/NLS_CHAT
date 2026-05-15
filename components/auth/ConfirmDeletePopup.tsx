"use client";

import { useEffect } from "react";

interface ConfirmDeletePopupProps {
  onClose: () => void;
  onConfirm: () => void;
}

export default function ConfirmDeletePopup({ onClose, onConfirm }: ConfirmDeletePopupProps) {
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
      <div className="relative w-full mx-5 max-w-[400px] bg-white rounded-[20px] shadow-nls-lg nls-modal">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#A09A95] hover:bg-gray-100 transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        <div className="px-8 py-9">
          <h2 className="text-[18px] font-medium text-center text-[#1C1917] mb-4">
            Confirming Account Deletion
          </h2>
          <p className="text-[13px] text-[#6B6661] text-center leading-relaxed mb-3">
            Your profile data, settings, requests and any other content you've shared will be deleted.
          </p>
          <p className="text-[13px] text-[#6B6661] text-center leading-relaxed">
            All data will be permanently deleted 30 days after you delete your account.
            Please note that deleting your account cannot be undone.
          </p>

          <div className="flex items-center justify-center gap-2.5 mt-7">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-[10px] border border-gray-200 bg-white text-sm text-[#6B6661] hover:bg-[#F5F2ED] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="px-5 py-2.5 rounded-[10px] text-white text-sm font-medium transition-colors"
              style={{ background: "#A0362A" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#8A2D22")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "#A0362A")}
            >
              Confirm deletion
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
