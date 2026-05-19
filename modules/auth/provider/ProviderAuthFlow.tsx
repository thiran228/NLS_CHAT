"use client";

import { useState } from "react";
import { useAuthStore } from "@/lib/stores";
import { useRouter } from "next/navigation";
import { login, getMe } from "@/lib/api/auth";
import ProviderSignInModal from "@/modules/auth/provider/ProviderSignInModal";
import PhoneModal          from "@/modules/auth/shared/PhoneModal";
import SmsOtpModal         from "@/modules/auth/shared/SmsOtpModal";
import PasswordModal       from "@/modules/auth/shared/PasswordModal";

export default function ProviderAuthFlow() {
  const router = useRouter();
  const { modal, pendingPhone, openModal, closeModal, setPendingPhone, setUser } = useAuthStore();
  const [loginError,   setLoginError]   = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  async function handlePasswordLogin(email: string, password: string): Promise<boolean> {
    setLoginError(""); setLoginLoading(true);
    try {
      const tokens  = await login({ email, password });
      const profile = await getMe(tokens.access_token);

      // Fetch the provider_id from the provider service
      let providerId: string | undefined;
      try {
        const provRes = await fetch("/api/providers/me", {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        });
        if (provRes.ok) {
          const prov = await provRes.json() as { id?: string };
          providerId = prov.id;
        }
      } catch {}

      setUser(
        { id: profile.id, name: profile.full_name, email: profile.email,
          role: "provider", provider_id: providerId },
        tokens.access_token,
        tokens.refresh_token,
      );
      closeModal();
      router.push("/provider/dashboard");
      return true;
    } catch (err: any) {
      setLoginError(err?.detail ?? "Login failed. Please try again.");
      return false;
    } finally {
      setLoginLoading(false);
    }
  }

  if (modal === "none") return null;

  return (
    <>
      {modal === "signin" && (
        <ProviderSignInModal
          onClose={closeModal}
          onEmailContinue={(signal) => {
            if (signal === "__phone__")  { openModal("phone"); return; }
            if (signal === "__signup__") { closeModal(); router.push("/provider/signup"); return; }
            closeModal();
            router.push("/provider/login");
          }}
          onSuccess={() => {}}
        />
      )}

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
          onVerified={(isNewUser) => {
            if (isNewUser) { closeModal(); router.push("/provider/signup"); }
            else openModal("password");
          }}
        />
      )}

      {modal === "password" && (
        <PasswordModal
          phone={pendingPhone}
          onClose={closeModal}
          onLogin={handlePasswordLogin}
          loading={loginLoading}
          error={loginError}
          onSuccess={() => {}}
        />
      )}
    </>
  );
}
