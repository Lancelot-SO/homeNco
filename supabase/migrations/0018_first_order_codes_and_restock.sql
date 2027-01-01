-- 0018 Two rules the admin already shows, now applied:
--   a "first order only" discount code is refused for a customer who has ordered before;
--   a return marked received puts its items back in stock (not when it came back damaged or faulty).
-- Both functions are the earlier ones (0008, 0012) with that one addition each.

create or replace function public.find_discount(p_store text, p_code text, p_subtotal numeric, p_customer uuid)
returns public.discounts
language plpgsql stable security definer
set search_path = ''
as $$
declare
  d      public.discounts;
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_used int;
begin
  if v_code = '' then
    raise exception 'Enter a discount code';
  end if;
  select * into d from public.discounts where upper(code) = v_code and (store_id is null or store_id = p_store);
  if not found or not d.is_active or d.starts_at > now() then
    raise exception '% isn’t a valid code', v_code;
  end if;
  if d.ends_at is not null and d.ends_at <= now() then
    raise exception '% has expired', v_code;
  end if;
  if d.usage_limit is not null and d.used_count >= d.usage_limit then
    raise exception '% has been used up', v_code;
  end if;
  if coalesce(p_subtotal, 0) < d.min_spend then
    raise exception '% needs a basket of GHS % or more', v_code, trim(to_char(d.min_spend, 'FM999G999G990D00'));
  end if;
  if d.per_customer_limit is not null and p_customer is not null then
    select count(*) into v_used from public.orders o
     where o.customer_id = p_customer and upper(o.discount_code) = v_code and o.status <> 'cancelled';
    if v_used >= d.per_customer_limit then
      raise exception 'You have already used %', v_code;
    end if;
  end if;
  -- A code for first orders only: not for a customer who has ordered before.
  if coalesce(d.applies_to ->> 'first_order', 'false') = 'true' and p_customer is not null
     and exists (select 1 from public.orders o where o.customer_id = p_customer and o.status <> 'cancelled') then
    raise exception '% is for first orders only', v_code;
  end if;
  return d;
end;
$$;

create or replace function public.admin_set_return_status(p_number text, p_status text, p_reason text default null)
returns public.returns
language plpgsql security definer
set search_path = ''
as $$
declare
  r        public.returns;
  o        public.orders;
  v_status public.return_status;
  v_reason text := nullif(left(btrim(coalesce(p_reason, '')), 200), '');
  v_amount numeric(12,2);
  v_text   text;
  v_line   record;
  v_after  int;
begin
  if not public.is_staff() then
    raise exception 'Only staff can change a return';
  end if;
  begin
    v_status := p_status::public.return_status;
  exception when others then
    raise exception 'Unknown return status "%"', p_status;
  end;

  select * into r from public.returns where upper(number) = upper(btrim(coalesce(p_number, ''))) for update;
  if not found then
    raise exception 'We can’t find that return';
  end if;
  if r.status = v_status then
    return r;
  end if;
  if r.status in ('refunded', 'rejected') then
    raise exception 'This return is finished and can no longer be changed';
  end if;
  if v_status = 'requested' then
    raise exception 'A return can’t go back to requested';
  end if;
  select * into o from public.orders where id = r.order_id;

  if v_status = 'refunded' and r.resolution = 'refund' then
    if o.payment_status not in ('paid', 'partially_refunded') then
      raise exception 'This order has no payment to refund. Choose an exchange or store credit, or reject the return';
    end if;
    v_amount := least(r.refund_amount, o.total - o.refunded_amount);
    if v_amount > 0 then
      perform public.admin_record_refund(o.number, v_amount, 'Return ' || r.number);
    end if;
  end if;

  update public.returns
     set status      = v_status,
         resolved_at = case when v_status in ('refunded', 'rejected') then now() else resolved_at end,
         staff_note  = case when v_status = 'rejected' then v_reason else staff_note end
   where id = r.id
  returning * into r;

  -- What came back goes on the shelf again, unless it was returned as damaged or faulty.
  if v_status = 'received' and r.reason !~* '(damag|fault)' then
    for v_line in
      select i.variant_id, ri.quantity
        from public.return_items ri
        join public.order_items i on i.id = ri.order_item_id
       where ri.return_id = r.id and i.variant_id is not null
    loop
      update public.product_variants v set on_hand = v.on_hand + v_line.quantity where v.id = v_line.variant_id
      returning v.on_hand into v_after;
      if found then
        insert into public.stock_movements (variant_id, change, on_hand_after, reason, reference, actor_id)
        values (v_line.variant_id, v_line.quantity, v_after, 'Return', r.number, (select auth.uid()));
      end if;
    end loop;
  end if;

  v_text := case v_status
    when 'approved' then 'Return approved'
    when 'pickup_booked' then 'Pickup booked'
    when 'received' then 'Item received at the store'
    when 'rejected' then 'Return rejected' || coalesce(' · ' || v_reason, '')
    else case r.resolution when 'exchange' then 'Replacement sent' when 'store_credit' then 'Store credit given' else 'Refund sent' end
  end;
  -- The return's number is kept in the message so each return's own story can be picked out of the order's.
  insert into public.order_events (order_id, kind, message, is_public, actor_id)
  values (r.order_id, 'return_' || v_status::text, v_text || ' (' || r.number || ')', true, (select auth.uid()));
  return r;
end;
$$;
