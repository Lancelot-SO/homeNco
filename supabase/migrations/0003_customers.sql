-- 0003 Customers: shopper profiles, addresses, wishlist, basket and back-in-stock alerts.
-- Customers are shared by all three stores.

create table public.customers (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid unique references auth.users (id) on delete set null,   -- null = added by staff (phone / WhatsApp customer)
  full_name       text not null default '',
  email           text,
  phone           text,
  whatsapp_opt_in boolean not null default false,
  marketing_opt_in boolean not null default false,
  tags            text[] not null default '{}',             -- 'VIP', 'New', 'WhatsApp'…
  referral_code   text unique,
  referred_by     uuid references public.customers (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index customers_email on public.customers (lower(email));
create index customers_phone on public.customers (phone);
create trigger customers_updated before update on public.customers for each row execute function public.set_updated_at();

-- The signed-in shopper's customer id (null for visitors and for staff without a shopper profile).
create or replace function public.my_customer_id()
returns uuid
language sql stable security definer
set search_path = ''
as $$
  select c.id from public.customers c where c.user_id = (select auth.uid());
$$;

-- Gives every new shopper account a customer profile. If staff already added a customer with the same
-- email, the account is joined to that profile so their order history carries over. This is safe only
-- while "Confirm email" stays switched on in Supabase Auth, because nobody can sign in to an unconfirmed address.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  -- Staff are invited from the admin and do not get a shopper profile.
  if coalesce(new.raw_user_meta_data ->> 'account_type', '') = 'staff' then
    return new;
  end if;

  update public.customers
     set user_id = new.id
   where id = (select id from public.customers where user_id is null and lower(email) = lower(new.email) order by created_at limit 1);

  if not found then
    insert into public.customers (user_id, full_name, email, phone)
    values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), new.email, new.raw_user_meta_data ->> 'phone');
  end if;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Staff notes on a customer. Never shown to the customer.
create table public.customer_notes (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  author_id   uuid references auth.users (id) on delete set null,
  body        text not null,
  created_at  timestamptz not null default now()
);
create index customer_notes_customer on public.customer_notes (customer_id);

create table public.addresses (
  id             uuid primary key default gen_random_uuid(),
  customer_id    uuid not null references public.customers (id) on delete cascade,
  label          text not null default 'Home',
  recipient_name text not null,
  phone          text not null,
  region         text not null,
  city           text not null,
  gps            text,                                      -- Ghana Post GPS, e.g. GA-492-7413
  address_line   text not null,
  is_default     boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index addresses_customer on public.addresses (customer_id);
create unique index addresses_one_default on public.addresses (customer_id) where is_default;
create trigger addresses_updated before update on public.addresses for each row execute function public.set_updated_at();

create table public.wishlist_items (
  customer_id uuid not null references public.customers (id) on delete cascade,
  product_id  uuid not null references public.products (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (customer_id, product_id)
);

-- The signed-in shopper's basket. Visitors keep theirs in the browser until they sign in.
create table public.basket_items (
  customer_id uuid not null references public.customers (id) on delete cascade,
  variant_id  uuid not null references public.product_variants (id) on delete cascade,
  quantity    int not null check (quantity > 0),
  updated_at  timestamptz not null default now(),
  primary key (customer_id, variant_id)
);

-- "Tell me when it is back": the waiting list for an out-of-stock variant.
create table public.stock_alerts (
  customer_id uuid not null references public.customers (id) on delete cascade,
  variant_id  uuid not null references public.product_variants (id) on delete cascade,
  notified_at timestamptz,
  created_at  timestamptz not null default now(),
  primary key (customer_id, variant_id)
);

-- Saved groups of customers for messages and offers. `rule` describes who is in the group.
create table public.customer_segments (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  rule       jsonb not null default '{}',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ── Access rules ────────────────────────────────────────────────────────────
alter table public.customers         enable row level security;
alter table public.customer_notes    enable row level security;
alter table public.addresses         enable row level security;
alter table public.wishlist_items    enable row level security;
alter table public.basket_items      enable row level security;
alter table public.stock_alerts      enable row level security;
alter table public.customer_segments enable row level security;

-- Shoppers reach only their own rows; staff reach everyone's.
create policy "Shoppers see their profile"     on public.customers for select to authenticated using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "Shoppers edit their profile"    on public.customers for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Staff manage customers"         on public.customers for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Staff manage customer notes"    on public.customer_notes for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Shoppers manage their addresses" on public.addresses for all to authenticated
  using (customer_id = (select public.my_customer_id()) or (select public.is_staff()))
  with check (customer_id = (select public.my_customer_id()) or (select public.is_staff()));

create policy "Shoppers manage their wishlist" on public.wishlist_items for all to authenticated
  using (customer_id = (select public.my_customer_id()))
  with check (customer_id = (select public.my_customer_id()));

create policy "Shoppers manage their basket"   on public.basket_items for all to authenticated
  using (customer_id = (select public.my_customer_id()))
  with check (customer_id = (select public.my_customer_id()));

create policy "Shoppers manage their stock alerts" on public.stock_alerts for all to authenticated
  using (customer_id = (select public.my_customer_id()) or (select public.is_staff()))
  with check (customer_id = (select public.my_customer_id()) or (select public.is_staff()));

create policy "Staff manage segments"          on public.customer_segments for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

-- Shoppers may change their contact details and preferences, but not their tags, email, referral links or
-- which account the profile belongs to. (Requests without a signed-in user come from the SQL editor or a
-- server function, which are trusted.)
create or replace function public.guard_customer_changes()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not public.is_staff() then
    if new.user_id is distinct from old.user_id
       or new.email is distinct from old.email
       or new.tags is distinct from old.tags
       or new.referral_code is distinct from old.referral_code
       or new.referred_by is distinct from old.referred_by then
      raise exception 'You cannot change that part of a customer profile';
    end if;
  end if;
  return new;
end;
$$;
create trigger customers_guard before update on public.customers for each row execute function public.guard_customer_changes();

grant select, insert, update, delete on public.customers to authenticated;
grant select, insert, update, delete on public.customer_notes, public.addresses, public.wishlist_items, public.basket_items, public.stock_alerts, public.customer_segments to authenticated;
grant execute on function public.my_customer_id() to authenticated;
