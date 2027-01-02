-- 0026 Refer a friend and store credit.
--   Every shopper has a referral code (customers.referral_code). A friend who enters it as a discount code on
--   their first order gets money off; once that order is delivered (or straight away, if staff choose so) the
--   customer who sent them gets store credit. The amounts are the rules staff keep in Discounts → Refer a friend
--   (store_settings.referrals). Credit is a ledger, public.store_credits: earned amounts are positive, spent ones
--   negative. A signed-in shopper's credit comes off their next order in place_order, and is given back if that
--   order is cancelled.

create table if not exists public.store_credits (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  amount      numeric(12,2) not null,
  kind        text not null check (kind in ('referral', 'spent', 'returned', 'adjustment')),
  order_id    uuid references public.orders (id) on delete set null,
  expires_at  timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists store_credits_customer on public.store_credits (customer_id);
alter table public.store_credits enable row level security;
create policy "Shoppers see their credit, staff see all" on public.store_credits for select to authenticated
  using (customer_id = (select public.my_customer_id()) or (select public.is_staff()));

alter table public.orders add column if not exists credit_amount numeric(12,2) not null default 0;
alter table public.orders add column if not exists referrer_id uuid references public.customers (id) on delete set null;

-- The programme as the shop needs it, with the designed amounts until staff save their own.
create or replace function public.referral_rules(p_store text)
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'on', coalesce((r ->> 'programmeOn')::boolean, true),
    'friend_gets', coalesce(nullif(r ->> 'friendGets', '')::numeric, 50),
    'customer_gets', coalesce(nullif(r ->> 'customerGets', '')::numeric, 50),
    'minimum', coalesce(nullif(r ->> 'minimumOrder', '')::numeric, 300),
    'expires_days', case when r ->> 'expires' = 'never' then null else coalesce(nullif(r ->> 'expires', '')::int, 90) end,
    'after_delivery', coalesce((r ->> 'payAfterDelivery')::boolean, true))
    from (select coalesce((select s.referrals from public.store_settings s where s.store_id = p_store), '{}'::jsonb) as r) x;
$$;

-- Credit a customer can spend now: what they earned and has not expired, less what they spent.
create or replace function public.credit_balance(p_customer uuid)
returns numeric
language sql stable security definer
set search_path = ''
as $$
  select greatest(0, coalesce(sum(c.amount) filter (where c.amount < 0 or c.expires_at is null or c.expires_at > now()), 0))
    from public.store_credits c where c.customer_id = p_customer;
$$;

-- Thanks the referrer once their friend's order counts, and gives spent credit back when an order is cancelled.
create or replace function public.settle_order_credit()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  v_rules jsonb;
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' and new.credit_amount > 0
     and not exists (select 1 from public.store_credits c where c.order_id = new.id and c.kind = 'returned') then
    insert into public.store_credits (customer_id, amount, kind, order_id) values (new.customer_id, new.credit_amount, 'returned', new.id);
  end if;
  if new.referrer_id is not null and new.status <> 'cancelled' and new.subtotal > 0
     and not exists (select 1 from public.store_credits c where c.order_id = new.id and c.kind = 'referral') then
    v_rules := public.referral_rules(new.store_id);
    if new.status = 'delivered' or not (v_rules ->> 'after_delivery')::boolean then
      insert into public.store_credits (customer_id, amount, kind, order_id, expires_at)
      values (new.referrer_id, (v_rules ->> 'customer_gets')::numeric, 'referral', new.id,
              case when v_rules ->> 'expires_days' is not null then now() + make_interval(days => (v_rules ->> 'expires_days')::int) end);
    end if;
  end if;
  return new;
end;
$$;
create trigger orders_settle_credit after update on public.orders for each row execute function public.settle_order_credit();

-- The signed-in shopper's referral code (made on first use), their credit and the friends they brought.
create or replace function public.my_referrals()
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_customer uuid := public.my_customer_id();
  v_code     text;
  v_name     text;
