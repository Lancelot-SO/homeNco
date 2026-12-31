-- 0004 Selling: delivery, riders, discounts, orders, payments, refunds, returns, stock history and suppliers.
-- Shoppers can read their own orders here but cannot write to these tables directly: placing an order,
-- paying and asking for a return go through server functions added in later migrations, so prices,
-- stock and payment status can never be set from the browser.

create type public.order_status   as enum ('new', 'accepted', 'packed', 'on_hold', 'out_for_delivery', 'delivered', 'cancelled');
create type public.payment_status as enum ('awaiting', 'paid', 'failed', 'refunded', 'partially_refunded');
create type public.return_status  as enum ('requested', 'approved', 'pickup_booked', 'received', 'refunded', 'rejected');
create type public.discount_kind  as enum ('percent', 'amount', 'free_delivery');

-- ── Delivery ────────────────────────────────────────────────────────────────
create table public.delivery_options (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique,                          -- 'same-day', 'standard', 'express', 'pickup'
  name       text not null,
  note       text not null default '',
  fee        numeric(12,2),                                 -- null = the store's standard fee / free-delivery rule
  regions    text[],                                        -- null = nationwide
  is_active  boolean not null default true,
  position   int not null default 0,
  created_at timestamptz not null default now()
);

insert into public.delivery_options (code, name, note, fee, regions, position) values
  ('same-day', 'Same-day',           'Accra · order before 12pm', 25,   '{"Greater Accra"}', 1),
  ('standard', 'Standard',           '2–3 days',                  null, null,                2),
  ('express',  'Nationwide express', '1–2 days · all regions',    45,   null,                3),
  ('pickup',   'Pickup',             'Collect from the warehouse', 0,   null,                4);

-- Per-zone prices that override an option's own fee.
create table public.delivery_zones (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  regions    text[] not null default '{}',
  position   int not null default 0
);
create table public.delivery_zone_fees (
  zone_id   uuid not null references public.delivery_zones (id) on delete cascade,
  option_id uuid not null references public.delivery_options (id) on delete cascade,
  fee       numeric(12,2) not null check (fee >= 0),
  primary key (zone_id, option_id)
);

