import { AppShell } from "@/components/app-shell";
import { RequestTable } from "@/components/request-table";
import { requireSession } from "@/lib/auth";
import { getRequests } from "@/lib/requests";

export default async function MyWorkPage() {
  const session = await requireSession(["CDD"]);
  const requests = await getRequests(session, { assignedTo: session.name, openOnly: true, limit: 200 });

  return (
    <AppShell session={session} active="/my-work">
      <div className="page-header compact">
        <div>
          <p className="eyebrow">CDD personal queue</p>
          <h1>My Work</h1>
          <p>Documents currently assigned to {session.name}.</p>
        </div>
      </div>
      <section className="panel">
        <RequestTable requests={requests} role="CDD" />
      </section>
    </AppShell>
  );
}
