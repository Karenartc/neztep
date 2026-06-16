"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { BuildingCategory, PointOfInterest } from "../types";

export const CATEGORY_COLORS: Record<BuildingCategory, { dot: string; ring: string; label: string }> = {
  academic:       { dot: "#3b82f6", ring: "#93c5fd", label: "Académico" },
  administrative: { dot: "#7c3aed", ring: "#c4b5fd", label: "Administrativo" },
  services:       { dot: "#f97316", ring: "#fdba74", label: "Servicios" },
  wellness:       { dot: "#22c55e", ring: "#86efac", label: "Bienestar" },
  health:         { dot: "#ef4444", ring: "#fca5a5", label: "Salud" },
  sports:         { dot: "#eab308", ring: "#fde047", label: "Deportes" },
  campus:         { dot: "#14b8a6", ring: "#5eead4", label: "Campus" },
};

interface CampusMapProps {
  points: PointOfInterest[];
  selectedPointId: string;
  onSelectPoint: (pointId: string) => void;
  visiblePointIds?: Set<string>;
}

export function CampusMap({
  points,
  selectedPointId,
  onSelectPoint,
  visiblePointIds,
}: CampusMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const hasFilter = visiblePointIds !== undefined && visiblePointIds.size < points.length;

  return (
    <div
      role="region"
      aria-label="Mapa del campus"
      className="relative w-full overflow-hidden rounded-xl"
      style={{ aspectRatio: "16 / 9" }}
    >
      <Image
        src="/campus-map.png"
        alt="Plano del campus universitario"
        fill
        className="object-cover select-none"
        priority
        draggable={false}
      />

      {points.map((point) => {
        const isSelected = point.pointId === selectedPointId;
        const isHovered = hoveredId === point.pointId;
        const isDimmed = hasFilter && !visiblePointIds?.has(point.pointId);
        const isFeatured = point.isFeatured ?? false;
        const colors = CATEGORY_COLORS[point.category] ?? CATEGORY_COLORS.services;

        const zIndex = isSelected ? 30 : isHovered ? 25 : isDimmed ? 1 : isFeatured ? 15 : 10;

        const shadow = isSelected
          ? `0 0 0 3px ${colors.dot}, 0 4px 14px rgba(0,0,0,0.5)`
          : isFeatured && !isDimmed
          ? `0 0 0 2px ${colors.ring}, 0 2px 8px rgba(0,0,0,0.35)`
          : "0 1px 4px rgba(0,0,0,0.3)";

        return (
          <div
            key={point.pointId}
            style={{ left: `${point.mapX}%`, top: `${point.mapY}%`, zIndex }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            onMouseEnter={() => setHoveredId(point.pointId)}
            onMouseLeave={() => setHoveredId(null)}
          >
            <button
              type="button"
              aria-label={`Ver ${point.name}`}
              aria-pressed={isSelected}
              onClick={() => onSelectPoint(point.pointId)}
              style={{
                backgroundColor: isDimmed ? "#94a3b8" : colors.dot,
                borderColor: isSelected ? "white" : isDimmed ? "#e2e8f0" : colors.ring,
                opacity: isDimmed ? 0.25 : 1,
                boxShadow: shadow,
              }}
              className={cn(
                "block rounded-full border-2 cursor-pointer transition-all duration-150",
                isSelected
                  ? "h-5 w-5 scale-125"
                  : isFeatured
                  ? "h-5 w-5 hover:scale-110"
                  : "h-3 w-3 hover:scale-125",
              )}
            />
          </div>
        );
      })}
    </div>
  );
}
