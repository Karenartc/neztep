import type { Metadata } from "next";
import { AdminEventsClientPage } from "@/features/admin/components/AdminEventsClientPage";

export const metadata: Metadata = { title: "Eventos" };

export default function AdminEventsPage() {
  return <AdminEventsClientPage />;
}
