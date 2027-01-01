-- 0012 Admin returns: lets staff move a return through its steps from the admin's Returns screens.
--
-- Staff already read returns and may edit them directly (see the access rules in 0004). The function here does
-- the step changes, so the order's story and its refund totals stay in step with the return:
--   admin_set_return_status()  approve, book the pickup, mark received, close (refund, exchange or store
--                              credit) or reject a return
-- Closing a return with a refund notes the refund against the order through admin_record_refund() (0010),
-- so it needs an owner or manager and, like every refund for now, moves no money. Nothing here puts the
-- item back on the shelf: staff adjust the stock themselves once they have checked the item can be sold.

-- p_status is a return_status. p_reason is why it was rejected.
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

revoke all on function public.admin_set_return_status(text, text, text) from public, anon;
grant execute on function public.admin_set_return_status(text, text, text) to authenticated;
