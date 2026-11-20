"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { normaliseUrl } from "@/lib/format";
import { isSlcType, slcLabel } from "@/lib/slc";
import { isAllowedTeamMember } from "@/lib/team";
import type {
  IssueFlag,
  Priority,
  RequestStatus,
  SlcType,
} from "@/lib/types";

function text(
  formData: FormData,
  key: string,
  max = 500,
) {
  return String(formData.get(key) || "")
    .trim()
    .slice(0, max);
}

/* =========================================================
   TEAMS NEW REQUEST NOTIFICATION
   ========================================================= */

async function sendNewRequestTeamsNotification({
  id,
  qualification,
  unitNumber,
  unitTitle,
  expectedDate,
  priority,
  slcType,
  submittedBy,
}: {
  id: string;
  qualification: string;
  unitNumber: string;
  unitTitle: string;
  expectedDate: string;
  priority: Priority;
  slcType: SlcType;
  submittedBy: string;
}) {
  const webhookUrl =
    process.env.TEAMS_NEW_REQUEST_WEBHOOK_URL;

  if (!webhookUrl) {
    console.log(
      "Teams notification skipped: webhook is not configured.",
    );
    return;
  }

  const appUrl = (process.env.APP_URL || "")
    .trim()
    .replace(/\/+$/, "");

  const requestUrl = appUrl
    ? `${appUrl}/requests/${id}`
    : undefined;

  const payload = {
    type: "message",
    attachments: [
      {
        contentType:
          "application/vnd.microsoft.card.adaptive",
        contentUrl: null,
        content: {
          $schema:
            "http://adaptivecards.io/schemas/adaptive-card.json",
          type: "AdaptiveCard",
          version: "1.4",

          body: [
            {
              type: "TextBlock",
              text:
                priority === "URGENT"
                  ? "🚨 New Urgent PMD Request"
                  : "🔔 New PMD Request",
              weight: "Bolder",
              size: "Medium",
              wrap: true,
            },
            {
              type: "TextBlock",
              text:
                "A new document formatting request has been submitted to CDD.",
              wrap: true,
              spacing: "Small",
            },
            {
              type: "FactSet",
              facts: [
                {
                  title: "Submitted by",
                  value: submittedBy,
                },
                {
                  title: "Qualification",
                  value: qualification,
                },
                {
                  title: "Unit",
                  value: `Unit ${unitNumber} - ${unitTitle}`,
                },
                {
                  title: "SLC",
                  value: slcLabel(slcType),
                },
                {
                  title: "Expected date",
                  value: expectedDate,
                },
                {
                  title: "Priority",
                  value:
                    priority === "URGENT"
                      ? "Urgent"
                      : "Normal",
                },
              ],
            },
          ],

          actions: requestUrl
            ? [
                {
                  type: "Action.OpenUrl",
                  title: "Open Request",
                  url: requestUrl,
                },
              ]
            : [],
        },
      },
    ],
  };

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 5000);

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      const responseText = await response.text();

      console.error(
        "Teams notification failed:",
        response.status,
        responseText,
      );
    } else {
      console.log(
        `Teams notification sent for request ${id}`,
      );
    }
  } catch (error) {
    console.error(
      "Teams notification error:",
      error,
    );
  } finally {
    clearTimeout(timeout);
  }
}

/* =========================================================
   COMPLETED REQUEST -> EXCEL TRACKER
   ========================================================= */

async function sendCompletedUnitToTracker({
  requestId,
  courseName,
  courseLink,
  unitReceived,
  doneBy,
}: {
  requestId: string;
  courseName: string;
  courseLink: string | null;
  unitReceived: string;
  doneBy: string;
}) {
  const webhookUrl =
    process.env.COMPLETED_TRACKER_WEBHOOK_URL;

  if (!webhookUrl) {
    console.error(
      "Tracker sync skipped: COMPLETED_TRACKER_WEBHOOK_URL is not configured.",
    );

    return false;
  }

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 20000);

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        courseName,
        courseLink: courseLink || "",
        unitReceived,
        doneBy,
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      const responseText = await response.text();

      console.error(
        `Tracker sync failed for request ${requestId}:`,
        response.status,
        responseText,
      );

      return false;
    }

    console.log(
      `Tracker sync successful for request ${requestId}`,
    );

    return true;
  } catch (error) {
    console.error(
      `Tracker sync error for request ${requestId}:`,
      error,
    );

    return false;
  } finally {
    clearTimeout(timeout);
  }
}

