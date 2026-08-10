import type { ReactNode } from "react";
import type { SessionData } from "@/lib/types";
import { Sidebar } from "./sidebar";

export function AppShell({ session, active, children }: { session: SessionData; active?: string; children: ReactNode }) {
  return (
    <div className="app-shell">
      <Sidebar session={session} active={active} />
      <main className="main-content">{children}</main>
    </div>
  );
}
