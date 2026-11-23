# PMD - CDD Document Manager v2

A simple internal web application for managing documents sent by PMD to CDD for formatting.

This version follows the approved simple workflow:

**PMD submits -> CDD receives -> Formatting -> QA / Review -> Completed**

Exceptional situations are handled with an **Issue Flag** instead of adding more normal workflow stages:

- Blocked
- Returned to PMD

## What is included

### Department login
- PMD department password
- CDD department password
- Individual staff name is still recorded for audit/history
- Department passwords are stored only as bcrypt hashes in environment variables
- Secure HTTP-only signed session cookie

### PMD features
- Simple four-field submission form
- Qualification
- Unit number/title
- OneDrive or SharePoint source document link
- Expected completion date
- Normal/Urgent priority
- Mandatory SLC selection (New SLC Portal, Old SLC Portal or Both)
- My Requests view
- Request progress view
- Shared comments with CDD
- Completed document link when available

### CDD features
- SLC selection shown on every request (work queue badge and request details)
- Dashboard with Received, Formatting, QA/Review, Due Today, Overdue and Completed totals
- All Requests work queue
- My Work personal queue
- Assign a request to a CDD team member
- Update status
- Add an issue flag
- Add CDD-only internal notes
- Add optional final formatted-document link and optional Course Link
- Shared comments with PMD
- Activity history
- Completed archive

### Storage approach
The application stores workflow records in PostgreSQL. Both the Course Link and the final formatted-document link are optional, even when saving a Completed request. It does **not** copy course documents into the application database. Source and completed files remain in the organisation's OneDrive/SharePoint and the application stores their HTTPS links.

## Technology
- Next.js 16 App Router
- React 19
- TypeScript
- PostgreSQL
- `pg` connection pool
- `jose` signed session tokens
- `bcryptjs` password hashing
- Railway PostgreSQL
- Vercel web hosting

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment file

```bash
cp .env.example .env.local
```

### 3. Create the Railway PostgreSQL database
Create a PostgreSQL service in Railway and copy its external/public connection URL into `DATABASE_URL`.

### 4. Generate an application secret

```bash
openssl rand -base64 48
```

Paste the result into `AUTH_SECRET`.

### 5. Create the two department password hashes
Do not put the real passwords in the repository.

```bash
npm run password:hash -- "YOUR-PMD-DEPARTMENT-PASSWORD"
npm run password:hash -- "YOUR-CDD-DEPARTMENT-PASSWORD"
```

Copy each generated hash into:

```env
PMD_PASSWORD_HASH="..."
CDD_PASSWORD_HASH="..."
```

Recommended: use different passwords for PMD and CDD and make each at least 14 characters long.

### 6. Configure staff names

```env
PMD_TEAM_MEMBERS="Name One,Name Two,Name Three"
CDD_TEAM_MEMBERS="Name One,Name Two,Name Three"
```

When a team list is configured, only those names can sign in with that department password. The password remains departmental, while the selected/entered name is used to record who performed each action.

### 7. Create or upgrade the database tables

```bash
npm run db:init
```

**Required when upgrading an existing Railway database:** Run `npm run db:init` once against the same `DATABASE_URL` your live app uses, before deploying this update. The script safely adds any missing `course_link`, `unit_number`, `special_notes`, `tracker_synced_at`, and `slc_type` fields without clearing existing records. This fixes save errors caused by an older schema. Alternatively, run `database/upgrade-existing-db.sql` in Railway's PostgreSQL SQL console. Back up your production database first.

Optional demo data:

```bash
npm run db:seed
```

Do not run the demo seed against the live production database unless you want example records there.

### 8. Run locally

```bash
npm run dev
```

Open `http://localhost:3000`.

## Deploy with Railway + Vercel

### Railway
1. Create or use a Railway project.
2. Add a PostgreSQL service.
3. Copy its external/public `DATABASE_URL`.
4. From a local terminal with production `DATABASE_URL` loaded, run `npm run db:init` once to create/upgrade the tables. Re-run this after updating an existing deployment to apply the missing-column fix.

