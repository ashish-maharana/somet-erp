insert into public.erp_roles (key, name, description) values
  ('admin', 'Admin', 'Full ERP administration'),
  ('sales', 'Sales', 'Inquiry and quotation workflows'),
  ('operations', 'Operations', 'Execution workflow ownership'),
  ('supervisor', 'Supervisor', 'Site visits and assigned project updates'),
  ('service_team', 'Service Team', 'After-sales service workflows')
on conflict (key) do nothing;

insert into public.erp_permissions (key, module, action, description) values
  ('dashboard.read', 'dashboard', 'read', 'View dashboard'),
  ('sales.read', 'sales', 'read', 'View sales inquiries'),
  ('sales.write', 'sales', 'write', 'Create and update inquiries'),
  ('sales.confirm_order', 'sales', 'confirm_order', 'Confirm inquiry as order'),
  ('operations.read', 'operations', 'read', 'View operations'),
  ('operations.write', 'operations', 'write', 'Update operation workflow'),
  ('visits.read', 'visits', 'read', 'View site visits'),
  ('visits.write', 'visits', 'write', 'Create and update site visits'),
  ('service.read', 'service', 'read', 'View service requests'),
  ('service.write', 'service', 'write', 'Create and update service requests'),
  ('archive.read', 'archive', 'read', 'View archive'),
  ('archive.write', 'archive', 'write', 'Restore archived records'),
  ('notifications.read', 'notifications', 'read', 'View notifications'),
  ('team.manage', 'team', 'manage', 'Manage team and permissions'),
  ('files.write', 'files', 'write', 'Upload ERP files')
on conflict (key) do nothing;

insert into public.erp_role_permissions (role_id, permission_id)
select r.id, p.id
from public.erp_roles r
cross join public.erp_permissions p
where r.key = 'admin'
on conflict do nothing;

insert into public.erp_role_permissions (role_id, permission_id)
select r.id, p.id
from public.erp_roles r
join public.erp_permissions p on p.key in ('dashboard.read', 'sales.read', 'sales.write', 'sales.confirm_order', 'files.write', 'notifications.read')
where r.key = 'sales'
on conflict do nothing;

insert into public.erp_role_permissions (role_id, permission_id)
select r.id, p.id
from public.erp_roles r
join public.erp_permissions p on p.key in ('dashboard.read', 'operations.read', 'operations.write', 'visits.read', 'files.write', 'notifications.read')
where r.key = 'operations'
on conflict do nothing;

insert into public.erp_role_permissions (role_id, permission_id)
select r.id, p.id
from public.erp_roles r
join public.erp_permissions p on p.key in ('dashboard.read', 'operations.read', 'visits.read', 'visits.write', 'files.write', 'notifications.read')
where r.key = 'supervisor'
on conflict do nothing;

insert into public.erp_role_permissions (role_id, permission_id)
select r.id, p.id
from public.erp_roles r
join public.erp_permissions p on p.key in ('dashboard.read', 'service.read', 'service.write', 'files.write', 'notifications.read')
where r.key = 'service_team'
on conflict do nothing;

insert into public.erp_workflow_templates (key, name) values
  ('default_operations', 'Default Operations Workflow')
on conflict (key) do nothing;

insert into public.erp_workflow_steps (template_id, key, name, sort_order, is_closing_step)
select t.id, step.key, step.name, step.sort_order, step.is_closing_step
from public.erp_workflow_templates t
cross join (values
  ('procurement_sent', 'Procurement Sent', 10, false),
  ('final_measurements', 'Final Measurements', 20, false),
  ('products_received', 'Products Received', 30, false),
  ('cutting_done', 'Cutting Done', 40, false),
  ('frame_installation', 'Frame Installation', 50, false),
  ('glass_measurement', 'Glass Measurement', 60, false),
  ('hardware_ordered', 'Hardware Ordered', 70, false),
  ('glass_installation', 'Glass Installation', 80, false),
  ('job_closed', 'Job Closed', 90, true)
) as step(key, name, sort_order, is_closing_step)
where t.key = 'default_operations'
on conflict (template_id, key) do nothing;
