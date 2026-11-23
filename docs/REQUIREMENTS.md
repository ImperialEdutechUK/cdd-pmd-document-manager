# PMD - CDD Document Manager - Requirements

## Purpose
Replace unstructured PMD-to-CDD formatting requests in Teams chat with one simple, searchable work queue.

## Intended users
- PMD staff who submit documents for CDD formatting.
- CDD staff who assign, format, review and complete the requests.

## Design principle
The system must remain easy to use for non-technical staff. Ordinary users should see only the controls required for their role.

## Core workflow
1. PMD submits a request.
2. Request enters Received status.
3. CDD assigns the request.
4. CDD changes status to Formatting.
5. CDD changes status to QA / Review.
6. CDD optionally adds the final formatted-document and course page links.
7. CDD marks the request Completed; neither link is required.

## Exception handling
Normal workflow remains four statuses. Use a separate issue flag for:
- Blocked
- Returned to PMD

## Required PMD fields
- Qualification
- Unit number/title
- OneDrive/SharePoint source link
- Expected completion date
- Priority (defaults to Normal)
- SLC (mandatory: New SLC Portal, Old SLC Portal or Both), displayed to CDD

## Required CDD controls
- Assigned to
- Status
- Issue flag
- Formatted-document link
- CDD internal notes

## Views
### PMD
- Dashboard
- My Requests
- Submit Request
- Completed
- Request Details

### CDD
- Dashboard
- My Work
- All Requests
- Completed
- Request Details

## Dashboard indicators
- Received
- Formatting
- QA / Review
- Due Today
- Overdue
- Completed

## Access model for v2
- Separate PMD and CDD department passwords.
- Staff member enters/selects own name at login.
- Optional environment-based team allow-list prevents unrecognised names.
- Activity records include role and staff name.

## File management
- Course files stay in OneDrive/SharePoint.
- Application stores HTTPS links only.
- Course Link and final formatted-document link are both optional, including when marking Completed.
- Completion is saved even if the optional Additional Material Tracker integration is unavailable.

## Future improvements - not required for v2
- Microsoft Entra individual sign-in.
- Teams/email notifications.
- Automated overdue reminders.
- CSV reporting.
- Bulk assignment.
