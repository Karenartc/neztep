"use client";

import { useEffect, useState } from "react";
import type { BuildingDetail, PointOfInterest } from "../types";

interface ApiPoint {
  id: string;
  name?: string;
  description?: string;
  category?: string;
  building?: string;
  floor?: number;
  latitude?: number;
  longitude?: number;
  schedule?: string;
  [key: string]: unknown;
}

function toPointOfInterest(p: ApiPoint, institutionId: string): PointOfInterest {
  return {
    pointId: p.id,
    institutionId,
    name: (p.name as string) ?? "Punto",
    description: (p.description as string) ?? "",
    category: (p.category as PointOfInterest["category"]) ?? "services",
    building: (p.building as string) ?? "–",
    floor: (p.floor as number) ?? 1,
    latitude: (p.latitude as number) ?? 0,
    longitude: (p.longitude as number) ?? 0,
    isActive: true,
  };
}

function toDetail(p: PointOfInterest, apiPoint: ApiPoint): BuildingDetail {
  return {
    pointId: p.pointId,
    letter: (p.building?.[0] ?? p.name[0]).toUpperCase(),
    name: p.name,
    category: p.category,
    description: p.description,
    scheduleLabel: "Horario",
    scheduleHours: (apiPoint.schedule as string) ?? "Consultar en sitio",
    services: [],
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
          const mapped = apiPoints.map((p) => toPointOfInterest(p, ""));
          const mappedDetails = apiPoints.map((p, i) => toDetail(mapped[i], p));
          setPoints(mapped);
          setDetails(mappedDetails);
          setSelectedPointId(mapped[0].pointId);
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
