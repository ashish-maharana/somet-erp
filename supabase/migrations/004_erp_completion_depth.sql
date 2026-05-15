create type public.erp_quotation_status as enum ('draft', 'sent', 'approved', 'rejected', 'expired');

create table public.erp_quotations (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.erp_inquiries(id) on delete cascade,
  quotation_number text not null,
  revision integer not null default 1,
  amount numeric(14, 2),
  status public.erp_quotation_status not null default 'draft',
  sent_at timestamptz,
  approved_at timestamptz,
  notes text,
  created_by uuid references public.erp_profiles(id),
  updated_by uuid references public.erp_profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (inquiry_id, revision),
  unique (quotation_number)
);

alter table public.erp_project_workflow_steps
  add column if not exists due_date date,
  add column if not exists is_required boolean not null default true,
  add column if not exists blocked_reason text;

alter table public.erp_quotations enable row level security;

create index erp_quotations_inquiry_idx on public.erp_quotations(inquiry_id);
create index erp_quotations_status_idx on public.erp_quotations(status);
create index erp_project_steps_due_idx on public.erp_project_workflow_steps(due_date);
