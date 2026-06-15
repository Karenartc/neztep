"use client";

import { useEffect, useState } from "react";
import { GraduationCap, Landmark, UserCheck, Users } from "lucide-react";
import { AdminHeader } from "@/features/admin/components/AdminHeader";
import { KpiCard } from "@/features/admin/components/KpiCard";
import { RegistrationChart } from "@/features/admin/components/RegistrationChart";
import { RecentUsersTable } from "@/features/admin/components/RecentUsersTable";
import type { AdminGrowthPoint, AdminRecentUser } from "@/features/admin/types";

interface AdminStats {
  totalStudents: number;
  completedOnboardings: number;
  totalSteps: number;
  totalFaqs: number;
  activationRate: number;
}

interface RecentUsersResponse {
  users: AdminRecentUser[];
}

interface GrowthResponse {
  growth: AdminGrowthPoint[];
}

async function fetchAdminJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { credentials: "include" });

  if (!response.ok) {
    throw new Error(`${response.status}`);
  }

  return response.json() as Promise<T>;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentUsers, setRecentUsers] = useState<AdminRecentUser[] | null>(null);
  const [growth, setGrowth] = useState<AdminGrowthPoint[] | null>(null);
  const [statsError, setStatsError] = useState(false);
  const [recentUsersError, setRecentUsersError] = useState(false);
  const [growthError, setGrowthError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    void Promise.allSettled([
      fetchAdminJson<AdminStats>("/api/admin/stats"),
      fetchAdminJson<RecentUsersResponse>("/api/admin/users"),
      fetchAdminJson<GrowthResponse>("/api/admin/growth"),
    ]).then(([statsResult, recentUsersResult, growthResult]) => {
      if (!isMounted) return;

      if (statsResult.status === "fulfilled") {
        setStats(statsResult.value);
      } else {
        setStatsError(true);
      }

      if (recentUsersResult.status === "fulfilled") {
        setRecentUsers(recentUsersResult.value.users);
      } else {
        setRecentUsersError(true);
        setRecentUsers([]);
      }

      if (growthResult.status === "fulfilled") {
        setGrowth(growthResult.value.growth);
      } else {
        setGrowthError(true);
        setGrowth([]);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const kpis = stats
    ? [
        {
          id: "kpi-1",
          icon: <Users className="h-5 w-5" aria-hidden="true" />,
          title: "Estudiantes activos",
          value: String(stats.totalStudents),
          description: "Registrados en la institución",
          helperText: "Cuenta usuarios con status active y role student.",
        },
        {
          id: "kpi-2",
          icon: <UserCheck className="h-5 w-5" aria-hidden="true" />,
          title: "Pasos completados",
          value: String(stats.completedOnboardings),
          description: "Onboarding registrado",
          helperText: "Suma registros userProgress con status completed.",
        },
        {
          id: "kpi-3",
          icon: <GraduationCap className="h-5 w-5" aria-hidden="true" />,
          title: "Tasa de activación",
          value: `${stats.activationRate}%`,
          description: "Progreso promedio",
          helperText: "Estudiantes con todos los pasos requeridos / estudiantes activos.",
        },
        {
          id: "kpi-4",
          icon: <Landmark className="h-5 w-5" aria-hidden="true" />,
          title: "FAQs activas",
          value: String(stats.totalFaqs),
          description: "Disponibles en NezBot",
          helperText: "Cuenta preguntas en faqChatbot con isActive true.",
        },
      ]
    : null;

  return (
    <main className="flex flex-col gap-6 p-6">
      <AdminHeader />

      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsError ? (
          <div className="col-span-full rounded-lg border border-[#E5E7EB] bg-white p-4 text-sm text-[#64748B]">
            No se pudieron cargar los indicadores. Intenta recargar la página.
          </div>
        ) : kpis ? (
          kpis.map((kpi) => (
            <KpiCard
              key={kpi.id}
              description={kpi.description}
              helperText={kpi.helperText}
              icon={kpi.icon}
              title={kpi.title}
              value={kpi.value}
            />
          ))
        ) : (
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-lg border border-border bg-muted"
            />
          ))
        )}
      </div>

      {/* Chart */}
      <div>
        <RegistrationChart
          data={growth ?? []}
          error={growthError}
          isLoading={growth === null && !growthError}
        />
      </div>

      {/* Users table */}
      <RecentUsersTable
        error={recentUsersError}
        isLoading={recentUsers === null && !recentUsersError}
        users={recentUsers ?? []}
      />
    </main>
  );
}
