import { redirect } from "next/navigation";
import { loginAction } from "@/actions/auth-actions";
import { getSession } from "@/lib/auth";
import { getTeamMembers } from "@/lib/team";

const messages: Record<string, string> = {
  missing: "Enter your name and department password.",
  invalid: "The department password is incorrect.",
  name: "Your name is not on the configured team list. Please contact the CDD administrator.",
  setup: "This department password has not been configured yet.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const existing = await getSession();
  if (existing) redirect("/dashboard");

  const params = await searchParams;
  const errorCode = typeof params.error === "string" ? params.error : "";
  const pmdMembers = getTeamMembers("PMD");
  const cddMembers = getTeamMembers("CDD");

  return (
    <main className="login-page">
      <section className="login-intro">
        <div className="login-logo">PC</div>
        <p className="eyebrow">Internal workflow tool</p>
        <h1>PMD - CDD<br />Document Manager</h1>
        <p className="login-lead">A simple way to submit, assign, format and complete course documents without searching through Teams messages.</p>
        <div className="login-points">
          <span>✓ One shared work queue</span>
          <span>✓ Clear expected dates</span>
          <span>✓ OneDrive / SharePoint links</span>
          <span>✓ Simple progress tracking</span>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-panel-inner">
          <p className="eyebrow">Choose your department</p>
          <h2>Sign in to continue</h2>
          <p className="muted">Use your department password. Your name is recorded on submissions and updates.</p>

          {errorCode ? <div className="alert error">{messages[errorCode] || "Unable to sign in."}</div> : null}

          <div className="department-login-grid">
            <form action={loginAction} className="department-card pmd-card">
              <input type="hidden" name="role" value="PMD" />
              <div className="department-icon">P</div>
              <div>
                <h3>PMD Department</h3>
                <p>Submit documents and track progress.</p>
              </div>
              <label>
                Your name
                <input name="name" list="pmd-team" placeholder="Enter or select your name" autoComplete="name" required />
                <datalist id="pmd-team">
                  {pmdMembers.map((name) => <option key={name} value={name} />)}
                </datalist>
              </label>
              <label>
                Department password
                <input name="password" type="password" autoComplete="current-password" placeholder="Enter PMD password" required />
              </label>
              <button className="primary-button" type="submit">Sign in as PMD</button>
            </form>

            <form action={loginAction} className="department-card cdd-card">
              <input type="hidden" name="role" value="CDD" />
              <div className="department-icon">C</div>
              <div>
                <h3>CDD Department</h3>
                <p>Manage, format and complete documents.</p>
              </div>
              <label>
                Your name
                <input name="name" list="cdd-team" placeholder="Enter or select your name" autoComplete="name" required />
                <datalist id="cdd-team">
                  {cddMembers.map((name) => <option key={name} value={name} />)}
                </datalist>
              </label>
              <label>
                Department password
                <input name="password" type="password" autoComplete="current-password" placeholder="Enter CDD password" required />
              </label>
              <button className="primary-button green" type="submit">Sign in as CDD</button>
            </form>
          </div>

          <p className="security-note">Passwords are stored as secure hashes in Vercel environment variables, not in the application code.</p>
        </div>
      </section>
    </main>
  );
}
