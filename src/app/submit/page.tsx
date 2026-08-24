import { AppShell } from "@/components/app-shell";
import { SubmitRequestButton } from "@/components/submit-request-button";
import { createRequestAction } from "@/actions/request-actions";
import { requireSession } from "@/lib/auth";

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession(["PMD"]);
  const params = await searchParams;
  const hasError = params.error === "invalid";

  return (
    <AppShell session={session} active="/submit">
      <div className="page-header compact">
        <div>
          <p className="eyebrow">PMD submission</p>
          <h1>Submit New Request</h1>
          <p>
            Complete the document details and send the request to CDD.
          </p>
        </div>
      </div>

      <section className="form-panel narrow-panel">
        {hasError ? (
          <div className="alert error">
            Please complete all required fields and use valid links.
          </div>
        ) : null}

        <form action={createRequestAction} className="stack-form">
          <label>
            Qualification <span className="required">*</span>
            <input
              name="qualification"
              placeholder="e.g. NCFE CACHE Level 5 Diploma in Leading and Managing an Adult Care Service"
              required
            />
          </label>

          <label>
            Course link <span className="required">*</span>
            <input
              name="course_link"
              type="url"
              placeholder="https://southlondoncollege.org/course/..."
              required
            />
            <small>
              Paste the course page link that should be added to the
              Additional Material Tracker.
            </small>
          </label>

          <div className="two-column-fields">
            <label>
              Unit number <span className="required">*</span>
              <input
                name="unit_number"
                type="text"
                inputMode="numeric"
                pattern="[0-9]+"
                maxLength={20}
                placeholder="e.g. 5"
                required
              />
            </label>

            <label>
              Unit title <span className="required">*</span>
              <input
                name="unit_title"
                placeholder="e.g. Managing Quality in Adult Care"
                required
              />
            </label>
          </div>

          <label>
            OneDrive / SharePoint document link{" "}
            <span className="required">*</span>
            <input
              name="source_link"
              type="url"
              placeholder="https://..."
              required
            />
            <small>
              Keep the source document in the organisation&apos;s Microsoft
              storage and paste its link here.
            </small>
          </label>

          <div className="two-column-fields">
            <label>
              Expected completion date{" "}
              <span className="required">*</span>
              <input
                name="expected_date"
                type="date"
                required
              />
            </label>

            <label>
              Priority
              <select
                name="priority"
                defaultValue="NORMAL"
              >
                <option value="NORMAL">
                  Normal
                </option>
                <option value="URGENT">
                  Urgent
                </option>
              </select>
            </label>
          </div>

          <label>
            Special notes{" "}
            <span style={{ fontWeight: 400 }}>
              (optional)
            </span>

            <textarea
              name="special_notes"
              rows={4}
              maxLength={2000}
              placeholder="Add any special instructions or information CDD should know."
            />

            <small>
              Use this field only when CDD needs additional information about
              the request.
            </small>
          </label>

          <div className="form-summary">
            <strong>Submitted by</strong>
            <span>
              {session.name} • PMD Department
            </span>
          </div>

          <div className="form-actions">
            <SubmitRequestButton />
          </div>
        </form>
      </section>
    </AppShell>
  );
}
