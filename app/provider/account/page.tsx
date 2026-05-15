"use client";

import ProviderShell from "@/components/provider/ProviderShell";
import ProviderAccountSection from "@/components/account/ProviderAccountSection";

export default function ProviderAccountPage() {
  return (
    <ProviderShell>
      <div className="px-6 py-8">
        <ProviderAccountSection />
      </div>
    </ProviderShell>
  );
}
