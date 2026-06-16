import { Clock, MapPin } from "lucide-react";
import { CATEGORY_COLORS } from "./CampusMap";
import type { BuildingDetail as BuildingDetailType } from "../types";

interface BuildingDetailProps {
  detail: BuildingDetailType;
}

export function BuildingDetail({ detail }: BuildingDetailProps) {
  const colors = CATEGORY_COLORS[detail.category as keyof typeof CATEGORY_COLORS] ?? CATEGORY_COLORS.services;

  const locationParts: string[] = [];
  if (detail.building) locationParts.push(detail.building);
  if (detail.floor != null) locationParts.push(`Piso ${detail.floor === 0 ? "PB" : detail.floor}`);

  return (
    <section aria-label={`Detalle: ${detail.name}`} className="flex flex-col gap-4">
      {/* Identity */}
      <div>
        <div className="flex items-start gap-3">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
            style={{ backgroundColor: colors.dot }}
            aria-hidden="true"
          >
            {detail.letter}
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-text-primary">{detail.name}</h2>
            <p className="text-xs font-medium" style={{ color: colors.dot }}>
              {colors.label}
            </p>
          </div>
        </div>

        {locationParts.length > 0 && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-text-secondary">
            <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span>{locationParts.join(" · ")}</span>
          </div>
        )}

        <p className="mt-3 text-sm leading-relaxed text-text-secondary">{detail.description}</p>
      </div>

      {/* Horario */}
      {detail.scheduleHours && (
        <div className="rounded-xl border border-border bg-muted/50 px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-xs text-text-secondary">
            <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span className="font-medium">Horario</span>
          </div>
          <p className="mt-1 text-sm text-text-primary">{detail.scheduleHours}</p>
        </div>
      )}
    </section>
  );
}
