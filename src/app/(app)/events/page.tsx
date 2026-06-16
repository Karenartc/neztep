import type { Metadata } from "next";
import { EventsClientPage } from "@/features/dashboard/components/EventsClientPage";

export const metadata: Metadata = { title: "Eventos" };

export default function EventsPage() {
  return <EventsClientPage />;
}
