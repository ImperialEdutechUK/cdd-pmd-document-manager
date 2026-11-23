# User Acceptance Testing Checklist

Use real PMD and CDD representatives for UAT before production release.

## Login
- [ ] PMD user can sign in with the PMD department password.
- [ ] PMD user cannot sign in with the CDD password.
- [ ] CDD user can sign in with the CDD department password.
- [ ] CDD user cannot sign in with the PMD password.
- [ ] Unknown staff names are rejected when a team allow-list is configured.
- [ ] Logout works.

## PMD submission
- [ ] PMD can submit qualification, unit, source link and expected date.
- [ ] Priority defaults to Normal.
- [ ] SLC dropdown offers New SLC Portal, Old SLC Portal and Both, and the form cannot be submitted without a selection.
- [ ] CDD sees the selected SLC in the request list badge and on the request details page.
- [ ] Urgent can be selected.
- [ ] Invalid/non-HTTPS document links are rejected.
- [ ] New request appears as Received.
- [ ] PMD owner is recorded automatically from login name.

## CDD queue
- [ ] CDD dashboard shows new request.
- [ ] CDD can assign the request.
- [ ] My Work shows requests assigned to the signed-in CDD user.
- [ ] Search works.
- [ ] Status filter works.
- [ ] Due Today and Overdue counts are correct.

## Request processing
- [ ] CDD can move Received -> Formatting.
- [ ] CDD can move Formatting -> QA / Review.
- [ ] CDD can set Blocked issue flag.
- [ ] CDD can set Returned to PMD issue flag.
- [ ] CDD can clear an issue flag.
- [ ] CDD can add internal notes.
- [ ] PMD cannot see CDD internal notes.
- [ ] CDD can mark a request Completed with Course Link empty.
- [ ] The Completed request remains visible in the Completed archive after refresh.
- [ ] CDD can also mark Completed when the optional formatted-document link is blank.
- [ ] Adding an invalid non-empty Course Link shows a validation error.
- [ ] If the tracker webhook is unavailable, saving still succeeds (tracker sync can be retried).
- [ ] Completed request is shown in Completed view.

## Comments and history
- [ ] PMD can add a shared comment to its own request.
- [ ] CDD can add a shared comment.
- [ ] Both departments can see shared comments.
- [ ] Activity history records submission and major updates.

## Mobile / usability
- [ ] Login is usable on a phone-sized screen.
- [ ] PMD submission is easy to complete without training.
- [ ] CDD work queue is understandable without technical terminology.
- [ ] Buttons and links are clear and easy to select.

## Sign-off
PMD representative: __________________ Date: __________

CDD representative: __________________ Date: __________

CDD Head / authorised approver: __________________ Date: __________
