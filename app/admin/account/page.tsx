"use client";

import AdminShell from "@/modules/admin/shell/AdminShell";
import AdminAccountSection from "@/modules/admin/account/AdminAccountSection";

export default function AdminAccountPage() {
  return (
    <AdminShell>
      <div className="px-6 py-8">
        <AdminAccountSection />
      </div>
    </AdminShell>
  );
}
