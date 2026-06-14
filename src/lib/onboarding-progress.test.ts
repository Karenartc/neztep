import { describe, expect, it } from "vitest";
import {
  buildOnboardingStatusMap,
  countCompletedOnboardingSteps,
  dedupeOnboardingProgressRecords,
} from "./onboarding-progress";

describe("onboarding-progress helpers", () => {
  it("deduplicates repeated step records", () => {
    const records = dedupeOnboardingProgressRecords([
      { id: "a", stepId: "step-001", status: "completed", createdAt: "2026-06-01T10:00:00.000Z" },
      { id: "b", stepId: "step-001", status: "completed", createdAt: "2026-06-02T10:00:00.000Z" },
      { id: "c", stepId: "step-002", status: "pending" },
    ]);

    expect(records).toHaveLength(2);
    expect(records.find((record) => record.stepId === "step-001")?.id).toBe("b");
  });

  it("prefers completed over lower-priority statuses", () => {
    const statusMap = buildOnboardingStatusMap([
      { stepId: "step-001", status: "pending" },
      { stepId: "step-001", status: "completed" },
      { stepId: "step-002", status: "in_progress" },
    ]);

    expect(statusMap.get("step-001")).toBe("completed");
    expect(statusMap.get("step-002")).toBe("in_progress");
  });

  it("counts unique completed steps instead of raw documents", () => {
    const count = countCompletedOnboardingSteps([
      { stepId: "step-001", status: "completed" },
      { stepId: "step-001", status: "completed" },
      { stepId: "step-002", status: "completed" },
      { stepId: "step-003", status: "pending" },
    ]);

    expect(count).toBe(2);
  });
});
