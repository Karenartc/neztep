"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { ProfileHeader } from "./ProfileHeader";
import { ProfileView } from "./ProfileView";
import type { StudentProfile } from "../types";

export function ProfileClientPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <main className="flex flex-col gap-4">
        <ProfileHeader />
        <div className="space-y-4 p-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="flex flex-col gap-4">
        <ProfileHeader />
        <div className="flex flex-col items-center gap-2 rounded-xl border border-border bg-surface py-12 text-center">
          <p className="text-sm font-medium text-text-primary">Sin información disponible</p>
          <p className="text-xs text-text-secondary">No se pudo cargar el perfil.</p>
        </div>
      </main>
    );
  }

  const profile: StudentProfile = {
    userId: user.uid,
    fullName: user.fullName ?? "",
    email: user.email ?? "",
    role: user.role ?? "student",
    career: user.career ?? "",
    campus: user.campus ?? "",
    entryYear: new Date().getFullYear(),
    firstLogin: "",
    institutionId: user.institutionId ?? "",
  };

  return (
    <main className="flex flex-col gap-4">
      <ProfileHeader name={user.fullName ?? ""} />
      <ProfileView profile={profile} />
    </main>
  );
}
