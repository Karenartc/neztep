import { Avatar } from "@/components/ui/avatar";

interface DashboardHeaderProps {
  name?: string | null;
}

export function DashboardHeader({ name }: DashboardHeaderProps) {
  const displayName = name ?? "estudiante";
  return (
    <header className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 shadow-card md:flex-row md:items-center md:justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">
          Hola, {displayName} 👋
        </h1>
        <p className="text-sm text-text-secondary">Bienvenido a tu ruta de integración</p>
      </div>
      <div className="hidden items-center gap-2 md:flex">
        <Avatar name={displayName} />
      </div>
    </header>
  );
}
