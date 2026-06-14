import { toMockId } from "../data/id-mapping";
import type { OnboardingStep } from "../types";
import type { FlowView, OnboardingModule } from "../types/onboarding-flow";

function cloneModule(module: OnboardingModule): OnboardingModule {
  return {
    ...module,
    items: module.items.map((item) => ({ ...item })),
  };
}

export function cloneModules(modules: OnboardingModule[]): OnboardingModule[] {
  return modules.map(cloneModule);
}

export function applyProgressToModules(
  modules: OnboardingModule[],
  steps: OnboardingStep[],
): OnboardingModule[] {
  const statusByModuleId = new Map(
    steps.map((step) => [toMockId(step.id), step.status]),
  );

  return cloneModules(modules).map((module) => {
    const isCompleted = statusByModuleId.get(module.id) === "completed";

    return {
      ...module,
      status: isCompleted ? "completed" : "available",
      items: module.items.map((item) => ({
        ...item,
        seen: isCompleted ? true : item.seen,
      })),
    };
  });
}

export function findModuleIndexByStepId(
  modules: OnboardingModule[],
  stepId: string | null,
): number {
  if (!stepId) return -1;

  const moduleId = toMockId(stepId);
  return modules.findIndex((module) => module.id === moduleId);
}

export function findFirstPendingModuleIndex(modules: OnboardingModule[]): number {
  return modules.findIndex((module) => module.status !== "completed");
}

export function findNextPendingModuleIndex(
  modules: OnboardingModule[],
  currentModuleIndex: number,
): number {
  const nextIndex = modules.findIndex(
    (module, index) => index > currentModuleIndex && module.status !== "completed",
  );

  if (nextIndex !== -1) {
    return nextIndex;
  }

  return findFirstPendingModuleIndex(modules);
}

export function resolveInitialModuleIndex(
  modules: OnboardingModule[],
  requestedStepId: string | null,
): number {
  const requestedIndex = findModuleIndexByStepId(modules, requestedStepId);
  if (requestedIndex !== -1) {
    return requestedIndex;
  }

  const firstPendingIndex = findFirstPendingModuleIndex(modules);
  if (firstPendingIndex !== -1) {
    return firstPendingIndex;
  }

  return modules.length > 0 ? 0 : -1;
}

export function resolveInitialView(modules: OnboardingModule[]): FlowView {
  return modules.length > 0 ? "intro" : "welcome";
}
