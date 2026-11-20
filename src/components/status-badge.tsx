import { statusLabel } from "@/lib/format";
import type { IssueFlag, RequestStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <span className={`badge status-${status.toLowerCase()}`}>{statusLabel(status)}</span>;
}

export function IssueBadge({ issue }: { issue: IssueFlag }) {
  if (issue === "NONE") return null;
  return <span className={`badge issue-${issue.toLowerCase()}`}>{issue === "BLOCKED" ? "Blocked" : "Returned to PMD"}</span>;
}