begin
  if v_customer is null then
    return null;
  end if;
  select c.referral_code, c.full_name into v_code, v_name from public.customers c where c.id = v_customer;
  while v_code is null loop
    -- "AMA-7K2Q": the first name, then four characters that are easy to read aloud.
    v_code := upper(left(coalesce(nullif(regexp_replace(split_part(v_name, ' ', 1), '[^A-Za-z]', '', 'g'), ''), 'FRIEND'), 8)) || '-'
              || (select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', (floor(random() * 31) + 1)::int, 1), '') from generate_series(1, 4));
    if exists (select 1 from public.customers c where upper(c.referral_code) = v_code) or exists (select 1 from public.discounts d where upper(d.code) = v_code) then
      v_code := null;
    else
      update public.customers set referral_code = v_code where id = v_customer;
    end if;
  end loop;
  return jsonb_build_object(
    'code', v_code,
    'credit', public.credit_balance(v_customer),
    'friends', coalesce((select jsonb_agg(jsonb_build_object(
                           'id', f.id, 'name', split_part(f.full_name, ' ', 1),
                           'joined_at', f.created_at,
                           'earned', (select c.amount from public.store_credits c join public.orders o on o.id = c.order_id
                                       where c.customer_id = v_customer and c.kind = 'referral' and o.customer_id = f.id limit 1),
                           'earned_at', (select c.created_at from public.store_credits c join public.orders o on o.id = c.order_id
                                          where c.customer_id = v_customer and c.kind = 'referral' and o.customer_id = f.id limit 1))
                           order by f.created_at desc)
                          from public.customers f where f.referred_by = v_customer), '[]'::jsonb));
end;
$$;
revoke all on function public.my_referrals() from public, anon;
grant execute on function public.my_referrals() to authenticated;
revoke all on function public.credit_balance(uuid), public.settle_order_credit() from public, anon, authenticated;
revoke all on function public.referral_rules(text) from public;
grant execute on function public.referral_rules(text) to anon, authenticated;

-- find_discount (0018) also understands a referral code, and no longer counts the order being placed as an earlier order.
create or replace function public.find_discount(p_store text, p_code text, p_subtotal numeric, p_customer uuid)
returns public.discounts
language plpgsql stable security definer
set search_path = ''
as $$
declare
  d      public.discounts;
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_used int;
  v_referrer uuid;
  v_rules jsonb;
begin
  if v_code = '' then
    raise exception 'Enter a discount code';
  end if;
  select * into d from public.discounts where upper(code) = v_code and (store_id is null or store_id = p_store);
  if not found then
    -- Not a discount: it may be a customer's referral code, which takes money off a friend's first order.
    select c.id into v_referrer from public.customers c where upper(c.referral_code) = v_code;
    v_rules := public.referral_rules(p_store);
    if v_referrer is null or not (v_rules ->> 'on')::boolean then
      raise exception '% isn’t a valid code', v_code;
    end if;
    if p_customer = v_referrer then
      raise exception 'You can’t use your own referral code';
    end if;
    if p_customer is not null and exists (select 1 from public.orders o where o.customer_id = p_customer and o.status <> 'cancelled' and o.subtotal > 0) then
      raise exception 'Referral codes are for a first order only';
    end if;
    if coalesce(p_subtotal, 0) < (v_rules ->> 'minimum')::numeric then
      raise exception '% needs a basket of GHS % or more', v_code, trim(to_char((v_rules ->> 'minimum')::numeric, 'FM999G999G990D00'));
    end if;
    d.code := v_code;
    d.kind := 'amount';
    d.value := (v_rules ->> 'friend_gets')::numeric;
    d.applies_to := jsonb_build_object('referrer', v_referrer);
    return d;
  end if;
  if not d.is_active or d.starts_at > now() then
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
     and exists (select 1 from public.orders o where o.customer_id = p_customer and o.status <> 'cancelled' and o.subtotal > 0) then
    raise exception '% is for first orders only', v_code;
  end if;
  return d;
end;
$$;


-- order_json (0008) with the credit used on the order.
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
    'delivery_fee', o.delivery_fee, 'total', o.total, 'credit_amount', o.credit_amount, 'refunded_amount', o.refunded_amount,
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

revoke all on function public.order_json(uuid) from public, anon, authenticated;

-- delivery_settings (0024) with the referral programme's amounts, for the shop's wording.
create or replace function public.delivery_settings(p_store text)
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'free_from', coalesce((s.delivery ->> 'free_from')::numeric, 500),
    'standard_fee', coalesce((s.delivery ->> 'standard_fee')::numeric, 30),
    'cutoff', coalesce(s.delivery ->> 'cutoff', '12:00pm'),
    'currency', coalesce(s.currency, '{}'::jsonb),
    'payments', coalesce(s.payments -> 'methods', '{}'::jsonb),
    'referrals', public.referral_rules(p_store),
    'chat_button', coalesce((s.whatsapp #>> '{chat,button}')::boolean, true),
    'options', coalesce((select jsonb_agg(jsonb_build_object('code', d.code, 'name', d.name, 'note', d.note, 'fee', d.fee,
                                                             'regions', d.regions, 'is_active', d.is_active) order by d.position, d.created_at)
                           from public.delivery_options d), '[]'::jsonb))
    from public.store_settings s
   where s.store_id = p_store;
$$;


-- place_order (0024) with referral codes and store credit.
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
  v_methods  jsonb;
  v_referrer uuid;
  v_credit   numeric(12,2) := 0;
  v_paykey   text;
  v_order    uuid;
  v_number   text;
  v_line     record;
  v_wanted   int;
  v_found    int := 0;
  v_left     int;
  v_price    numeric(12,2);
  v_subtotal numeric(12,2) := 0;
  v_fee      numeric(12,2);
  v_off      numeric(12,2) := 0;
  v_base     numeric(12,2);
  v_category text;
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
  if v_pay not in ('momo', 'card', 'bank', 'ussd', 'cod') then
    raise exception 'Choose how you’d like to pay';
  end if;
  -- A method staff have switched off (Settings → Payments) cannot be used. Pay on delivery is off unless switched on.
  select coalesce(s.payments -> 'methods', '{}'::jsonb) into v_methods from public.store_settings s where s.store_id = v_store;
  v_paykey := case when v_pay = 'momo' then coalesce(v_network, 'mtn') when v_pay in ('card', 'cod') then v_pay end;
  if v_paykey is not null and not coalesce((coalesce(v_methods, '{}'::jsonb) ->> v_paykey)::boolean, v_paykey <> 'cod') then
    raise exception 'That way of paying isn’t available at the moment. Please choose another.';
  end if;
  if v_pay = 'cod' and v_region <> 'Greater Accra' then
    raise exception 'Pay on delivery is only available in Greater Accra';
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
  select count(*) into v_wanted
    from (select distinct x ->> 'variant_id', nullif(x ->> 'bundle', '') from jsonb_array_elements(p_order -> 'items') x) wanted;
  for v_line in
    select v.id as variant_id, v.sku, v.option_values, v.on_hand, v.reserved,
           coalesce(v.price, p.price) as price, p.id as product_id, p.name,
           q.quantity, q.position, q.bundle,
           b.id as bundle_id, b.name as bundle_name,
           least(greatest(coalesce((b.data ->> 'discount')::numeric, 0), 0), 90) as bundle_off,
           (select pi.path from public.product_images pi where pi.product_id = p.id order by pi.position limit 1) as image_path
      from (select (x.item ->> 'variant_id')::uuid as variant_id, nullif(x.item ->> 'bundle', '') as bundle,
                   sum((x.item ->> 'quantity')::int)::int as quantity, min(x.n)::int as position
              from jsonb_array_elements(p_order -> 'items') with ordinality as x(item, n)
             group by 1, 2) q
      join public.product_variants v on v.id = q.variant_id
      join public.products p on p.id = v.product_id
      left join public.collections b on b.store_id = v_store and b.slug = q.bundle and b.kind = 'bundle' and b.is_visible
     where p.store_id = v_store and p.status = 'active'
     order by v.id, q.bundle
       for update of v
  loop
    v_found := v_found + 1;
    -- Read again: the same variant can be in the basket on its own and inside a bundle.
    select pv.on_hand - pv.reserved into v_left from public.product_variants pv where pv.id = v_line.variant_id;
    if v_line.quantity > 99 then
      raise exception 'You can order up to 99 of %', v_line.name;
    end if;
    if v_left <= 0 then
      raise exception '% is out of stock', v_line.name;
    elsif v_left < v_line.quantity then
      raise exception 'Only % left of %', v_left, v_line.name;
    end if;
    -- An item bought as part of a bundle is charged at the bundle's discount.
    v_price := v_line.price;
    if v_line.bundle is not null then
      if v_line.bundle_id is null then
        raise exception 'A bundle in your basket is no longer sold. Remove it and try again.';
      end if;
      if not exists (select 1 from public.collection_products cp where cp.collection_id = v_line.bundle_id and cp.product_id = v_line.product_id) then
        raise exception '% is not part of the % bundle. Remove the bundle and add it again.', v_line.name, v_line.bundle_name;
      end if;
      v_price := round(v_line.price * (100 - v_line.bundle_off) / 100, 2);
    end if;
    update public.product_variants set reserved = reserved + v_line.quantity where id = v_line.variant_id;
    insert into public.order_items (order_id, product_id, variant_id, name, sku, options, image_path, unit_price, quantity, position, bundle_slug)
    values (v_order, v_line.product_id, v_line.variant_id, v_line.name, v_line.sku,
            nullif(concat_ws(' · ', nullif(array_to_string(v_line.option_values, ' · '), ''), case when v_line.bundle is not null then v_line.bundle_name || ' bundle' end), ''),
            v_line.image_path, v_price, v_line.quantity, v_line.position, v_line.bundle);
    v_subtotal := v_subtotal + v_price * v_line.quantity;
  end loop;
  if v_found <> v_wanted then
    raise exception 'Something in your basket is no longer sold. Remove it and try again.';
  end if;

  -- A bundle's price is for the whole set: every product in it, the same number of each.
  if exists (
    select 1
      from public.collections b
      join public.collection_products cp on cp.collection_id = b.id
      left join (select i.bundle_slug, i.product_id, sum(i.quantity) as n
                   from public.order_items i
                  where i.order_id = v_order and i.bundle_slug is not null
                  group by 1, 2) got on got.bundle_slug = b.slug and got.product_id = cp.product_id
     where b.store_id = v_store and b.kind = 'bundle'
       and b.slug in (select i.bundle_slug from public.order_items i where i.order_id = v_order and i.bundle_slug is not null)
     group by b.id
    having min(coalesce(got.n, 0)) <> max(coalesce(got.n, 0)) or min(coalesce(got.n, 0)) = 0
  ) then
    raise exception 'A bundle in your basket is missing one of its items. Remove it and add the bundle again.';
  end if;

  select s.delivery into v_settings from public.store_settings s where s.store_id = v_store;
  v_fee := coalesce(v_option.fee,
                    case when v_subtotal >= coalesce((v_settings ->> 'free_from')::numeric, 500) then 0
                         else coalesce((v_settings ->> 'standard_fee')::numeric, 30) end);

  if v_code is not null then
    v_discount := public.find_discount(v_store, v_code, v_subtotal, v_customer);
    -- A code for one category takes its discount off that category's lines only. Items bought in a bundle
    -- already have the bundle's saving, so they are left out.
    v_category := nullif(v_discount.applies_to ->> 'category', '');
    if v_category is null then
      v_base := v_subtotal;
    else
      select coalesce(sum(i.unit_price * i.quantity), 0) into v_base
        from public.order_items i
        join public.products p on p.id = i.product_id
        join public.categories c on c.id = p.category_id
       where i.order_id = v_order and c.slug = v_category and i.bundle_slug is null;
      if v_base = 0 then
        raise exception '% only applies to %', v_code, public.discount_category_name(v_store, v_category);
      end if;
    end if;
    if v_discount.kind = 'percent' then
      v_off := round(v_base * least(v_discount.value, 100) / 100, 2);
    elsif v_discount.kind = 'amount' then
      v_off := least(v_discount.value, v_base);
    else
      v_fee := 0;
    end if;
    update public.discounts set used_count = used_count + 1 where id = v_discount.id;
    -- A friend's referral code: remember who sent them, so that customer can be thanked with credit.
    v_referrer := nullif(v_discount.applies_to ->> 'referrer', '')::uuid;
    if v_referrer is not null then
      update public.customers set referred_by = v_referrer where id = v_customer and referred_by is null;
    end if;
  end if;

  v_total := v_subtotal - v_off + v_fee;
  if v_pay = 'cod' and v_total >= 1000 then
    raise exception 'Pay on delivery is for orders under GHS 1,000';
  end if;
  -- A signed-in shopper's store credit comes off the total.
  if v_uid is not null and v_customer = public.my_customer_id() then
    v_credit := least(public.credit_balance(v_customer), v_total);
    if v_credit > 0 then
      v_total := v_total - v_credit;
      insert into public.store_credits (customer_id, amount, kind, order_id) values (v_customer, -v_credit, 'spent', v_order);
    end if;
  end if;
  if p_order ->> 'expected_total' is not null and abs((p_order ->> 'expected_total')::numeric - v_total) > 0.009 then
    raise exception 'Prices have changed since you opened this page. Reload the page and check your basket.';
  end if;

  update public.orders
     set subtotal = v_subtotal, discount_code = v_code, discount_amount = v_off, delivery_fee = v_fee, total = v_total,
         credit_amount = v_credit, referrer_id = v_referrer
   where id = v_order;

  insert into public.order_events (order_id, kind, message, is_public, actor_id)
  values (v_order, 'placed', 'Order placed', true, v_uid);
  insert into public.admin_notifications (store_id, kind, title, body, link)
  values (v_store, 'order', 'New order ' || v_number, v_name || ' · GHS ' || trim(to_char(v_total, 'FM999G999G990D00')), '/admin/orders/' || v_number);

  return public.order_json(v_order);
end;
$$;

