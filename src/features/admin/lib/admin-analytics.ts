import type { AdminGrowthPoint, AdminRecentUser } from "../types";

interface FirestoreDateLike {
  seconds?: number;
  toDate?: () => Date;
}

interface AdminUserRecord {
  fullName?: unknown;
  email?: unknown;
  career?: unknown;
  campus?: unknown;
  status?: unknown;
  createdAt?: unknown;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function toMillis(value: unknown): number {
  if (!value) return 0;

  if (value instanceof Date) {
    return value.getTime();
  }

  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  if (typeof value === "object" && value !== null) {
    const maybeDate = value as FirestoreDateLike;

    if (typeof maybeDate.toDate === "function") {
      return toMillis(maybeDate.toDate());
    }

    if (typeof maybeDate.seconds === "number") {
      return maybeDate.seconds * 1000;
    }
  }

  return 0;
}

export function formatMonthLabel(date: Date): string {
  const label = new Intl.DateTimeFormat("es-CL", { month: "short" }).format(date);
  const normalized = label.replace(".", "");
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function mapAdminRecentUser(
  uid: string,
  data: AdminUserRecord,
): AdminRecentUser {
  const createdAtMillis = toMillis(data.createdAt);

  return {
    uid,
    fullName: isNonEmptyString(data.fullName) ? data.fullName.trim() : "Usuario sin nombre",
    email: isNonEmptyString(data.email) ? data.email.trim().toLowerCase() : "",
    career: isNonEmptyString(data.career) ? data.career.trim() : null,
    campus: isNonEmptyString(data.campus) ? data.campus.trim() : null,
    status: isNonEmptyString(data.status) ? data.status.trim() : null,
    createdAt: createdAtMillis > 0 ? new Date(createdAtMillis).toISOString() : null,
  };
}

export function sortUsersByCreatedAtDesc(
  users: AdminRecentUser[],
): AdminRecentUser[] {
  return [...users].sort((left, right) => {
    const createdAtDelta = toMillis(right.createdAt) - toMillis(left.createdAt);
    if (createdAtDelta !== 0) return createdAtDelta;

    const fullNameDelta = left.fullName.localeCompare(right.fullName, "es");
    if (fullNameDelta !== 0) return fullNameDelta;

    return left.uid.localeCompare(right.uid, "es");
  });
}

export function buildGrowthSeries(
  users: Pick<AdminRecentUser, "createdAt">[],
  referenceDate = new Date(),
): AdminGrowthPoint[] {
  const validDates = users
    .map((user) => toMillis(user.createdAt))
    .filter((value) => value > 0);

  if (validDates.length === 0) {
    return [];
  }

  const months: Array<{ key: string; label: string }> = [];

  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(referenceDate.getFullYear(), referenceDate.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

    months.push({ key, label: formatMonthLabel(date) });
  }

  const counts = new Map(months.map((month) => [month.key, 0]));

  for (const value of validDates) {
    const date = new Date(value);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

    if (counts.has(key)) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  return months.map((month) => ({
    month: month.label,
    value: counts.get(month.key) ?? 0,
  }));
}
