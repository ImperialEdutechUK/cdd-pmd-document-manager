# Completion Save Fix - Deployment Steps

This patch makes **Course Link optional** when CDD marks a request **Completed**.
It also fixes the original database schema missing four fields used by the current code and prevents Power Automate delays from blocking the save confirmation.

## Update an existing deployed app

1. **Back up** your existing Railway PostgreSQL database.
2. **Apply the database upgrade once**, using either method:
   - In Railway's PostgreSQL SQL console, run the SQL in `database/upgrade-existing-db.sql`; **or**
   - From this project with the live `DATABASE_URL` set, run `npm run db:init`.
   Both methods use `ADD COLUMN IF NOT EXISTS`; existing requests are not deleted.
3. Replace/deploy the updated project code through your usual GitHub/Vercel/Railway process.
4. Sign in to CDD, open a request, leave **Course Link** empty, set **Status = Completed**, and click **Save Changes**.
5. Confirm the green message and that the request appears in **Completed Documents**. Reload the page to verify persistence.

## Power Automate integration

- The Additional Material Tracker webhook runs **after** the save response. Failure to reach the webhook does not undo the Completed status.
- The app sends `courseLink: ""` if the Course Link field was left empty. Any required-field validation in the Microsoft Power Automate flow must also allow this empty value if you want those entries recorded in the Excel tracker.
- If the tracker did not sync, opening the completed request and clicking **Save Changes** again retries it.
- The tracker webhook URL is still configured using `COMPLETED_TRACKER_WEBHOOK_URL` in your existing deployment environment. No new environment variables are required.

## Verification

After installing project dependencies, run:

```bash
npm run test:completion
```

The regression test covers saving without a course link, normal and failed tracker responses, invalid URLs, retries, records with missing unit numbers, non-completed statuses, database read failures, and background scheduling failures. Tests use fake database and webhook implementations and do **not** contact production systems.
