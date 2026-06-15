import type { OnboardingStep } from "../types";
import type { FlowView, OnboardingModule } from "../types/onboarding-flow";
import { getOnboardingVisualTemplate } from "../data/onboarding-mock";

function cloneModule(module: OnboardingModule): OnboardingModule {
  return {
    ...module,
    items: module.items.map((item) => ({ ...item })),
  };
}

export function cloneModules(modules: OnboardingModule[]): OnboardingModule[] {
  return modules.map(cloneModule);
}

export function applyProgressToModules(steps: OnboardingStep[]): OnboardingModule[] {
  const sortedSteps = [...steps].sort((a, b) => a.order - b.order);
  let hasUnlockedPending = false;

  return sortedSteps.map((step) => {
    const template = getOnboardingVisualTemplate(step.category);
    const isCompleted = step.status === "completed";
    const status = isCompleted ? "completed" : hasUnlockedPending ? "locked" : "available";

    if (!isCompleted && !hasUnlockedPending) {
      hasUnlockedPending = true;
    }

    return {
      id: step.id,
      order: step.order,
      title: step.title,
      description: step.description,
      closingMessage: template.closingMessage,
      duration: template.duration,
      preview: [...template.preview],
      items: template.items.map((item) => ({
        ...item,
        id: `${step.id}:${item.id}`,
        seen: isCompleted,
      })),
      status,
      resourceUrl: step.resourceUrl,
    };
  });
}

export function findModuleIndexByStepId(
  modules: OnboardingModule[],
  stepId: string | null,
): number {
  if (!stepId) return -1;

  return modules.findIndex((module) => module.id === stepId);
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
