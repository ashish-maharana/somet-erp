-- Draft mapping script for controlled migration after v2 has been reviewed.
-- Do not run blindly in production. Review duplicates and user/profile mappings first.

insert into public.erp_clients (name, phone, location, created_at)
select distinct on (i.customer_name, i.phone)
  i.customer_name,
  i.phone,
  i.location,
  coalesce(i.created_at, now())
from public.inquiries i
where i.customer_name is not null;

insert into public.erp_inquiries (
  client_id,
  product_interest,
  source,
  architect_name,
  pmc_name,
  site_architect_name,
  site_pmc_name,
  notes,
  stage,
  quotation_status,
  commitment_date,
  archived_at,
  created_at
)
select
  c.id,
  i.product_interest,
  i.source,
  i.architect,
  i.pmc,
  i.site_architect,
  i.site_pmc,
  i.notes,
  case i.stage
    when 'Drawing Stage' then 'drawing_stage'::public.erp_inquiry_stage
    when 'Quotation Stage' then 'quotation_stage'::public.erp_inquiry_stage
    when 'Order Confirmed' then 'order_confirmed'::public.erp_inquiry_stage
    when 'Lost' then 'lost'::public.erp_inquiry_stage
    when 'Archived' then 'archived'::public.erp_inquiry_stage
    else 'new_inquiry'::public.erp_inquiry_stage
  end,
  i.quotation_stage,
  i.commitment_date,
  i.archived_at,
  coalesce(i.created_at, now())
from public.inquiries i
join public.erp_clients c on c.name = i.customer_name and coalesce(c.phone, '') = coalesce(i.phone, '');
