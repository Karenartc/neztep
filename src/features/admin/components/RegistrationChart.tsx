import { BarChart2, ChevronDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminGrowthPoint } from "../types";

interface RegistrationChartProps {
  data: AdminGrowthPoint[];
  isLoading: boolean;
  error: boolean;
}

export function RegistrationChart({
  data,
  isLoading,
  error,
}: RegistrationChartProps) {
  const maxValue = data.reduce((current, item) => Math.max(current, item.value), 0);

  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-base font-semibold text-[#0F172A]">
          Crecimiento de registros de estudiantes
        </h2>
        <div className="flex cursor-default items-center gap-1.5 rounded-lg border border-[#E5E7EB] px-3 py-1.5 text-sm text-[#64748B]">
          Ultimos 6 meses
          <ChevronDown aria-hidden="true" className="h-4 w-4" />
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-[272px] items-end gap-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex flex-1 flex-col items-center gap-3">
              <Skeleton className="h-4 w-8 bg-[#E2E8F0]" />
              <Skeleton className="h-44 w-full rounded-t-xl bg-[#E2E8F0]" />
              <Skeleton className="h-4 w-10 bg-[#E2E8F0]" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center">
          <BarChart2 aria-hidden="true" className="h-10 w-10 text-[#94A3B8]" />
          <p className="text-sm font-medium text-[#0F172A]">No se pudo cargar el grafico</p>
          <p className="text-xs text-[#64748B]">
            Intenta recargar la pagina para consultar los registros reales.
          </p>
        </div>
      ) : data.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center">
          <BarChart2 aria-hidden="true" className="h-10 w-10 text-[#94A3B8]" />
          <p className="text-sm font-medium text-[#0F172A]">Grafico no disponible</p>
          <p className="text-xs text-[#64748B]">
            No hay fechas de registro suficientes para construir el crecimiento.
          </p>
        </div>
      ) : (
        <div className="flex h-[272px] items-end gap-4 pt-2">
          {data.map((item) => {
            const height =
              item.value > 0 && maxValue > 0
                ? `${Math.max((item.value / maxValue) * 100, 12)}%`
                : "2px";

            return (
              <div key={item.month} className="flex flex-1 flex-col items-center gap-3">
                <span className="text-sm font-medium text-[#0F172A]">{item.value}</span>
                <div className="flex h-44 w-full items-end rounded-t-xl bg-[#E2E8F0]">
                  <div
                    aria-label={`${item.month}: ${item.value} registros`}
                    className="w-full rounded-t-xl bg-[#0F172A]"
                    style={{ height }}
                  />
                </div>
                <span className="text-xs text-[#64748B]">{item.month}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
