"use client";

import { useEffect, useState } from "react";
import type { BuildingCategory, BuildingDetail, PointOfInterest } from "../types";

interface ApiPoint {
  id: string;
  name?: string;
  description?: string;
  category?: string;
  building?: string | null;
  floor?: number | string | null;
  mapX?: number;
  mapY?: number;
  isFeatured?: boolean;
  schedule?: string;
  [key: string]: unknown;
}

const CATEGORY_MAP: Record<string, BuildingCategory> = {
  academic:       "academic",
  "académico":    "academic",
  academico:      "academic",
  administrative: "administrative",
  administrativo: "administrative",
  services:       "services",
  servicios:      "services",
  digital:        "services",
  health:         "health",
  salud:          "health",
  bienestar:      "wellness",
  wellness:       "wellness",
  recreation:     "wellness",
  "recreación":   "wellness",
  recreacion:     "wellness",
  deportes:       "sports",
  sports:         "sports",
  campus:         "campus",
};

const CATEGORY_LABELS: Record<BuildingCategory, string> = {
  academic:       "Académico",
  administrative: "Administrativo",
  services:       "Servicios",
  wellness:       "Bienestar",
  health:         "Salud",
  sports:         "Deportes",
  campus:         "Campus",
};

// Fallback coordinates used ONLY when Firestore returns null/undefined/invalid mapX or mapY.
// Calibrated coords live in the seed (scripts/seed-data/points-of-interest.mjs).
// Add entries here only for POIs that may lack coords in non-seed institutions.
const MAP_COORD_FALLBACKS: Record<string, { mapX: number; mapY: number }> = {};

function hasValidCoord(v: unknown): v is number {
  return typeof v === "number" && v >= 0 && v <= 100;
}

function buildingLetter(building: string | null | undefined, name: string): string {
  if (!building) return name[0].toUpperCase();
  const parts = building.trim().split(/\s+/);
  return (parts[parts.length - 1]?.[0] ?? building[0]).toUpperCase();
}

function toPointOfInterest(p: ApiPoint): PointOfInterest {
  const rawCategory = ((p.category as string) ?? "").toLowerCase();
  const rawFloor = p.floor;
  const isFeatured = Boolean(p.isFeatured);
  const fallback = MAP_COORD_FALLBACKS[p.id];

  return {
    pointId: p.id,
    institutionId: "",
    name: (p.name as string) ?? "Punto",
    description: (p.description as string) ?? "",
    category: CATEGORY_MAP[rawCategory] ?? "services",
    building: (p.building as string | null) ?? null,
    floor: rawFloor == null ? null : (typeof rawFloor === "number" ? rawFloor : parseInt(String(rawFloor), 10) || 0),
    mapX: hasValidCoord(p.mapX) ? p.mapX : fallback?.mapX,
    mapY: hasValidCoord(p.mapY) ? p.mapY : fallback?.mapY,
    isActive: true,
    isFeatured,
  };
}

function toDetail(p: PointOfInterest, apiPoint: ApiPoint): BuildingDetail {
  return {
    pointId: p.pointId,
    letter: buildingLetter(p.building, p.name),
    name: p.name,
    category: CATEGORY_LABELS[p.category] ?? p.category,
    building: p.building,
    floor: p.floor,
    description: p.description,
    scheduleHours: (apiPoint.schedule as string) ?? "Consultar en recinto",
  };
}

export function useCampus(): {
  points: PointOfInterest[];
  details: BuildingDetail[];
  selectedPointId: string;
  selectPoint: (pointId: string) => void;
  selectedDetail: BuildingDetail | undefined;
  isLoading: boolean;
} {
  const [points, setPoints] = useState<PointOfInterest[]>([]);
  const [details, setDetails] = useState<BuildingDetail[]>([]);
  const [selectedPointId, setSelectedPointId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/campus", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        const apiPoints: ApiPoint[] = data.points ?? [];
        if (apiPoints.length > 0) {
          const mapped = apiPoints.map(toPointOfInterest);
          // If Firestore returns no featured POIs, treat the first 8 as featured
          // so the default map view is never empty.
          const anyFeatured = mapped.some((p) => p.isFeatured);
          const finalMapped = anyFeatured
            ? mapped
            : mapped.map((p, i) => ({ ...p, isFeatured: i < 8 }));
          const mappedDetails = apiPoints.map((p, i) => toDetail(finalMapped[i], p));
          setPoints(finalMapped);
          setDetails(mappedDetails);
          // Default selection: first featured point so it's visible in the default list view
          const firstFeatured = finalMapped.find((p) => p.isFeatured) ?? finalMapped[0];
          setSelectedPointId(firstFeatured.pointId);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const selectedDetail = details.find((d) => d.pointId === selectedPointId);

  return {
    points,
    details,
    selectedPointId,
    selectPoint: setSelectedPointId,
    selectedDetail,
    isLoading,
  };
}
