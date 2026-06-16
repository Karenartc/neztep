"use client";

import { useEffect, useState } from "react";
import { GraduationCap, Landmark, UserCheck, Users } from "lucide-react";
import { AdminHeader } from "@/features/admin/components/AdminHeader";
import { KpiCard } from "@/features/admin/components/KpiCard";
import { QuickSummaryCards } from "@/features/admin/components/QuickSummaryCards";
import { RecentActivity } from "@/features/admin/components/RecentActivity";
import { RegistrationChart } from "@/features/admin/components/RegistrationChart";
import { RecentUsersTable } from "@/features/admin/components/RecentUsersTable";
import { cn } from "@/lib/utils";
import type { AdminActivityItem, AdminGrowthPoint, AdminRecentUser } from "@/features/admin/types";

const RANGE_OPTIONS = [
  { label: "7 días", value: "7d" },
  { label: "30 días", value: "30d" },
  { label: "90 días", value: "90d" },
  { label: "Todo", value: "all" },
] as const;

type RangeOption = (typeof RANGE_OPTIONS)[number]["value"];

interface AdminStats {
  totalStudents: number;
  completedOnboardings: number;
  totalSteps: number;
  totalFaqs: number;
  activeResources: number;
  activeEvents: number;
  activationRate: number;
}

interface RecentUsersResponse {
  users: AdminRecentUser[];
}

interface GrowthResponse {
  growth: AdminGrowthPoint[];
}

interface ActivityResponse {
  activity: AdminActivityItem[];
}

async function fetchAdminJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { credentials: "include" });

  if (!response.ok) {
    throw new Error(`${response.status}`);
  }

  return response.json() as Promise<T>;
}

export default function AdminDashboardPage() {
  const [selectedRange, setSelectedRange] = useState<RangeOption>("30d");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentUsers, setRecentUsers] = useState<AdminRecentUser[] | null>(null);
  const [growth, setGrowth] = useState<AdminGrowthPoint[] | null>(null);
  const [activity, setActivity] = useState<AdminActivityItem[] | null>(null);
  const [statsError, setStatsError] = useState(false);
  const [recentUsersError, setRecentUsersError] = useState(false);
  const [growthError, setGrowthError] = useState(false);
  const [activityError, setActivityError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    setStats(null);
    setRecentUsers(null);
    setStatsError(false);
    setRecentUsersError(false);

    void Promise.allSettled([
      fetchAdminJson<AdminStats>(`/api/admin/stats?range=${selectedRange}`),
      fetchAdminJson<RecentUsersResponse>(`/api/admin/users?range=${selectedRange}`),
      fetchAdminJson<GrowthResponse>("/api/admin/growth"),
      fetchAdminJson<ActivityResponse>("/api/admin/activity"),
    ]).then(([statsResult, recentUsersResult, growthResult, activityResult]) => {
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

      if (activityResult.status === "fulfilled") {
        setActivity(activityResult.value.activity);
      } else {
        setActivityError(true);
        setActivity([]);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [selectedRange]);

  const isFiltered = selectedRange !== "all";
  const rangeLabel =
    selectedRange === "7d"
      ? "últimos 7 días"
      : selectedRange === "30d"
      ? "últimos 30 días"
      : selectedRange === "90d"
      ? "últimos 90 días"
      : "total";

  const kpis = stats
    ? [
        {
          id: "kpi-1",
          icon: <Users className="h-5 w-5" aria-hidden="true" />,
          title: isFiltered ? "Nuevos estudiantes" : "Estudiantes activos",
          value: String(stats.totalStudents),
          description: isFiltered ? `Registrados en los ${rangeLabel}` : "Registrados en la institución",
          helperText: "Cuenta usuarios con status active y role student.",
        },
        {
          id: "kpi-2",
          icon: <UserCheck className="h-5 w-5" aria-hidden="true" />,
          title: isFiltered ? "Pasos recientes" : "Pasos completados",
          value: String(stats.completedOnboardings),
          description: isFiltered ? `Completados en los ${rangeLabel}` : "Onboarding registrado",
          helperText: "Suma registros userProgress con status completed.",
        },
        {
          id: "kpi-3",
          icon: <GraduationCap className="h-5 w-5" aria-hidden="true" />,
          title: "Tasa de activación",
          value: `${stats.activationRate}%`,
          description: "Total acumulado",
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

  const statsIsLoading = stats === null && !statsError;

  return (
    <main className="flex flex-col gap-6 p-6">
      <AdminHeader />

      {/* Global range filter */}
      <div
        role="group"
        aria-label="Filtrar por período"
        className="flex flex-wrap gap-2"
      >
        {RANGE_OPTIONS.map(({ label, value }) => (
          <button
            key={value}
            type="button"
            onClick={() => setSelectedRange(value)}
            aria-pressed={selectedRange === value}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              selectedRange === value
                ? "bg-[#0F172A] text-white"
                : "border border-[#E5E7EB] bg-white text-[#64748B] hover:border-[#0F172A]/30 hover:text-[#0F172A]",
            )}
          >
            {label}
          </button>
        ))}
      </div>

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

      {/* Resumen rápido */}
      <section aria-labelledby="quick-summary-title">
        <h2
          id="quick-summary-title"
          className="mb-3 text-base font-semibold text-[#0F172A]"
        >
          Resumen rápido
        </h2>
        <QuickSummaryCards
          activeResources={stats?.activeResources ?? null}
          activeEvents={stats?.activeEvents ?? null}
          totalFaqs={stats?.totalFaqs ?? null}
          isLoading={statsIsLoading}
          error={statsError}
        />
      </section>

      {/* Chart */}
      <div>
        <RegistrationChart
          data={growth ?? []}
          error={growthError}
          isLoading={growth === null && !growthError}
        />
      </div>

      {/* Activity + Users in 2-column grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <RecentActivity
          items={activity ?? []}
          isLoading={activity === null && !activityError}
          error={activityError}
        />
        <RecentUsersTable
          error={recentUsersError}
          isLoading={recentUsers === null && !recentUsersError}
          users={recentUsers ?? []}
        />
      </div>
    </main>
  );
}
