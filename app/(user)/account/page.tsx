"use client";

import UserSidebar from "@/components/layout/UserSidebar";
import AccountSection from "@/components/account/AccountSection";

export default function AccountPage() {
  return (
    <div className="flex h-screen" style={{ background: "#F5F2ED" }}>
      <UserSidebar />
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-8 ml-0 md:ml-[60px] lg:ml-[220px] pb-24 md:pb-8">
        <AccountSection />
      </main>
    </div>
  );
}
