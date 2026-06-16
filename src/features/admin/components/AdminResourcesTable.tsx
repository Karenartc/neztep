"use client";

import { BookOpen, Pencil, ToggleLeft, ToggleRight } from "lucide-react";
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
import type { AdminResource } from "@/features/admin/types";

interface AdminResourcesTableProps {
  resources: AdminResource[];
  isLoading: boolean;
  error: boolean;
  onEdit: (resource: AdminResource) => void;
  onToggleActive: (resource: AdminResource) => void;
}

function formatDate(value: string | null): string {
  if (!value) return "Sin fecha";
  return new Date(value).toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function AdminResourcesTable({
  resources,
  isLoading,
  error,
  onEdit,
  onToggleActive,
}: AdminResourcesTableProps) {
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
        <BookOpen aria-hidden="true" className="h-8 w-8 text-[#94A3B8]" />
        <p className="text-sm font-medium text-[#0F172A]">No se pudieron cargar los recursos</p>
        <p className="text-xs text-[#64748B]">Intenta recargar la página.</p>
      </div>
    );
  }

  if (resources.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-center">
        <BookOpen aria-hidden="true" className="h-8 w-8 text-[#94A3B8]" />
        <p className="text-sm font-medium text-[#0F172A]">No existen recursos creados.</p>
        <p className="text-xs text-[#64748B]">
          Crea el primer recurso con el botón &quot;+ Nuevo recurso&quot;.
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
            Categoría
          </TableHead>
          <TableHead className="text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
            Estado
          </TableHead>
          <TableHead className="text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
            Última actualización
          </TableHead>
          <TableHead className="px-0 text-right text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
            Acciones
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody className="divide-y divide-[#E5E7EB]">
        {resources.map((resource) => (
          <TableRow key={resource.id} className="hover:bg-[#F8FAFC]">
            <TableCell className="px-0 py-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#0F172A]">{resource.title}</p>
                <p className="truncate text-xs text-[#64748B]">{resource.slug}</p>
              </div>
            </TableCell>
            <TableCell className="py-4 text-sm text-[#0F172A]">
              {capitalize(resource.category)}
            </TableCell>
            <TableCell className="py-4">
              <Badge tone={resource.isActive ? "success" : "neutral"}>
                {resource.isActive ? "Publicado" : "No publicado"}
              </Badge>
            </TableCell>
            <TableCell className="py-4 text-sm text-[#64748B]">
              {formatDate(resource.updatedAt)}
            </TableCell>
            <TableCell className="px-0 py-4">
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { onEdit(resource); }}
                  aria-label={`Editar ${resource.title}`}
                >
                  <Pencil aria-hidden="true" className="h-4 w-4" />
                  <span className="hidden sm:inline">Editar</span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { onToggleActive(resource); }}
                  aria-label={resource.isActive ? `Despublicar ${resource.title}` : `Publicar ${resource.title}`}
                  className={resource.isActive ? "text-error hover:text-error" : "text-success hover:text-success"}
                >
                  {resource.isActive
                    ? <ToggleLeft aria-hidden="true" className="h-4 w-4" />
                    : <ToggleRight aria-hidden="true" className="h-4 w-4" />}
                  <span className="hidden sm:inline">
                    {resource.isActive ? "Despublicar" : "Publicar"}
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
