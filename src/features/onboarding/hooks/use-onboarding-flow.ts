"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ONBOARDING_MODULES } from "../data/onboarding-mock";
import { useOnboarding } from "./use-onboarding";
import type {
  OnboardingFlowState,
} from "../types/onboarding-flow";
import { toFirestoreId } from "../data/id-mapping";
import {
  applyProgressToModules,
  cloneModules,
  findNextPendingModuleIndex,
  resolveInitialModuleIndex,
  resolveInitialView,
} from "../lib/flow-state";

export function useOnboardingFlow() {
  const { progress, isLoading } = useOnboarding();
  const [initialStepId, setInitialStepId] = useState<string | null>(null);
  const [hasResolvedInitialStep, setHasResolvedInitialStep] = useState(false);
  const [state, setState] = useState<OnboardingFlowState>({
    modules: cloneModules(ONBOARDING_MODULES),
    currentModuleIndex: 0,
    view: "welcome",
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setInitialStepId(params.get("step"));
    setHasResolvedInitialStep(true);
  }, []);

  useEffect(() => {
    if (isLoading || !hasResolvedInitialStep) return;

    const modules = applyProgressToModules(ONBOARDING_MODULES, progress?.steps ?? []);
    const currentModuleIndex = resolveInitialModuleIndex(modules, initialStepId);

    setState({
      modules,
      currentModuleIndex: currentModuleIndex === -1 ? 0 : currentModuleIndex,
      view: resolveInitialView(modules),
    });
  }, [hasResolvedInitialStep, initialStepId, isLoading, progress]);

  const syncSelectedModule = useCallback(
    (moduleId: string) => {
      const params = new URLSearchParams(window.location.search);
      params.set("step", toFirestoreId(moduleId));
      window.history.replaceState({}, "", `${window.location.pathname}?${params.toString()}`);
    },
    [],
  );

  const currentModule = state.modules[state.currentModuleIndex];
  const completedCount = state.modules.filter((m) => m.status === "completed").length;
  const totalModules = state.modules.length;
  const exploredCount = currentModule?.items.filter((i) => i.seen).length ?? 0;
  const allExplored = exploredCount === (currentModule?.items.length ?? 0) && exploredCount > 0;
  const nextPendingModuleIndex = useMemo(
    () => findNextPendingModuleIndex(state.modules, state.currentModuleIndex),
    [state.currentModuleIndex, state.modules],
  );

  const startJourney = useCallback(() => {
    setState((prev) => ({ ...prev, view: "intro" }));
  }, []);

  const startModule = useCallback(() => {
    setState((prev) => ({ ...prev, view: "exploration" }));
  }, []);

  const markSeen = useCallback((itemId: string) => {
    setState((prev) => {
      const modules = cloneModules(prev.modules);
      const mod = modules[prev.currentModuleIndex];
      const item = mod.items.find((i) => i.id === itemId);
      if (item && !item.seen) item.seen = true;
      return { ...prev, modules };
    });
  }, []);

  const completeModule = useCallback(() => {
    setState((prev) => {
      const modules = cloneModules(prev.modules);
      const current = modules[prev.currentModuleIndex];
      if (!current) {
        return prev;
      }

      current.status = "completed";
      current.items = current.items.map((item) => ({ ...item, seen: true }));

      return { ...prev, modules, view: "completion" };
    });
  }, []);

  const continueToNext = useCallback(() => {
    setState((prev) => ({
      ...prev,
      view: nextPendingModuleIndex === -1 ? "summary" : "next-module",
    }));
  }, [nextPendingModuleIndex]);

  const startNextModule = useCallback(() => {
    if (nextPendingModuleIndex === -1) {
      setState((prev) => ({ ...prev, view: "summary" }));
      return;
    }

    const nextModule = state.modules[nextPendingModuleIndex];
    if (nextModule) {
      syncSelectedModule(nextModule.id);
    }

    setState((prev) => ({
      ...prev,
      currentModuleIndex: nextPendingModuleIndex,
      view: "intro",
    }));
  }, [nextPendingModuleIndex, state.modules, syncSelectedModule]);

  const goBackToIntro = useCallback(() => {
    setState((prev) => ({ ...prev, view: "intro" }));
  }, []);

  const selectModule = useCallback(
    (moduleId: string) => {
      const targetIndex = state.modules.findIndex((module) => module.id === moduleId);
      if (targetIndex === -1 || state.modules[targetIndex]?.status === "locked") {
        return;
      }

      syncSelectedModule(moduleId);
      setState((prev) => ({
        ...prev,
        currentModuleIndex: targetIndex,
        view: "intro",
      }));
    },
    [state.modules, syncSelectedModule],
  );

  const nextModule = nextPendingModuleIndex !== -1 ? state.modules[nextPendingModuleIndex] : null;

  return {
    state,
    currentModule,
    nextModule,
    completedCount,
    totalModules,
    exploredCount,
    allExplored,
    startJourney,
    startModule,
    markSeen,
    completeModule,
    continueToNext,
    startNextModule,
    goBackToIntro,
    selectModule,
  };
}
