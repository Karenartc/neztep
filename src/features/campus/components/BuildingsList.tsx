"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { CATEGORY_COLORS } from "./CampusMap";
import type { PointOfInterest } from "../types";

interface BuildingsListProps {
  points: PointOfInterest[];
  selectedPointId: string;
  onSelectPoint: (pointId: string) => void;
}

function buildingShortLabel(building: string | null | undefined, name: string): string {
  if (!building) return name[0].toUpperCase();
  const parts = building.trim().split(/\s+/);
  return (parts[parts.length - 1]?.[0] ?? building[0]).toUpperCase();
}

export function BuildingsList({
  points,
  selectedPointId,
  onSelectPoint,
}: BuildingsListProps) {
  const selectedRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (typeof selectedRef.current?.scrollIntoView === "function") {
      selectedRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [selectedPointId]);

  return (
    <section aria-label="Puntos de interés">
      <h2 className="mb-3 text-sm font-semibold text-text-primary">Puntos de interés</h2>
      <ul className="flex max-h-[420px] flex-col gap-1.5 overflow-y-auto pr-0.5" role="list">
        {points.map((point) => {
          const isSelected = point.pointId === selectedPointId;
          const colors = CATEGORY_COLORS[point.category] ?? CATEGORY_COLORS.services;

          return (
            <li key={point.pointId} ref={isSelected ? selectedRef : undefined}>
              <button
                type="button"
                onClick={() => onSelectPoint(point.pointId)}
                aria-pressed={isSelected}
                className={cn(
                  "w-full rounded-xl border p-3 text-left transition-all",
                  isSelected
                    ? "border-primary bg-accent shadow-sm"
                    : "border-border bg-surface hover:border-primary/40 hover:bg-muted",
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: colors.dot }}
                    aria-hidden="true"
                  >
                    {buildingShortLabel(point.building, point.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text-primary">{point.name}</p>
                    <p className="mt-0.5 truncate text-xs text-text-secondary">
                      {colors.label}
                      {point.building ? ` · ${point.building}` : ""}
                      {point.floor != null ? ` · Piso ${point.floor === 0 ? "PB" : point.floor}` : ""}
                    </p>
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
