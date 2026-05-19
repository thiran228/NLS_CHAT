"use client";

import { useAuthStore } from "@/lib/stores";
import { useRouter } from "next/navigation";
import FirmSignInModal from "@/modules/auth/firm/FirmSignInModal";

export default function FirmAuthFlow() {
  const router = useRouter();
  const { modal, closeModal } = useAuthStore();

  if (modal === "none") return null;

  return (
    <>
      {modal === "signin" && (
        <FirmSignInModal
          onClose={closeModal}
          onEmailContinue={(signal) => {
            closeModal();
            if (signal === "__firm_signup__") { router.push("/firm/signup"); return; }
            router.push("/firm/login");
          }}
        />
      )}
    </>
  );
}
