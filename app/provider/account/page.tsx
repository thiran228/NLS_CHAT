"use client";

import ProviderShell from "@/modules/provider/shell/ProviderShell";
import ProviderAccountSection from "@/modules/provider/account/ProviderAccountSection";

export default function ProviderAccountPage() {
  return (
    <ProviderShell>
      <div className="px-6 py-8">
        <ProviderAccountSection />
      </div>
    </ProviderShell>
  );
}
