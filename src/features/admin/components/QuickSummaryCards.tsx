import { BookOpen, CalendarDays, MessageCircleQuestion } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface QuickSummaryCardsProps {
  activeResources: number | null;
  activeEvents: number | null;
  totalFaqs: number | null;
  isLoading: boolean;
  error: boolean;
}

interface SummaryCardProps {
  icon: React.ReactNode;
  value: number;
  label: string;
}

function SummaryCard({ icon, value, label }: SummaryCardProps) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl border border-[#E5E7EB] bg-white p-5 text-center shadow-sm">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EEE8FF] text-[#6D4AFF]">
        {icon}
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-[#0F172A]">{value}</p>
      <p className="text-sm text-[#64748B]">{label}</p>
    </div>
  );
}

export function QuickSummaryCards({
  activeResources,
  activeEvents,
  totalFaqs,
  isLoading,
  error,
}: QuickSummaryCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-36 w-full rounded-2xl bg-[#F1F5F9]" />
        ))}
      </div>
    );
  }

  if (error) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <SummaryCard
        icon={<BookOpen aria-hidden="true" className="h-5 w-5" />}
        value={activeResources ?? 0}
        label="Recursos activos"
      />
      <SummaryCard
        icon={<CalendarDays aria-hidden="true" className="h-5 w-5" />}
        value={activeEvents ?? 0}
        label="Eventos activos"
      />
      <SummaryCard
        icon={<MessageCircleQuestion aria-hidden="true" className="h-5 w-5" />}
        value={totalFaqs ?? 0}
        label="Preguntas frecuentes"
      />
    </div>
  );
}
