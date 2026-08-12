"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";
import { deleteCddRequestAction } from "@/actions/request-actions";
import { formatDate, isOverdue } from "@/lib/format";
import type { RequestRecord, Role } from "@/lib/types";
import { IssueBadge, StatusBadge } from "./status-badge";

function RemoveRequestButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      style={{
        border: "1px solid #dc2626",
        background: "#ffffff",
        color: "#b91c1c",
        borderRadius: "7px",
        padding: "7px 12px",
        fontSize: "13px",
        fontWeight: 600,
        cursor: pending ? "not-allowed" : "pointer",
        opacity: pending ? 0.6 : 1,
        whiteSpace: "nowrap",
      }}
    >
      {pending ? "Removing..." : "Remove Request"}
    </button>
  );
}

export function RequestTable({
  requests,
  role,
}: {
  requests: RequestRecord[];
  role: Role;
}) {
  if (requests.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">✓</div>
        <h3>No requests found</h3>
        <p>
          There is nothing to show for the selected view.
        </p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="request-table">
        <thead>
          <tr>
            <th>Document / Unit</th>

            <th>Expected Date</th>

            <th>
              {role === "CDD"
                ? "PMD Owner"
                : "CDD Assignee"}
            </th>

            <th>Status</th>

            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {requests.map((request) => {
            const overdue = isOverdue(
              request.expected_date,
              request.status,
            );

            const canRemove =
              role === "CDD" &&
              request.status === "RECEIVED" &&
              !request.assigned_to;

            const removeAction =
              deleteCddRequestAction.bind(
                null,
                request.id,
              );

            return (
              <tr key={request.id}>
                <td>
                  <strong>
                    {request.qualification}
                  </strong>

                  <span>
                    {request.unit_title}

                    {request.priority === "URGENT"
                      ? " • Urgent"
                      : ""}
                  </span>
                </td>

                <td>
                  <span
                    className={
                      overdue
                        ? "overdue-text"
                        : ""
                    }
                  >
                    {formatDate(
                      request.expected_date,
                    )}
                  </span>

                  {overdue ? (
                    <small>Overdue</small>
                  ) : null}
                </td>

                <td>
                  {role === "CDD"
                    ? request.pmd_owner
                    : request.assigned_to ||
                      "Not assigned"}
                </td>

                <td>
                  <div className="badge-stack">
                    <StatusBadge
                      status={request.status}
                    />

                    <IssueBadge
                      issue={request.issue_flag}
                    />
                  </div>
                </td>

                <td>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    <Link
                      className="small-button"
                      href={`/requests/${request.id}`}
                    >
                      Open
                    </Link>

                    {canRemove ? (
                      <form
                        action={removeAction}
                        onSubmit={(event) => {
                          const confirmed =
                            window.confirm(
                              "Are you sure you want to permanently remove this request?\n\nUse this only for requests added by mistake, test requests, or duplicates. This action cannot be undone.",
                            );

                          if (!confirmed) {
                            event.preventDefault();
                          }
                        }}
                      >
                        <RemoveRequestButton />
                      </form>
                    ) : null}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
