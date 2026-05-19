/**
 * Auth UI Primitives
 * ==================
 * Shared components used across every auth modal and page.
 *
 * Exports:
 *   AuthField    — text/email/password input with floating label, error state, aria attrs
 *   AuthButton   — primary CTA with loading spinner and disabled state
 *   AuthError    — form-level error banner with icon
 *   AuthDivider  — "or" divider between sections
 *   AuthSpinner  — inline spinner SVG
 *   useAuthForm  — hook: manages loading, formError, field errors, validation helpers
 */
"use client";

import { useState, useCallback } from "react";

// ── Types ────────────────────────────────────────────────────────────────────

export type FieldErrors = Record<string, string>;

// ── Validation helpers ────────────────────────────────────────────────────────

export const validate = {
  required: (v: string, label = "This field") =>
    !v.trim() ? `${label} is required` : "",

  email: (v: string) => {
    if (!v.trim()) return "Email address is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()))
      return "Enter a valid email address";
    return "";
  },

  phone: (v: string) => {
    const digits = v.replace(/\D/g, "");
    if (!digits) return "Phone number is required";
    if (digits.length < 7) return "Enter a valid phone number";
    return "";
  },

  password: (v: string) => {
    if (!v) return "Password is required";
    if (v.length < 8) return "Password must be at least 8 characters";
    return "";
  },

  name: (v: string, label = "Name") => {
    if (!v.trim()) return `${label} is required`;
    if (/\d/.test(v)) return `${label} cannot contain numbers`;
    return "";
  },

  otp: (v: string) => {
    if (!v) return "Enter the code we sent you";
    if (v.length < 4) return "Code must be at least 4 digits";
    return "";
  },
};

// ── useAuthForm hook ─────────────────────────────────────────────────────────

export function useAuthForm() {
  const [loading,    setLoading]    = useState(false);
  const [formError,  setFormError]  = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const clearError = useCallback((field?: string) => {
    if (field) {
      setFieldErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    } else {
      setFormError("");
      setFieldErrors({});
    }
  }, []);

  const setFieldError = useCallback((field: string, msg: string) => {
    setFieldErrors(prev => ({ ...prev, [field]: msg }));
  }, []);

  /**
   * Runs an async action with loading state management.
   * Catches AuthApiError and any other error and sets formError.
   * Returns true on success, false on failure.
   */
  const run = useCallback(async (action: () => Promise<void>): Promise<boolean> => {
    setLoading(true);
    setFormError("");
    try {
      await action();
      return true;
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setFormError(msg);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    formError,
    fieldErrors,
    setFormError,
    setFieldError,
    clearError,
    run,
  };
}

// ── AuthSpinner ───────────────────────────────────────────────────────────────

export function AuthSpinner({ size = 16, color = "white" }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{ animation: "spin 0.75s linear infinite" }}
    >
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <circle
        cx="12" cy="12" r="10"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="40"
        strokeDashoffset="10"
        opacity="0.25"
      />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ── AuthError ─────────────────────────────────────────────────────────────────

export function AuthError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex items-start gap-2.5 rounded-[12px] px-4 py-3 mt-3"
      style={{ background: "#FEE2E2", border: "1px solid #FCA5A5" }}
    >
      {/* Error icon */}
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#A0362A"
        strokeWidth="2"
        strokeLinecap="round"
        className="flex-shrink-0 mt-0.5"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <p className="text-[13px] leading-snug" style={{ color: "#A0362A" }}>
        {message}
      </p>
    </div>
  );
}

// ── AuthField ─────────────────────────────────────────────────────────────────

interface AuthFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: "text" | "email" | "password" | "tel";
  error?: string;
  autoFocus?: boolean;
  autoComplete?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  /** Right slot — e.g. Show/Hide button */
  rightSlot?: React.ReactNode;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  maxLength?: number;
  placeholder?: string;
}

