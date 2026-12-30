-- 0001 Foundations: stores, staff, and the helpers every later migration uses.
-- Run once, in order, in the Supabase SQL editor. Money is in Ghana cedis (GHS) throughout.

-- Keeps `updated_at` current on any table that has the trigger.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── Stores ──────────────────────────────────────────────────────────────────
-- The three brands sold on the site. Everything shoppers see is tagged with a store.
create table public.stores (
  id                      text primary key,                 -- 'home-co', 'nev-gray', 'miss-keela'
  name                    text not null,
  category                text not null default '',         -- "Kitchen & home"
  tagline                 text not null default '',
  sku_prefix              text not null,                    -- 'HC'
  order_prefix            text not null,                    -- 'HC' → order HC-10497
  support_email           text,
  phone                   text,
  address                 text,
  opening_hours           text,
  free_delivery_threshold numeric(12,2) not null default 300,
  standard_delivery_fee   numeric(12,2) not null default 30,
  is_live                 boolean not null default false,
  position                int not null default 0,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
create trigger stores_updated before update on public.stores for each row execute function public.set_updated_at();

insert into public.stores (id, name, category, sku_prefix, order_prefix, is_live, position) values
  ('home-co',    'HOME & CO.', 'Kitchen & home', 'HC', 'HC', true,  1),
  ('nev-gray',   'Nev Gray',   'Clothing',       'NG', 'NG', true,  2),
  ('miss-keela', 'Miss Keela', 'Beauty',         'MK', 'MK', false, 3);

-- ── Staff ───────────────────────────────────────────────────────────────────
-- Who may use the admin. A row here is what makes a signed-in user "staff".
create type public.staff_role as enum ('owner', 'manager', 'staff');

create table public.staff (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null,
  phone      text,
  role       public.staff_role not null default 'staff',
  store_ids  text[],                                        -- null = every store
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger staff_updated before update on public.staff for each row execute function public.set_updated_at();

-- Invitations waiting to be accepted (see the admin's invite screen).
create table public.staff_invites (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  full_name   text not null default '',
  role        public.staff_role not null default 'staff',
  store_ids   text[],
  invited_by  uuid references auth.users (id) on delete set null,
  accepted_at timestamptz,
  created_at  timestamptz not null default now()
);
create unique index staff_invites_open_email on public.staff_invites (lower(email)) where accepted_at is null;

-- ── Who is asking? ──────────────────────────────────────────────────────────
-- Used by every access rule. They read `staff` with the definer's rights, so the rules on `staff` itself cannot loop.
create or replace function public.is_staff()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()) and s.is_active);
$$;

-- Owners and managers: settings, discounts, payouts and anything else beyond day-to-day work.
create or replace function public.is_manager()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()) and s.is_active and s.role in ('owner', 'manager'));
$$;

create or replace function public.is_owner()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()) and s.is_active and s.role = 'owner');
$$;

-- ── Access rules ────────────────────────────────────────────────────────────
alter table public.stores        enable row level security;
alter table public.staff         enable row level security;
alter table public.staff_invites enable row level security;

create policy "Anyone can see the stores"      on public.stores for select to anon, authenticated using (true);
create policy "Managers add stores"            on public.stores for insert to authenticated with check ((select public.is_manager()));
create policy "Managers edit stores"           on public.stores for update to authenticated using ((select public.is_manager())) with check ((select public.is_manager()));
create policy "Owners remove stores"           on public.stores for delete to authenticated using ((select public.is_owner()));

create policy "Staff see the team"             on public.staff for select to authenticated using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "Owners add staff"               on public.staff for insert to authenticated with check ((select public.is_owner()));
create policy "Owners edit staff"              on public.staff for update to authenticated using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "Owners remove staff"            on public.staff for delete to authenticated using ((select public.is_owner()));

create policy "Managers see invites"           on public.staff_invites for select to authenticated using ((select public.is_manager()));
create policy "Owners send invites"            on public.staff_invites for insert to authenticated with check ((select public.is_owner()));
create policy "Owners edit invites"            on public.staff_invites for update to authenticated using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "Owners cancel invites"          on public.staff_invites for delete to authenticated using ((select public.is_owner()));

-- The rules above decide which rows; these say which roles may ask at all.
grant select on public.stores to anon;
grant select, insert, update, delete on public.stores, public.staff, public.staff_invites to authenticated;
grant execute on function public.is_staff(), public.is_manager(), public.is_owner() to anon, authenticated;