/* =========================================================
   CREATE REQUEST
   PMD DOES NOT ENTER COURSE LINK
   ========================================================= */

export async function createRequestAction(
  formData: FormData,
) {
  const session = await requireSession(["PMD"]);

  const qualification = text(
    formData,
    "qualification",
    250,
  );

  const unitNumber = text(
    formData,
    "unit_number",
    20,
  );

  const unitTitle = text(
    formData,
    "unit_title",
    180,
  );

  const sourceLink = normaliseUrl(
    formData.get("source_link"),
  );

  const expectedDate = text(
    formData,
    "expected_date",
    10,
  );

  const specialNotes =
    text(
      formData,
      "special_notes",
      2000,
    ) || null;

  const priority: Priority =
    formData.get("priority") === "URGENT"
      ? "URGENT"
      : "NORMAL";

  // SLC selection is mandatory and must be one of the allowed options.
  const slcInput = text(formData, "slc_type", 20);

  if (!isSlcType(slcInput)) {
    redirect("/submit?error=slc");
  }

  const slcType: SlcType = slcInput;

  if (
    !qualification ||
    !unitNumber ||
    !/^\d+$/.test(unitNumber) ||
    !unitTitle ||
    !sourceLink ||
    !/^\d{4}-\d{2}-\d{2}$/.test(expectedDate)
  ) {
    redirect("/submit?error=invalid");
  }

  const id = randomUUID();

  let client;
  try {
    client = await db.connect();
  } catch (error) {
    console.error("Could not connect to save new request:", error);
    redirect("/submit?error=save-failed");
  }

  let saveFailed = false;
  try {
    await client.query("BEGIN");

    await client.query(
      `INSERT INTO requests
        (
          id,
          qualification,
          unit_number,
          unit_title,
          source_link,
          expected_date,
          priority,
          pmd_owner,
          special_notes,
          slc_type
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        id,
        qualification,
        unitNumber,
        unitTitle,
        sourceLink,
        expectedDate,
        priority,
        session.name,
        specialNotes,
        slcType,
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
        `Unit ${unitNumber} - ${unitTitle} (${slcLabel(slcType)}) submitted to CDD`,
      ],
    );

    await client.query("COMMIT");
  } catch (error) {
    // Typical cause: the production database has not been upgraded
    // (e.g. missing slc_type column). Show a clear message instead of a crash.
    console.error("Could not save new request:", error);
    saveFailed = true;
    await client.query("ROLLBACK").catch(() => {});
  } finally {
    client.release();
  }

  if (saveFailed) {
    redirect("/submit?error=save-failed");
  }

  await sendNewRequestTeamsNotification({
    id,
    qualification,
    unitNumber,
    unitTitle,
    expectedDate,
    priority,
    slcType,
    submittedBy: session.name,
  });

  revalidatePath("/dashboard");
  revalidatePath("/requests");

  redirect(`/requests/${id}?created=1`);
}

/* =========================================================
   UPDATE REQUEST
   COURSE LINK IS OPTIONAL FOR ALL STATUSES
   ========================================================= */

export async function updateRequestAction(
  requestId: string,
  formData: FormData,
) {
  const session = await requireSession(["CDD"]);

  const assignedTo =
    text(
      formData,
      "assigned_to",
      80,
    ) || null;

  const rawCourseLink = text(
    formData,
    "course_link",
    2000,
  );

  const courseLink = normaliseUrl(
    formData.get("course_link"),
  );

  const statusInput = text(
    formData,
    "status",
    30,
  ) as RequestStatus;

  const issueInput = text(
    formData,
    "issue_flag",
    30,
  ) as IssueFlag;

  const rawFormattedLink = text(
    formData,
    "formatted_link",
    2000,
  );

  const formattedLink = normaliseUrl(
    formData.get("formatted_link"),
  );

  const internalNotes =
    text(
      formData,
      "internal_notes",
      4000,
    ) || null;

  if (rawCourseLink && !courseLink) {
    redirect(
      `/requests/${requestId}?error=course-link`,
    );
  }

  if (rawFormattedLink && !formattedLink) {
    redirect(
      `/requests/${requestId}?error=formatted-link`,
    );
  }

  if (
    assignedTo &&
    !isAllowedTeamMember("CDD", assignedTo)
  ) {
    redirect(
      `/requests/${requestId}?error=assignee`,
    );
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

  const status = allowedStatuses.includes(
    statusInput,
  )
    ? statusInput
    : "RECEIVED";

  const issueFlag = allowedIssues.includes(
    issueInput,
  )
    ? issueInput
    : "NONE";

  // A course link is never required to save or complete a request.

  let current;
  try {
    current = await db.query(
      `SELECT
         qualification,
         course_link,
         unit_number,
         unit_title,
         assigned_to,
         status,
         issue_flag,
         formatted_link,
         internal_notes,
         tracker_synced_at
       FROM requests
       WHERE id = $1`,
      [requestId],
    );
  } catch (error) {
    console.error(`Could not load request ${requestId} for update:`, error);
    redirect(`/requests/${requestId}?error=save-failed`);
  }

  if (current.rowCount !== 1) {
    redirect("/dashboard");
  }

  const before = current.rows[0];

  const justCompleted =
    before.status !== "COMPLETED" &&
    status === "COMPLETED";

  /*
   * If Excel failed previously, saving the already-completed
   * request again will retry the tracker sync.
   */
  const unsyncedCompletedRequest =
    before.status === "COMPLETED" &&
    status === "COMPLETED" &&
    !before.tracker_synced_at;

  const shouldSyncTracker =
    !before.tracker_synced_at &&
    (justCompleted || unsyncedCompletedRequest);

  let client;
  try {
    client = await db.connect();
  } catch (error) {
    console.error(`Could not connect to save request ${requestId}:`, error);
    redirect(`/requests/${requestId}?error=save-failed`);
  }

  let saveError: unknown = null;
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
         course_link = $7,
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
        courseLink,
      ],
    );

    const changes: string[] = [];

    if (
      before.assigned_to !== assignedTo
    ) {
      changes.push(
        `Assignee: ${
          before.assigned_to || "Unassigned"
        } -> ${assignedTo || "Unassigned"}`,
      );
    }

    if (
      (before.course_link || null) !==
      courseLink
    ) {
      changes.push(
        "Course link updated",
      );
    }

    if (before.status !== status) {
      changes.push(
        `Status: ${before.status} -> ${status}`,
      );
    }

    if (
      before.issue_flag !== issueFlag
    ) {
      changes.push(
        `Issue: ${before.issue_flag} -> ${issueFlag}`,
      );
    }

    if (
      (before.formatted_link || null) !==
      formattedLink
    ) {
      changes.push(
        "Formatted document link updated",
      );
    }

    if (
      (before.internal_notes || null) !==
      internalNotes
    ) {
      changes.push(
        "Internal notes updated",
      );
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
    saveError = error;
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error(`Rollback failed for request ${requestId}:`, rollbackError);
    }
  } finally {
    client.release();
  }

  if (saveError) {
    console.error(`Could not save request ${requestId}:`, saveError);
    redirect(`/requests/${requestId}?error=save-failed`);
  }

  /*
   * Completion is committed before any external tracker work.
   * Run Power Automate after the response, not in the save request:
   * an unavailable/slow webhook must never delay or fail saving.
   * Send an empty courseLink when no link was provided.
   * Unsynced completed requests can retry on their next save.
   */
  if (shouldSyncTracker && before.unit_number) {
    try {
      after(async () => {
        try {
          const trackerSynced = await sendCompletedUnitToTracker({
            requestId,
            courseName: before.qualification,
            courseLink,
            unitReceived: String(before.unit_number),
            doneBy: session.name,
          });

          if (!trackerSynced) return;

          await db.query(
            `UPDATE requests
             SET tracker_synced_at = COALESCE(tracker_synced_at, NOW())
             WHERE id = $1 AND status = 'COMPLETED'`,
            [requestId],
          );

          await db.query(
            `INSERT INTO activity_log
              (id, request_id, actor_name, actor_role, action, details)
             VALUES ($1,$2,$3,$4,$5,$6)`,
            [
              randomUUID(),
              requestId,
              session.name,
              session.role,
              "TRACKER_SYNCED",
              "Completed unit added to Additional Material Tracker",
            ],
          );
        } catch (error) {
          console.error(
            `Tracker sync failed after saving request ${requestId}:`,
            error,
          );
        }
      });
    } catch (error) {
      // Scheduling a notification must not break an already saved request.
      console.error(`Could not schedule tracker sync for ${requestId}:`, error);
    }
  } else if (shouldSyncTracker) {
    console.warn(
      `Tracker sync skipped for request ${requestId}: unit number is missing. The request is still saved as Completed.`,
    );
  }

  revalidatePath("/dashboard");
  revalidatePath("/requests");
  revalidatePath("/my-work");
  revalidatePath("/completed");
  revalidatePath(
    `/requests/${requestId}`,
  );

  redirect(
    `/requests/${requestId}?saved=1`,
  );
}

/* =========================================================
   PMD REMOVE DUPLICATE REQUEST
   ========================================================= */

export async function deleteDuplicateRequestAction(
  requestId: string,
) {
  const session = await requireSession(["PMD"]);
  const client = await db.connect();

  let result:
    | "deleted"
    | "not-found"
    | "not-owner"
    | "cannot-delete" =
    "cannot-delete";

  try {
    await client.query("BEGIN");

    const current = await client.query(
      `SELECT
         pmd_owner,
         status,
         assigned_to
       FROM requests
       WHERE id = $1
       FOR UPDATE`,
      [requestId],
    );

    if (current.rowCount !== 1) {
      result = "not-found";
    } else {
      const request = current.rows[0];

      if (
        request.pmd_owner !== session.name
      ) {
        result = "not-owner";
      } else if (
        request.status !== "RECEIVED" ||
        request.assigned_to
      ) {
        result = "cannot-delete";
      } else {
        await client.query(
          `DELETE FROM comments
           WHERE request_id = $1`,
          [requestId],
        );

        await client.query(
          `DELETE FROM activity_log
           WHERE request_id = $1`,
          [requestId],
        );

        await client.query(
          `DELETE FROM requests
           WHERE id = $1`,
          [requestId],
        );

        result = "deleted";
      }
    }

    if (result === "deleted") {
      await client.query("COMMIT");
    } else {
      await client.query("ROLLBACK");
    }
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  if (result === "deleted") {
    revalidatePath("/dashboard");
    revalidatePath("/requests");
    revalidatePath("/my-work");
    revalidatePath("/completed");

    redirect("/requests");
  }

  if (result === "not-owner") {
    redirect("/dashboard");
  }

  if (result === "not-found") {
    redirect("/requests");
  }

  redirect(
    `/requests/${requestId}?error=cannot-delete`,
  );
}

/* =========================================================
   ADD COMMENT
   ========================================================= */

export async function addCommentAction(
  requestId: string,
  formData: FormData,
) {
  const session = await requireSession();

  const content = text(
    formData,
    "comment",
    1500,
  );

  if (!content) {
    redirect(
      `/requests/${requestId}?error=comment`,
    );
  }

  if (session.role === "PMD") {
    const ownership = await db.query(
      `SELECT 1
       FROM requests
       WHERE id = $1
         AND pmd_owner = $2`,
      [
        requestId,
        session.name,
      ],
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

  revalidatePath(
    `/requests/${requestId}`,
  );

  redirect(
    `/requests/${requestId}?commented=1`,
  );
}
