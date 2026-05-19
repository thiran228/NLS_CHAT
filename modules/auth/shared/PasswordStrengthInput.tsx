"use client";

import { useState } from "react";

/** Returns 0–4 strength score */
function calcStrength(pw: string): number {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

/** Color cycles: empty→gray, 1→red, 2→orange, 3→amber, 4→green */
function strengthStroke(s: number, hasValue: boolean): string {
  if (!hasValue) return "#E5E5E5";
  if (s <= 1) return "#E53E3E";
  if (s === 2) return "#DD6B20";
  if (s === 3) return "#D69E2E";
  return "#38A169";
}

/** SVG ring: circumference = 2π×7 ≈ 43.98, we use 44 */
function dashOffset(s: number, hasValue: boolean): number {
  if (!hasValue) return 44;
  return 44 - (44 * s) / 4;
}

interface Props {
  value: string;
  onChange: (val: string, error: string) => void;
  hasError?: boolean;
  errorMessage?: string;
  disabled?: boolean;
}

export default function PasswordStrengthInput({ value, onChange, hasError, errorMessage, disabled }: Props) {
  const [show, setShow] = useState(false);
  const hasValue = value.length > 0;
  const strength = calcStrength(value);
  const stroke = strengthStroke(strength, hasValue);
  const offset = dashOffset(strength, hasValue);

  function handleChange(v: string) {
    const err = v.length > 0 && calcStrength(v) < 2 ? "Password is too simple" : "";
    onChange(v, err);
  }

  return (
    <div>
      <div
        className={`relative rounded-[14px] border-[1.5px] transition-all ${
          hasError
            ? "border-[#F5C5A8] bg-[#FEF0EA]"
            : "border-transparent bg-white focus-within:border-gray-300"
        }`}
        style={{ minHeight: 58 }}
      >
        {/* Strength ring — visible when has value */}
        {hasValue && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px]">
            <svg viewBox="0 0 18 18" fill="none" width="18" height="18">
              {/* Track */}
              <circle cx="9" cy="9" r="7" stroke="#E5E5E5" strokeWidth="2.5" fill="none"/>
              {/* Progress — CSS shift animation on mount */}
              <circle
                cx="9" cy="9" r="7"
                stroke={stroke}
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
                strokeDasharray="44"
                strokeDashoffset={offset}
                transform="rotate(-90 9 9)"
                style={{ transition: "stroke-dashoffset 0.4s ease, stroke 0.35s ease" }}
              />
            </svg>
          </div>
        )}

        {/* Floating label */}
        <div className={`pt-3 pb-0 ${hasValue ? "pl-10 pr-4" : "px-4"}`}>
          <span
            className="text-[11px] font-medium transition-colors"
            style={{ color: hasError ? "#C4540A" : hasValue ? stroke : "#A09A95" }}
          >
            Create Password
          </span>
        </div>

        <input
          type={show ? "text" : "password"}
          className={`w-full pb-3 pr-16 bg-transparent outline-none text-sm text-[#1C1917] ${
            hasValue ? "pl-10" : "px-4"
          }`}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
        />

        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#6B6661] hover:text-[#1C1917] font-medium"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>

      {hasError && errorMessage && (
        <p className="text-[13px] text-[#C4540A] mt-1.5">{errorMessage}</p>
      )}
    </div>
  );
}
