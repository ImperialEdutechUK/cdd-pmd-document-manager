# Production Deployment Checklist

## Requirements and approval
- [ ] Requirements reviewed by PMD and CDD representatives.
- [ ] UI/UX reviewed for non-technical users.
- [ ] CDD Head or authorised approver has approved production deployment.

## Railway PostgreSQL
- [ ] Production PostgreSQL service created.
- [ ] Database backup/recovery approach reviewed.
- [ ] Production `DATABASE_URL` obtained securely.
- [ ] `npm run db:init` completed successfully against production database (also upgrades existing tables without deleting requests).

## Vercel environment variables
- [ ] `DATABASE_URL`
- [ ] `DATABASE_SSL`
- [ ] `AUTH_SECRET`
- [ ] `PMD_PASSWORD_HASH`
- [ ] `CDD_PASSWORD_HASH`
- [ ] `PMD_TEAM_MEMBERS`
- [ ] `CDD_TEAM_MEMBERS`
- [ ] `APP_TIME_ZONE`
- [ ] `NEXT_PUBLIC_APP_NAME`

## Password controls
- [ ] PMD and CDD use different department passwords.
- [ ] Passwords have not been committed to GitHub.
- [ ] Only bcrypt hashes are stored in Vercel.
- [ ] Department passwords have been shared through an approved secure channel.

## Testing
- [ ] Build completes successfully.
- [ ] `/api/health` returns database connected.
- [ ] PMD login tested.
- [ ] CDD login tested.
- [ ] PMD submission tested.
- [ ] CDD assignment and status update tested.
- [ ] Marking Completed without Course Link tested.
- [ ] Completed request appears in archive even if the tracker webhook fails.
- [ ] PMD internal-note isolation tested.
- [ ] UAT checklist signed off.

## Post-deployment
- [ ] Production URL shared with authorised staff.
- [ ] Initial users receive a short usage guide.
- [ ] First week of usage monitored for issues.
- [ ] Feedback collected from PMD and CDD.
