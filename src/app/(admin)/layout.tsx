import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/firebaseAdmin";
import { AdminSidebar } from "@/features/admin/components/AdminSidebar";

export const metadata: Metadata = {
  title: { template: "%s | Neztep Admin", default: "Neztep Admin" },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("__session")?.value;

  if (!sessionCookie) {
    redirect("/login");
  }

  try {
    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const role = decoded.role as string | undefined;
    if (role !== "admin" && role !== "superadmin") {
      redirect("/dashboard");
    }
  } catch {
    redirect("/login");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#F8FAFC]">
      <AdminSidebar />
      <main className="flex-1 min-w-0 overflow-auto">
        {children}
      </main>
    </div>
  );
}