export function AuthField({
  label,
  value,
  onChange,
  type = "text",
  error,
  autoFocus,
  autoComplete,
  onKeyDown,
  disabled,
  rightSlot,
  inputMode,
  maxLength,
  placeholder,
}: AuthFieldProps) {
  const hasValue = value.length > 0;
  const id = `auth-field-${label.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <div>
      <div
        className="relative rounded-[14px] border-[1.5px] transition-all"
        style={{
          background:   error ? "#FEF0EA" : "white",
          borderColor:  error ? "#F5C5A8" : "transparent",
          minHeight:    58,
          // Focus ring handled by CSS
        }}
      >
        {/* Floating label */}
        <label
          htmlFor={id}
          className="absolute left-4 transition-all select-none pointer-events-none"
          style={{
            top:      hasValue ? 10   : "50%",
            fontSize: hasValue ? 11   : 14,
            transform: hasValue ? "none" : "translateY(-50%)",
            color:    error ? "#C4540A" : "#A09A95",
            fontWeight: hasValue ? 500 : 400,
          }}
        >
          {label}
        </label>

        <input
          id={id}
          type={type}
          inputMode={inputMode}
          maxLength={maxLength}
          autoFocus={autoFocus}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full px-4 pb-3 bg-transparent outline-none text-[14px] text-[#1C1917] disabled:opacity-50"
          style={{
            paddingTop: hasValue ? 26 : 18,
            paddingRight: rightSlot ? 56 : 16,
          }}
          placeholder={hasValue ? "" : placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          onKeyDown={onKeyDown}
        />

        {rightSlot && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            {rightSlot}
          </div>
        )}
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-[12px] mt-1 pl-1"
          style={{ color: "#C4540A" }}
        >
          {error}
        </p>
      )}
    </div>
  );
}

// ── AuthButton ────────────────────────────────────────────────────────────────

interface AuthButtonProps {
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  fullWidth?: boolean;
  type?: "button" | "submit";
  accentColor?: string;
}

export function AuthButton({
  onClick,
  disabled,
  loading,
  children,
  variant = "primary",
  fullWidth = false,
  type = "button",
  accentColor = "#A0362A",
}: AuthButtonProps) {
  const isDisabled = disabled || loading;

  const styles: Record<string, React.CSSProperties> = {
    primary: {
      background: isDisabled ? "#C4897A" : accentColor,
      color:      "white",
      opacity:    isDisabled ? 0.65 : 1,
      cursor:     isDisabled ? "not-allowed" : "pointer",
    },
    secondary: {
      background: "white",
      color:      "#1C1917",
      border:     "1px solid #E0DDD8",
      cursor:     isDisabled ? "not-allowed" : "pointer",
      opacity:    isDisabled ? 0.55 : 1,
    },
    ghost: {
      background: "transparent",
      color:      "#6B6661",
      cursor:     isDisabled ? "not-allowed" : "pointer",
      opacity:    isDisabled ? 0.55 : 1,
    },
  };

  return (
    <button
      type={type}
      onClick={isDisabled ? undefined : onClick}
      disabled={isDisabled}
      aria-busy={loading}
      className={`
        flex items-center justify-center gap-2
        px-5 py-3 rounded-[14px] text-[14px] font-medium
        transition-opacity active:scale-[0.98]
        ${fullWidth ? "w-full" : ""}
      `}
      style={styles[variant]}
      onMouseEnter={e => {
        if (!isDisabled && variant === "primary")
          e.currentTarget.style.opacity = "0.88";
      }}
      onMouseLeave={e => {
        if (!isDisabled && variant === "primary")
          e.currentTarget.style.opacity = "1";
      }}
    >
      {loading && <AuthSpinner size={14} color={variant === "primary" ? "white" : accentColor} />}
      {children}
    </button>
  );
}

// ── AuthDivider ───────────────────────────────────────────────────────────────

export function AuthDivider({ label = "or" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px" style={{ background: "#E8E4DF" }} />
      <span className="text-[12px]" style={{ color: "#A09A95" }}>{label}</span>
      <div className="flex-1 h-px" style={{ background: "#E8E4DF" }} />
    </div>
  );
}
