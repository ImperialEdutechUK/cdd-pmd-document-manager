"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normaliseUrl } from "@/lib/format";
import { isAllowedTeamMember } from "@/lib/team";
import type { IssueFlag, Priority, RequestStatus } from "@/lib/types";

function text(formData: FormData, key: string, max = 500) {
  return String(formData.get(key) || "").trim().slice(0, max);
}

export async function createRequestAction(formData: FormData) {
  const session = await requireSession(["PMD"]);

  const qualification = text(formData, "qualification", 250);
  const unitTitle = text(formData, "unit_title", 180);
  const sourceLink = normaliseUrl(formData.get("source_link"));
  const expectedDate = text(formData, "expected_date", 10);
  const priority: Priority =
    formData.get("priority") === "URGENT" ? "URGENT" : "NORMAL";

  if (
    !qualification ||
    !unitTitle ||
    !sourceLink ||
    !/^\d{4}-\d{2}-\d{2}$/.test(expectedDate)
  ) {
    redirect("/submit?error=invalid");
  }

  const id = randomUUID();
  const client = await db.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `INSERT INTO requests
        (
          id,
          qualification,
          unit_title,
          source_link,
          expected_date,
          priority,
          pmd_owner
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        id,
        qualification,
        unitTitle,
        sourceLink,
        expectedDate,
        priority,
        session.name,
      ],
    );

    await client.query(
      `INSERT INTO activity_log
        (
          id,
          request_id,
          actor_name,
          actor_role,
          action,
          details
        )
        VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        randomUUID(),
        id,
        session.name,
        session.role,
        "REQUEST_SUBMITTED",
        `${unitTitle} submitted to CDD`,
      ],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  revalidatePath("/dashboard");
  revalidatePath("/requests");

  redirect(`/requests/${id}?created=1`);
}

export async function updateRequestAction(
  requestId: string,
  formData: FormData,
) {
  const session = await requireSession(["CDD"]);

  const assignedTo = text(formData, "assigned_to", 80) || null;
  const statusInput = text(formData, "status", 30) as RequestStatus;
  const issueInput = text(formData, "issue_flag", 30) as IssueFlag;

  const rawFormattedLink = text(formData, "formatted_link", 2000);
  const formattedLink = normaliseUrl(formData.get("formatted_link"));

  const internalNotes =
    text(formData, "internal_notes", 4000) || null;

  // The formatted link is optional.
  // If a link is entered, it must still be a valid URL.
  if (rawFormattedLink && !formattedLink) {
    redirect(`/requests/${requestId}?error=formatted-link`);
  }

  if (assignedTo && !isAllowedTeamMember("CDD", assignedTo)) {
    redirect(`/requests/${requestId}?error=assignee`);
  }

  const allowedStatuses: RequestStatus[] = [
    "RECEIVED",
    "FORMATTING",
    "QA_REVIEW",
    "COMPLETED",
  ];

  const allowedIssues: IssueFlag[] = [
    "NONE",
    "BLOCKED",
    "RETURNED_TO_PMD",
  ];

  const status = allowedStatuses.includes(statusInput)
    ? statusInput
    : "RECEIVED";

  const issueFlag = allowedIssues.includes(issueInput)
    ? issueInput
    : "NONE";

  // IMPORTANT:
  // There is no formatted-link requirement here.
  // CDD can mark the request as COMPLETED without a formatted link.

  const current = await db.query(
    `SELECT
       assigned_to,
       status,
       issue_flag,
       formatted_link,
       internal_notes
     FROM requests
     WHERE id = $1`,
    [requestId],
  );

  if (current.rowCount !== 1) {
    redirect("/dashboard");
  }

  const before = current.rows[0];
  const client = await db.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `UPDATE requests
       SET
         assigned_to = $2,
         status = $3,
         issue_flag = $4,
         formatted_link = $5,
         internal_notes = $6,
         updated_at = NOW(),
         completed_at = CASE
           WHEN $3 = 'COMPLETED'
             THEN COALESCE(completed_at, NOW())
           ELSE NULL
         END
       WHERE id = $1`,
      [
        requestId,
        assignedTo,
        status,
        issueFlag,
        formattedLink,
        internalNotes,
      ],
    );

    const changes: string[] = [];

    if (before.assigned_to !== assignedTo) {
      changes.push(
        `Assignee: ${
          before.assigned_to || "Unassigned"
        } -> ${assignedTo || "Unassigned"}`,
      );
    }

    if (before.status !== status) {
      changes.push(
        `Status: ${before.status} -> ${status}`,
      );
    }

    if (before.issue_flag !== issueFlag) {
      changes.push(
        `Issue: ${before.issue_flag} -> ${issueFlag}`,
      );
    }

    if ((before.formatted_link || null) !== formattedLink) {
      changes.push("Formatted document link updated");
    }

    if ((before.internal_notes || null) !== internalNotes) {
      changes.push("Internal notes updated");
    }

    if (changes.length > 0) {
      await client.query(
        `INSERT INTO activity_log
          (
            id,
            request_id,
            actor_name,
            actor_role,
            action,
            details
          )
          VALUES ($1,$2,$3,$4,$5,$6)`,
        [
          randomUUID(),
          requestId,
          session.name,
          session.role,
          "REQUEST_UPDATED",
          changes.join("; "),
        ],
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  revalidatePath("/dashboard");
  revalidatePath("/requests");
  revalidatePath("/my-work");
  revalidatePath("/completed");
  revalidatePath(`/requests/${requestId}`);

  redirect(`/requests/${requestId}?saved=1`);
}

export async function addCommentAction(
  requestId: string,
  formData: FormData,
) {
  const session = await requireSession();

  const content = text(formData, "comment", 1500);

  if (!content) {
    redirect(`/requests/${requestId}?error=comment`);
  }

  if (session.role === "PMD") {
    const ownership = await db.query(
      `SELECT 1
       FROM requests
       WHERE id = $1
         AND pmd_owner = $2`,
      [requestId, session.name],
    );

    if (ownership.rowCount !== 1) {
      redirect("/dashboard");
    }
  }

  await db.query(
    `INSERT INTO comments
      (
        id,
        request_id,
        author_name,
        author_role,
        content
      )
      VALUES ($1,$2,$3,$4,$5)`,
    [
      randomUUID(),
      requestId,
      session.name,
      session.role,
      content,
    ],
  );

  await db.query(
    `INSERT INTO activity_log
      (
        id,
        request_id,
        actor_name,
        actor_role,
        action,
        details
      )
      VALUES ($1,$2,$3,$4,$5,$6)`,
    [
      randomUUID(),
      requestId,
      session.name,
      session.role,
      "COMMENT_ADDED",
      "Shared comment added",
    ],
  );

  revalidatePath(`/requests/${requestId}`);

  redirect(`/requests/${requestId}?commented=1`);
}
