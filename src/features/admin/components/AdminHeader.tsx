"use client";

import { useAuth } from "@/features/auth/hooks/use-auth";

export function AdminHeader() {
  const { user } = useAuth();
  const displayName = user?.fullName ?? "Administrador";
  const initials = displayName
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase() || "A";

  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-[#0F172A]">
          Dashboard{" "}
          <span className="text-lg font-normal text-[#64748B]">Administrador</span>
        </h1>
        <p className="text-sm text-[#64748B]">Resumen general de tu institución</p>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6D4AFF] text-xs font-semibold text-white">
          {initials}
        </div>
        <span className="text-sm font-medium text-[#0F172A]">{displayName}</span>
      </div>
    </div>
  );
}
