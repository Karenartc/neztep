import { describe, expect, it } from "vitest";
import {
  isAdminRole,
  slugify,
  validateEventPayload,
  validateResourcePayload,
} from "./admin-content";

// ── Resource validation ──────────────────────────────────────────────────────

describe("validateResourcePayload", () => {
  it("passes with all required fields", () => {
    const result = validateResourcePayload({
      title: "Calendario Académico",
      description: "Fechas importantes del año lectivo.",
      slug: "calendario-academico",
      category: "académico",
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it("fails when title is missing", () => {
    const result = validateResourcePayload({
      description: "Descripción.",
      slug: "mi-slug",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.title).toBeDefined();
  });

  it("fails when description is missing", () => {
    const result = validateResourcePayload({
      title: "Título",
      slug: "mi-slug",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.description).toBeDefined();
  });

  it("fails when slug is missing", () => {
    const result = validateResourcePayload({
      title: "Título",
      description: "Descripción.",
      slug: "",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.slug).toBeDefined();
  });

  it("fails when slug has invalid characters", () => {
    const result = validateResourcePayload({
      title: "Título",
      description: "Descripción.",
      slug: "slug con espacios",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.slug).toBeDefined();
  });

  it("fails when category is invalid", () => {
    const result = validateResourcePayload({
      title: "Título",
      description: "Descripción.",
      slug: "mi-slug",
      category: "categoría-inexistente",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.category).toBeDefined();
  });

  it("passes without category (optional field)", () => {
    const result = validateResourcePayload({
      title: "Título",
      description: "Descripción.",
      slug: "mi-slug",
    });
    expect(result.valid).toBe(true);
  });
});

// ── Event validation ─────────────────────────────────────────────────────────

describe("validateEventPayload", () => {
  it("passes with all required fields", () => {
    const result = validateEventPayload({
      title: "Feria de Bienestar",
      location: "Campus Central",
      startDate: "2026-08-15",
    });
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it("fails when title is missing", () => {
    const result = validateEventPayload({
      location: "Campus Central",
      startDate: "2026-08-15",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.title).toBeDefined();
  });

  it("fails when location is missing", () => {
    const result = validateEventPayload({
      title: "Feria",
      startDate: "2026-08-15",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.location).toBeDefined();
  });

  it("fails when startDate is missing", () => {
    const result = validateEventPayload({
      title: "Feria",
      location: "Campus Central",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.startDate).toBeDefined();
  });

  it("fails when startDate is not a valid date string", () => {
    const result = validateEventPayload({
      title: "Feria",
      location: "Campus Central",
      startDate: "no-es-fecha",
    });
    expect(result.valid).toBe(false);
    expect(result.errors.startDate).toBeDefined();
  });
});

// ── Role check ───────────────────────────────────────────────────────────────

describe("isAdminRole", () => {
  it("allows admin role", () => {
    expect(isAdminRole("admin")).toBe(true);
  });

  it("allows superadmin role", () => {
    expect(isAdminRole("superadmin")).toBe(true);
  });

  it("rejects student role", () => {
    expect(isAdminRole("student")).toBe(false);
  });

  it("rejects undefined", () => {
    expect(isAdminRole(undefined)).toBe(false);
  });

  it("rejects null", () => {
    expect(isAdminRole(null)).toBe(false);
  });
});

// ── Slug helper ───────────────────────────────────────────────────────────────

describe("slugify", () => {
  it("converts spaces to hyphens", () => {
    expect(slugify("Calendario Académico 2026")).toBe("calendario-academico-2026");
  });

  it("removes accents and special characters", () => {
    expect(slugify("Bienestar Estudiantil")).toBe("bienestar-estudiantil");
  });

  it("converts to lowercase", () => {
    expect(slugify("SERVICIOS")).toBe("servicios");
  });

  it("collapses multiple spaces into a single hyphen", () => {
    expect(slugify("a   b")).toBe("a-b");
  });
});
