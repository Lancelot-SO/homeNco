-- 0008 Checkout and orders: the server functions the shop uses to place an order, look one up,
-- cancel it and ask for a return. Shoppers still cannot write to the order tables themselves: these
-- functions take the prices, stock and totals from the database, never from the browser.
--
-- Stock: placing an order holds the items (product_variants.reserved goes up, so they stop showing as
-- available). Cancelling before the order leaves releases them. on_hand goes down when staff dispatch it.

alter table public.orders
  add column if not exists payment_details jsonb not null default '{}',   -- { network: 'mtn', last4: '4567' }; never a card number
  add column if not exists cancel_note text;
alter table public.order_items add column if not exists position int not null default 0;

-- Standard delivery: free from `free_from`, otherwise `standard_fee` (GHS).
update public.store_settings
   set delivery = delivery || '{"free_from": 500, "standard_fee": 30}'::jsonb
 where not (delivery ? 'standard_fee');

-- The two codes the shop's screens were designed with: HOMECO10 works, WELCOME20 has expired.
insert into public.discounts (code, store_id, kind, value)
select 'HOMECO10', 'home-co', 'percent', 10
 where not exists (select 1 from public.discounts where upper(code) = 'HOMECO10');
insert into public.discounts (code, store_id, kind, value, starts_at, ends_at)
select 'WELCOME20', 'home-co', 'percent', 20, now() - interval '60 days', now() - interval '1 day'
 where not exists (select 1 from public.discounts where upper(code) = 'WELCOME20');

-- ── Helpers (not callable from the website) ─────────────────────────────────
-- The discount behind a code, or an error the shopper can read. `applies_to` is not enforced yet:
-- every code applies to the whole basket.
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
  return d;
end;
$$;

create or replace function public.return_json(p_id uuid)
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', r.id, 'number', r.number, 'order_number', o.number, 'status', r.status,
    'reason', r.reason, 'details', r.details, 'method', r.method, 'pickup', r.pickup,
    'resolution', r.resolution, 'refund_amount', r.refund_amount,
    'requested_at', r.requested_at, 'resolved_at', r.resolved_at, 'updated_at', r.updated_at,
    'items', coalesce((select jsonb_agg(jsonb_build_object('order_item_id', ri.order_item_id, 'quantity', ri.quantity))
                         from public.return_items ri where ri.return_id = r.id), '[]'::jsonb))
    from public.returns r join public.orders o on o.id = r.order_id
   where r.id = p_id;
$$;

-- Everything a shopper may see of one order.
create or replace function public.order_json(p_id uuid)
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', o.id, 'number', o.number, 'status', o.status,
    'payment_status', o.payment_status, 'payment_method', o.payment_method, 'payment_details', o.payment_details,
    'customer_name', o.customer_name, 'customer_phone', o.customer_phone, 'customer_email', o.customer_email,
    'delivery_code', o.delivery_code, 'delivery_name', o.delivery_name, 'delivery_address', o.delivery_address,
    'expected_from', o.expected_from, 'expected_to', o.expected_to,
    'subtotal', o.subtotal, 'discount_code', o.discount_code, 'discount_amount', o.discount_amount,
    'delivery_fee', o.delivery_fee, 'total', o.total, 'refunded_amount', o.refunded_amount,
    'customer_note', o.customer_note, 'cancel_reason', o.cancel_reason, 'cancel_note', o.cancel_note,
    'placed_at', o.placed_at, 'accepted_at', o.accepted_at, 'packed_at', o.packed_at,
    'dispatched_at', o.dispatched_at, 'delivered_at', o.delivered_at, 'cancelled_at', o.cancelled_at,
    'paid_at', (select max(p.paid_at) from public.payments p where p.order_id = o.id and p.status = 'paid'),
    'payment_reference', (select p.reference from public.payments p where p.order_id = o.id order by p.created_at desc limit 1),
    'rider', (select jsonb_build_object('name', r.name, 'vehicle', r.vehicle, 'phone', r.phone) from public.riders r where r.id = o.rider_id),
    'items', coalesce((select jsonb_agg(jsonb_build_object(
                          'id', i.id, 'name', i.name, 'sku', i.sku, 'options', i.options, 'image_path', i.image_path,
                          'unit_price', i.unit_price, 'quantity', i.quantity, 'slug', p.slug) order by i.position, i.name)
                         from public.order_items i left join public.products p on p.id = i.product_id
                        where i.order_id = o.id), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(jsonb_build_object('kind', e.kind, 'message', e.message, 'at', e.created_at) order by e.created_at)
                          from public.order_events e where e.order_id = o.id and e.is_public), '[]'::jsonb),
    'returns', coalesce((select jsonb_agg(public.return_json(r.id) order by r.requested_at desc)
                           from public.returns r where r.order_id = o.id), '[]'::jsonb))
    from public.orders o
   where o.id = p_id;
