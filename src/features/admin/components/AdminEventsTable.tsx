"use client";

import { CalendarDays, Pencil, ToggleLeft, ToggleRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AdminEvent } from "@/features/admin/types";

interface AdminEventsTableProps {
  events: AdminEvent[];
  isLoading: boolean;
  error: boolean;
  onEdit: (event: AdminEvent) => void;
  onToggleActive: (event: AdminEvent) => void;
}

function formatDate(value: string | null): string {
  if (!value) return "Sin fecha";
  return new Date(value).toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function AdminEventsTable({
  events,
  isLoading,
  error,
  onEdit,
  onToggleActive,
}: AdminEventsTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-xl bg-[#F1F5F9]" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center">
        <CalendarDays aria-hidden="true" className="h-8 w-8 text-[#94A3B8]" />
        <p className="text-sm font-medium text-[#0F172A]">No se pudieron cargar los eventos</p>
        <p className="text-xs text-[#64748B]">Intenta recargar la página.</p>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center">
        <CalendarDays aria-hidden="true" className="h-8 w-8 text-[#94A3B8]" />
        <p className="text-sm font-medium text-[#0F172A]">No existen eventos creados.</p>
        <p className="text-xs text-[#64748B]">
          Crea el primer evento con el botón &quot;+ Nuevo evento&quot;.
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader className="border-b border-[#E5E7EB]">
        <TableRow className="hover:bg-transparent">
          <TableHead className="px-0 text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
            Título
          </TableHead>
          <TableHead className="text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
            Fecha
          </TableHead>
          <TableHead className="text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
            Ubicación
          </TableHead>
          <TableHead className="text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
            Estado
          </TableHead>
          <TableHead className="px-0 text-right text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
            Acciones
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="divide-y divide-[#E5E7EB]">
        {events.map((event) => (
          <TableRow key={event.id} className="hover:bg-[#F8FAFC]">
            <TableCell className="px-0 py-4">
              <p className="truncate text-sm font-medium text-[#0F172A]">{event.title}</p>
            </TableCell>
            <TableCell className="py-4 text-sm text-[#0F172A]">
              {formatDate(event.startDate)}
            </TableCell>
            <TableCell className="py-4 text-sm text-[#0F172A]">
              {event.location || "Sin ubicación"}
            </TableCell>
            <TableCell className="py-4">
              <div className="flex flex-col gap-1">
                <Badge tone={event.status === "published" ? "success" : "neutral"}>
                  {event.status === "published" ? "Publicado" : "Borrador"}
                </Badge>
                {!event.isActive && (
                  <Badge tone="error">Inactivo</Badge>
                )}
              </div>
            </TableCell>
            <TableCell className="px-0 py-4">
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { onEdit(event); }}
                  aria-label={`Editar ${event.title}`}
                >
                  <Pencil aria-hidden="true" className="h-4 w-4" />
                  <span className="hidden sm:inline">Editar</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { onToggleActive(event); }}
                  aria-label={event.isActive ? `Desactivar ${event.title}` : `Activar ${event.title}`}
                  className={event.isActive ? "text-error hover:text-error" : "text-success hover:text-success"}
                >
                  {event.isActive
                    ? <ToggleLeft aria-hidden="true" className="h-4 w-4" />
                    : <ToggleRight aria-hidden="true" className="h-4 w-4" />}
                  <span className="hidden sm:inline">
                    {event.isActive ? "Desactivar" : "Activar"}
                  </span>
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
