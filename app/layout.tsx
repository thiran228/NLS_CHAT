import type { Metadata } from "next";
import "./globals.css";
import StoreHydration from "@/components/providers/StoreHydration";

export const metadata: Metadata = {
  title: "NLS Chat — Professional Services Marketplace",
  description: "Connect with verified legal, healthcare, and financial professionals.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StoreHydration />
        {children}
      </body>
    </html>
  );
}
