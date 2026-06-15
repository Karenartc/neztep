import { describe, expect, it } from "vitest";
import {
  applyProgressToModules,
  findNextPendingModuleIndex,
  resolveInitialModuleIndex,
  resolveInitialView,
} from "../lib/flow-state";

describe("onboarding flow state", () => {
  it("marks only completed Firestore steps as completed modules", () => {
    const modules = applyProgressToModules([
      { id: "step-001", title: "", description: "", status: "completed", order: 1 },
      { id: "step-002", title: "", description: "", status: "pending", order: 2 },
    ]);

    expect(modules[0]?.status).toBe("completed");
    expect(modules[0]?.items.every((item) => item.seen)).toBe(true);
    expect(modules[1]?.status).toBe("available");
  });

  it("uses the requested step query when it maps to a real module", () => {
    const modules = applyProgressToModules([
      { id: "step-001", title: "", description: "", status: "pending", order: 1 },
      { id: "step-004", title: "", description: "", status: "pending", order: 4 },
    ]);

    expect(resolveInitialModuleIndex(modules, "step-004")).toBe(1);
  });

  it("falls back to the first pending module after reload", () => {
    const modules = applyProgressToModules([
      { id: "step-001", title: "", description: "", status: "completed", order: 1 },
      { id: "step-002", title: "", description: "", status: "pending", order: 2 },
    ]);

    expect(resolveInitialModuleIndex(modules, null)).toBe(1);
  });

  it("advances to the next pending module instead of the next raw index", () => {
    const modules = applyProgressToModules([
      { id: "step-001", title: "", description: "", status: "completed", order: 1 },
      { id: "step-002", title: "", description: "", status: "completed", order: 2 },
      { id: "step-003", title: "", description: "", status: "pending", order: 3 },
      { id: "step-004", title: "", description: "", status: "completed", order: 4 },
    ]);

    expect(findNextPendingModuleIndex(modules, 1)).toBe(2);
  });

  it("opens the welcome hub regardless of loaded modules", () => {
    const modules = applyProgressToModules([
      { id: "step-001", title: "", description: "", status: "pending", order: 1 },
    ]);

    expect(resolveInitialView(modules)).toBe("welcome");
  });

  it("uses Firestore contents when provided in the step", () => {
    const modules = applyProgressToModules([
      {
        id: "step-001",
        title: "Portal académico",
        description: "",
        status: "pending",
        order: 1,
        contents: [
          {
            id: "portal-sistema",
            title: "Sistema académico",
            description: "Tu portal para revisar notas y horarios.",
            whatToDo: ["Ingresa al portal.", "Revisa tu horario."],
            whyItMatters: "Organiza tu vida universitaria.",
            estimatedMinutes: 3,
            order: 1,
            type: "info" as const,
          },
          {
            id: "portal-correo",
            title: "Correo institucional",
            description: "Canal oficial de comunicación.",
            whatToDo: ["Activa tu correo.", "Revisa avisos."],
            whyItMatters: "Avisos importantes llegan por correo.",
            estimatedMinutes: 2,
            resourceSlug: "correo-institucional",
            order: 2,
            type: "document" as const,
          },
        ],
      },
    ]);

    const mod = modules[0]!;
    expect(mod.items).toHaveLength(2);
    expect(mod.items[0]?.id).toBe("portal-sistema");
    expect(mod.items[0]?.whatToDo).toHaveLength(2);
    expect(mod.items[0]?.whyItMatters).toBe("Organiza tu vida universitaria.");
    expect(mod.items[1]?.id).toBe("portal-correo");
    expect(mod.items[1]?.resourceSlug).toBe("correo-institucional");
  });

  it("marks reviewed contents as seen using reviewedContentIds", () => {
    const modules = applyProgressToModules([
      {
        id: "step-001",
        title: "",
        description: "",
        status: "pending",
        order: 1,
        reviewedContentIds: ["portal-sistema"],
        contents: [
          {
            id: "portal-sistema",
            title: "Sistema académico",
            description: "",
            whatToDo: [],
            whyItMatters: "",
            estimatedMinutes: 1,
            order: 1,
          },
          {
            id: "portal-correo",
            title: "Correo institucional",
            description: "",
            whatToDo: [],
            whyItMatters: "",
            estimatedMinutes: 1,
            order: 2,
          },
        ],
      },
    ]);

    const mod = modules[0]!;
    expect(mod.items[0]?.seen).toBe(true);
    expect(mod.items[1]?.seen).toBe(false);
  });

  it("falls back to visual template items when step has no contents", () => {
    const modules = applyProgressToModules([
      {
        id: "step-001",
        title: "",
        description: "",
        status: "pending",
        order: 1,
        category: "plataformas",
      },
    ]);

    const mod = modules[0]!;
    // Template for "plataformas" has 3 items
    expect(mod.items.length).toBeGreaterThan(0);
    // Template items get prefixed IDs
    expect(mod.items[0]?.id).toMatch(/^step-001:/);
  });
});
