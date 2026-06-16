export type BuildingCategory =
  | "academic"
  | "administrative"
  | "services"
  | "wellness"
  | "health"
  | "sports"
  | "campus";

export type ActiveFilter = "all" | BuildingCategory;

export interface FilterChip {
  id: string;
  label: string;
  category: BuildingCategory;
}

export interface PointOfInterest {
  pointId: string;
  institutionId: string;
  name: string;
  description: string;
  category: BuildingCategory;
  building: string | null;
  floor: number | null;
  mapX?: number;
  mapY?: number;
  isActive: boolean;
  isFeatured?: boolean;
}

export interface CampusService {
  label: string;
}

export interface BuildingDetail {
  pointId: string;
  letter: string;
  name: string;
  category: string;
  building: string | null;
  floor: number | null;
  description: string;
  scheduleHours: string;
}

/** Legacy alias kept for dashboard feature compatibility. */
export type CampusBuilding = PointOfInterest;
