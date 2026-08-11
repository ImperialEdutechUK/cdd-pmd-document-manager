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

function ShieldDocumentIcon() {
  return (
    <svg viewBox="0 0 64 72" aria-hidden="true" className="pro-brand-icon-svg">
      <defs>
        <linearGradient id="shieldGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#083d78" />
          <stop offset="1" stopColor="#0b72b9" />
        </linearGradient>
      </defs>
      <path d="M32 2 58 12v19c0 19-10.7 31.6-26 39C16.7 62.6 6 50 6 31V12L32 2Z" fill="url(#shieldGradient)" />
      <path d="M20 18h18l8 8v24H20V18Z" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M38 18v9h8M25 33h16M25 39h16M25 45h11" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

function TeamIcon({ tone }: { tone: "blue" | "green" }) {
  const stroke = tone === "blue" ? "#4e90df" : "#4eb0a9";
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="pro-team-icon">
      <circle cx="19" cy="17" r="6" fill={stroke} />
      <circle cx="31" cy="18" r="5" fill={stroke} opacity="0.82" />
      <path d="M8 35c0-6 4.7-10 11-10s11 4 11 10" fill={stroke} />
      <path d="M25 35c.2-4.9 3.9-8.2 9-8.2 5.3 0 8.5 3.4 8.5 8.2" fill={stroke} opacity="0.82" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4.8 20c.5-4.4 3.1-7 7.2-7s6.7 2.6 7.2 7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5.2" y="10" width="13.6" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8.3 10V7.7A3.7 3.7 0 0 1 12 4a3.7 3.7 0 0 1 3.7 3.7V10" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6.5 12.5 3.5 3.5 7.7-8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 25V8m0 0-6 6m6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 24v8h22v-8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="17" cy="17" r="9" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="m24 24 8 8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function DocumentIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M11 5h13l6 6v24H11V5Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M24 5v7h6M15 18h11M15 23h11M15 28h8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CompleteIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="m13 20 4.5 4.5L27.8 14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WorkflowArrow() {
  return (
    <div className="pro-flow-arrow" aria-hidden="true">
      <span />
      <i />
    </div>
  );
}

function WorkstationIllustration() {
  return (
    <svg className="pro-workstation" viewBox="0 0 760 330" role="img" aria-label="Document workflow illustration">
      <defs>
        <linearGradient id="screenFrame" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#0b3565" />
          <stop offset="1" stopColor="#041b37" />
        </linearGradient>
        <linearGradient id="screenBlue" x1="0" x2="1">
          <stop offset="0" stopColor="#f8fbff" />
          <stop offset="1" stopColor="#eef6ff" />
        </linearGradient>
        <linearGradient id="binder" x1="0" x2="1">
          <stop offset="0" stopColor="#123b68" />
          <stop offset="1" stopColor="#082948" />
        </linearGradient>
        <filter id="softShadow" x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#163d68" floodOpacity="0.18" />
        </filter>
      </defs>

      <ellipse cx="390" cy="286" rx="330" ry="24" fill="#cfdceb" opacity="0.6" />

      <g filter="url(#softShadow)">
        <g transform="translate(42 104)">
          <rect x="0" y="12" width="58" height="155" rx="4" fill="url(#binder)" />
          <rect x="58" y="4" width="57" height="163" rx="4" fill="#123a65" />
          <rect x="115" y="20" width="49" height="147" rx="4" fill="#1b4a76" />
          <rect x="15" y="39" width="28" height="69" rx="2" fill="#eff5fb" />
          <rect x="73" y="31" width="27" height="76" rx="2" fill="#eff5fb" />
          <rect x="126" y="45" width="26" height="61" rx="2" fill="#eff5fb" />
          <text x="29" y="81" textAnchor="middle" transform="rotate(-90 29 81)" fill="#17324e" fontSize="13" fontWeight="700">PMD</text>
          <text x="86" y="80" textAnchor="middle" transform="rotate(-90 86 80)" fill="#17324e" fontSize="13" fontWeight="700">CDD</text>
          <text x="139" y="76" textAnchor="middle" transform="rotate(-90 139 76)" fill="#17324e" fontSize="10" fontWeight="700">RECORDS</text>
          <circle cx="29" cy="139" r="9" fill="none" stroke="#b9cadc" strokeWidth="2" />
          <circle cx="86" cy="139" r="9" fill="none" stroke="#b9cadc" strokeWidth="2" />
          <circle cx="139" cy="139" r="8" fill="none" stroke="#c8d6e4" strokeWidth="2" />
        </g>

        <g transform="translate(215 24)">
          <rect x="0" y="0" width="338" height="218" rx="14" fill="url(#screenFrame)" />
          <rect x="12" y="13" width="314" height="188" rx="8" fill="url(#screenBlue)" />
          <rect x="13" y="13" width="56" height="188" rx="7" fill="#0d3158" />
          <circle cx="40" cy="34" r="11" fill="#dcecff" />
          <path d="M35 31h10v8H35z" fill="#1767a8" opacity="0.8" />
          <rect x="24" y="59" width="34" height="5" rx="2.5" fill="#8eb2d3" opacity="0.7" />
          <rect x="24" y="77" width="28" height="5" rx="2.5" fill="#6f9ac0" opacity="0.6" />
          <rect x="24" y="95" width="31" height="5" rx="2.5" fill="#6f9ac0" opacity="0.6" />
          <rect x="24" y="113" width="26" height="5" rx="2.5" fill="#6f9ac0" opacity="0.6" />
          <rect x="24" y="131" width="32" height="5" rx="2.5" fill="#6f9ac0" opacity="0.6" />

          <text x="85" y="43" fill="#163b61" fontSize="13" fontWeight="700">Document Overview</text>
          <g transform="translate(82 59)">
            <rect width="68" height="45" rx="6" fill="#ffffff" stroke="#dce8f4" />
            <rect x="78" width="68" height="45" rx="6" fill="#ffffff" stroke="#dce8f4" />
            <rect x="156" width="68" height="45" rx="6" fill="#ffffff" stroke="#dce8f4" />
            <text x="12" y="16" fill="#7b8fa5" fontSize="7">Total</text>
            <text x="12" y="34" fill="#0f3f75" fontSize="16" fontWeight="700">128</text>
            <text x="90" y="16" fill="#7b8fa5" fontSize="7">In Progress</text>
            <text x="90" y="34" fill="#0f3f75" fontSize="16" fontWeight="700">42</text>
            <text x="168" y="16" fill="#7b8fa5" fontSize="7">Completed</text>
            <text x="168" y="34" fill="#158667" fontSize="16" fontWeight="700">86</text>
          </g>
          <text x="83" y="126" fill="#183f66" fontSize="8" fontWeight="700">Recent Documents</text>
          {[0, 1, 2, 3].map((row) => (
            <g key={row} transform={`translate(83 ${138 + row * 14})`}>
              <circle cx="4" cy="3" r="2.5" fill="#4f92d8" />
              <rect x="11" y="0" width={60 + row * 7} height="5" rx="2.5" fill="#b8cce0" />
              <rect x="153" y="0" width="45" height="5" rx="2.5" fill={row === 2 ? "#9fd8c6" : "#ccdae8"} />
            </g>
          ))}
          <circle cx="169" cy="213" r="3.2" fill="#203d5b" />
        </g>

        <path d="M194 246h387l54 34c7 5 4 14-6 15H237c-9 0-14-2-18-8l-31-28c-7-6-3-13 6-13Z" fill="#c3cfdb" />
        <path d="M210 253h358l33 23H239Z" fill="#e9eef3" />
        <path d="M337 262h130l13 12H325Z" fill="#b4c2cf" opacity="0.8" />

        <g transform="translate(565 112)">
          <path d="M0 0h102l14 12H14Z" fill="#eef2f7" />
          <path d="M4 14h110l10 9H12Z" fill="#e0e7ee" />
          <path d="M8 27h112l10 9H18Z" fill="#f6f8fb" />
          <path d="M13 40h108l10 9H22Z" fill="#dde5ed" />
          <path d="M18 53h104l10 9H27Z" fill="#f4f7fa" />
          <path d="M24 66h96l10 9H34Z" fill="#dde6ee" />
        </g>

        <g transform="translate(620 184)">
          <rect width="55" height="55" rx="13" fill="#43aaa3" />
          <path d="m14 29 9 9 18-22" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

function SecurityShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5 20 5.6v5.8c0 5.3-2.9 8.7-8 11.1-5.1-2.4-8-5.8-8-11.1V5.6l8-3.1Z" fill="none" stroke="currentColor" strokeWidth="1.7" />
      <path d="m8.2 12.1 2.4 2.4 5.2-5.3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 21V8l6-3v16M10 21V3l10 4v14M2 21h20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 11h1M7 14h1M7 17h1M14 9h1M17 10h1M14 13h1M17 14h1M14 17h1M17 18h1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const existing = await getSession();
  if (existing) redirect("/dashboard");

  const params = await searchParams;
  const errorCode = typeof params.error === "string" ? params.error : "";
  const roleParam = typeof params.role === "string" ? params.role.toUpperCase() : "";
  const selectedRole: "PMD" | "CDD" = roleParam === "CDD" ? "CDD" : "PMD";
  const pmdMembers = getTeamMembers("PMD");
  const cddMembers = getTeamMembers("CDD");
  const activeMembers = selectedRole === "PMD" ? pmdMembers : cddMembers;

  return (
    <main className="pro-page">
      <div className="pro-main">
        <section className="pro-hero" aria-label="PMD CDD Document Manager overview">
          <div className="pro-hero-orb pro-hero-orb-one" />
          <div className="pro-hero-orb pro-hero-orb-two" />

          <div className="pro-brand-row">
            <div className="pro-brand-icon"><ShieldDocumentIcon /></div>
            <div className="pro-brand-copy">
              <strong>PMD - CDD</strong>
              <span>DOCUMENT MANAGER</span>
            </div>
          </div>

          <div className="pro-hero-copy">
            <h1>Streamline. Organise. Complete.</h1>
            <p>
              A unified document management system for PMD and CDD teams
              to submit, track, format, and complete documents with confidence.
            </p>
          </div>

          <div className="pro-illustration-wrap">
            <WorkstationIllustration />
          </div>

          <div className="pro-workflow">
            <div className="pro-workflow-title">
              <span />
              <strong>How it works</strong>
              <span />
            </div>

            <div className="pro-workflow-steps">
              <div className="pro-workflow-step">
                <b>1</b>
                <div className="pro-workflow-icon"><UploadIcon /></div>
                <strong>Submit</strong>
                <p>Submit document requests securely.</p>
              </div>
              <WorkflowArrow />
              <div className="pro-workflow-step">
                <b>2</b>
                <div className="pro-workflow-icon"><SearchIcon /></div>
                <strong>Track</strong>
                <p>Monitor status and progress.</p>
              </div>
              <WorkflowArrow />
              <div className="pro-workflow-step">
                <b>3</b>
                <div className="pro-workflow-icon"><DocumentIcon /></div>
                <strong>Format</strong>
                <p>CDD manages formatting and QA.</p>
              </div>
              <WorkflowArrow />
              <div className="pro-workflow-step">
                <b>4</b>
                <div className="pro-workflow-icon"><CompleteIcon /></div>
                <strong>Complete</strong>
                <p>Finish and record completion.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="pro-login-side" aria-label="Sign in">
          <div className="pro-login-card">
            <div className="pro-login-heading">
              <h2>PMD - CDD Document Manager</h2>
              <p>Secure internal access for PMD and CDD teams</p>
            </div>

            <div className="pro-divider" aria-hidden="true">
              <span />
              <div><SecurityShieldIcon /></div>
              <span />
            </div>

            {errorCode ? (
              <div className="pro-error" role="alert">
                {messages[errorCode] || "Unable to sign in."}
              </div>
            ) : null}

            <div className="pro-field-title">Select your department</div>

            <div className="pro-department-grid">
              <a
                href="/login?role=PMD"
                className={`pro-department-card pro-department-pmd ${selectedRole === "PMD" ? "is-selected" : ""}`}
                aria-current={selectedRole === "PMD" ? "true" : undefined}
              >
                <span className="pro-radio-mark">{selectedRole === "PMD" ? <CheckIcon /> : null}</span>
                <TeamIcon tone="blue" />
                <strong>PMD Department</strong>
              </a>

              <a
                href="/login?role=CDD"
                className={`pro-department-card pro-department-cdd ${selectedRole === "CDD" ? "is-selected" : ""}`}
                aria-current={selectedRole === "CDD" ? "true" : undefined}
              >
                <span className="pro-radio-mark">{selectedRole === "CDD" ? <CheckIcon /> : null}</span>
                <TeamIcon tone="green" />
                <strong>CDD Department</strong>
              </a>
            </div>

            <form action={loginAction} className="pro-form">
              <input type="hidden" name="role" value={selectedRole} />

              <label className="pro-form-field">
                <span>Your name</span>
                <div className="pro-input-shell">
                  <i><UserIcon /></i>
                  <input
                    name="name"
                    list="login-team-members"
                    placeholder="Enter or select your name"
                    autoComplete="name"
                    required
                  />
                </div>
                <datalist id="login-team-members">
                  {activeMembers.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              </label>

              <label className="pro-form-field">
                <span>Department password</span>
                <div className="pro-input-shell">
                  <i><LockIcon /></i>
                  <input
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder={`Enter ${selectedRole} department password`}
                    required
                  />
                </div>
              </label>

              <button className="pro-signin-button" type="submit">
                <span className="pro-signin-lock"><LockIcon /></span>
                Sign in
              </button>
            </form>

            <div className="pro-authorised-note">
              <span><SecurityShieldIcon /></span>
              <p>Only authorised team members can access this system.</p>
            </div>
          </div>
        </section>
      </div>

      <footer className="pro-footer">
        <div>
          <span><SecurityShieldIcon /></span>
          <strong>Secure. Reliable. Built for PMD &amp; CDD teams.</strong>
        </div>
        <div className="pro-footer-right">
          <span><BuildingIcon /></span>
          <strong>Internal workflow system</strong>
        </div>
      </footer>

      <style>{`
        .pro-page {
          --pro-navy: #062d59;
          --pro-navy-deep: #022448;
          --pro-blue: #246bc5;
          --pro-green: #3aa296;
          --pro-text: #102e52;
          --pro-muted: #60728a;
          --pro-line: #d9e1ea;
          min-height: 100dvh;
          display: grid;
          grid-template-rows: minmax(0, 1fr) 58px;
          background: #fff;
          color: var(--pro-text);
          overflow: hidden;
        }

        .pro-page * { box-sizing: border-box; }

        .pro-main {
          min-height: 0;
          display: grid;
          grid-template-columns: 54% 46%;
        }

        .pro-hero {
          min-width: 0;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          padding: clamp(28px, 3.2vw, 50px) clamp(42px, 4.8vw, 78px) 20px;
          background:
            radial-gradient(circle at 23% 6%, rgba(255,255,255,.96) 0 9%, rgba(255,255,255,.5) 23%, transparent 42%),
            linear-gradient(135deg, #f7fbff 0%, #eaf3fb 54%, #e5f0f8 100%);
          border-right: 1px solid #e4eaf1;
        }

        .pro-hero-orb {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
        }
        .pro-hero-orb-one {
          width: 560px;
          height: 560px;
          top: -390px;
          left: -275px;
          background: rgba(205, 221, 239, .46);
        }
        .pro-hero-orb-two {
          width: 520px;
          height: 520px;
          right: -300px;
          top: 90px;
          border: 42px solid rgba(255,255,255,.32);
        }

        .pro-brand-row {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          gap: 16px;
          flex: 0 0 auto;
        }

        .pro-brand-icon {
          width: 58px;
          height: 66px;
          flex: 0 0 auto;
        }
        .pro-brand-icon-svg { width: 100%; height: 100%; display: block; }

        .pro-brand-copy strong,
        .pro-brand-copy span { display: block; }
        .pro-brand-copy strong {
          color: #092d57;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(25px, 2vw, 36px);
          line-height: 1;
          letter-spacing: -.02em;
        }
        .pro-brand-copy span {
          margin-top: 8px;
          color: #0b5d98;
          font-size: clamp(12px, 1vw, 17px);
          font-weight: 850;
          letter-spacing: .16em;
        }

        .pro-hero-copy {
          position: relative;
          z-index: 2;
          margin-top: clamp(24px, 3.8vh, 48px);
          flex: 0 0 auto;
        }
        .pro-hero-copy h1 {
          margin: 0;
          color: #0a2b53;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(34px, 3.05vw, 52px);
          line-height: 1.08;
          letter-spacing: -.035em;
          font-weight: 700;
        }
        .pro-hero-copy p {
          max-width: 720px;
          margin: 14px 0 0;
          color: #536a84;
          font-size: clamp(14px, 1.15vw, 19px);
          line-height: 1.55;
          font-weight: 500;
        }

        .pro-illustration-wrap {
          position: relative;
          z-index: 2;
          flex: 1 1 auto;
          min-height: 205px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 2px;
        }
        .pro-workstation {
          display: block;
          width: min(100%, 760px);
          max-height: min(32vh, 330px);
        }

        .pro-workflow {
          position: relative;
          z-index: 2;
          flex: 0 0 auto;
          margin-top: 0;
        }
        .pro-workflow-title {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          gap: 18px;
          align-items: center;
          margin-bottom: 10px;
        }
        .pro-workflow-title span { height: 1px; background: #cfd9e4; }
        .pro-workflow-title strong {
          color: #16395f;
          font-size: 15px;
          white-space: nowrap;
        }

        .pro-workflow-steps {
          display: grid;
          grid-template-columns: minmax(82px, 1fr) 44px minmax(82px, 1fr) 44px minmax(82px, 1fr) 44px minmax(82px, 1fr);
          align-items: start;
          gap: 0;
        }
        .pro-workflow-step {
          text-align: center;
          color: #263f5c;
          min-width: 0;
        }
        .pro-workflow-step > b {
          width: 27px;
          height: 27px;
          margin: 0 auto 3px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #dce5ee;
          color: #173653;
          font-size: 12px;
        }
        .pro-workflow-icon {
          width: 46px;
          height: 46px;
          margin: 0 auto 2px;
          color: #49637d;
        }
        .pro-workflow-icon svg { width: 100%; height: 100%; display: block; }
        .pro-workflow-step > strong {
          display: block;
          font-size: 14px;
          color: #153858;
        }
        .pro-workflow-step p {
          margin: 4px auto 0;
          max-width: 145px;
          min-height: 30px;
          color: #6a7d92;
          font-size: 11px;
          line-height: 1.35;
        }
        .pro-flow-arrow {
          height: 84px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          color: #bdc9d5;
        }
        .pro-flow-arrow span {
          width: 28px;
          border-top: 1.5px dashed #bdc9d5;
        }
        .pro-flow-arrow i {
          width: 7px;
          height: 7px;
          border-top: 1.5px solid #bdc9d5;
          border-right: 1.5px solid #bdc9d5;
          transform: rotate(45deg);
          margin-left: -4px;
        }

        .pro-login-side {
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: clamp(28px, 4.1vw, 68px);
          background:
            radial-gradient(circle at 50% 5%, #ffffff 0, #ffffff 36%, #f9fbfd 100%);
        }

        .pro-login-card {
          width: min(100%, 615px);
          padding: clamp(30px, 3.3vw, 52px) clamp(32px, 3.8vw, 58px) clamp(28px, 3vw, 46px);
          border: 1px solid #dfe5eb;
          border-radius: 22px;
          background: rgba(255,255,255,.98);
          box-shadow: 0 18px 50px rgba(22, 51, 83, .12);
        }

        .pro-login-heading { text-align: center; }
        .pro-login-heading h2 {
          margin: 0;
          color: #0a2b53;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(26px, 2.05vw, 34px);
          line-height: 1.15;
          letter-spacing: -.025em;
        }
        .pro-login-heading p {
          margin: 12px 0 0;
          color: #687a90;
          font-size: 14px;
          line-height: 1.4;
        }

        .pro-divider {
          display: grid;
          grid-template-columns: 1fr 34px 1fr;
          align-items: center;
          gap: 10px;
          margin: 24px 0 28px;
          color: #72859a;
        }
        .pro-divider > span { height: 1px; background: #dce3ea; }
        .pro-divider > div { width: 28px; height: 28px; margin: auto; }
        .pro-divider svg { width: 100%; height: 100%; display: block; }

        .pro-error {
          margin: -9px 0 18px;
          padding: 10px 12px;
          border: 1px solid #f1c8cf;
          border-radius: 9px;
          background: #fff4f5;
          color: #a63344;
          font-size: 12px;
          line-height: 1.4;
          font-weight: 650;
        }

        .pro-field-title {
          margin-bottom: 12px;
          color: #344e69;
          font-size: 13px;
          font-weight: 800;
        }

        .pro-department-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }
        .pro-department-card {
          position: relative;
          min-height: 116px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 14px 12px;
          border: 1.5px solid #d9e1ea;
          border-radius: 11px;
          background: #fff;
          color: #173956;
          transition: .15s ease;
          text-decoration: none;
        }
        .pro-department-card:hover { border-color: #aebfd2; transform: translateY(-1px); }
        .pro-department-card.is-selected.pro-department-pmd {
          border-color: #2b75d1;
          background: linear-gradient(180deg, #f9fcff 0%, #edf5ff 100%);
          box-shadow: 0 0 0 2px rgba(43,117,209,.04);
        }
        .pro-department-card.is-selected.pro-department-cdd {
          border-color: #3da79b;
          background: linear-gradient(180deg, #fbfffe 0%, #effaf8 100%);
          box-shadow: 0 0 0 2px rgba(61,167,155,.04);
        }
        .pro-department-card strong { font-size: 14px; }
        .pro-team-icon { width: 44px; height: 44px; display: block; }
        .pro-radio-mark {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 21px;
          height: 21px;
          border: 1.5px solid #cdd7e2;
          border-radius: 50%;
          color: #fff;
          display: grid;
          place-items: center;
          background: #fff;
        }
        .pro-radio-mark svg { width: 14px; height: 14px; }
        .pro-department-pmd.is-selected .pro-radio-mark { background: #2571ca; border-color: #2571ca; }
        .pro-department-cdd.is-selected .pro-radio-mark { background: #399c91; border-color: #399c91; }

        .pro-form {
          display: grid;
          gap: 18px;
          margin-top: 24px;
        }
        .pro-form-field {
          display: block;
          color: #344e69;
          font-size: 13px;
          font-weight: 700;
        }
        .pro-form-field > span {
          display: block;
          margin-bottom: 8px;
        }
        .pro-input-shell {
          height: 50px;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 14px;
          border: 1px solid #cfd9e4;
          border-radius: 9px;
          background: #fff;
          transition: border-color .15s ease, box-shadow .15s ease;
        }
        .pro-input-shell:focus-within {
          border-color: #2b75d1;
          box-shadow: 0 0 0 3px rgba(43,117,209,.09);
        }
        .pro-input-shell i {
          width: 22px;
          height: 22px;
          flex: 0 0 auto;
          color: #66798e;
          font-style: normal;
        }
        .pro-input-shell svg { width: 100%; height: 100%; display: block; }
        .pro-input-shell input {
          min-width: 0;
          flex: 1;
          height: 100%;
          padding: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #17334e;
          font-size: 14px;
          box-shadow: none;
        }
        .pro-input-shell input:focus { box-shadow: none; }
        .pro-input-shell input::placeholder { color: #8796a7; opacity: 1; }

        .pro-signin-button {
          height: 54px;
          margin-top: 1px;
          border: 0;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          background: linear-gradient(90deg, #06356b 0%, #042b57 100%);
          color: #fff;
          font-size: 16px;
          font-weight: 800;
          box-shadow: 0 9px 20px rgba(3,47,93,.14);
        }
        .pro-signin-button:hover { background: #052d5a; }
        .pro-signin-lock { width: 20px; height: 20px; }
        .pro-signin-lock svg { width: 100%; height: 100%; display: block; }

        .pro-authorised-note {
          margin-top: 26px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          color: #718398;
        }
        .pro-authorised-note > span { width: 21px; height: 21px; flex: 0 0 auto; }
        .pro-authorised-note svg { width: 100%; height: 100%; display: block; }
        .pro-authorised-note p {
          margin: 0;
          font-size: 12px;
          line-height: 1.35;
        }

        .pro-footer {
          min-height: 58px;
          padding: 0 clamp(32px, 4.2vw, 66px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 30px;
          background: linear-gradient(90deg, #07376b 0%, #022b56 100%);
          color: #fff;
        }
        .pro-footer > div {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 12px;
        }
        .pro-footer > div > span { width: 25px; height: 25px; opacity: .95; }
        .pro-footer svg { width: 100%; height: 100%; display: block; }
        .pro-footer-right {
          padding-left: 30px;
          border-left: 1px solid rgba(255,255,255,.3);
        }

        @media (max-height: 790px) and (min-width: 981px) {
          .pro-page { grid-template-rows: minmax(0, 1fr) 52px; }
          .pro-hero { padding-top: 24px; padding-bottom: 13px; }
          .pro-brand-icon { width: 48px; height: 55px; }
          .pro-brand-copy strong { font-size: 27px; }
          .pro-brand-copy span { font-size: 11px; margin-top: 5px; }
          .pro-hero-copy { margin-top: 17px; }
          .pro-hero-copy h1 { font-size: 34px; }
          .pro-hero-copy p { margin-top: 8px; font-size: 13px; line-height: 1.4; }
          .pro-illustration-wrap { min-height: 175px; }
          .pro-workstation { max-height: 250px; }
          .pro-workflow-title { margin-bottom: 5px; }
          .pro-workflow-title strong { font-size: 13px; }
          .pro-workflow-step > b { width: 22px; height: 22px; font-size: 10px; }
          .pro-workflow-icon { width: 35px; height: 35px; }
          .pro-workflow-step > strong { font-size: 12px; }
          .pro-workflow-step p { font-size: 9.5px; min-height: 25px; margin-top: 2px; }
          .pro-flow-arrow { height: 62px; }
          .pro-login-side { padding: 25px 48px; }
          .pro-login-card { padding: 27px 43px 24px; border-radius: 18px; }
          .pro-login-heading h2 { font-size: 26px; }
          .pro-login-heading p { margin-top: 7px; font-size: 12px; }
          .pro-divider { margin: 15px 0 17px; }
          .pro-error { margin-bottom: 11px; padding: 8px 10px; }
          .pro-department-card { min-height: 88px; gap: 3px; }
          .pro-team-icon { width: 34px; height: 34px; }
          .pro-form { gap: 11px; margin-top: 15px; }
          .pro-form-field > span { margin-bottom: 5px; }
          .pro-input-shell { height: 43px; }
          .pro-signin-button { height: 46px; font-size: 14px; }
          .pro-authorised-note { margin-top: 14px; }
          .pro-footer { min-height: 52px; }
        }

        @media (max-width: 1180px) {
          .pro-main { grid-template-columns: 50% 50%; }
          .pro-hero { padding-left: 34px; padding-right: 34px; }
          .pro-login-side { padding-left: 34px; padding-right: 34px; }
          .pro-workflow-step p { display: none; }
          .pro-workflow-steps { grid-template-columns: 1fr 32px 1fr 32px 1fr 32px 1fr; }
        }

        @media (max-width: 980px) {
          .pro-page {
            display: block;
            min-height: 100dvh;
            overflow: visible;
          }
          .pro-main { display: block; }
          .pro-hero {
            min-height: auto;
            padding: 34px 28px 30px;
            border-right: 0;
          }
          .pro-hero-copy { margin-top: 28px; }
          .pro-illustration-wrap { min-height: 245px; }
          .pro-workstation { max-height: 310px; }
          .pro-workflow-step p { display: block; }
          .pro-login-side { padding: 40px 22px; }
          .pro-login-card { width: min(100%, 620px); }
          .pro-footer { min-height: 64px; padding-top: 14px; padding-bottom: 14px; }
        }

        @media (max-width: 640px) {
          .pro-hero { padding: 26px 20px 25px; }
          .pro-brand-row { gap: 12px; }
          .pro-brand-icon { width: 46px; height: 53px; }
          .pro-brand-copy strong { font-size: 25px; }
          .pro-brand-copy span { font-size: 11px; }
          .pro-hero-copy h1 { font-size: 34px; }
          .pro-hero-copy p { font-size: 14px; }
          .pro-illustration-wrap { min-height: 190px; }
          .pro-workflow-steps { grid-template-columns: repeat(2, 1fr); gap: 18px 12px; }
          .pro-flow-arrow { display: none; }
          .pro-workflow-step p { min-height: 0; }
          .pro-login-side { padding: 28px 14px; }
          .pro-login-card { padding: 28px 20px 26px; border-radius: 17px; }
          .pro-login-heading h2 { font-size: 25px; }
          .pro-department-grid { grid-template-columns: 1fr; }
          .pro-department-card { min-height: 96px; }
          .pro-footer {
            flex-direction: column;
            align-items: flex-start;
            gap: 8px;
            padding-left: 20px;
            padding-right: 20px;
          }
          .pro-footer-right { border-left: 0; padding-left: 0; }
        }
      `}</style>
    </main>
  );
}
