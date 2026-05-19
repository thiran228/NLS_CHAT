"use client";

import UserSidebar from "@/modules/user/shell/UserSidebar";
import AccountSection from "@/modules/user/account/AccountSection";

export default function AccountPage() {
  return (
    <div className="flex h-screen" style={{ background: "#F5F2ED" }}>
      <UserSidebar />
      <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-8 ml-0 md:ml-[220px] pb-24 md:pb-8">
        <AccountSection />
      </main>
    </div>
  );
}
