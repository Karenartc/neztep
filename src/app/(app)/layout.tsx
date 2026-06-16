import type { Metadata } from "next";
import { AppNav } from "@/components/layout/app-nav";

export const metadata: Metadata = {
  title: { template: "%s | Neztep", default: "Neztep" },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppNav />
      <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-auto p-4 pt-14 md:pt-4">
        {children}
      </div>
    </div>
  );
}
