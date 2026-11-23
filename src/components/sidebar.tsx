import Link from "next/link";
import { logoutAction } from "@/actions/auth-actions";
import type { SessionData } from "@/lib/types";

type Props = {
  session: SessionData;
  active?: string;
};

const pmdItems = [
  ["/dashboard", "Dashboard"],
  ["/requests", "My Requests"],
  ["/submit", "Submit Request"],
  ["/completed", "Completed"],
] as const;

const cddItems = [
  ["/dashboard", "Dashboard"],
  ["/my-work", "My Work"],
  ["/requests", "All Requests"],
  ["/completed", "Completed"],
] as const;

export function Sidebar({ session, active }: Props) {
  const items = session.role === "PMD" ? pmdItems : cddItems;

  return (
    <aside className="sidebar">
      <div className="brand-block">
        <div className="brand-mark">PC</div>
        <div>
          <strong>PMD - CDD</strong>
          <span>Document Manager</span>
        </div>
      </div>

      <nav className="side-nav" aria-label="Main navigation">
        {items.map(([href, label]) => (
          <Link key={href} className={active === href ? "active" : ""} href={href}>
            <span className="nav-dot" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <span className="user-avatar">{session.name.slice(0, 1).toUpperCase()}</span>
          <div>
            <strong>{session.name}</strong>
            <span>{session.role} Department</span>
          </div>
        </div>
        <form action={logoutAction}>
          <button className="logout-button" type="submit">Log out</button>
        </form>
      </div>
    </aside>
  );
}
