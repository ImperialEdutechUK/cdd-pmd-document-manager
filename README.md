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
- My Requests view
- Request progress view
- Shared comments with CDD
- Completed document link when available

### CDD features
- Dashboard with Received, Formatting, QA/Review, Due Today, Overdue and Completed totals
- All Requests work queue
- My Work personal queue
- Assign a request to a CDD team member
- Update status
- Add an issue flag
- Add CDD-only internal notes
- Add final formatted-document link
- Shared comments with PMD
- Activity history
- Completed archive

### Storage approach
The application stores workflow records in PostgreSQL. It does **not** copy course documents into the application database. Source and completed files remain in the organisation's OneDrive/SharePoint and the application stores their HTTPS links.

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

### 7. Create the database tables

```bash
npm run db:init
```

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
4. From a local terminal with production `DATABASE_URL` loaded, run `npm run db:init` once to create the tables.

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
