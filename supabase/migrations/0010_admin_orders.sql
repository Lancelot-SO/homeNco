-- 0010 Admin orders: what the admin's Orders screens need to work on real orders.
--
-- Staff already read and edit orders directly (see the access rules in 0004). The two functions here do the
-- changes that must stay in step with stock and money, so they cannot be half-done from the browser:
--   admin_set_order_status()  accept, pack, hold, hand to a rider, deliver or cancel an order
--   admin_record_refund()     note a refund against an order (owners and managers)
-- Stock follows the rule from 0008: placing an order holds the items (reserved), cancelling before it
-- leaves releases them, and on_hand goes down when the order is handed to a rider.

-- Moves an order on. p_status is an order_status; p_rider is the rider's or courier's name (added to the
-- riders list the first time it is used); p_reason is why it was cancelled.
create or replace function public.admin_set_order_status(p_number text, p_status text, p_rider text default null, p_reason text default null)
returns public.orders
language plpgsql security definer
set search_path = ''
as $$
declare
  o        public.orders;
  v_status public.order_status;
  v_rider  uuid;
  v_name   text := nullif(btrim(coalesce(p_rider, '')), '');
  v_line   record;
  v_after  int;
  v_text   text;
begin
  if not public.is_staff() then
    raise exception 'Only staff can change an order';
  end if;
  begin
    v_status := p_status::public.order_status;
  exception when others then
    raise exception 'Unknown order status "%"', p_status;
  end;

  select * into o from public.orders where upper(number) = upper(btrim(coalesce(p_number, ''))) for update;
  if not found then
    raise exception 'We can’t find that order';
  end if;
  if o.status = v_status then
    return o;
  end if;
  if o.status = 'cancelled' then
    raise exception 'This order was cancelled and can no longer be changed';
  end if;
  if v_status = 'cancelled' and o.status = 'delivered' then
    raise exception 'A delivered order can’t be cancelled. Use a return or a refund instead';
  end if;

  if v_name is not null then
    select r.id into v_rider from public.riders r where lower(r.name) = lower(v_name) order by r.created_at limit 1;
    if v_rider is null then
      insert into public.riders (name) values (v_name) returning id into v_rider;
    end if;
  end if;

  -- The order leaves the store: the held items come off the shelf.
  if v_status in ('out_for_delivery', 'delivered') and o.dispatched_at is null then
    for v_line in
      select i.variant_id, sum(i.quantity)::int as quantity
        from public.order_items i where i.order_id = o.id and i.variant_id is not null
       group by i.variant_id order by i.variant_id
    loop
      update public.product_variants v
         set on_hand = greatest(0, v.on_hand - v_line.quantity), reserved = greatest(0, v.reserved - v_line.quantity)
       where v.id = v_line.variant_id
      returning v.on_hand into v_after;
      if found then
        insert into public.stock_movements (variant_id, change, on_hand_after, reason, reference, actor_id)
        values (v_line.variant_id, -v_line.quantity, v_after, 'Sale', o.number, (select auth.uid()));
      end if;
    end loop;
  end if;

  -- Cancelled before it left: the held items are free to sell again.
  if v_status = 'cancelled' then
    if o.dispatched_at is null then
      update public.product_variants v
         set reserved = greatest(0, v.reserved - i.quantity)
        from public.order_items i
       where i.order_id = o.id and i.variant_id = v.id;
    end if;
    if o.discount_code is not null then
      update public.discounts set used_count = greatest(0, used_count - 1) where upper(code) = upper(o.discount_code);
    end if;
  end if;

  update public.orders
     set status        = v_status,
         rider_id      = coalesce(v_rider, rider_id),
         accepted_at   = case when v_status in ('accepted', 'packed', 'out_for_delivery', 'delivered') then coalesce(accepted_at, now()) else accepted_at end,
         packed_at     = case when v_status in ('packed', 'out_for_delivery', 'delivered') then coalesce(packed_at, now()) else packed_at end,
         dispatched_at = case when v_status in ('out_for_delivery', 'delivered') then coalesce(dispatched_at, now()) else dispatched_at end,
         delivered_at  = case when v_status = 'delivered' then coalesce(delivered_at, now()) else delivered_at end,
         cancelled_at  = case when v_status = 'cancelled' then now() else cancelled_at end,
         cancel_reason = case when v_status = 'cancelled' then nullif(left(coalesce(p_reason, ''), 200), '') else cancel_reason end
   where id = o.id
  returning * into o;

  v_text := case v_status
    when 'new' then 'Order reopened'
    when 'accepted' then 'Order accepted'
    when 'packed' then 'Order packed'
    when 'on_hold' then 'Order put on hold'
    when 'out_for_delivery' then 'Out for delivery' || coalesce(' with ' || v_name, '')
    when 'delivered' then 'Order delivered'
    else 'Order cancelled' end;
  insert into public.order_events (order_id, kind, message, is_public, actor_id)
  values (o.id, v_status::text, v_text, true, (select auth.uid()));
  return o;
end;
$$;

-- Notes a refund against an order and keeps the order's totals in step. It does not move any money:
-- until Paystack is connected the refund stays 'pending' and is sent by hand.
create or replace function public.admin_record_refund(p_number text, p_amount numeric, p_reason text default '')
returns public.orders
language plpgsql security definer
set search_path = ''
as $$
declare
  o public.orders;
begin
  if not public.is_manager() then
    raise exception 'Only owners and managers can refund an order';
  end if;
  select * into o from public.orders where upper(number) = upper(btrim(coalesce(p_number, ''))) for update;
  if not found then
    raise exception 'We can’t find that order';
  end if;
  if p_amount is null or p_amount <= 0 then
    raise exception 'Enter how much to refund';
  end if;
  if o.refunded_amount + p_amount > o.total + 0.009 then
    raise exception 'That is more than the customer paid';
  end if;

  insert into public.refunds (order_id, payment_id, amount, reason, created_by)
  values (o.id,
          (select p.id from public.payments p where p.order_id = o.id and p.status = 'paid' order by p.created_at desc limit 1),
          p_amount, left(coalesce(p_reason, ''), 200), (select auth.uid()));
  update public.orders
     set refunded_amount = refunded_amount + p_amount,
         payment_status  = case when refunded_amount + p_amount >= total - 0.009 then 'refunded'::public.payment_status
                                else 'partially_refunded'::public.payment_status end
   where id = o.id
  returning * into o;
  insert into public.order_events (order_id, kind, message, is_public, actor_id)
  values (o.id, 'refunded', 'GHS ' || trim(to_char(p_amount, 'FM999G999G990D00')) || ' refunded', true, (select auth.uid()));
  return o;
end;
$$;

revoke all on function public.admin_set_order_status(text, text, text, text) from public, anon;
revoke all on function public.admin_record_refund(text, numeric, text) from public, anon;
grant execute on function public.admin_set_order_status(text, text, text, text) to authenticated;
grant execute on function public.admin_record_refund(text, numeric, text) to authenticated;
