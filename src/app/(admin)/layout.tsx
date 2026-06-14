import type { Metadata } from "next";
import { AdminSidebar } from "@/features/admin/components/AdminSidebar";

export const metadata: Metadata = {
  title: { template: "%s | Neztep Admin", default: "Neztep Admin" },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      <AdminSidebar />
      <main className="flex-1 min-w-0 overflow-auto">
        {children}
      </main>
    </div>
  );
}
