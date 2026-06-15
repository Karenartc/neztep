import { Clock } from "lucide-react";

export function RecentActivity() {
  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
      <h2 className="mb-1 text-base font-semibold text-[#0F172A]">
        Actividad reciente
      </h2>
      <div className="flex flex-col items-center gap-2 py-10 text-center">
        <Clock aria-hidden="true" className="h-8 w-8 text-[#94A3B8]" />
        <p className="text-sm font-medium text-[#0F172A]">Sin actividad registrada</p>
        <p className="text-xs text-[#64748B]">
          La actividad reciente aparecera aqui cuando exista una fuente real de auditLogs.
        </p>
      </div>
      {/* Pendiente para una version futura cuando exista un patron real de auditLogs en Firestore. */}
    </div>
  );
}
