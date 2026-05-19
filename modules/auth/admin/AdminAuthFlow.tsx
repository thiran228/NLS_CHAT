"use client";

import { useAuthStore } from "@/lib/stores";
import { useRouter } from "next/navigation";
import AdminSignInModal from "@/modules/auth/admin/AdminSignInModal";
import PhoneModal       from "@/modules/auth/shared/PhoneModal";
import SmsOtpModal      from "@/modules/auth/shared/SmsOtpModal";
import PasswordModal    from "@/modules/auth/shared/PasswordModal";

/**
 * Drop inside any admin page to get the full auth flow.
 * Usage:  <AdminAuthFlow />
 * Open:   useAuthStore.getState().openModal("signin")
 */
export default function AdminAuthFlow() {
  const router = useRouter();
  const { modal, pendingPhone, openModal, closeModal, setPendingPhone, setUser } = useAuthStore();

  function handleSuccess() {
    setUser({ id: "demo-admin", name: "Admin User", role: "admin" }, "demo-token-admin");
    router.push("/admin/dashboard");
  }

  if (modal === "none") return null;

  return (
    <>
      {modal === "signin" && (
        <AdminSignInModal
          onClose={closeModal}
          onEmailContinue={(signal) => {
            if (signal === "__phone__") { openModal("phone"); return; }
            closeModal();
            router.push("/admin/login");
          }}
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
            // Admin OTP always goes to password — no self-signup
            openModal("password");
          }}
        />
      )}

      {modal === "password" && (
        <PasswordModal
          phone={pendingPhone}
          onClose={closeModal}
          onSuccess={handleSuccess}
        />
      )}
    </>
  );
}
