"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardHeader } from "./DashboardHeader";
import { ProgressSummaryCard } from "./ProgressSummaryCard";
import { NezBotHelpCard } from "./NezBotHelpCard";
import type { StudentDashboardSummary } from "../types";

interface DashboardData {
  fullName: string | null;
  career: string | null;
  campus: string | null;
  firstLogin: boolean;
  progress: {
    total: number;
    completed: number;
    percent: number;
  };
}

export function DashboardClientPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard", { credentials: "include" })
      .then((r) => r.json())
      .then((d: DashboardData) => setData(d))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-border bg-surface py-12 text-center">
        <p className="text-sm font-medium text-text-primary">Sin información disponible</p>
        <p className="text-xs text-text-secondary">La institución aún no ha cargado contenido.</p>
      </div>
    );
  }

  const student: StudentDashboardSummary = {
    userId: "",
    name: data.fullName ?? "",
    role: "student",
    institutionId: "",
    progressPercent: data.progress.percent,
    completedSteps: data.progress.completed,
    totalSteps: data.progress.total,
  };

  return (
    <main className="flex flex-col gap-4">
      <DashboardHeader name={data.fullName} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ProgressSummaryCard student={student} />
        </div>
        <NezBotHelpCard />
      </div>
    </main>
  );
}
