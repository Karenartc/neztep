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

  it("opens the intro view once modules are resolved", () => {
    const modules = applyProgressToModules([
      { id: "step-001", title: "", description: "", status: "pending", order: 1 },
    ]);

    expect(resolveInitialView(modules)).toBe("intro");
  });
});
