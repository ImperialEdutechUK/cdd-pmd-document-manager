# Security Notes

## Authentication model
Version 2 intentionally uses two department passwords because the operational requirement is simplicity for non-technical users.

To preserve basic accountability, every user must also enter/select their own staff name. If `PMD_TEAM_MEMBERS` and `CDD_TEAM_MEMBERS` are configured, names outside the approved list cannot sign in.

## Password storage
Real department passwords must never be stored in the repository or database. Only bcrypt hashes are stored as Vercel environment variables.

## Sessions
After successful login, the application issues a signed HTTP-only cookie. The cookie uses SameSite=Lax and Secure in production. Sessions expire after 10 hours.

## Authorisation
Server-side checks protect PMD-only and CDD-only operations.

- PMD can create requests and view only requests submitted under its signed-in staff name.
- CDD can view and update all requests.
- CDD internal notes are not rendered to PMD.

## Document links
Only HTTPS URLs are accepted. The intended storage location is organisation-controlled OneDrive or SharePoint.

## Known limitation of department passwords
A shared department password cannot provide the same identity assurance as individual organisational sign-in. The staff-name audit trail depends on users selecting their own name.

If stronger identity controls are later required, migrate authentication to Microsoft Entra ID while preserving the same PMD/CDD role workflow.
