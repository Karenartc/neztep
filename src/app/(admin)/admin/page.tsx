"use client";

import { useEffect, useState } from "react";
import { GraduationCap, Landmark, UserCheck, Users } from "lucide-react";
import { AdminHeader } from "@/features/admin/components/AdminHeader";
import { KpiCard } from "@/features/admin/components/KpiCard";
import { RegistrationChart } from "@/features/admin/components/RegistrationChart";
import { RecentActivity } from "@/features/admin/components/RecentActivity";
import { RecentUsersTable } from "@/features/admin/components/RecentUsersTable";

interface AdminStats {
  totalStudents: number;
  completedOnboardings: number;
  totalSteps: number;
  totalFaqs: number;
  activationRate: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats", { credentials: "include" })
      .then((r) => r.json())
      .then((d: AdminStats) => setStats(d))
      .catch(() => {});
  }, []);

  const kpis = stats
    ? [
        {
          id: "kpi-1",
          icon: <Users className="h-5 w-5" aria-hidden="true" />,
          title: "Estudiantes activos",
          value: String(stats.totalStudents),
          description: "Registrados en la institución",
          trend: "",
        },
        {
          id: "kpi-2",
          icon: <UserCheck className="h-5 w-5" aria-hidden="true" />,
          title: "Pasos completados",
          value: String(stats.completedOnboardings),
          description: "Onboarding registrado",
          trend: "",
        },
        {
          id: "kpi-3",
          icon: <GraduationCap className="h-5 w-5" aria-hidden="true" />,
          title: "Tasa de activación",
          value: `${stats.activationRate}%`,
          description: "Progreso promedio",
          trend: "",
        },
        {
          id: "kpi-4",
          icon: <Landmark className="h-5 w-5" aria-hidden="true" />,
          title: "FAQs activas",
          value: String(stats.totalFaqs),
          description: "Disponibles en NezBot",
          trend: "",
        },
      ]
    : null;

  return (
    <main className="flex flex-col gap-6 p-6">
      <AdminHeader />

      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis
          ? kpis.map((kpi) => (
              <KpiCard
                key={kpi.id}
                description={kpi.description}
                icon={kpi.icon}
                title={kpi.title}
                trend={kpi.trend}
                value={kpi.value}
              />
            ))
          : Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-lg border border-border bg-muted"
              />
            ))}
      </div>

      {/* Chart + Activity */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr,1fr]">
        <RegistrationChart />
        <RecentActivity />
      </div>

      {/* Users table */}
      <RecentUsersTable />
    </main>
  );
}
