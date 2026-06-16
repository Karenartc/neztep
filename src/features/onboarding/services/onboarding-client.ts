import type { OnboardingContent, OnboardingProgress } from "../types";

/**
 * Communicates with /api/onboarding — never with Firestore directly.
 *
 * Architectural rule:
 *   features/onboarding  →  /api/onboarding (BFF)  →  Firestore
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
          contents?: OnboardingContent[];
          reviewedContentIds?: string[];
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
          contents: s.contents,
          reviewedContentIds: s.reviewedContentIds ?? [],
        })),
        completedAt: null,
      };
    } catch (error) {
      console.error("[onboardingClient.getProgress]", error);
      return null;
    }
  },

  /** POST /api/onboarding — marks the whole step as completed */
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

  /** POST /api/onboarding/review — persists a single reviewed content card */
  async markContentReviewed(stepId: string, contentId: string): Promise<void> {
    const res = await fetch("/api/onboarding/review", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stepId, contentId }),
    });

    if (!res.ok) {
      throw new Error(`Failed to mark content as reviewed: ${res.status}`);
    }
  },
};
