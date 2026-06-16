import { ADMIN_RESOURCE_CATEGORIES } from "../types";
import type { AdminResourceCategory } from "../types";

export interface ResourceValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface EventValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateResourcePayload(payload: {
  title?: unknown;
  description?: unknown;
  slug?: unknown;
  category?: unknown;
}): ResourceValidationResult {
  const errors: Record<string, string> = {};

  if (!payload.title || typeof payload.title !== "string" || payload.title.trim().length === 0) {
    errors.title = "El título es obligatorio.";
  }

  if (
    !payload.description ||
    typeof payload.description !== "string" ||
    payload.description.trim().length === 0
  ) {
    errors.description = "La descripción es obligatoria.";
  }

  if (!payload.slug || typeof payload.slug !== "string" || payload.slug.trim().length === 0) {
    errors.slug = "El slug es obligatorio.";
  } else if (!/^[a-z0-9-]+$/.test(payload.slug.trim())) {
    errors.slug = "El slug solo puede contener letras minúsculas, números y guiones.";
  }

  if (
    payload.category !== undefined &&
    !ADMIN_RESOURCE_CATEGORIES.includes(payload.category as AdminResourceCategory)
  ) {
    errors.category = "Categoría inválida.";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateEventPayload(payload: {
  title?: unknown;
  location?: unknown;
  startDate?: unknown;
}): EventValidationResult {
  const errors: Record<string, string> = {};

  if (!payload.title || typeof payload.title !== "string" || payload.title.trim().length === 0) {
    errors.title = "El título es obligatorio.";
  }

  if (
    !payload.location ||
    typeof payload.location !== "string" ||
    payload.location.trim().length === 0
  ) {
    errors.location = "La ubicación es obligatoria.";
  }

  if (!payload.startDate || typeof payload.startDate !== "string") {
    errors.startDate = "La fecha es obligatoria.";
  } else {
    const parsed = new Date(payload.startDate);
    if (Number.isNaN(parsed.getTime())) {
      errors.startDate = "Fecha inválida.";
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function isAdminRole(role: unknown): boolean {
  return role === "admin" || role === "superadmin";
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}
