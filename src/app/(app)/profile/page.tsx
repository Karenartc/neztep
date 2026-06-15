import type { Metadata } from "next";
import { ProfileClientPage } from "@/features/profile/components/ProfileClientPage";

export const metadata: Metadata = { title: "Perfil" };

export default function ProfilePage() {
  return <ProfileClientPage />;
}
