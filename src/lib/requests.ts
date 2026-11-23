import "server-only";
import { db } from "./db";
import type { RequestRecord, SessionData } from "./types";

export type RequestFilters = {
  status?: string;
  search?: string;
  assignedTo?: string;
  completedOnly?: boolean;
  openOnly?: boolean;
  limit?: number;
};

export async function getRequests(session: SessionData, filters: RequestFilters = {}): Promise<RequestRecord[]> {
  const where: string[] = [];
  const values: unknown[] = [];

  const add = (sql: string, value: unknown) => {
    values.push(value);
    where.push(sql.replace("?", `$${values.length}`));
  };

  if (session.role === "PMD") add("pmd_owner = ?", session.name);
  if (filters.assignedTo) add("assigned_to = ?", filters.assignedTo);
  if (filters.completedOnly) {
    where.push("status = 'COMPLETED'");
  } else if (filters.openOnly) {
    where.push("status <> 'COMPLETED'");
  } else if (filters.status && ["RECEIVED", "FORMATTING", "QA_REVIEW", "COMPLETED"].includes(filters.status)) {
    add("status = ?", filters.status);
  }

  if (filters.search) {
    values.push(`%${filters.search.slice(0, 100)}%`);
    const n = values.length;
    where.push(`(qualification ILIKE $${n} OR unit_title ILIKE $${n} OR pmd_owner ILIKE $${n} OR COALESCE(assigned_to, '') ILIKE $${n})`);
  }

  const limit = Math.min(Math.max(filters.limit || 100, 1), 200);
  values.push(limit);

  const result = await db.query(
    `SELECT * FROM requests
     ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY
       CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END,
       expected_date ASC,
       updated_at DESC
     LIMIT $${values.length}`,
    values,
  );

  return result.rows as RequestRecord[];
}

export async function getDashboardCounts(session: SessionData) {
  const timeZone = process.env.APP_TIME_ZONE || "Asia/Colombo";
  const ownerClause = session.role === "PMD" ? "WHERE pmd_owner = $2" : "";
  const values = session.role === "PMD" ? [timeZone, session.name] : [timeZone];
  const result = await db.query(
    `SELECT
       COUNT(*) FILTER (WHERE status = 'RECEIVED')::int AS received,
       COUNT(*) FILTER (WHERE status = 'FORMATTING')::int AS formatting,
       COUNT(*) FILTER (WHERE status = 'QA_REVIEW')::int AS qa_review,
       COUNT(*) FILTER (WHERE status <> 'COMPLETED' AND expected_date = (NOW() AT TIME ZONE $1::text)::date)::int AS due_today,
       COUNT(*) FILTER (WHERE status <> 'COMPLETED' AND expected_date < (NOW() AT TIME ZONE $1::text)::date)::int AS overdue,
       COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS completed
     FROM requests
     ${ownerClause}`,
    values,
  );

  return result.rows[0] as {
    received: number;
    formatting: number;
    qa_review: number;
    due_today: number;
    overdue: number;
    completed: number;
  };
}

export async function getRequestById(id: string, session: SessionData) {
  const values: unknown[] = [id];
  let where = "id = $1";
  if (session.role === "PMD") {
    values.push(session.name);
    where += " AND pmd_owner = $2";
  }
  const result = await db.query(`SELECT * FROM requests WHERE ${where}`, values);
  return (result.rows[0] as RequestRecord | undefined) ?? null;
}

export async function getComments(requestId: string) {
  const result = await db.query(
    `SELECT id, author_name, author_role, content, created_at
     FROM comments WHERE request_id = $1 ORDER BY created_at ASC`,
    [requestId],
  );
  return result.rows as Array<{ id: string; author_name: string; author_role: "PMD" | "CDD"; content: string; created_at: Date }>;
}

export async function getActivity(requestId: string) {
  const result = await db.query(
    `SELECT id, actor_name, actor_role, action, details, created_at
     FROM activity_log WHERE request_id = $1 ORDER BY created_at DESC LIMIT 50`,
    [requestId],
  );
  return result.rows as Array<{ id: string; actor_name: string; actor_role: "PMD" | "CDD"; action: string; details: string | null; created_at: Date }>;
}
