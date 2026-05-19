"use client";

import AuthFlow from "@/modules/auth/shared/AuthFlow";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <AuthFlow />
    </>
  );
}
