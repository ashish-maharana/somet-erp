-- Ensure one order per inquiry at DB level even on legacy environments.
create unique index if not exists erp_orders_inquiry_id_uidx on public.erp_orders (inquiry_id);

create or replace function public.erp_confirm_inquiry_order(
  p_inquiry_id uuid,
  p_user_id uuid
)
returns table(order_code text, project_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_client_id uuid;
  v_stage public.erp_inquiry_stage;
  v_order_id uuid;
  v_project_id uuid;
  v_next_number bigint;
  v_order_code text;
begin
  if p_inquiry_id is null or p_user_id is null then
    raise exception 'Inquiry and user are required.';
  end if;

  -- Serialize order-code generation to avoid duplicate order_code races.
  perform pg_advisory_xact_lock(hashtext('erp_orders_order_code_lock'));

  select i.client_id, i.stage
  into v_client_id, v_stage
  from public.erp_inquiries i
  where i.id = p_inquiry_id
  for update;

  if not found then
    raise exception 'Inquiry not found.';
  end if;

  if v_stage in ('lost', 'archived') then
    raise exception 'Lost or archived inquiries cannot be confirmed as orders.';
  end if;

  if v_stage = 'order_confirmed' then
    raise exception 'This inquiry is already confirmed as an order.';
  end if;

  if exists (select 1 from public.erp_orders o where o.inquiry_id = p_inquiry_id) then
    raise exception 'This inquiry is already confirmed as an order.';
  end if;

  select coalesce(max((regexp_match(o.order_code, '^SL([0-9]+)$'))[1]::bigint), 0) + 1
  into v_next_number
  from public.erp_orders o;

  v_order_code := 'SL' || lpad(v_next_number::text, 5, '0');

  insert into public.erp_orders (inquiry_id, order_code, confirmed_by)
  values (p_inquiry_id, v_order_code, p_user_id)
  returning id into v_order_id;

  insert into public.erp_projects (order_id, client_id, created_by, updated_by)
  values (v_order_id, v_client_id, p_user_id, p_user_id)
  returning id into v_project_id;

  insert into public.erp_project_workflow_steps (project_id, workflow_step_id)
  select v_project_id, ws.id
  from public.erp_workflow_steps ws
  join public.erp_workflow_templates wt on wt.id = ws.template_id
  where wt.key = 'default_operations'
  order by ws.sort_order;

  update public.erp_inquiries
  set stage = 'order_confirmed',
      updated_by = p_user_id,
      updated_at = now()
  where id = p_inquiry_id;

  return query select v_order_code, v_project_id;
end;
$$;

grant execute on function public.erp_confirm_inquiry_order(uuid, uuid) to service_role;
