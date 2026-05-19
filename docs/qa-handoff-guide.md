# SOMET ERP - QA Handoff Guide

## 1) What This System Is

SOMET ERP is a workflow-first internal ERP used to run the full lifecycle from:

1. Sales inquiry intake
2. Quotation management
3. Order confirmation
4. Operations execution workflow
5. Site visits
6. After-sales service
7. Archive and restore

It is designed for role-based operational teams, with event activity logs, notifications, and file attachments across modules.

## 2) Why The Business Uses It

The system replaces disconnected spreadsheets/chats by centralizing:

1. Customer/inquiry tracking
2. Stage transitions and ownership
3. Project execution status by required workflow steps
4. Visit and service history
5. File evidence and audit trail
6. Operational visibility on dashboard KPIs/queues

Primary business outcome: reliable handoff from Sales to Operations to Service with traceability.

## 3) User Roles And Responsibilities

1. `admin`
- Full access across all modules.
- Team/role management and oversight.

2. `sales`
- Creates and updates inquiries.
- Manages stage transitions and quotations.
- Confirms order conversion.

3. `operations`
- Works on execution workflow steps.
- Assigns supervisors and manages project progress.

4. `supervisor`
- Handles assigned execution/site responsibilities.
- Participates in visits/workflow context.

5. `service_team`
- Handles service requests and service visits.

## 4) Module Overview (What QA Should Expect)

### A) Dashboard

- KPI cards for active projects, open inquiries, overdue commitments, and service due.
- Queue sections for overdue/blocked/unassigned operations.
- Recent activity timeline.

QA focus:
- KPIs update after key events.
- Queue cards reflect current data.
- Dashboard loads with skeleton first, then data.

### B) Sales

- Filters by search and stage.
- Kanban + tabular inquiry listing.
- Inquiry detail with:
  - lifecycle actions
  - edit form
  - quotations
  - follow-ups
  - files
  - timeline

QA focus:
- Filter UX updates in-place via URL query params.
- Pagination + filters coexist correctly.
- Inquiry detail sections load correctly and actions revalidate list/detail/dashboard states.

### C) Operations

- Project list with status/progress.
- Project detail workflow stepper with required-step enforcement.
- Supervisor assignment, step updates, project files, activity timeline.

QA focus:
- Cannot close job while required steps are incomplete.
- Block/unblock/complete step behavior is correct.
- Assignment and step updates produce activity/notification side effects where expected.

### D) Visits

- Site visit list with project linkage.
- Visit detail with editable visit data, files, and timeline.

QA focus:
- Visit create/edit flows persist correctly.
- File uploads attach to correct owner.
- Timeline entries appear for visit events.

### E) Service

- Service request list.
- Create service request supports:
  - linked project (optional)
  - existing client lookup (optional)
  - manual client fallback (optional)
- Service detail includes assignment, status actions, service visits, files, and timeline.

Validation rule:
- At least one must be provided: project, existing client, or manual client name.

QA focus:
- Status transitions respect allowed transitions.
- Completing service visit recalculates next service due where applicable.

### F) Notifications

- Dedicated notifications page is server-paginated.
- Topbar bell uses realtime provider for unread badge/dropdown.

QA focus:
- Mark read / mark all read keeps page and topbar counts consistent.
- Unread filter mode and pagination are correct.

### G) Archive

- Lost inquiries table + archived projects table.
- Restore actions return entities to active flow.

QA focus:
- Restore behavior is correct and reflected across source modules.

### H) Team Management

- Admin-only user list.
- Role assignment and active/inactive status changes.

QA focus:
- Role changes affect permissions as expected after relogin/session refresh.

## 5) Core Data/Behavior Rules

1. Access control is server-enforced (`requireUser`, `requirePermission`).
2. Protected routes are dynamic SSR with route-level loading boundaries.
3. Activity log is the audit trail for major actions.
4. Files are linked by owner type and owner ID.
5. Notifications are event-driven and role/user-targeted.
6. List pages should be DB-paginated (not client full-list paged for large data sets).

## 6) End-to-End Happy Path (High Value QA Run)

1. Login as Sales, create inquiry, add follow-up, upload file.
2. Create quotation revisions and move quotation status.
3. Confirm order from inquiry.
4. Login as Operations, assign supervisor, progress workflow, close project after required steps.
5. Login as Supervisor, create/verify site visit artifacts.
6. Create service request and service visit, complete it, verify due date recalculation.
7. Verify dashboard/notifications/timelines reflect each stage.
8. Move one item to archive path and restore it.

## 7) QA Test Matrix (By Category)

### Functional

1. CRUD-style operations per module.
2. Stage/status transition rules.
3. Assignment flows.
4. Upload and retrieval of linked files.

### Security / Permissions

1. Unauthorized role cannot access restricted route.
2. Unauthorized action calls fail.
3. Admin override behavior works.

### Data Integrity

1. Cross-module consistency after transitions.
2. No orphaned records after workflow transitions.
3. Notifications and activity entries match triggering events.

### UX / Performance

1. Route transitions show immediate loaders.
2. Skeletons match layout and no abrupt visual jumps.
3. Filter/pagination URL behavior is stable and shareable.

### Regression

1. Revalidate paths after server actions update all impacted pages.
2. Desktop/tablet/mobile baseline checks.

## 8) Environment Setup For QA

1. Configure `.env` from `.env.example`.
2. Run migrations in `supabase/migrations`.
3. Bootstrap admin user.
4. Seed/create role users for all role types.
5. Confirm storage bucket setup for file uploads.

Use:

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run dev
```

## 9) Known Operational Notes For QA

1. This is an internal authenticated system, not a public marketing app.
2. Route transitions are server-driven; quick skeleton appearance is expected before data settles.
3. Some data visibility is role-sensitive by design; test with role-specific accounts.

## 10) Recommended QA Deliverables

1. Test run report by module (Pass/Fail/Blocked).
2. Bug list with:
  - route
  - role used
  - exact repro steps
  - expected vs actual
  - screenshot/video
3. Priority tagging:
  - P0: data loss/security breach
  - P1: business flow blocker
  - P2: major UX/logic mismatch
  - P3: minor UI/polish

---

For quick execution, pair this guide with `docs/acceptance-checklist.md` as the short-run script and this file as full context.
