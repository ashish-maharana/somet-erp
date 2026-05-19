-- SOMET ERP full dummy seed (UUID-safe, module-wide)
-- Purpose:
-- 1) Populate realistic linked data across Sales, Operations, Visits, Service, Archive, Notifications, Activity, Files, Quotations.
-- 2) Ensure all records are tied to one existing admin user for created/updated/assigned flows.
--
-- Prerequisites:
-- 1) Run all migrations first.
-- 2) Ensure an admin auth user/profile exists (via bootstrap-admin script).
-- 3) Update the admin email below if needed.
--
-- Usage:
-- Run this in Supabase SQL Editor.

begin;

do $$
declare
  v_admin_email text := 'admin@somet.com';
  v_admin_id uuid;
  v_workflow_template_id uuid;

  -- Fixed UUIDs for deterministic/re-runnable seeds.
  c_client_a uuid := '11111111-1111-4111-8111-111111111111';
  c_client_b uuid := '22222222-2222-4222-8222-222222222222';
  c_client_c uuid := '33333333-3333-4333-8333-333333333333';
  c_client_d uuid := '44444444-4444-4444-8444-444444444444';

  c_inquiry_new uuid := 'aaaaaaa1-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
  c_inquiry_draw uuid := 'aaaaaaa2-aaaa-4aaa-8aaa-aaaaaaaaaaa2';
  c_inquiry_quote uuid := 'aaaaaaa3-aaaa-4aaa-8aaa-aaaaaaaaaaa3';
  c_inquiry_order uuid := 'aaaaaaa4-aaaa-4aaa-8aaa-aaaaaaaaaaa4';
  c_inquiry_lost uuid := 'aaaaaaa5-aaaa-4aaa-8aaa-aaaaaaaaaaa5';

  c_followup_1 uuid := 'bbbbbbb1-bbbb-4bbb-8bbb-bbbbbbbbbbb1';
  c_followup_2 uuid := 'bbbbbbb2-bbbb-4bbb-8bbb-bbbbbbbbbbb2';
  c_followup_3 uuid := 'bbbbbbb3-bbbb-4bbb-8bbb-bbbbbbbbbbb3';

  c_order_1 uuid := 'ccccccc1-cccc-4ccc-8ccc-ccccccccccc1';
  c_project_1 uuid := 'ddddddd1-dddd-4ddd-8ddd-ddddddddddd1';

  c_visit_1 uuid := 'eeeeeee1-eeee-4eee-8eee-eeeeeeeeeee1';
  c_visit_2 uuid := 'eeeeeee2-eeee-4eee-8eee-eeeeeeeeeee2';

  c_service_1 uuid := 'fffffff1-ffff-4fff-8fff-fffffffffff1';
  c_service_2 uuid := 'fffffff2-ffff-4fff-8fff-fffffffffff2';
  c_service_visit_1 uuid := '99999991-9999-4999-8999-999999999991';

  c_file_1 uuid := '12121212-1212-4121-8121-121212121212';
  c_file_2 uuid := '13131313-1313-4131-8131-131313131313';
  c_file_3 uuid := '14141414-1414-4141-8141-141414141414';

  c_quote_1 uuid := '15151515-1515-4151-8151-151515151515';
  c_quote_2 uuid := '16161616-1616-4161-8161-161616161616';

  c_assignment_1 uuid := '17171717-1717-4171-8171-171717171717';
  c_assignment_2 uuid := '18181818-1818-4181-8181-181818181818';

  c_notification_1 uuid := '19191919-1919-4191-8191-191919191919';
  c_notification_2 uuid := '20202020-2020-4202-8202-202020202020';
  c_notification_3 uuid := '21212121-2121-4212-8212-212121212121';

  c_activity_1 uuid := '23232323-2323-4232-8232-232323232323';
  c_activity_2 uuid := '24242424-2424-4242-8242-242424242424';
  c_activity_3 uuid := '25252525-2525-4252-8252-252525252525';
  c_activity_4 uuid := '26262626-2626-4262-8262-262626262626';
  c_activity_5 uuid := '27272727-2727-4272-8272-272727272727';
