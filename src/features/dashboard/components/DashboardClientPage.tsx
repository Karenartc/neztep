"use client";

import { useEffect, useState } from "react";
import { GraduationCap, Heart, UserRound } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardHeader } from "./DashboardHeader";
import { ProgressSummaryCard } from "./ProgressSummaryCard";
import { PendingTasksCard } from "./PendingTasksCard";
import { UpcomingEventsCard } from "./UpcomingEventsCard";
import { NezBotHelpCard } from "./NezBotHelpCard";
import { CampusPreviewGrid } from "./CampusPreviewGrid";
import { RecommendedSection } from "./RecommendedSection";
import type {
  CampusPoint,
  CampusPointCategory,
  PendingTask,
  RecommendedItem,
  StudentDashboardSummary,
  UpcomingEvent,
} from "../types";

// Static items — never change, not API data
const RECOMMENDED_ITEMS: RecommendedItem[] = [
  {
    id: "rec-1",
    title: "Completa tu perfil",
    description: "Añade tus intereses y mejora las recomendaciones.",
    ctaLabel: "Ir ahora",
    href: "/profile",
    icon: UserRound,
  },
  {
    id: "rec-2",
    title: "Conoce tu carrera",
    description: "Módulo recomendado para nuevos estudiantes.",
    ctaLabel: "Continuar",
    href: "/onboarding",
    icon: GraduationCap,
  },
  {
    id: "rec-3",
    title: "Servicios de apoyo",
    description: "Descubre servicios de bienestar y acompañamiento.",
    ctaLabel: "Ver más",
    href: "/resources",
    icon: Heart,
  },
];

// ─── API types ─────────────────────────────────────────────────────────────────

interface DashboardData {
  fullName: string | null;
  career: string | null;
  campus: string | null;
  firstLogin: boolean;
  progress: { total: number; completed: number; percent: number };
}

interface ApiStep {
  id: string;
  title: string;
  description?: string;
  category: string;
  order?: number;
  isRequired: boolean;
  userStatus: string;
}

interface ApiEvent {
  id: string;
  title: string;
  startDate: string | null;
  location?: string;
}

interface ApiCampusPoint {
  id: string;
  name: string;
  description?: string;
  category?: string;
  building?: string;
  floor?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const CAMPUS_CATEGORY_MAP: Record<string, CampusPointCategory> = {
  académico: "academic",
  academic: "academic",
  administrativo: "administrative",
  administrative: "administrative",
  servicios: "services",
  services: "services",
  bienestar: "health",
  salud: "health",
  health: "health",
  recreación: "recreation",
  recreation: "recreation",
};

function formatEventDate(iso: string | null): { date: string; time: string } {
  const d = iso ? new Date(iso) : new Date();
  const date = d.toLocaleDateString("es-CL", { day: "numeric", month: "short" });
  const time = d.toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return { date, time };
}

// ─── Component ────────────────────────────────────────────────────────────────

export function DashboardClientPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [dashData, setDashData] = useState<DashboardData | null>(null);
  const [pendingTasks, setPendingTasks] = useState<PendingTask[]>([]);
  const [events, setEvents] = useState<UpcomingEvent[]>([]);
  const [campusPoints, setCampusPoints] = useState<CampusPoint[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/dashboard", { credentials: "include" })
        .then((r) => r.json())
        .catch(() => null),
      fetch("/api/onboarding", { credentials: "include" })
        .then((r) => r.json())
        .catch(() => ({ steps: [] })),
      fetch("/api/events", { credentials: "include" })
        .then((r) => r.json())
        .catch(() => ({ events: [] })),
      fetch("/api/campus", { credentials: "include" })
        .then((r) => r.json())
        .catch(() => ({ points: [] })),
    ])
      .then(([dash, onboarding, eventsData, campusData]) => {
        setDashData(dash);

        // Pending tasks — onboarding steps not yet completed
        const steps: ApiStep[] = onboarding?.steps ?? [];
        const pending = steps
          .filter((s) => s.userStatus !== "completed")
          .slice(0, 3)
          .map((s, i): PendingTask => ({
            id: s.id,
            title: s.title,
            category: s.category,
            status: s.userStatus === "in_progress" ? "in_progress" : "pending",
            priority: i < 2 ? "high" : "medium",
            href: `/onboarding?step=${encodeURIComponent(s.id)}`,
          }));
        setPendingTasks(pending);

        // Upcoming events
        const apiEvents: ApiEvent[] = eventsData?.events ?? [];
        setEvents(
          apiEvents.map((e): UpcomingEvent => {
            const { date, time } = formatEventDate(e.startDate);
            return {
              id: e.id,
              title: e.title,
              date,
              time,
              category: "event",
              eventType: e.location ?? "Evento",
              status: "upcoming",
              href: "#",
            };
          }),
        );

        // Campus points — first 4
        const apiPoints: ApiCampusPoint[] = campusData?.points ?? [];
        setCampusPoints(
          apiPoints.slice(0, 4).map((p): CampusPoint => ({
            id: p.id,
            name: p.name,
            description: p.description ?? p.floor ?? "",
            category: CAMPUS_CATEGORY_MAP[p.category ?? ""] ?? "services",
            building: p.building?.split(" ").pop()?.[0]?.toUpperCase(),
            floor: p.floor,
          })),
        );
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-20 w-full rounded-lg" />
        <Skeleton className="h-32 w-full rounded-lg" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-48 rounded-lg lg:col-span-2" />
          <div className="flex flex-col gap-4">
            <Skeleton className="h-40 rounded-lg" />
            <Skeleton className="h-48 rounded-lg" />
          </div>
        </div>
        <Skeleton className="h-40 w-full rounded-lg" />
        <Skeleton className="h-40 w-full rounded-lg" />
      </div>
    );
  }

  const student: StudentDashboardSummary = {
    userId: "",
    name: dashData?.fullName ?? "",
    role: "student",
    institutionId: "",
    progressPercent: dashData?.progress.percent ?? 0,
    completedSteps: dashData?.progress.completed ?? 0,
    totalSteps: dashData?.progress.total ?? 0,
  };

  return (
    <main className="flex flex-col gap-4">
      {/* 1. Header */}
      <DashboardHeader name={dashData?.fullName} />

      {/* 2. Progress bar */}
      <ProgressSummaryCard student={student} />

      {/* 3. Two columns: pending tasks + events */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PendingTasksCard tasks={pendingTasks} />
        </div>
        <div>
          <UpcomingEventsCard events={events} />
        </div>
      </div>

      {/* 4. Campus preview */}
      <CampusPreviewGrid points={campusPoints} />

      {/* 5. Recommended — always static */}
      <RecommendedSection items={RECOMMENDED_ITEMS} />

      {/* 6. NezBot — full width */}
      <NezBotHelpCard />
    </main>
  );
}