$$;

-- ── Called from the website ─────────────────────────────────────────────────
-- Checks a discount code against the basket's subtotal: { code, kind, value }.
create or replace function public.check_discount(p_store text, p_code text, p_subtotal numeric)
returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
declare
  d public.discounts;
begin
  d := public.find_discount(p_store, p_code, p_subtotal, public.my_customer_id());
  return jsonb_build_object('code', upper(d.code), 'kind', d.kind, 'value', d.value);
end;
$$;

-- Places an order for a signed-in shopper or a guest.
--   p_order = { store, items: [{ variant_id, quantity }], discount_code, expected_total,
--               contact: { name, phone, email, whatsapp_updates },
--               delivery: { method, region, city, gps, address, notes },
--               payment: { method: 'momo'|'card'|'bank'|'ussd', network, last4 } }
-- Prices, the delivery fee and the discount are worked out here. The order starts unpaid
-- (payment_status 'awaiting'); the payment step marks it paid.
create or replace function public.place_order(p_order jsonb)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_store    text := coalesce(p_order ->> 'store', 'home-co');
  v_uid      uuid := (select auth.uid());
  v_customer uuid;
  v_name     text := btrim(coalesce(p_order #>> '{contact,name}', ''));
  v_phone    text := btrim(coalesce(p_order #>> '{contact,phone}', ''));
  v_email    text := nullif(lower(btrim(coalesce(p_order #>> '{contact,email}', ''))), '');
  v_whatsapp boolean := coalesce(p_order #>> '{contact,whatsapp_updates}', 'false') = 'true';
  v_region   text := btrim(coalesce(p_order #>> '{delivery,region}', ''));
  v_city     text := btrim(coalesce(p_order #>> '{delivery,city}', ''));
  v_gps      text := nullif(btrim(coalesce(p_order #>> '{delivery,gps}', '')), '');
  v_address  text := btrim(coalesce(p_order #>> '{delivery,address}', ''));
  v_notes    text := nullif(left(btrim(coalesce(p_order #>> '{delivery,notes}', '')), 1000), '');
  v_method   text := coalesce(p_order #>> '{delivery,method}', 'standard');
  v_pay      text := coalesce(p_order #>> '{payment,method}', '');
  v_network  text := nullif(left(coalesce(p_order #>> '{payment,network}', ''), 20), '');
  v_last4    text := coalesce(p_order #>> '{payment,last4}', '');
  v_code     text := nullif(upper(btrim(coalesce(p_order ->> 'discount_code', ''))), '');
  v_option   public.delivery_options;
  v_discount public.discounts;
  v_settings jsonb;
  v_order    uuid;
  v_number   text;
  v_line     record;
  v_wanted   int;
  v_found    int := 0;
  v_left     int;
  v_subtotal numeric(12,2) := 0;
  v_fee      numeric(12,2);
  v_off      numeric(12,2) := 0;
  v_total    numeric(12,2);
  v_from     date;
  v_to       date;
  v_today    date := (now() at time zone 'Africa/Accra')::date;
begin
  if not exists (select 1 from public.stores s where s.id = v_store) then
    raise exception 'Unknown store';
  end if;
  if length(v_name) < 2 then
    raise exception 'Enter the name of the person receiving the order';
  end if;
  if length(regexp_replace(v_phone, '\D', '', 'g')) < 9 then
    raise exception 'Enter a phone number we can reach you on';
  end if;
  if v_region = '' or v_city = '' or length(v_address) < 5 then
    raise exception 'Enter the full delivery address';
  end if;
  if v_pay not in ('momo', 'card', 'bank', 'ussd') then
    raise exception 'Choose how you’d like to pay';
  end if;
  if jsonb_typeof(p_order -> 'items') is distinct from 'array' or jsonb_array_length(p_order -> 'items') not between 1 and 50 then
    raise exception 'Your basket is empty';
  end if;
  if exists (select 1 from jsonb_array_elements(p_order -> 'items') x
              where coalesce(x ->> 'quantity', '') !~ '^\d{1,2}$' or (x ->> 'quantity')::int < 1
                 or coalesce(x ->> 'variant_id', '') !~ '^[0-9a-fA-F-]{36}$') then
    raise exception 'Something in your basket can’t be ordered. Remove it and try again.';
  end if;

  select * into v_option from public.delivery_options where code = v_method and is_active;
  if not found then
    raise exception 'Choose a delivery method';
  end if;
  if v_option.regions is not null and not (v_region = any (v_option.regions)) then
    raise exception '% delivery isn’t available in %', v_option.name, v_region;
  end if;

  -- Who is ordering. A signed-in shopper orders as themselves; a guest is matched to an existing
  -- customer by email (or by phone when no email was given), otherwise a new customer is added.
  if v_uid is not null then
    v_customer := public.my_customer_id();
  end if;
  if v_customer is null and v_email is not null then
    select c.id into v_customer from public.customers c where lower(c.email) = v_email order by (c.user_id is not null) desc, c.created_at limit 1;
  end if;
  if v_customer is null and v_email is null then
    select c.id into v_customer from public.customers c where c.user_id is null and c.phone = v_phone order by c.created_at limit 1;
  end if;
  if v_customer is null then
    insert into public.customers (full_name, email, phone, whatsapp_opt_in)
    values (v_name, v_email, v_phone, v_whatsapp)
    returning id into v_customer;
  end if;

  if v_method = 'same-day' then
    v_from := v_today; v_to := v_today;
  elsif v_method = 'express' then
    v_from := v_today + 1; v_to := v_today + 2;
  elsif v_method = 'pickup' then
    v_from := v_today + 1; v_to := v_today + 1;
  else
    v_from := v_today + 2; v_to := v_today + 3;
  end if;

  insert into public.orders (store_id, customer_id, channel, payment_method, payment_details,
                             customer_name, customer_phone, customer_email,
                             delivery_code, delivery_name, delivery_address, expected_from, expected_to, customer_note)
  values (v_store, v_customer, 'web', v_pay,
          jsonb_strip_nulls(jsonb_build_object('network', v_network, 'last4', case when v_last4 ~ '^\d{4}$' then v_last4 end)),
          v_name, v_phone, v_email,
          v_option.code, v_option.name,
          jsonb_strip_nulls(jsonb_build_object('recipient_name', v_name, 'phone', v_phone, 'region', v_region, 'city', v_city, 'gps', v_gps, 'address_line', v_address)),
          v_from, v_to, v_notes)
  returning id, number into v_order, v_number;

  -- The lines: one per variant, priced from the catalogue, and held from stock.
  select count(distinct x ->> 'variant_id') into v_wanted from jsonb_array_elements(p_order -> 'items') x;
  for v_line in
    select v.id as variant_id, v.sku, v.option_values, v.on_hand, v.reserved,
           coalesce(v.price, p.price) as price, p.id as product_id, p.name,
           q.quantity, q.position,
           (select pi.path from public.product_images pi where pi.product_id = p.id order by pi.position limit 1) as image_path
      from (select (x.item ->> 'variant_id')::uuid as variant_id, sum((x.item ->> 'quantity')::int)::int as quantity, min(x.n)::int as position
              from jsonb_array_elements(p_order -> 'items') with ordinality as x(item, n)
             group by 1) q
      join public.product_variants v on v.id = q.variant_id
      join public.products p on p.id = v.product_id
     where p.store_id = v_store and p.status = 'active'
     order by v.id
       for update of v
  loop
    v_found := v_found + 1;
    v_left := v_line.on_hand - v_line.reserved;
    if v_line.quantity > 99 then
      raise exception 'You can order up to 99 of %', v_line.name;
    end if;
    if v_left <= 0 then
      raise exception '% is out of stock', v_line.name;
    elsif v_left < v_line.quantity then
      raise exception 'Only % left of %', v_left, v_line.name;
    end if;
    update public.product_variants set reserved = reserved + v_line.quantity where id = v_line.variant_id;
    insert into public.order_items (order_id, product_id, variant_id, name, sku, options, image_path, unit_price, quantity, position)
    values (v_order, v_line.product_id, v_line.variant_id, v_line.name, v_line.sku,
            nullif(array_to_string(v_line.option_values, ' · '), ''), v_line.image_path, v_line.price, v_line.quantity, v_line.position);
    v_subtotal := v_subtotal + v_line.price * v_line.quantity;
  end loop;
  if v_found <> v_wanted then
    raise exception 'Something in your basket is no longer sold. Remove it and try again.';
  end if;

  select s.delivery into v_settings from public.store_settings s where s.store_id = v_store;
  v_fee := coalesce(v_option.fee,
                    case when v_subtotal >= coalesce((v_settings ->> 'free_from')::numeric, 500) then 0
                         else coalesce((v_settings ->> 'standard_fee')::numeric, 30) end);

  if v_code is not null then
    v_discount := public.find_discount(v_store, v_code, v_subtotal, v_customer);
    if v_discount.kind = 'percent' then
      v_off := round(v_subtotal * least(v_discount.value, 100) / 100, 2);
    elsif v_discount.kind = 'amount' then
      v_off := least(v_discount.value, v_subtotal);
    else
      v_fee := 0;
    end if;
    update public.discounts set used_count = used_count + 1 where id = v_discount.id;
  end if;

  v_total := v_subtotal - v_off + v_fee;
  if p_order ->> 'expected_total' is not null and abs((p_order ->> 'expected_total')::numeric - v_total) > 0.009 then
    raise exception 'Prices have changed since you opened this page. Reload the page and check your basket.';
  end if;

  update public.orders
     set subtotal = v_subtotal, discount_code = v_code, discount_amount = v_off, delivery_fee = v_fee, total = v_total
   where id = v_order;

  insert into public.order_events (order_id, kind, message, is_public, actor_id)
  values (v_order, 'placed', 'Order placed', true, v_uid);
  insert into public.admin_notifications (store_id, kind, title, body, link)
  values (v_store, 'order', 'New order ' || v_number, v_name || ' · GHS ' || trim(to_char(v_total, 'FM999G999G990D00')), '/admin/orders/' || v_number);

  return public.order_json(v_order);
end;
$$;

-- The signed-in shopper's orders, newest first.
create or replace function public.my_orders()
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(public.order_json(o.id) order by o.placed_at desc), '[]'::jsonb)
    from public.orders o
   where o.customer_id = public.my_customer_id();
$$;

-- Order tracking without signing in: the order number together with the phone number used at checkout.
create or replace function public.track_order(p_number text, p_phone text)
returns jsonb
language plpgsql stable security definer
set search_path = ''
as $$
declare
  v_digits text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
  v_id     uuid;
begin
  if length(v_digits) < 9 then
    return null;
  end if;
  select o.id into v_id from public.orders o
   where upper(o.number) = upper(btrim(coalesce(p_number, '')))
     and right(regexp_replace(o.customer_phone, '\D', '', 'g'), 9) = right(v_digits, 9);
  return public.order_json(v_id);
end;
$$;

-- A shopper cancels their own order, any time before it is delivered.
create or replace function public.cancel_my_order(p_number text, p_reason text default '', p_note text default '')
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  o public.orders;
begin
  select * into o from public.orders
   where upper(number) = upper(btrim(coalesce(p_number, ''))) and customer_id = public.my_customer_id()
     for update;
  if not found then
    raise exception 'We can’t find that order';
  end if;
  if o.status in ('delivered', 'cancelled') then
    raise exception 'This order can no longer be cancelled';
  end if;

  update public.orders
     set status = 'cancelled', cancelled_at = now(),
         cancel_reason = nullif(left(coalesce(p_reason, ''), 200), ''), cancel_note = nullif(left(coalesce(p_note, ''), 1000), '')
   where id = o.id;

  -- Release the held stock. Once the order has left, the items come back with the rider and staff book them in.
  if o.dispatched_at is null then
    update public.product_variants v
       set reserved = greatest(0, v.reserved - i.quantity)
      from public.order_items i
     where i.order_id = o.id and i.variant_id = v.id;
  end if;
  if o.discount_code is not null then
    update public.discounts set used_count = greatest(0, used_count - 1) where upper(code) = upper(o.discount_code);
  end if;

  insert into public.order_events (order_id, kind, message, is_public, actor_id)
  values (o.id, 'cancelled', 'Order cancelled by the customer', true, (select auth.uid()));
  insert into public.admin_notifications (store_id, kind, title, body, link)
  values (o.store_id, 'order', 'Order ' || o.number || ' cancelled',
          case when o.payment_status = 'paid' then 'Cancelled by the customer. It was paid: a refund is due.' else 'Cancelled by the customer before paying.' end,
          '/admin/orders/' || o.number);

  return public.order_json(o.id);
end;
$$;

-- A shopper asks to send back items from a delivered order, within 7 days of delivery.
--   p_request = { order_number, items: [{ order_item_id, quantity }], reason, note, method: 'pickup'|'dropoff', pickup: { window } }
-- The refund is what was paid for the items (after any discount), plus the delivery fee when the fault is ours.
create or replace function public.request_return(p_request jsonb)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_customer uuid := public.my_customer_id();
  v_reason   text := coalesce(p_request ->> 'reason', '');
  v_method   text := coalesce(p_request ->> 'method', 'pickup');
  o          public.orders;
  v_return   uuid;
  v_number   text;
  v_line     record;
  v_wanted   int;
  v_found    int := 0;
  v_items    numeric(12,2) := 0;
  v_refund   numeric(12,2);
begin
  if v_customer is null then
    raise exception 'Sign in to return an item';
  end if;
  select * into o from public.orders
   where upper(number) = upper(btrim(coalesce(p_request ->> 'order_number', ''))) and customer_id = v_customer
     for update;
  if not found then
    raise exception 'We can’t find that order';
  end if;
  if o.status <> 'delivered' then
    raise exception 'Only delivered orders can be returned';
  end if;
  if o.delivered_at is not null and o.delivered_at < now() - interval '7 days' then
    raise exception 'The 7-day return window for this order has closed';
  end if;
  if exists (select 1 from public.returns r where r.order_id = o.id and r.status <> 'rejected') then
    raise exception 'A return has already been requested for this order';
  end if;
  if v_reason not in ('damaged', 'wrong-item', 'not-as-described', 'changed-mind') then
    raise exception 'Choose why you are returning the items';
  end if;
  if v_method not in ('pickup', 'dropoff') then
    raise exception 'Choose how the items will get back to us';
  end if;
  if jsonb_typeof(p_request -> 'items') is distinct from 'array' or jsonb_array_length(p_request -> 'items') = 0
     or exists (select 1 from jsonb_array_elements(p_request -> 'items') x
                 where coalesce(x ->> 'quantity', '') !~ '^\d{1,2}$' or coalesce(x ->> 'order_item_id', '') !~ '^[0-9a-fA-F-]{36}$') then
    raise exception 'Choose the items you want to return';
  end if;

  insert into public.returns (order_id, customer_id, reason, details, method, pickup)
  values (o.id, v_customer, v_reason, left(coalesce(p_request ->> 'note', ''), 2000),
          case when v_method = 'dropoff' then 'drop_off' else 'pickup' end,
          case when v_method = 'pickup' then jsonb_strip_nulls(jsonb_build_object('window', left(p_request #>> '{pickup,window}', 100))) else '{}'::jsonb end)
  returning id, number into v_return, v_number;

  select count(distinct x ->> 'order_item_id') into v_wanted from jsonb_array_elements(p_request -> 'items') x;
  for v_line in
    select i.id, i.name, i.unit_price, i.quantity as bought, q.quantity
      from (select (x ->> 'order_item_id')::uuid as id, sum((x ->> 'quantity')::int)::int as quantity
              from jsonb_array_elements(p_request -> 'items') x group by 1) q
      join public.order_items i on i.id = q.id and i.order_id = o.id
  loop
    v_found := v_found + 1;
    if v_line.quantity < 1 or v_line.quantity > v_line.bought then
      raise exception 'You bought % of %', v_line.bought, v_line.name;
    end if;
    insert into public.return_items (return_id, order_item_id, quantity) values (v_return, v_line.id, v_line.quantity);
    v_items := v_items + v_line.unit_price * v_line.quantity;
  end loop;
  if v_found <> v_wanted then
    raise exception 'Those items are not part of this order';
  end if;

  if o.subtotal > 0 and o.discount_amount > 0 then
    v_items := round(v_items * (1 - o.discount_amount / o.subtotal), 2);
  end if;
  v_refund := v_items + case when v_reason in ('damaged', 'wrong-item') then o.delivery_fee else 0 end;
  update public.returns set refund_amount = v_refund where id = v_return;

  insert into public.order_events (order_id, kind, message, is_public, actor_id)
  values (o.id, 'return_requested', 'Return ' || v_number || ' requested', true, (select auth.uid()));
  insert into public.admin_notifications (store_id, kind, title, body, link)
  values (o.store_id, 'return', 'Return ' || v_number || ' requested', 'Order ' || o.number || ' · ' || o.customer_name, '/admin/returns/' || v_number);

  return public.return_json(v_return);
end;
$$;

-- Who may call what. Supabase lets every role run new functions unless told otherwise.
revoke all on function public.find_discount(text, text, numeric, uuid) from public, anon, authenticated;
revoke all on function public.return_json(uuid) from public, anon, authenticated;
revoke all on function public.order_json(uuid) from public, anon, authenticated;
revoke all on function public.check_discount(text, text, numeric) from public;
revoke all on function public.place_order(jsonb) from public;
revoke all on function public.track_order(text, text) from public;
revoke all on function public.my_orders() from public, anon;
revoke all on function public.cancel_my_order(text, text, text) from public, anon;
revoke all on function public.request_return(jsonb) from public, anon;
grant execute on function public.check_discount(text, text, numeric) to anon, authenticated;
grant execute on function public.place_order(jsonb) to anon, authenticated;
grant execute on function public.track_order(text, text) to anon, authenticated;
grant execute on function public.my_orders() to authenticated;
grant execute on function public.cancel_my_order(text, text, text) to authenticated;
grant execute on function public.request_return(jsonb) to authenticated;