### Vercel
Import the GitHub repository into Vercel and add these environment variables for Production and Preview where appropriate:

```text
DATABASE_URL
DATABASE_SSL
DATABASE_POOL_MAX
AUTH_SECRET
PMD_PASSWORD_HASH
CDD_PASSWORD_HASH
PMD_TEAM_MEMBERS
CDD_TEAM_MEMBERS
APP_TIME_ZONE
NEXT_PUBLIC_APP_NAME
```

Then deploy.

After deployment, open:

```text
https://YOUR-VERCEL-DOMAIN/api/health
```

A healthy deployment returns:

```json
{"ok":true,"database":"connected"}
```

## Changing department passwords later

1. Generate a new bcrypt hash locally using `npm run password:hash -- "NEW-PASSWORD"`.
2. Replace the appropriate hash in Vercel Environment Variables.
3. Redeploy the application.

Existing signed-in sessions can remain valid until their session expires (maximum 10 hours). If an immediate forced logout is required, rotate `AUTH_SECRET` as well. Rotating `AUTH_SECRET` signs out both departments.

## Security notes

- Never commit `.env.local` or real passwords.
- Store only password hashes in Vercel.
- Use HTTPS OneDrive/SharePoint links.
- Use separate PMD and CDD passwords.
- Configure staff-name allow-lists for both departments.
- CDD internal notes are never displayed on PMD screens.
- CDD updates are checked server-side; hiding buttons is not used as the security boundary.
- For stronger future identity and audit controls, individual Microsoft Entra ID sign-in can replace department passwords without changing the document workflow.

## Project structure

```text
src/app/login/                 Department login
src/app/dashboard/             Role-aware dashboard
src/app/submit/                PMD submission form
src/app/requests/              PMD My Requests / CDD All Requests
src/app/requests/[id]/         Request workspace
src/app/my-work/               CDD personal queue
src/app/completed/             Completed archive
src/actions/                   Login and request server actions
src/lib/                       Authentication, database and query helpers
database/schema.sql            Production database schema
scripts/init-db.mjs            Database setup
scripts/hash-password.mjs      Password hash generator
scripts/seed-demo.mjs          Optional demo records
docs/                          Requirements, UAT and deployment checklists
```

## Before production use

Complete the documents in `/docs`, especially:

- `REQUIREMENTS.md`
- `UAT_CHECKLIST.md`
- `DEPLOYMENT_CHECKLIST.md`
- `SECURITY.md`

The UI reference approved during planning is saved as `docs/ui-reference.png`.

## Completion save behaviour (November 2026 fix)

- CDD can select **Completed** and **Save Changes** with the Course Link left blank. The link can still be added or edited later. A non-empty Course Link must be a valid HTTPS URL.
- The database save completes independently of the optional Power Automate Additional Material Tracker webhook. Tracker sync is scheduled after the response and never blocks the save.
- A blank Course Link is sent to the tracker as an empty string (not a validation error). If your Power Automate flow enforces a non-empty Course Link, adjust that flow to accept the empty value; an unsuccessful tracker sync does not undo the completed request.
- After a failed tracker sync, CDD can open the completed request and click **Save Changes** again to retry it.
- To fix existing deployed databases, run `npm run db:init` against production PostgreSQL; updating code alone will not create missing database columns.

## SLC selection (November 2026)

- When PMD raises a request, the **SLC** dropdown (New SLC Portal / Old SLC Portal / Both) must be completed. The browser blocks submission without a choice, and the server rejects any missing or unknown value, so no request can reach CDD without it.
- CDD sees the selection as a badge in All Requests, My Work and Completed, and in the request header and Request Information panel. It is also included in the activity history entry and the Teams new-request notification.
- Requests created before this change show **SLC: Not specified**.
- **Database upgrade required:** run `npm run db:init` (or `database/upgrade-existing-db.sql`) against production before deploying this code, so the `slc_type` column exists. Without it, new submissions will fail to save.
