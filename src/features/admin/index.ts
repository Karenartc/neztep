// Public API of the admin feature — types only.
// Import hooks from    @/features/admin/hooks/use-admin      (client components only)
// Import services from @/features/admin/services/admin-client (client components only)
export type {
  AdminActivityItem,
  AdminActivityType,
  AdminEvent,
  AdminEventStatus,
  AdminResource,
  AdminResourceCategory,
  ContentItem,
  ContentStatus,
  CreateContentPayload,
  CreateEventPayload,
  CreateResourcePayload,
  InstitutionMetrics,
  UpdateEventPayload,
  UpdateResourcePayload,
} from "./types";
export { ADMIN_RESOURCE_CATEGORIES } from "./types";
