create index if not exists erp_projects_status_created_idx
  on public.erp_projects(status, created_at desc);

create index if not exists erp_activity_logs_created_idx
  on public.erp_activity_logs(created_at desc);

create index if not exists erp_project_steps_status_project_idx
  on public.erp_project_workflow_steps(status, project_id);

create index if not exists erp_inquiries_stage_commitment_idx
  on public.erp_inquiries(stage, commitment_date);

create index if not exists erp_projects_supervisor_status_idx
  on public.erp_projects(supervisor_id, status);

-- Sales module: inquiry listing/filtering and follow-up timelines
create index if not exists erp_inquiries_created_idx
  on public.erp_inquiries(created_at desc);

create index if not exists erp_inquiries_stage_created_idx
  on public.erp_inquiries(stage, created_at desc);

create index if not exists erp_followups_inquiry_created_idx
  on public.erp_followups(inquiry_id, created_at desc);

-- Files module: linked-file listing by owner scope
create index if not exists erp_file_links_owner_created_idx
  on public.erp_file_links(owner_type, owner_id, created_at desc);

-- Service module: request list and visit timeline
create index if not exists erp_service_requests_created_idx
  on public.erp_service_requests(created_at desc);

create index if not exists erp_service_requests_status_created_idx
  on public.erp_service_requests(status, created_at desc);

create index if not exists erp_service_visits_request_scheduled_idx
  on public.erp_service_visits(service_request_id, scheduled_date desc);

-- Notifications module: inbox ordered by newest
create index if not exists erp_notifications_recipient_created_idx
  on public.erp_notifications(recipient_id, created_at desc);

-- Visits module: most-recent visit listing
create index if not exists erp_site_visits_created_idx
  on public.erp_site_visits(created_at desc);

-- Activity feeds: global + entity-scoped timelines
create index if not exists erp_activity_logs_entity_created_idx
  on public.erp_activity_logs(entity_type, entity_id, created_at desc);
