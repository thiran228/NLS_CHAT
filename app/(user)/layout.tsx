"use client";

import AuthFlow from "@/components/auth/AuthFlow";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <AuthFlow />
    </>
  );
}
