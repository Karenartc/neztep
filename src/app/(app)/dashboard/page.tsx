import type { Metadata } from "next";
import { DashboardClientPage } from "@/features/dashboard/components/DashboardClientPage";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return <DashboardClientPage />;
}
