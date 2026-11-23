export type Role = "PMD" | "CDD";

export type RequestStatus =
  | "RECEIVED"
  | "FORMATTING"
  | "QA_REVIEW"
  | "COMPLETED";

export type IssueFlag =
  | "NONE"
  | "BLOCKED"
  | "RETURNED_TO_PMD";

export type Priority = "NORMAL" | "URGENT";

export type SlcType = "NEW_SLC" | "OLD_SLC" | "BOTH";

export type SessionData = {
  role: Role;
  name: string;
};

export type RequestRecord = {
  id: string;
  qualification: string;
  course_link: string | null;
  unit_number: string | null;
  unit_title: string;
  source_link: string;
  expected_date: string | Date;
  priority: Priority;
  slc_type: SlcType | null;
  pmd_owner: string;
  assigned_to: string | null;
  status: RequestStatus;
  issue_flag: IssueFlag;
  formatted_link: string | null;
  internal_notes: string | null;
  special_notes: string | null;
  created_at: string | Date;
  updated_at: string | Date;
  completed_at: string | Date | null;
  tracker_synced_at: string | Date | null;
};
