import type { Metadata } from "next";
import { AdminResourcesClientPage } from "@/features/admin/components/AdminResourcesClientPage";

export const metadata: Metadata = { title: "Recursos" };

export default function AdminResourcesPage() {
  return <AdminResourcesClientPage />;
}
