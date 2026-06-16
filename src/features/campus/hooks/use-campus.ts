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

// POI IDs that are considered featured (highlighted by default on the map).
// Based on seed data for inst-demo-001; non-seed institutions show unfiltered.
const FEATURED_POI_IDS = new Set([
  "poi-001", // Biblioteca Central
  "poi-002", // Registro Académico
  "poi-003", // Casino Universitario
  "poi-004", // Centro de Apoyo Estudiantil (CAE)
  "poi-006", // Mesa de Ayuda TI
  "poi-008", // Dirección de Bienestar Estudiantil
  "poi-009", // Auditorio Central
  "poi-021", // Acceso Principal
]);

// Manual coordinate overrides for featured POIs to ensure visual clarity on the map image.
// Values are percentages (0–100) relative to the image dimensions.
const MAP_COORD_OVERRIDES: Record<string, { mapX: number; mapY: number }> = {
  "poi-001": { mapX: 55, mapY: 40 }, // Biblioteca Central
  "poi-002": { mapX: 30, mapY: 44 }, // Registro Académico
  "poi-003": { mapX: 70, mapY: 65 }, // Casino Universitario
  "poi-004": { mapX: 44, mapY: 24 }, // Centro de Apoyo Estudiantil (CAE)
  "poi-006": { mapX: 26, mapY: 57 }, // Mesa de Ayuda TI
  "poi-008": { mapX: 48, mapY: 20 }, // Dirección de Bienestar Estudiantil
  "poi-009": { mapX: 61, mapY: 14 }, // Auditorio Central
  "poi-021": { mapX: 15, mapY: 78 }, // Acceso Principal
};

function buildingLetter(building: string | null | undefined, name: string): string {
  if (!building) return name[0].toUpperCase();
  const parts = building.trim().split(/\s+/);
  return (parts[parts.length - 1]?.[0] ?? building[0]).toUpperCase();
}

function toPointOfInterest(p: ApiPoint): PointOfInterest {
  const rawCategory = ((p.category as string) ?? "").toLowerCase();
  const rawFloor = p.floor;
  const coords = MAP_COORD_OVERRIDES[p.id] ?? {};
  const isFeatured = FEATURED_POI_IDS.has(p.id);
  return {
    pointId: p.id,
    institutionId: "",
    name: (p.name as string) ?? "Punto",
    description: (p.description as string) ?? "",
    category: CATEGORY_MAP[rawCategory] ?? "services",
    building: (p.building as string | null) ?? null,
    floor: rawFloor == null ? null : (typeof rawFloor === "number" ? rawFloor : parseInt(String(rawFloor), 10) || 0),
    mapX: coords.mapX ?? (p.mapX as number) ?? 50,
    mapY: coords.mapY ?? (p.mapY as number) ?? 50,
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
          const mappedDetails = apiPoints.map((p, i) => toDetail(mapped[i], p));
          setPoints(mapped);
          setDetails(mappedDetails);
          // Default selection: first featured point so it's visible in the default list view
          const firstFeatured = mapped.find((p) => p.isFeatured) ?? mapped[0];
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
