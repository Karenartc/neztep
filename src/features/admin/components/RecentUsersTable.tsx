import { Users } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminRecentUser } from "../types";

interface RecentUsersTableProps {
  users: AdminRecentUser[];
  isLoading: boolean;
  error: boolean;
}

function formatRegisteredAt(value: string | null): string {
  if (!value) return "Sin fecha";

  return new Date(value).toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatStatus(value: string | null): string {
  if (!value) return "Sin estado";

  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function RecentUsersTable({
  users,
  isLoading,
  error,
}: RecentUsersTableProps) {
  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
      <h2 className="mb-5 text-base font-semibold text-[#0F172A]">
        Ultimos usuarios registrados
      </h2>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-xl bg-[#F1F5F9]" />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <Users aria-hidden="true" className="h-8 w-8 text-[#94A3B8]" />
          <p className="text-sm font-medium text-[#0F172A]">No se pudieron cargar los usuarios</p>
          <p className="text-xs text-[#64748B]">
            Intenta recargar la pagina para consultar los registros reales.
          </p>
        </div>
      ) : users.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <Users aria-hidden="true" className="h-8 w-8 text-[#94A3B8]" />
          <p className="text-sm font-medium text-[#0F172A]">Sin datos disponibles</p>
          <p className="text-xs text-[#64748B]">
            No hay usuarios registrados con datos suficientes para listar.
          </p>
        </div>
      ) : (
        <Table>
          <TableHeader className="border-b border-[#E5E7EB]">
            <TableRow className="hover:bg-transparent">
              <TableHead className="px-0 text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
                Usuario
              </TableHead>
              <TableHead className="text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
                Carrera
              </TableHead>
              <TableHead className="text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
                Campus
              </TableHead>
              <TableHead className="text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
                Estado
              </TableHead>
              <TableHead className="px-0 text-right text-xs font-medium uppercase tracking-[0.08em] text-[#64748B]">
                Registro
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-[#E5E7EB]">
            {users.map((user) => (
              <TableRow key={user.uid} className="hover:bg-transparent">
                <TableCell className="px-0 py-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#0F172A]">{user.fullName}</p>
                    <p className="truncate text-xs text-[#64748B]">
                      {user.email || "Sin correo disponible"}
                    </p>
                  </div>
                </TableCell>
                <TableCell className="py-4 text-sm text-[#0F172A]">
                  {user.career ?? "Sin carrera"}
                </TableCell>
                <TableCell className="py-4 text-sm text-[#0F172A]">
                  {user.campus ?? "Sin campus"}
                </TableCell>
                <TableCell className="py-4 text-sm text-[#0F172A]">
                  {formatStatus(user.status)}
                </TableCell>
                <TableCell className="px-0 py-4 text-right text-sm text-[#64748B]">
                  {formatRegisteredAt(user.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
