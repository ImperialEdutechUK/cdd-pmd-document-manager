import Link from "next/link";
import { notFound } from "next/navigation";
import {
  addCommentAction,
  deleteDuplicateRequestAction,
  updateRequestAction,
} from "@/actions/request-actions";
import { AppShell } from "@/components/app-shell";
import { RemoveDuplicateButton } from "@/components/remove-duplicate-button";
import {
  IssueBadge,
  SlcBadge,
  StatusBadge,
} from "@/components/status-badge";
import { requireSession } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { slcLabel } from "@/lib/slc";
import {
  getActivity,
  getComments,
  getRequestById,
} from "@/lib/requests";
import { getTeamMembers } from "@/lib/team";

export default async function RequestDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<
    Record<string, string | string[] | undefined>
  >;
}) {
  const session = await requireSession();

  const { id } = await params;
  const query = await searchParams;

  const request = await getRequestById(id, session);

  if (!request) {
    return notFound();
  }

  const [comments, activity] = await Promise.all([
    getComments(id),
    getActivity(id),
  ]);

  const cddMembers = getTeamMembers("CDD");

  const updateAction = updateRequestAction.bind(null, id);
  const commentAction = addCommentAction.bind(null, id);
  const deleteAction =
    deleteDuplicateRequestAction.bind(null, id);

  const canRemoveDuplicate =
    session.role === "PMD" &&
    request.pmd_owner === session.name &&
    request.status === "RECEIVED" &&
    !request.assigned_to;

  return (
    <AppShell session={session}>
      <div className="page-header compact detail-header">
        <div>
          <Link className="back-link" href="/requests">
            ← Back to requests
          </Link>

          <p className="eyebrow">Request details</p>

          <h1>{request.qualification}</h1>

          <p className="unit-title">
            {request.unit_number
              ? `Unit ${request.unit_number} - ${request.unit_title}`
              : request.unit_title}
          </p>
        </div>

        <div className="badge-stack horizontal">
          <SlcBadge slc={request.slc_type} />
          <StatusBadge status={request.status} />
          <IssueBadge issue={request.issue_flag} />
        </div>
      </div>

      {query.created === "1" ? (
        <div className="alert success">
          Request submitted successfully. CDD can now see it
          in the work queue.
        </div>
      ) : null}

      {query.saved === "1" ? (
        <div className="alert success">
          {request.status === "COMPLETED" ? (
            <>
              Request saved as Completed. You can find it in{" "}
              <Link href="/completed">Completed Documents</Link>.
            </>
          ) : (
            "Changes saved successfully."
          )}
        </div>
      ) : null}

      {query.commented === "1" ? (
        <div className="alert success">
          Comment added.
        </div>
      ) : null}

      {query.error === "save-failed" ? (
        <div className="alert error">
          Could not save this request. Please ask your administrator to
          check the database connection and apply the database upgrade
          in database/upgrade-existing-db.sql.
        </div>
      ) : null}

      {query.error === "formatted-link" ? (
        <div className="alert error">
          Use a valid HTTPS link for the formatted document.
        </div>
      ) : null}

      {query.error === "course-link" ? (
        <div className="alert error">
          Use a valid HTTPS link for the course page.
        </div>
      ) : null}

      {query.error === "assignee" ? (
        <div className="alert error">
          The assignee is not on the configured CDD team
          list.
        </div>
      ) : null}

      {query.error === "comment" ? (
        <div className="alert error">
          Enter a comment before sending.
        </div>
      ) : null}

      {query.error === "cannot-delete" ? (
        <div className="alert error">
          This request can no longer be removed because CDD
          has already assigned or started the work.
        </div>
      ) : null}

      <div className="detail-grid">
        <section className="panel detail-panel">
          <div className="panel-heading">
            <div>
              <h2>Request Information</h2>
              <p>
                Request details and supporting links.
              </p>
            </div>
          </div>

          <dl className="info-grid">
            <div>
              <dt>PMD Owner</dt>
              <dd>{request.pmd_owner}</dd>
            </div>

            <div>
              <dt>Submitted</dt>
              <dd>{formatDate(request.created_at)}</dd>
            </div>

            <div>
              <dt>Expected Date</dt>
              <dd>{formatDate(request.expected_date)}</dd>
            </div>

            <div>
              <dt>Priority</dt>
              <dd>
                {request.priority === "URGENT"
                  ? "Urgent"
                  : "Normal"}
              </dd>
            </div>

            <div>
              <dt>SLC</dt>
              <dd>{slcLabel(request.slc_type)}</dd>
            </div>

            {request.unit_number ? (
              <div>
                <dt>Unit Number</dt>
                <dd>{request.unit_number}</dd>
              </div>
            ) : null}

            <div>
              <dt>Unit Title</dt>
              <dd>{request.unit_title}</dd>
            </div>

            <div className="full">
              <dt>Course Link</dt>

              <dd>
                {request.course_link ? (
                  <a
                    className="small-button"
                    href={request.course_link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open course page ↗
                  </a>
                ) : (
                  <span
                    style={{
                      color: "#6b7280",
                      fontSize: "14px",
                    }}
                  >
                    No course link provided (optional).
                  </span>
                )}
              </dd>
            </div>

            <div className="full">
              <dt>Source Document</dt>

              <dd>
                <a
                  className="small-button"
                  href={request.source_link}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open source document ↗
                </a>
              </dd>
            </div>

            {request.special_notes ? (
              <div className="full">
                <dt>Special Notes</dt>

                <dd
                  style={{
                    whiteSpace: "pre-wrap",
                    lineHeight: 1.6,
                  }}
                >
                  {request.special_notes}
                </dd>
              </div>
            ) : null}

            {request.formatted_link ? (
              <div className="full">
                <dt>Formatted Document</dt>

                <dd>
                  <a
                    className="small-button success-outline"
                    href={request.formatted_link}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open formatted document ↗
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>

          {canRemoveDuplicate ? (
            <div
              style={{
                marginTop: "24px",
                paddingTop: "20px",
                borderTop: "1px solid #e5e7eb",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "20px",
                flexWrap: "wrap",
              }}
            >
              <div>
                <strong
                  style={{
                    display: "block",
                    marginBottom: "4px",
                  }}
                >
                  Submitted this by mistake?
                </strong>

                <span
                  style={{
                    color: "#6b7280",
                    fontSize: "13px",
                  }}
                >
                  You can remove it while CDD has not started
                  working on the request.
                </span>
              </div>

              <form action={deleteAction}>
                <RemoveDuplicateButton />
              </form>
            </div>
          ) : null}
        </section>

        {session.role === "CDD" ? (
          <section className="form-panel detail-panel">
            <div className="panel-heading">
              <div>
                <h2>CDD Update</h2>

                <p>
                  Assign the document and update its
                  progress.
                </p>
              </div>
            </div>

            <form
              action={updateAction}
              className="stack-form"
            >
              <label>
                Assigned to

                <input
                  name="assigned_to"
                  list="cdd-assignees"
                  defaultValue={
                    request.assigned_to || ""
                  }
                  placeholder="Select or enter CDD staff name"
                />

                <datalist id="cdd-assignees">
                  {cddMembers.map((name) => (
                    <option
                      value={name}
                      key={name}
                    />
                  ))}
                </datalist>
              </label>

              <label>
                Course Link{" "}
                <span style={{ fontWeight: 400 }}>(optional)</span>

                <input
                  name="course_link"
                  type="url"
                  defaultValue={
                    request.course_link || ""
                  }
                  placeholder="https://southlondoncollege.org/course/..."
                />

                <small>
                  Optional. You can save or mark the request
                  Completed without this link. If provided, it
                  will be included in the Additional Material Tracker.
                </small>
              </label>

              <div className="two-column-fields">
                <label>
                  Status

                  <select
                    name="status"
                    defaultValue={request.status}
                  >
                    <option value="RECEIVED">
                      Received
                    </option>

                    <option value="FORMATTING">
                      Formatting
                    </option>

                    <option value="QA_REVIEW">
                      QA / Review
                    </option>

                    <option value="COMPLETED">
                      Completed
                    </option>
                  </select>
                </label>

                <label>
                  Issue flag

                  <select
                    name="issue_flag"
                    defaultValue={request.issue_flag}
                  >
                    <option value="NONE">
                      No issue
                    </option>

                    <option value="BLOCKED">
                      Blocked
                    </option>

                    <option value="RETURNED_TO_PMD">
                      Returned to PMD
                    </option>
                  </select>
                </label>
              </div>

              <label>
                Formatted OneDrive / SharePoint link{" "}
                <span style={{ fontWeight: 400 }}>
                  (optional)
                </span>

                <input
                  name="formatted_link"
                  type="url"
                  defaultValue={
                    request.formatted_link || ""
                  }
                  placeholder="https://..."
                />

                <small>
                  Optional. CDD can mark the request
                  Completed without adding this link.
                </small>
              </label>

              <label>
                CDD internal notes

                <textarea
                  name="internal_notes"
                  rows={5}
                  defaultValue={
                    request.internal_notes || ""
                  }
                  placeholder="Optional notes for CDD only..."
                />
              </label>

              <div className="form-actions">
                <button
                  className="primary-button"
                  type="submit"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </section>
        ) : (
          <section className="panel detail-panel progress-card">
            <div className="panel-heading">
              <div>
                <h2>Progress</h2>
                <p>
                  Current CDD processing status.
                </p>
              </div>
            </div>

            <div className="progress-steps">
              {[
                ["RECEIVED", "Received"],
                ["FORMATTING", "Formatting"],
                ["QA_REVIEW", "QA / Review"],
                ["COMPLETED", "Completed"],
              ].map(([value, label], index, all) => {
                const order = all.findIndex(
                  ([key]) => key === request.status,
                );

                const active = index <= order;

                return (
                  <div
                    className={
                      active
                        ? "progress-step active"
                        : "progress-step"
                    }
                    key={value}
                  >
                    <span>
                      {active ? "✓" : index + 1}
                    </span>

                    <strong>{label}</strong>
                  </div>
                );
              })}
            </div>

            <p className="assigned-note">
              CDD assignee:{" "}
              <strong>
                {request.assigned_to ||
                  "Not assigned yet"}
              </strong>
            </p>
          </section>
        )}
      </div>

      <div className="detail-grid lower-grid">
        <section className="panel detail-panel">
          <div className="panel-heading">
            <div>
              <h2>Shared Comments</h2>

              <p>
                PMD and CDD can use this area for short
                updates or questions.
              </p>
            </div>
          </div>

          <div className="comments-list">
            {comments.length === 0 ? (
              <p className="muted">
                No comments yet.
              </p>
            ) : (
              comments.map((comment) => (
                <article
                  className="comment"
                  key={comment.id}
                >
                  <div>
                    <strong>
                      {comment.author_name}
                    </strong>

                    <span>
                      {comment.author_role} •{" "}
                      {formatDate(
                        comment.created_at,
                      )}
                    </span>
                  </div>

                  <p>{comment.content}</p>
                </article>
              ))
            )}
          </div>

          <form
            action={commentAction}
            className="comment-form"
          >
            <textarea
              name="comment"
              rows={3}
              placeholder="Write a short shared comment..."
            />

            <button
              className="secondary-button"
              type="submit"
            >
              Add Comment
            </button>
          </form>
        </section>

        <section className="panel detail-panel">
          <div className="panel-heading">
            <div>
              <h2>Activity History</h2>

              <p>
                A simple record of important changes.
              </p>
            </div>
          </div>

          <div className="activity-list">
            {activity.map((item) => (
              <article
                className="activity-item"
                key={item.id}
              >
                <span className="activity-dot" />

                <div>
                  <strong>
                    {item.actor_name}
                  </strong>

                  <p>
                    {item.details || item.action}
                  </p>

                  <small>
                    {item.actor_role} •{" "}
                    {formatDate(item.created_at)}
                  </small>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
