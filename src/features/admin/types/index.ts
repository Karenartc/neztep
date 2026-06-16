export interface InstitutionMetrics {
  institutionId: string;
  totalStudents: number;
  onboardingCompletionRate: number;
  activeUsersLast30Days: number;
  period: string;
}

export interface AdminRecentUser {
  uid: string;
  fullName: string;
  email: string;
  career: string | null;
  campus: string | null;
  status: string | null;
  createdAt: string | null;
}

export interface AdminGrowthPoint {
  month: string;
  value: number;
}

export type ContentStatus = "draft" | "published" | "archived";

export interface ContentItem {
  id: string;
  title: string;
  body: string;
  status: ContentStatus;
  institutionId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateContentPayload {
  title: string;
  body: string;
  status: ContentStatus;
}

// Admin resource management
export type AdminResourceCategory =
  | "académico"
  | "administrativo"
  | "bienestar"
  | "servicios"
  | "salud"
  | "deportes"
  | "campus"
  | "digital";

export const ADMIN_RESOURCE_CATEGORIES: AdminResourceCategory[] = [
  "académico",
  "administrativo",
  "bienestar",
  "servicios",
  "salud",
  "deportes",
  "campus",
  "digital",
];

export interface AdminResource {
  id: string;
  title: string;
  description: string;
  category: AdminResourceCategory;
  slug: string;
  isActive: boolean;
  contentType?: string;
  url?: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateResourcePayload {
  title: string;
  description: string;
  category: AdminResourceCategory;
  slug: string;
  isActive: boolean;
  contentType?: string;
  url?: string;
}

export type UpdateResourcePayload = Partial<Omit<CreateResourcePayload, "slug">>;

// Admin event management
export type AdminEventStatus = "published" | "draft";

export interface AdminEvent {
  id: string;
  title: string;
  description: string;
  location: string;
  startDate: string | null;
  endDate: string | null;
  status: AdminEventStatus;
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateEventPayload {
  title: string;
  description: string;
  location: string;
  startDate: string;
  endDate?: string;
  status: AdminEventStatus;
}

export type UpdateEventPayload = Partial<CreateEventPayload> & { isActive?: boolean };

// Recent activity
export type AdminActivityType =
  | "resource_created"
  | "resource_updated"
  | "event_created"
  | "event_updated";

export interface AdminActivityItem {
  id: string;
  type: AdminActivityType;
  title: string;
  timestamp: string;
}
