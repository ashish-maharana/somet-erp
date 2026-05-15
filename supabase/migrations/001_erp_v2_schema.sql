create extension if not exists "pgcrypto";

create type public.erp_inquiry_stage as enum ('new_inquiry', 'drawing_stage', 'quotation_stage', 'order_confirmed', 'lost', 'archived');
create type public.erp_project_status as enum ('active', 'closed', 'archived');
create type public.erp_workflow_step_status as enum ('pending', 'in_progress', 'completed', 'blocked', 'skipped');
create type public.erp_visit_type as enum ('planned', 'unplanned');
create type public.erp_service_urgency as enum ('normal', 'urgent', 'emergency');
create type public.erp_service_status as enum ('open', 'assigned', 'in_progress', 'resolved', 'closed');
create type public.erp_notification_type as enum ('order_confirmed', 'stage_changed', 'service_due', 'service_request_created', 'supervisor_assigned', 'file_uploaded');
create type public.erp_file_owner_type as enum ('inquiry', 'project', 'site_visit', 'service_request', 'service_visit');
create type public.erp_assignment_owner_type as enum ('inquiry', 'project', 'site_visit', 'service_request');

create table public.erp_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.erp_roles (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table public.erp_permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  module text not null,
  action text not null,
  description text
);

create table public.erp_user_roles (
  user_id uuid not null references public.erp_profiles(id) on delete cascade,
  role_id uuid not null references public.erp_roles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

create table public.erp_role_permissions (
  role_id uuid not null references public.erp_roles(id) on delete cascade,
  permission_id uuid not null references public.erp_permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);

create table public.erp_clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  location text,
  created_by uuid references public.erp_profiles(id),
  updated_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.erp_inquiries (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.erp_clients(id),
  product_interest text,
  source text,
  architect_name text,
  pmc_name text,
  site_architect_name text,
  site_pmc_name text,
  notes text,
  stage public.erp_inquiry_stage not null default 'new_inquiry',
  quotation_status text,
  commitment_date date,
  archived_at timestamptz,
  lost_reason text,
  created_by uuid references public.erp_profiles(id),
  updated_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.erp_followups (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.erp_inquiries(id) on delete cascade,
  type text not null default 'general',
  notes text not null,
  due_at timestamptz,
  completed_at timestamptz,
  created_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now()
);

create table public.erp_orders (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null unique references public.erp_inquiries(id),
  order_code text not null unique,
  confirmed_at timestamptz not null default now(),
  confirmed_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now()
);

create table public.erp_projects (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.erp_orders(id) on delete cascade,
  client_id uuid not null references public.erp_clients(id),
  status public.erp_project_status not null default 'active',
  supervisor_id uuid references public.erp_profiles(id),
  execution_start_date date,
  execution_end_date date,
  service_due_at date,
  closed_at timestamptz,
  archived_at timestamptz,
  created_by uuid references public.erp_profiles(id),
  updated_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.erp_workflow_templates (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.erp_workflow_steps (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.erp_workflow_templates(id) on delete cascade,
  key text not null,
  name text not null,
  sort_order integer not null,
  is_closing_step boolean not null default false,
  unique (template_id, key),
  unique (template_id, sort_order)
);

create table public.erp_project_workflow_steps (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.erp_projects(id) on delete cascade,
  workflow_step_id uuid not null references public.erp_workflow_steps(id),
  status public.erp_workflow_step_status not null default 'pending',
  assigned_to uuid references public.erp_profiles(id),
  notes text,
  started_at timestamptz,
  completed_at timestamptz,
  completed_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (project_id, workflow_step_id)
);

create table public.erp_operation_logs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.erp_projects(id) on delete cascade,
  workflow_step_id uuid references public.erp_workflow_steps(id),
  message text not null,
  metadata jsonb not null default '{}',
  created_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now()
);

create table public.erp_site_visits (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.erp_projects(id) on delete cascade,
  supervisor_id uuid references public.erp_profiles(id),
  visit_date date not null,
  visit_time time,
  visit_type public.erp_visit_type not null,
  activities text[] not null default '{}',
  notes text,
  created_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.erp_service_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.erp_projects(id),
  client_id uuid references public.erp_clients(id),
  client_name_manual text,
  issue_description text not null,
  urgency public.erp_service_urgency not null default 'normal',
  assigned_to uuid references public.erp_profiles(id),
  status public.erp_service_status not null default 'open',
  scheduled_at timestamptz,
  resolved_at timestamptz,
  closed_at timestamptz,
  created_by uuid references public.erp_profiles(id),
  updated_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.erp_service_visits (
  id uuid primary key default gen_random_uuid(),
  service_request_id uuid not null references public.erp_service_requests(id) on delete cascade,
  assigned_to uuid references public.erp_profiles(id),
  scheduled_date date not null,
  notes text,
  completed_at timestamptz,
  created_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now()
);

create table public.erp_files (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'erp-files',
  path text not null unique,
  file_name text not null,
  mime_type text,
  size_bytes bigint,
  uploaded_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now()
);

create table public.erp_file_links (
  id uuid primary key default gen_random_uuid(),
  file_id uuid not null references public.erp_files(id) on delete cascade,
  owner_type public.erp_file_owner_type not null,
  owner_id uuid not null,
  label text,
  created_at timestamptz not null default now()
);

create table public.erp_assignments (
  id uuid primary key default gen_random_uuid(),
  owner_type public.erp_assignment_owner_type not null,
  owner_id uuid not null,
  assigned_to uuid not null references public.erp_profiles(id),
  assigned_by uuid references public.erp_profiles(id),
  role_context text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.erp_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid references public.erp_profiles(id) on delete cascade,
  type public.erp_notification_type not null,
  title text not null,
  body text,
  link_href text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.erp_activity_logs (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  action text not null,
  description text not null,
  before_data jsonb,
  after_data jsonb,
  created_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now()
);

create index erp_inquiries_stage_idx on public.erp_inquiries(stage);
create index erp_inquiries_commitment_date_idx on public.erp_inquiries(commitment_date);
create index erp_projects_status_idx on public.erp_projects(status);
create index erp_project_steps_project_idx on public.erp_project_workflow_steps(project_id);
create index erp_site_visits_date_idx on public.erp_site_visits(visit_date);
create index erp_service_requests_status_idx on public.erp_service_requests(status);
create index erp_notifications_recipient_read_idx on public.erp_notifications(recipient_id, is_read);
create index erp_activity_logs_entity_idx on public.erp_activity_logs(entity_type, entity_id);

alter table public.erp_profiles enable row level security;
alter table public.erp_roles enable row level security;
alter table public.erp_permissions enable row level security;
alter table public.erp_user_roles enable row level security;
alter table public.erp_role_permissions enable row level security;
alter table public.erp_clients enable row level security;
alter table public.erp_inquiries enable row level security;
alter table public.erp_followups enable row level security;
alter table public.erp_orders enable row level security;
alter table public.erp_projects enable row level security;
alter table public.erp_workflow_templates enable row level security;
alter table public.erp_workflow_steps enable row level security;
alter table public.erp_project_workflow_steps enable row level security;
alter table public.erp_operation_logs enable row level security;
alter table public.erp_site_visits enable row level security;
alter table public.erp_service_requests enable row level security;
alter table public.erp_service_visits enable row level security;
alter table public.erp_files enable row level security;
alter table public.erp_file_links enable row level security;
alter table public.erp_assignments enable row level security;
alter table public.erp_notifications enable row level security;
alter table public.erp_activity_logs enable row level security;

create policy "erp authenticated read profiles" on public.erp_profiles for select to authenticated using (true);
create policy "erp authenticated read roles" on public.erp_roles for select to authenticated using (true);
create policy "erp authenticated read permissions" on public.erp_permissions for select to authenticated using (true);
create policy "erp users read own notifications" on public.erp_notifications for select to authenticated using (recipient_id = auth.uid());
create policy "erp users update own notifications" on public.erp_notifications for update to authenticated using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

-- Application writes use server-side Supabase clients with the service role key.
