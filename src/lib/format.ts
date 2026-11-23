import type { IssueFlag, RequestStatus } from "./types";

export function statusLabel(status: RequestStatus) {
  return {
    RECEIVED: "Received",
    FORMATTING: "Formatting",
    QA_REVIEW: "QA / Review",
    COMPLETED: "Completed",
  }[status];
}

export function issueLabel(issue: IssueFlag) {
  return {
    NONE: "No issue",
    BLOCKED: "Blocked",
    RETURNED_TO_PMD: "Returned to PMD",
  }[issue];
}

export function formatDate(value: string | Date | null | undefined) {
  if (!value) return "-";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00Z`);
    return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(date);
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function dateKey(value: string | Date) {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = value instanceof Date ? value : new Date(value);
  return [date.getUTCFullYear(), String(date.getUTCMonth() + 1).padStart(2, "0"), String(date.getUTCDate()).padStart(2, "0")].join("-");
}

function todayKey() {
  const timeZone = process.env.APP_TIME_ZONE || "Asia/Colombo";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

export function isOverdue(expectedDate: string | Date, status: RequestStatus) {
  if (status === "COMPLETED") return false;
  return dateKey(expectedDate) < todayKey();
}

export function normaliseUrl(value: FormDataEntryValue | null) {
  const text = String(value || "").trim();
  if (!text) return null;
  try {
    const parsed = new URL(text);
    if (parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}
