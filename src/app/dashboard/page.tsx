import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { RequestTable } from "@/components/request-table";
import { requireSession } from "@/lib/auth";
import {
  getDashboardCounts,
  getRequests,
} from "@/lib/requests";

export default async function DashboardPage() {
  const session = await requireSession();

  const [counts, recent] = await Promise.all([
    getDashboardCounts(session),
    getRequests(session, { limit: 8 }),
  ]);

  return (
    <AppShell
      session={session}
      active="/dashboard"
    >
      <div className="page-header">
        <div>
          <p className="eyebrow">
            {session.role} Department
          </p>

          <h1>Dashboard</h1>

          <p>
            Welcome back, {session.name}. Here is the
            current document workload.
          </p>
        </div>

        {session.role === "PMD" ? (
          <Link
            className="primary-button link-button"
            href="/submit"
          >
            + Submit Request
          </Link>
        ) : (
          <Link
            className="primary-button link-button"
            href="/my-work"
          >
            Open My Work
          </Link>
        )}
      </div>

      <section className="stats-grid">
        <article className="stat-card blue">
          <span>Received</span>
          <strong>{counts.received}</strong>
          <small>New documents</small>
        </article>

        <article className="stat-card amber">
          <span>Formatting</span>
          <strong>{counts.formatting}</strong>
          <small>In progress</small>
        </article>

        <article className="stat-card purple">
          <span>QA / Review</span>
          <strong>{counts.qa_review}</strong>
          <small>Ready to check</small>
        </article>

        <article className="stat-card orange">
          <span>Due Today</span>
          <strong>{counts.due_today}</strong>
          <small>Needs attention</small>
        </article>

        <article className="stat-card red">
          <span>Overdue</span>
          <strong>{counts.overdue}</strong>
          <small>Past expected date</small>
        </article>

        <article className="stat-card green">
          <span>Completed</span>
          <strong>{counts.completed}</strong>
          <small>Total completed</small>
        </article>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Recent Requests</h2>

            <p>
              {session.role === "PMD"
                ? "Your latest submissions and progress."
                : "Latest PMD documents received by CDD."}
            </p>
          </div>

          <Link
            className="text-link"
            href="/requests"
          >
            View all
          </Link>
        </div>

        <RequestTable
          requests={recent}
          role={session.role}
        />
      </section>
    </AppShell>
  );
}