begin
  select p.id into v_admin_id
  from public.erp_profiles p
  join auth.users u on u.id = p.id
  where lower(u.email) = lower(v_admin_email)
  limit 1;

  if v_admin_id is null then
    raise exception 'Admin profile not found for email % (run bootstrap-admin or update v_admin_email in this script)', v_admin_email;
  end if;

  select id into v_workflow_template_id
  from public.erp_workflow_templates
  where key = 'default_operations'
  limit 1;

  if v_workflow_template_id is null then
    raise exception 'Workflow template default_operations not found. Run migration seed 002 first.';
  end if;

  -- Clients
  insert into public.erp_clients (id, name, phone, location, created_by, updated_by)
  values
    (c_client_a, 'Apex Builders Pvt Ltd', '+91-9000000001', 'Bengaluru', v_admin_id, v_admin_id),
    (c_client_b, 'BlueStone Infra', '+91-9000000002', 'Hyderabad', v_admin_id, v_admin_id),
    (c_client_c, 'Crescent Homes', '+91-9000000003', 'Pune', v_admin_id, v_admin_id),
    (c_client_d, 'Delta Residency', '+91-9000000004', 'Chennai', v_admin_id, v_admin_id)
  on conflict (id) do update set
    name = excluded.name,
    phone = excluded.phone,
    location = excluded.location,
    updated_by = excluded.updated_by,
    updated_at = now();

  -- Inquiries (covering multiple stages)
  insert into public.erp_inquiries
    (id, client_id, product_interest, source, architect_name, pmc_name, notes, stage, quotation_status, commitment_date, created_by, updated_by, lost_reason)
  values
    (c_inquiry_new, c_client_a, 'Sliding windows', 'Referral', 'Ar. Menon', 'PMC Axis', 'Initial site discussion complete', 'new_inquiry', null, current_date + 10, v_admin_id, v_admin_id, null),
    (c_inquiry_draw, c_client_b, 'ACP facade', 'Website', 'Ar. Shah', 'PMC Vertex', 'Waiting for final drawings', 'drawing_stage', null, current_date + 15, v_admin_id, v_admin_id, null),
    (c_inquiry_quote, c_client_c, 'Toughened glass partition', 'Phone', 'Ar. Iyer', 'PMC Core', 'Quotation under negotiation', 'quotation_stage', 'sent', current_date + 7, v_admin_id, v_admin_id, null),
    (c_inquiry_order, c_client_d, 'Curtain wall package', 'Walk-in', 'Ar. Khan', 'PMC Prime', 'Order converted', 'order_confirmed', 'approved', current_date - 2, v_admin_id, v_admin_id, null),
    (c_inquiry_lost, c_client_a, 'Shower enclosure', 'Website', 'Ar. Nair', 'PMC Link', 'Budget mismatch', 'lost', 'rejected', current_date - 20, v_admin_id, v_admin_id, 'Price constraints')
  on conflict (id) do update set
    client_id = excluded.client_id,
    product_interest = excluded.product_interest,
    source = excluded.source,
    architect_name = excluded.architect_name,
    pmc_name = excluded.pmc_name,
    notes = excluded.notes,
    stage = excluded.stage,
    quotation_status = excluded.quotation_status,
    commitment_date = excluded.commitment_date,
    updated_by = excluded.updated_by,
    updated_at = now(),
    lost_reason = excluded.lost_reason;

  -- Followups
  insert into public.erp_followups (id, inquiry_id, type, notes, due_at, completed_at, created_by)
  values
    (c_followup_1, c_inquiry_new, 'call', 'Customer requested revised dimensions.', now() + interval '2 days', null, v_admin_id),
    (c_followup_2, c_inquiry_quote, 'meeting', 'Quotation walkthrough with procurement team.', now() + interval '1 day', null, v_admin_id),
    (c_followup_3, c_inquiry_order, 'handoff', 'Sales to operations handover completed.', now() - interval '1 day', now() - interval '12 hours', v_admin_id)
  on conflict (id) do update set
    inquiry_id = excluded.inquiry_id,
    type = excluded.type,
    notes = excluded.notes,
    due_at = excluded.due_at,
    completed_at = excluded.completed_at,
    created_by = excluded.created_by;

  -- Order and project for converted inquiry
  insert into public.erp_orders (id, inquiry_id, order_code, confirmed_by)
  values
    (c_order_1, c_inquiry_order, 'SL10001', v_admin_id)
  on conflict (id) do update set
    inquiry_id = excluded.inquiry_id,
    order_code = excluded.order_code,
    confirmed_by = excluded.confirmed_by;

  insert into public.erp_projects
    (id, order_id, client_id, status, supervisor_id, execution_start_date, execution_end_date, service_due_at, created_by, updated_by)
  values
    (c_project_1, c_order_1, c_client_d, 'active', v_admin_id, current_date - 5, current_date + 25, current_date + 180, v_admin_id, v_admin_id)
  on conflict (id) do update set
    order_id = excluded.order_id,
    client_id = excluded.client_id,
    status = excluded.status,
    supervisor_id = excluded.supervisor_id,
    execution_start_date = excluded.execution_start_date,
    execution_end_date = excluded.execution_end_date,
    service_due_at = excluded.service_due_at,
    updated_by = excluded.updated_by,
    updated_at = now();

  -- Workflow steps for the project
  insert into public.erp_project_workflow_steps
    (project_id, workflow_step_id, status, assigned_to, notes, due_date, is_required, blocked_reason, started_at, completed_at, completed_by)
  select
    c_project_1,
    ws.id,
    case
      when ws.key in ('procurement_sent', 'final_measurements') then 'completed'::public.erp_workflow_step_status
      when ws.key = 'products_received' then 'in_progress'::public.erp_workflow_step_status
      when ws.key = 'hardware_ordered' then 'blocked'::public.erp_workflow_step_status
      else 'pending'::public.erp_workflow_step_status
    end as status,
    v_admin_id,
    case
      when ws.key = 'hardware_ordered' then 'Vendor delay on hardware lot.'
      else 'Auto-seeded workflow state'
    end,
    current_date + (ws.sort_order / 10),
    true,
    case when ws.key = 'hardware_ordered' then 'Awaiting supplier dispatch' else null end,
    case when ws.key in ('products_received') then now() - interval '1 day' else null end,
    case when ws.key in ('procurement_sent', 'final_measurements') then now() - interval '2 days' else null end,
    case when ws.key in ('procurement_sent', 'final_measurements') then v_admin_id else null end
  from public.erp_workflow_steps ws
  where ws.template_id = v_workflow_template_id
  on conflict (project_id, workflow_step_id) do update set
    status = excluded.status,
    assigned_to = excluded.assigned_to,
    notes = excluded.notes,
    due_date = excluded.due_date,
    is_required = excluded.is_required,
    blocked_reason = excluded.blocked_reason,
    started_at = excluded.started_at,
    completed_at = excluded.completed_at,
    completed_by = excluded.completed_by,
    updated_at = now();

  -- Operation logs
  insert into public.erp_operation_logs (project_id, workflow_step_id, message, metadata, created_by)
  select c_project_1, ws.id, 'Step updated during dummy seed', jsonb_build_object('seed', true, 'step_key', ws.key), v_admin_id
  from public.erp_workflow_steps ws
  where ws.template_id = v_workflow_template_id and ws.key in ('procurement_sent', 'products_received', 'hardware_ordered')
  on conflict do nothing;

  -- Site visits
  insert into public.erp_site_visits
    (id, project_id, supervisor_id, visit_date, visit_time, visit_type, activities, notes, created_by)
  values
    (c_visit_1, c_project_1, v_admin_id, current_date - 1, time '10:30', 'planned', array['Measurement check', 'Frame alignment'], 'Visit completed with minor observations', v_admin_id),
    (c_visit_2, c_project_1, v_admin_id, current_date + 3, time '14:00', 'unplanned', array['Client review'], 'Follow-up client inspection visit', v_admin_id)
  on conflict (id) do update set
    project_id = excluded.project_id,
    supervisor_id = excluded.supervisor_id,
    visit_date = excluded.visit_date,
    visit_time = excluded.visit_time,
    visit_type = excluded.visit_type,
    activities = excluded.activities,
    notes = excluded.notes,
    updated_at = now();

  -- Service requests and visits
  insert into public.erp_service_requests
    (id, project_id, client_id, client_name_manual, issue_description, urgency, assigned_to, status, scheduled_at, resolved_at, closed_at, created_by, updated_by)
  values
    (c_service_1, c_project_1, c_client_d, null, 'Handle misalignment reported on sliding panel.', 'urgent', v_admin_id, 'in_progress', now() + interval '1 day', null, null, v_admin_id, v_admin_id),
    (c_service_2, null, null, 'Walk-in customer (manual)', 'General maintenance inquiry for old installation.', 'normal', v_admin_id, 'open', now() + interval '4 days', null, null, v_admin_id, v_admin_id)
  on conflict (id) do update set
    project_id = excluded.project_id,
    client_id = excluded.client_id,
    client_name_manual = excluded.client_name_manual,
    issue_description = excluded.issue_description,
    urgency = excluded.urgency,
    assigned_to = excluded.assigned_to,
    status = excluded.status,
    scheduled_at = excluded.scheduled_at,
    resolved_at = excluded.resolved_at,
    closed_at = excluded.closed_at,
    updated_by = excluded.updated_by,
    updated_at = now();

  insert into public.erp_service_visits
    (id, service_request_id, assigned_to, scheduled_date, notes, completed_at, created_by)
  values
    (c_service_visit_1, c_service_1, v_admin_id, current_date + 1, 'Inspect and realign panel hardware.', null, v_admin_id)
  on conflict (id) do update set
    service_request_id = excluded.service_request_id,
    assigned_to = excluded.assigned_to,
    scheduled_date = excluded.scheduled_date,
    notes = excluded.notes,
    completed_at = excluded.completed_at;

  -- Quotations
  insert into public.erp_quotations
    (id, inquiry_id, quotation_number, revision, amount, status, sent_at, approved_at, notes, created_by, updated_by)
  values
    (c_quote_1, c_inquiry_quote, 'QT-A3-R1', 1, 425000.00, 'sent', now() - interval '3 days', null, 'Initial commercial submission', v_admin_id, v_admin_id),
    (c_quote_2, c_inquiry_quote, 'QT-A3-R2', 2, 410000.00, 'draft', null, null, 'Revised after value engineering', v_admin_id, v_admin_id)
  on conflict (id) do update set
    inquiry_id = excluded.inquiry_id,
    quotation_number = excluded.quotation_number,
    revision = excluded.revision,
    amount = excluded.amount,
    status = excluded.status,
    sent_at = excluded.sent_at,
    approved_at = excluded.approved_at,
    notes = excluded.notes,
    updated_by = excluded.updated_by,
    updated_at = now();

  -- Files and links (metadata only, paths are synthetic)
  insert into public.erp_files (id, bucket, path, file_name, mime_type, size_bytes, uploaded_by)
  values
    (c_file_1, 'erp-files', 'inquiry/' || c_inquiry_quote::text || '/seed-drawing.pdf', 'seed-drawing.pdf', 'application/pdf', 245760, v_admin_id),
    (c_file_2, 'erp-files', 'project/' || c_project_1::text || '/seed-site-photo.jpg', 'seed-site-photo.jpg', 'image/jpeg', 180512, v_admin_id),
    (c_file_3, 'erp-files', 'service_request/' || c_service_1::text || '/seed-service-note.pdf', 'seed-service-note.pdf', 'application/pdf', 95312, v_admin_id)
  on conflict (id) do update set
    bucket = excluded.bucket,
    path = excluded.path,
    file_name = excluded.file_name,
    mime_type = excluded.mime_type,
    size_bytes = excluded.size_bytes,
    uploaded_by = excluded.uploaded_by;

  insert into public.erp_file_links (file_id, owner_type, owner_id, label)
  values
    (c_file_1, 'inquiry', c_inquiry_quote, 'Quotation attachment'),
    (c_file_2, 'project', c_project_1, 'Site progress image'),
    (c_file_3, 'service_request', c_service_1, 'Service assessment note')
  on conflict do nothing;

  -- Assignments
  insert into public.erp_assignments (id, owner_type, owner_id, assigned_to, assigned_by, role_context, active)
  values
    (c_assignment_1, 'project', c_project_1, v_admin_id, v_admin_id, 'supervisor', true),
    (c_assignment_2, 'service_request', c_service_1, v_admin_id, v_admin_id, 'service', true)
  on conflict (id) do update set
    owner_type = excluded.owner_type,
    owner_id = excluded.owner_id,
    assigned_to = excluded.assigned_to,
    assigned_by = excluded.assigned_by,
    role_context = excluded.role_context,
    active = excluded.active;

  -- Notifications
  insert into public.erp_notifications (id, recipient_id, type, title, body, link_href, is_read)
  values
    (c_notification_1, v_admin_id, 'stage_changed', 'Inquiry moved to quotation stage', 'Crescent Homes inquiry advanced to quotation stage.', '/sales/' || c_inquiry_quote::text, false),
    (c_notification_2, v_admin_id, 'supervisor_assigned', 'Project supervisor assigned', 'You were assigned to project workflow.', '/operations/' || c_project_1::text, false),
    (c_notification_3, v_admin_id, 'service_request_created', 'Service request created', 'Urgent service request has been opened.', '/service/' || c_service_1::text, true)
  on conflict (id) do update set
    recipient_id = excluded.recipient_id,
    type = excluded.type,
    title = excluded.title,
    body = excluded.body,
    link_href = excluded.link_href,
    is_read = excluded.is_read;

  -- Activity logs
  insert into public.erp_activity_logs (id, entity_type, entity_id, action, description, after_data, created_by)
  values
    (c_activity_1, 'inquiry', c_inquiry_quote, 'stage_changed', 'Inquiry moved to quotation_stage.', jsonb_build_object('stage', 'quotation_stage'), v_admin_id),
    (c_activity_2, 'inquiry', c_inquiry_quote, 'quotation_created', 'Quotation revision created.', jsonb_build_object('revision', 2), v_admin_id),
    (c_activity_3, 'project', c_project_1, 'step_updated', 'Workflow step moved to in_progress.', jsonb_build_object('step', 'products_received'), v_admin_id),
    (c_activity_4, 'service_request', c_service_1, 'service_assigned', 'Service request assigned.', jsonb_build_object('assignedTo', v_admin_id), v_admin_id),
    (c_activity_5, 'site_visit', c_visit_1, 'visit_logged', 'Planned site visit logged.', jsonb_build_object('visitType', 'planned'), v_admin_id)
  on conflict (id) do update set
    entity_type = excluded.entity_type,
    entity_id = excluded.entity_id,
    action = excluded.action,
    description = excluded.description,
    after_data = excluded.after_data,
    created_by = excluded.created_by;

  raise notice 'ERP dummy seed complete for admin % (%).', v_admin_email, v_admin_id;
end $$;

commit;

-- Optional quick verification:
-- select 'clients' as table_name, count(*) from public.erp_clients
-- union all select 'inquiries', count(*) from public.erp_inquiries
-- union all select 'orders', count(*) from public.erp_orders
-- union all select 'projects', count(*) from public.erp_projects
-- union all select 'visits', count(*) from public.erp_site_visits
-- union all select 'service_requests', count(*) from public.erp_service_requests
-- union all select 'quotations', count(*) from public.erp_quotations
-- union all select 'notifications', count(*) from public.erp_notifications
-- union all select 'activity', count(*) from public.erp_activity_logs;
