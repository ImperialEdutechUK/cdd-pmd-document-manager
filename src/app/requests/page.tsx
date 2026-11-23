import { AppShell } from "@/components/app-shell";
import { RequestTable } from "@/components/request-table";
import { requireSession } from "@/lib/auth";
import { isCddManager } from "@/lib/cdd-managers";
import { getRequests } from "@/lib/requests";

export default async function RequestsPage({
  searchParams,
}: {
  searchParams: Promise<
    Record<string, string | string[] | undefined>
  >;
}) {
  const session = await requireSession();
  const params = await searchParams;

  const status =
    typeof params.status === "string"
      ? params.status
      : "";

  const search =
    typeof params.search === "string"
      ? params.search
      : "";

  const requests = await getRequests(
    session,
    {
      status,
      search,
      limit: 200,
    },
  );

  const canRemoveRequests =
    session.role === "CDD" &&
    isCddManager(session.name);

  return (
    <AppShell
      session={session}
      active="/requests"
    >
      <div className="page-header compact">
        <div>
          <p className="eyebrow">
            {session.role === "PMD"
              ? "PMD tracking"
              : "CDD work queue"}
          </p>

          <h1>
            {session.role === "PMD"
              ? "My Requests"
              : "All Requests"}
          </h1>

          <p>
            {session.role === "PMD"
              ? "Track every document you have submitted to CDD."
              : "Search, filter and open every formatting request."}
          </p>
        </div>
      </div>

      {params.removed === "1" ? (
        <div className="alert success">
          Request removed successfully.
        </div>
      ) : null}

      {params.error === "not-authorized" ? (
        <div className="alert error">
          You do not have permission to remove requests.
        </div>
      ) : null}

      {params.error === "not-found" ? (
        <div className="alert error">
          The request could not be found.
        </div>
      ) : null}

      <section className="panel">
        <form
          className="filter-bar"
          action="/requests"
        >
          <input
            name="search"
            defaultValue={search}
            placeholder="Search qualification, unit or person..."
          />

          <select
            name="status"
            defaultValue={status}
          >
            <option value="">
              All statuses
            </option>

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

          <button
            className="secondary-button"
            type="submit"
          >
            Apply
          </button>

          <a
            className="text-link"
            href="/requests"
          >
            Clear
          </a>
        </form>

        <RequestTable
          requests={requests}
          role={session.role}
          allowManagerRemove={
            canRemoveRequests
          }
        />
      </section>
    </AppShell>
  );
}
