import type { OnboardingProgress } from "../types";

/**
 * Communicates with /api/onboarding — never with Firestore directly.
 *
 * Architectural rule:
 *   features/onboarding  →  /api/onboarding (BFF)  →  Firestore
 *
 * When implementing:
 *   GET   /api/onboarding              → fetch progress for authenticated user
 *   POST  /api/onboarding              → mark a step as completed
 */
export const onboardingClient = {
  /** GET /api/onboarding */
  async getProgress(): Promise<OnboardingProgress | null> {
    try {
      const res = await fetch("/api/onboarding", {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        console.error(`[onboardingClient] GET failed: ${res.status}`);
        return null;
      }

      const data = (await res.json()) as {
        steps?: Array<{
          id: string;
          title?: string;
          description?: string;
          order?: number;
          category?: string;
          resourceUrl?: string;
          isRequired?: boolean;
          userStatus?: string;
        }>;
      };
      if (!data.steps) return null;

      return {
        userId: "",
        institutionId: "",
        steps: data.steps.map((s) => ({
          id: s.id,
          title: s.title ?? "",
          description: s.description ?? "",
          status: (s.userStatus ?? "pending") as "pending" | "in_progress" | "completed",
          order: s.order ?? 0,
          category: s.category,
          resourceUrl: s.resourceUrl,
          isRequired: s.isRequired,
        })),
        completedAt: null,
      };
    } catch (error) {
      console.error("[onboardingClient.getProgress]", error);
      return null;
    }
  },

  /** POST /api/onboarding */
  async markStepCompleted(stepId: string): Promise<void> {
    const res = await fetch("/api/onboarding", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stepId }),
    });

    if (!res.ok) {
      throw new Error(`Failed to mark step as completed: ${res.status}`);
    }
  },
};
