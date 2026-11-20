import Link from "next/link";
import { deleteManagerRequestAction } from "@/actions/manager-request-actions";
import { RemoveManagerRequestButton } from "@/components/remove-manager-request-button";
import { formatDate, isOverdue } from "@/lib/format";
import type {
  RequestRecord,
  Role,
} from "@/lib/types";
import {
  IssueBadge,
  SlcBadge,
  StatusBadge,
} from "./status-badge";

export function RequestTable({
  requests,
  role,
  allowManagerRemove = false,
}: {
  requests: RequestRecord[];
  role: Role;
  allowManagerRemove?: boolean;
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
              allowManagerRemove;

            const removeAction =
              deleteManagerRequestAction.bind(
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

                  <div className="slc-cell">
                    <SlcBadge slc={request.slc_type} />
                  </div>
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
                      <form action={removeAction}>
                        <RemoveManagerRequestButton />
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
