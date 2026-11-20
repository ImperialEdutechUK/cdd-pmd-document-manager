import { statusLabel } from "@/lib/format";
import { slcLabel } from "@/lib/slc";
import type { IssueFlag, RequestStatus, SlcType } from "@/lib/types";

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <span className={`badge status-${status.toLowerCase()}`}>{statusLabel(status)}</span>;
}

export function IssueBadge({ issue }: { issue: IssueFlag }) {
  if (issue === "NONE") return null;
  return <span className={`badge issue-${issue.toLowerCase()}`}>{issue === "BLOCKED" ? "Blocked" : "Returned to PMD"}</span>;
}

export function SlcBadge({ slc }: { slc: SlcType | null }) {
  const modifier = slc ? slc.toLowerCase() : "unspecified";
  return <span className={`badge slc-badge slc-${modifier}`}>SLC: {slcLabel(slc)}</span>;
}
