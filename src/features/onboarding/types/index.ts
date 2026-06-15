export type OnboardingStepStatus = "pending" | "in_progress" | "completed";

export interface OnboardingContent {
  id: string;
  title: string;
  description: string;
  whatToDo: string[];
  whyItMatters: string;
  estimatedMinutes: number;
  resourceSlug?: string;
  order: number;
  type?: "document" | "video" | "info" | "map";
}

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  status: OnboardingStepStatus;
  order: number;
  category?: string;
  resourceUrl?: string;
  isRequired?: boolean;
  contents?: OnboardingContent[];
  reviewedContentIds?: string[];
}

export interface OnboardingProgress {
  userId: string;
  institutionId: string;
  steps: OnboardingStep[];
  completedAt: string | null;
}

export interface UpdateStepPayload {
  stepId: string;
  status: OnboardingStepStatus;
}