create table public.riders (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  phone      text,
  kind       text not null default 'rider' check (kind in ('rider', 'courier')),
  vehicle    text,
  areas      text[] not null default '{}',
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- ── Discounts ───────────────────────────────────────────────────────────────
create table public.discounts (
  id                 uuid primary key default gen_random_uuid(),
  code               text not null,
  store_id           text references public.stores (id) on delete cascade,   -- null = every store
  kind               public.discount_kind not null,
  value              numeric(12,2) not null default 0,       -- percent (0–100) or GHS amount
  min_spend          numeric(12,2) not null default 0,
  applies_to         jsonb not null default '{}',            -- { "categories": [...], "products": [...] }; empty = everything
  usage_limit        int,                                    -- null = unlimited
  per_customer_limit int,
  used_count         int not null default 0,
  starts_at          timestamptz not null default now(),
  ends_at            timestamptz,
  is_active          boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create unique index discounts_code on public.discounts (upper(code));
create trigger discounts_updated before update on public.discounts for each row execute function public.set_updated_at();

-- ── Orders ──────────────────────────────────────────────────────────────────
create sequence public.order_number_seq start 10497;

create table public.orders (
  id               uuid primary key default gen_random_uuid(),
  number           text not null unique,                    -- 'HC-10497', filled in automatically
  store_id         text not null references public.stores (id) on delete restrict,
  customer_id      uuid references public.customers (id) on delete set null,
  channel          text not null default 'web' check (channel in ('web', 'whatsapp')),
  status           public.order_status not null default 'new',
  payment_status   public.payment_status not null default 'awaiting',
  payment_method   text,                                    -- 'momo', 'card', 'transfer'
  -- Who and where, copied onto the order so later edits to a profile or address do not rewrite history.
  customer_name    text not null,
  customer_phone   text not null,
  customer_email   text,
  delivery_code    text not null default 'standard',
  delivery_name    text not null default 'Standard',
  delivery_address jsonb not null default '{}',             -- { recipient_name, phone, region, city, gps, address_line }
  expected_from    date,
  expected_to      date,
  rider_id         uuid references public.riders (id) on delete set null,
  -- Money
  subtotal         numeric(12,2) not null default 0,
  discount_code    text,
  discount_amount  numeric(12,2) not null default 0,
  delivery_fee     numeric(12,2) not null default 0,
  total            numeric(12,2) not null default 0,
  refunded_amount  numeric(12,2) not null default 0,
  customer_note    text,
  cancel_reason    text,
  created_by       uuid references auth.users (id) on delete set null,       -- staff, for WhatsApp orders
  placed_at        timestamptz not null default now(),
  accepted_at      timestamptz,
  packed_at        timestamptz,
  dispatched_at    timestamptz,
  delivered_at     timestamptz,
  cancelled_at     timestamptz,
  updated_at       timestamptz not null default now()
);
create index orders_customer on public.orders (customer_id, placed_at desc);
create index orders_store_status on public.orders (store_id, status, placed_at desc);
create trigger orders_updated before update on public.orders for each row execute function public.set_updated_at();

-- Numbers each new order with its store's prefix: HC-10497, NG-10498…
create or replace function public.set_order_number()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if new.number is null or new.number = '' then
    select s.order_prefix || '-' || nextval('public.order_number_seq') into new.number from public.stores s where s.id = new.store_id;
  end if;
  return new;
end;
$$;
create trigger orders_number before insert on public.orders for each row execute function public.set_order_number();

create table public.order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  -- Copied at the time of sale.
  name       text not null,
  sku        text,
  options    text,                                          -- 'Stainless · 32cm'
  image_path text,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity   int not null check (quantity > 0)
);
create index order_items_order on public.order_items (order_id);

-- The order's story: placed, paid, packed, messages sent, staff actions. `is_public` rows show on the shopper's tracking page.
create table public.order_events (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders (id) on delete cascade,
  kind       text not null,                                 -- 'placed', 'paid', 'packed', 'rider_assigned', 'message', 'note'…
  message    text not null default '',
  is_public  boolean not null default false,
  actor_id   uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index order_events_order on public.order_events (order_id, created_at);

-- ── Payments and refunds ────────────────────────────────────────────────────
-- Written only by the server after Paystack confirms a payment. No card numbers are ever stored.
create table public.payments (
  id             uuid primary key default gen_random_uuid(),
  order_id       uuid not null references public.orders (id) on delete cascade,
  provider       text not null default 'paystack',
  reference      text not null unique,
  method         text not null,                             -- 'momo', 'card', 'transfer'
  channel        text,                                      -- 'MTN MoMo', 'Telecel Cash', 'Visa'…
  last4          text,
  amount         numeric(12,2) not null check (amount >= 0),
  fee            numeric(12,2) not null default 0,
  status         public.payment_status not null default 'awaiting',
  failure_reason text,
  paid_at        timestamptz,
  created_at     timestamptz not null default now()
);
create index payments_order on public.payments (order_id);

create table public.refunds (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders (id) on delete cascade,
  payment_id uuid references public.payments (id) on delete set null,
  amount     numeric(12,2) not null check (amount > 0),
  reason     text not null default '',
  status     text not null default 'pending' check (status in ('pending', 'sent', 'failed')),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index refunds_order on public.refunds (order_id);

-- Money Paystack has settled to the bank account.
create table public.payouts (
  id         uuid primary key default gen_random_uuid(),
  reference  text unique,
  amount     numeric(12,2) not null,
  bank       text,
  account    text,                                          -- masked, e.g. '···· 2201'
  status     text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  paid_at    timestamptz,
  created_at timestamptz not null default now()
);

-- ── Returns ─────────────────────────────────────────────────────────────────
create sequence public.return_number_seq start 2293;

create table public.returns (
  id            uuid primary key default gen_random_uuid(),
  number        text not null unique default ('R-' || nextval('public.return_number_seq')),
  order_id      uuid not null references public.orders (id) on delete cascade,
  customer_id   uuid references public.customers (id) on delete set null,
  status        public.return_status not null default 'requested',
  reason        text not null,
  details       text not null default '',
  photos        text[] not null default '{}',
  method        text not null default 'pickup' check (method in ('pickup', 'drop_off')),
  pickup        jsonb not null default '{}',                -- { window, address }
  resolution    text not null default 'refund' check (resolution in ('refund', 'exchange', 'store_credit')),
  refund_amount numeric(12,2) not null default 0,
  staff_note    text,
  requested_at  timestamptz not null default now(),
  resolved_at   timestamptz,
  updated_at    timestamptz not null default now()
);
create index returns_order on public.returns (order_id);
create index returns_customer on public.returns (customer_id);
create trigger returns_updated before update on public.returns for each row execute function public.set_updated_at();

create table public.return_items (
  return_id     uuid not null references public.returns (id) on delete cascade,
  order_item_id uuid not null references public.order_items (id) on delete cascade,
  quantity      int not null check (quantity > 0),
  primary key (return_id, order_item_id)
);

-- ── Stock history, suppliers and purchase orders ────────────────────────────
create table public.stock_movements (
  id            uuid primary key default gen_random_uuid(),
  variant_id    uuid not null references public.product_variants (id) on delete cascade,
  change        int not null,                               -- +24 received, -1 sold
  on_hand_after int not null,
  reason        text not null,                              -- 'Sale', 'New stock', 'Damaged', 'Return', 'Stock count'…
  reference     text,                                       -- order or purchase order number
  actor_id      uuid references auth.users (id) on delete set null,
  created_at    timestamptz not null default now()
);
create index stock_movements_variant on public.stock_movements (variant_id, created_at desc);

create table public.suppliers (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  contact    text,
  phone      text,
  email      text,
  lead_days  int,
  notes      text,
  created_at timestamptz not null default now()
);

create sequence public.purchase_order_number_seq start 911;

create table public.purchase_orders (
  id          uuid primary key default gen_random_uuid(),
  number      text not null unique default ('PO-' || lpad(nextval('public.purchase_order_number_seq')::text, 4, '0')),
  supplier_id uuid references public.suppliers (id) on delete set null,
  store_id    text references public.stores (id) on delete set null,
  status      text not null default 'ordered' check (status in ('draft', 'ordered', 'part_received', 'received', 'cancelled')),
  expected_on date,
  received_at timestamptz,
  created_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);

create table public.purchase_order_items (
  id                uuid primary key default gen_random_uuid(),
  purchase_order_id uuid not null references public.purchase_orders (id) on delete cascade,
  variant_id        uuid not null references public.product_variants (id) on delete cascade,
  quantity          int not null check (quantity > 0),
  received          int not null default 0 check (received >= 0),
  unit_cost         numeric(12,2) not null default 0
);
create index purchase_order_items_po on public.purchase_order_items (purchase_order_id);

-- ── Access rules ────────────────────────────────────────────────────────────
alter table public.delivery_options     enable row level security;
alter table public.delivery_zones       enable row level security;
alter table public.delivery_zone_fees   enable row level security;
alter table public.riders               enable row level security;
alter table public.discounts            enable row level security;
alter table public.orders               enable row level security;
alter table public.order_items          enable row level security;
alter table public.order_events         enable row level security;
alter table public.payments             enable row level security;
alter table public.refunds              enable row level security;
alter table public.payouts              enable row level security;
alter table public.returns              enable row level security;
alter table public.return_items         enable row level security;
alter table public.stock_movements      enable row level security;
alter table public.suppliers            enable row level security;
alter table public.purchase_orders      enable row level security;
alter table public.purchase_order_items enable row level security;

-- Delivery prices are public (checkout shows them); managers change them.
create policy "Anyone sees delivery options"   on public.delivery_options for select to anon, authenticated using (is_active or (select public.is_staff()));
create policy "Managers manage delivery options" on public.delivery_options for all to authenticated using ((select public.is_manager())) with check ((select public.is_manager()));
create policy "Anyone sees delivery zones"     on public.delivery_zones for select to anon, authenticated using (true);
create policy "Managers manage delivery zones" on public.delivery_zones for all to authenticated using ((select public.is_manager())) with check ((select public.is_manager()));
create policy "Anyone sees zone fees"          on public.delivery_zone_fees for select to anon, authenticated using (true);
create policy "Managers manage zone fees"      on public.delivery_zone_fees for all to authenticated using ((select public.is_manager())) with check ((select public.is_manager()));

create policy "Staff manage riders"            on public.riders for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

-- Discount codes are checked by a server function at checkout, so shoppers cannot list them.
create policy "Staff see discounts"            on public.discounts for select to authenticated using ((select public.is_staff()));
create policy "Managers add discounts"         on public.discounts for insert to authenticated with check ((select public.is_manager()));
create policy "Managers edit discounts"        on public.discounts for update to authenticated using ((select public.is_manager())) with check ((select public.is_manager()));
create policy "Managers delete discounts"      on public.discounts for delete to authenticated using ((select public.is_manager()));

-- Orders: shoppers read their own; staff do the work.
create policy "Shoppers see their orders"      on public.orders for select to authenticated using (customer_id = (select public.my_customer_id()) or (select public.is_staff()));
create policy "Staff manage orders"            on public.orders for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Shoppers see their order items" on public.order_items for select to authenticated
  using ((select public.is_staff()) or exists (select 1 from public.orders o where o.id = order_id and o.customer_id = (select public.my_customer_id())));
create policy "Staff manage order items"       on public.order_items for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Shoppers see their order updates" on public.order_events for select to authenticated
  using ((select public.is_staff()) or (is_public and exists (select 1 from public.orders o where o.id = order_id and o.customer_id = (select public.my_customer_id()))));
create policy "Staff add order events"         on public.order_events for insert to authenticated with check ((select public.is_staff()));

-- Payments and payouts are read-only in the app; only the server writes them.
create policy "Shoppers see their payments"    on public.payments for select to authenticated
  using ((select public.is_staff()) or exists (select 1 from public.orders o where o.id = order_id and o.customer_id = (select public.my_customer_id())));
create policy "Shoppers see their refunds"     on public.refunds for select to authenticated
  using ((select public.is_staff()) or exists (select 1 from public.orders o where o.id = order_id and o.customer_id = (select public.my_customer_id())));
create policy "Managers see payouts"           on public.payouts for select to authenticated using ((select public.is_manager()));

create policy "Shoppers see their returns"     on public.returns for select to authenticated using (customer_id = (select public.my_customer_id()) or (select public.is_staff()));
create policy "Staff manage returns"           on public.returns for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "Shoppers see their return items" on public.return_items for select to authenticated
  using ((select public.is_staff()) or exists (select 1 from public.returns r where r.id = return_id and r.customer_id = (select public.my_customer_id())));
create policy "Staff manage return items"      on public.return_items for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Staff see stock history"        on public.stock_movements for select to authenticated using ((select public.is_staff()));
create policy "Staff record stock changes"     on public.stock_movements for insert to authenticated with check ((select public.is_staff()));
create policy "Staff manage suppliers"         on public.suppliers for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "Staff manage purchase orders"   on public.purchase_orders for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "Staff manage purchase order items" on public.purchase_order_items for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

grant select on public.delivery_options, public.delivery_zones, public.delivery_zone_fees to anon;
grant select, insert, update, delete on
  public.delivery_options, public.delivery_zones, public.delivery_zone_fees, public.riders, public.discounts,
  public.orders, public.order_items, public.returns, public.return_items,
  public.suppliers, public.purchase_orders, public.purchase_order_items
  to authenticated;
grant select, insert on public.order_events, public.stock_movements to authenticated;
grant select on public.payments, public.refunds, public.payouts to authenticated;
grant usage on sequence public.order_number_seq, public.return_number_seq, public.purchase_order_number_seq to authenticated;
