type ProgressStatus = "pending" | "in_progress" | "completed";

export interface OnboardingProgressRecord {
  id?: string;
  stepId?: string | null;
  status?: string | null;
  createdAt?: unknown;
  completedAt?: unknown;
}

const STATUS_PRIORITY: Record<ProgressStatus, number> = {
  pending: 0,
  in_progress: 1,
  completed: 2,
};

function normalizeStatus(status: string | null | undefined): ProgressStatus {
  if (status === "completed" || status === "in_progress") {
    return status;
  }

  return "pending";
}

function toMillis(value: unknown): number {
  if (!value) return 0;

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  if (typeof value === "object" && value !== null) {
    if ("toDate" in value && typeof value.toDate === "function") {
      return toMillis(value.toDate());
    }

    if ("seconds" in value && typeof value.seconds === "number") {
      return value.seconds * 1000;
    }
  }

  return 0;
}

function getRecordTimestamp(record: OnboardingProgressRecord): number {
  return Math.max(toMillis(record.completedAt), toMillis(record.createdAt));
}

function shouldReplaceRecord(
  current: OnboardingProgressRecord,
  candidate: OnboardingProgressRecord,
): boolean {
  const currentStatus = normalizeStatus(current.status);
  const candidateStatus = normalizeStatus(candidate.status);

  if (STATUS_PRIORITY[candidateStatus] !== STATUS_PRIORITY[currentStatus]) {
    return STATUS_PRIORITY[candidateStatus] > STATUS_PRIORITY[currentStatus];
  }

  return getRecordTimestamp(candidate) > getRecordTimestamp(current);
}

export function dedupeOnboardingProgressRecords(
  records: OnboardingProgressRecord[],
): OnboardingProgressRecord[] {
  const uniqueByStep = new Map<string, OnboardingProgressRecord>();

  for (const record of records) {
    if (!record.stepId) continue;

    const existing = uniqueByStep.get(record.stepId);
    if (!existing || shouldReplaceRecord(existing, record)) {
      uniqueByStep.set(record.stepId, record);
    }
  }

  return Array.from(uniqueByStep.values());
}

export function buildOnboardingStatusMap(
  records: OnboardingProgressRecord[],
): Map<string, ProgressStatus> {
  return new Map(
    dedupeOnboardingProgressRecords(records).map((record) => [
      record.stepId as string,
      normalizeStatus(record.status),
    ]),
  );
}

export function countCompletedOnboardingSteps(
  records: OnboardingProgressRecord[],
): number {
  return dedupeOnboardingProgressRecords(records).filter(
    (record) => normalizeStatus(record.status) === "completed",
  ).length;
}
