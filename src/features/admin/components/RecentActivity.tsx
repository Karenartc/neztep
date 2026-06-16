"use client";

import { Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminActivityItem, AdminActivityType } from "@/features/admin/types";

interface RecentActivityProps {
  items: AdminActivityItem[];
  isLoading: boolean;
  error: boolean;
}

function activityLabel(type: AdminActivityType): string {
  switch (type) {
    case "resource_created": return "Recurso creado:";
    case "resource_updated": return "Recurso actualizado:";
    case "event_created": return "Evento creado:";
    case "event_updated": return "Evento actualizado:";
  }
}

function timeAgo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) return minutes <= 1 ? "Hace 1 minuto" : `Hace ${minutes} minutos`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "Hace 1 hora" : `Hace ${hours} horas`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Hace 1 día" : `Hace ${days} días`;
}

export function RecentActivity({ items, isLoading, error }: RecentActivityProps) {
  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-[#0F172A]">
        Actividad reciente
      </h2>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg bg-[#F1F5F9]" />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <Clock aria-hidden="true" className="h-8 w-8 text-[#94A3B8]" />
          <p className="text-sm text-[#64748B]">No se pudo cargar la actividad.</p>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <Clock aria-hidden="true" className="h-8 w-8 text-[#94A3B8]" />
          <p className="text-sm font-medium text-[#0F172A]">Aún no hay actividad reciente.</p>
          <p className="text-xs text-[#64748B]">
            Aparecerá aquí cuando crees o actualices recursos y eventos.
          </p>
        </div>
      ) : (
        <ul className="space-y-0 divide-y divide-[#E5E7EB]">
          {items.map((item) => (
            <li key={item.id} className="py-3">
              <p className="text-xs text-[#94A3B8]">{timeAgo(item.timestamp)}</p>
              <p className="mt-0.5 text-xs font-medium text-[#64748B]">
                {activityLabel(item.type)}
              </p>
              <p className="text-sm font-medium text-[#0F172A]">{item.title}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
