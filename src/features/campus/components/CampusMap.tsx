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
        if (point.mapX === undefined || point.mapY === undefined) return null;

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

        const isEntry = point.pointId === "poi-021";

        return (
          <div
            key={point.pointId}
            style={{ left: `${point.mapX}%`, top: `${point.mapY}%`, zIndex }}
            className={cn(
              "absolute -translate-x-1/2",
              isEntry ? "-translate-y-full" : "-translate-y-1/2",
            )}
            onMouseEnter={() => setHoveredId(point.pointId)}
            onMouseLeave={() => setHoveredId(null)}
          >
            <button
              type="button"
              aria-label={`Ver ${point.name}`}
              aria-pressed={isSelected}
              onClick={() => onSelectPoint(point.pointId)}
              style={{ opacity: isDimmed ? 0.25 : 1 }}
              className={cn(
                "flex flex-col items-center cursor-pointer transition-all duration-150",
                isSelected ? "scale-125" : isFeatured ? "hover:scale-110" : "hover:scale-125",
              )}
            >
              {/* circle dot */}
              <span
                style={{
                  backgroundColor: isDimmed ? "#94a3b8" : colors.dot,
                  borderColor: isSelected ? "white" : isDimmed ? "#e2e8f0" : colors.ring,
                  boxShadow: shadow,
                }}
                className={cn(
                  "block rounded-full border-2",
                  isSelected || isFeatured ? "h-5 w-5" : "h-3 w-3",
                )}
              />
              {/* map-pin tail only for entry point */}
              {isEntry && (
                <span
                  style={{ borderTopColor: isDimmed ? "#94a3b8" : colors.dot }}
                  className="block w-0 h-0 border-l-[5px] border-r-[5px] border-t-[7px] border-l-transparent border-r-transparent"
                />
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
