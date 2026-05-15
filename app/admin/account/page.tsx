"use client";

import AdminShell from "@/components/admin/AdminShell";
import AdminAccountSection from "@/components/account/AdminAccountSection";

export default function AdminAccountPage() {
  return (
    <AdminShell>
      <div className="px-6 py-8">
        <AdminAccountSection />
      </div>
    </AdminShell>
  );
}
