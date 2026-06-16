import type { OnboardingStep } from "../types";
import type { ExplorationItem, FlowView, ItemType, OnboardingModule } from "../types/onboarding-flow";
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
    const reviewedContentIds = new Set(step.reviewedContentIds ?? []);

    if (!isCompleted && !hasUnlockedPending) {
      hasUnlockedPending = true;
    }

    let items: ExplorationItem[];
    let preview: string[];

    if (step.contents && step.contents.length > 0) {
      // Use Firestore-stored contents when available
      const sorted = [...step.contents].sort((a, b) => a.order - b.order);
      items = sorted.map((content) => ({
        id: content.id,
        title: content.title,
        description: content.description,
        type: (content.type ?? "info") as ItemType,
        seen: isCompleted || reviewedContentIds.has(content.id),
        whatToDo: content.whatToDo,
        whyItMatters: content.whyItMatters,
        resourceSlug: content.resourceSlug,
      }));
      preview = sorted.slice(0, 3).map((c) => c.title);
    } else {
      // No contents in Firestore — show a single placeholder card; never fabricate
      // institutional content from the visual template.
      const placeholderId = `${step.id}:sin-contenido`;
      items = [
        {
          id: placeholderId,
          title: "Contenidos en preparación",
          description: "Este módulo aún no tiene contenidos configurados.",
          type: "info" as ItemType,
          seen: isCompleted || reviewedContentIds.has(placeholderId),
        },
      ];
      preview = [];
    }

    return {
      id: step.id,
      order: step.order,
      title: step.title,
      description: step.description,
      category: step.category,
      benefit: template.benefit,
      closingMessage: template.closingMessage,
      duration: template.duration,
      preview,
      items,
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

// Always shows the welcome hub so users see their progress before entering a module.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function resolveInitialView(_modules: OnboardingModule[]): FlowView {
  return "welcome";
}
