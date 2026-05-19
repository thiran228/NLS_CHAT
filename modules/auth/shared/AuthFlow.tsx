"use client";

import { useState } from "react";
import { useAuthStore } from "@/lib/stores";
import { useRouter } from "next/navigation";
import { login, getMe, AuthApiError } from "@/lib/api/auth";
import SignInModal   from "@/modules/auth/user/SignInModal";
import PhoneModal    from "@/modules/auth/shared/PhoneModal";
import SmsOtpModal   from "@/modules/auth/shared/SmsOtpModal";
import SignUpModal   from "@/modules/auth/user/SignUpModal";
import PasswordModal from "@/modules/auth/shared/PasswordModal";

/**
 * Renders the correct modal step and handles real API auth flows.
 *
 * Usage:  <AuthFlow onUserLogin={handleNewRequest} />
 * Open:   useAuthStore.getState().openModal("signin")
 */
export default function AuthFlow({ onUserLogin }: { onUserLogin?: () => void }) {
  const router = useRouter();
  const { modal, pendingPhone, openModal, closeModal, setPendingPhone, setUser } = useAuthStore();

  const [loginError,   setLoginError]   = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  if (modal === "none") return null;

  /** Called after any successful login/register — hydrates the store and routes. */
  async function handleLoginSuccess(
    accessToken: string,
    refreshToken: string,
    userId: string,
    role: string,
  ) {
    let name = "User", email = "";
    try {
      const profile = await getMe(accessToken);
      name  = profile.full_name;
      email = profile.email;
    } catch {}

    const storeRole =
      role === "admin"    ? "admin"    :
      role === "provider" ? "provider" :
      "user" as const;

    setUser({ id: userId, name, email, role: storeRole }, accessToken, refreshToken);

    if (storeRole === "admin")    { router.push("/admin/dashboard");    return; }
    if (storeRole === "provider") { router.push("/provider/dashboard"); return; }
    onUserLogin?.();
  }

  /** Email + password login used by PasswordModal. */
  async function handlePasswordLogin(email: string, password: string): Promise<boolean> {
    setLoginError("");
    setLoginLoading(true);
    try {
      const res = await login({ email, password });
      await handleLoginSuccess(res.access_token, res.refresh_token, res.user_id, res.role);
      return true;
    } catch (err) {
      setLoginError(err instanceof AuthApiError ? err.detail : "Login failed. Please try again.");
      return false;
    } finally {
      setLoginLoading(false);
    }
  }

  return (
    <>
      {/* ── Step 1: Choose method ── */}
      {modal === "signin" && (
        <SignInModal
          onClose={closeModal}
          onEmailContinue={(signal) => {
            if (signal === "__phone__") { openModal("phone"); return; }
            // Email entered → go straight to email+password login modal
            setPendingPhone(signal); // reuse pendingPhone to carry the email
            openModal("password");
          }}
          onSuccess={() => {}}
        />
      )}

      {/* ── Phone OTP path ── */}
      {modal === "phone" && (
        <PhoneModal
          showSubtitle
          onClose={closeModal}
          onNext={(phone) => { setPendingPhone(phone); openModal("otp"); }}
        />
      )}

      {modal === "otp" && (
        <SmsOtpModal
          phone={pendingPhone}
          onClose={closeModal}
          onVerified={(isNewUser) => openModal(isNewUser ? "signup" : "password")}
        />
      )}

      {/* ── Email + password (also reused for returning phone users) ── */}
      {modal === "password" && (
        <PasswordModal
          phone={pendingPhone}
          onClose={closeModal}
          onLogin={handlePasswordLogin}
          loading={loginLoading}
          error={loginError}
          onSuccess={() => {}}
          onSignUp={() => {
            setPendingPhone(""); // no phone for email-based sign-up
            openModal("signup");
          }}
        />
      )}

      {/* ── New user sign-up ── */}
      {modal === "signup" && (
        <SignUpModal
          phone={pendingPhone}
          onClose={closeModal}
          onBack={() => openModal(pendingPhone ? "otp" : "password")}
          onSuccess={() => {}}
          onRegistered={handleLoginSuccess}
        />
      )}
    </>
  );
}
