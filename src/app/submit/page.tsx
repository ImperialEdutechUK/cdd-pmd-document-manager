import { AppShell } from "@/components/app-shell";
import { SubmitRequestButton } from "@/components/submit-request-button";
import { createRequestAction } from "@/actions/request-actions";
import { requireSession } from "@/lib/auth";
import { SLC_OPTIONS } from "@/lib/slc";

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession(["PMD"]);
  const params = await searchParams;
  const hasError = params.error === "invalid";
  const hasSlcError = params.error === "slc";
  const hasSaveError = params.error === "save-failed";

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
            Please complete all required fields and use a valid document link.
          </div>
        ) : null}

        {hasSlcError ? (
          <div className="alert error">
            Please select an SLC option (New SLC Portal, Old SLC Portal or Both) before
            submitting.
          </div>
        ) : null}

        {hasSaveError ? (
          <div className="alert error">
            The request could not be saved. Please ask your administrator to
            check the database connection and run the database upgrade
            (npm run db:init or database/upgrade-existing-db.sql).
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
            SLC <span className="required">*</span>
            <select name="slc_type" defaultValue="" required>
              <option value="" disabled>
                Select SLC option
              </option>
              {SLC_OPTIONS.map((option) => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <small>
              Choose whether this request is for the New SLC Portal, the Old SLC Portal, or
              Both.
            </small>
          </label>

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
