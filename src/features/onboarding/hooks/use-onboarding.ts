"use client";

import { useEffect, useState } from "react";
import type { OnboardingProgress } from "../types";
import { onboardingClient } from "../services/onboarding-client";

export function useOnboarding(): {
  progress: OnboardingProgress | null;
  isLoading: boolean;
  error: Error | null;
} {
  const [progress, setProgress] = useState<OnboardingProgress | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        setIsLoading(true);
        const data = await onboardingClient.getProgress();
        if (isMounted) {
          setProgress(data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err : new Error("Unknown error"));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  return { progress, isLoading, error };
}
