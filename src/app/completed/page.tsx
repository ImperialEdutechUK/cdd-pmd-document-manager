import { AppShell } from "@/components/app-shell";
import { RequestTable } from "@/components/request-table";
import { requireSession } from "@/lib/auth";
import { getRequests } from "@/lib/requests";

export default async function CompletedPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const session = await requireSession();
  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search : "";
  const requests = await getRequests(session, { completedOnly: true, search, limit: 200 });

  return (
    <AppShell session={session} active="/completed">
      <div className="page-header compact">
        <div>
          <p className="eyebrow">Completed archive</p>
          <h1>Completed Documents</h1>
          <p>Find completed formatting requests and open the final document link.</p>
        </div>
      </div>
      <section className="panel">
        <form className="filter-bar" action="/completed">
          <input name="search" defaultValue={search} placeholder="Search completed documents..." />
          <button className="secondary-button" type="submit">Search</button>
          <a className="text-link" href="/completed">Clear</a>
        </form>
        <RequestTable requests={requests} role={session.role} />
      </section>
    </AppShell>
  );
}
