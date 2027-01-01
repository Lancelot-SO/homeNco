-- 0019 What shoppers send from the site's forms: contact messages and sign-ups (newsletter, welcome offer,
-- back-in-stock and coming-soon lists). Visitors write through two functions only; staff read the tables.

create sequence if not exists public.contact_reference_seq start 2300;

create table if not exists public.contact_messages (
  id           uuid primary key default gen_random_uuid(),
  store_id     text not null references public.stores (id) on delete cascade,
  reference    text not null unique default ('HC-SUP-' || nextval('public.contact_reference_seq')),
  name         text not null,
  email        text not null,
  phone        text,
  topic        text not null default '',
  order_number text,
  message      text not null,
  status       text not null default 'open' check (status in ('open', 'done')),
  created_at   timestamptz not null default now()
);
create index if not exists contact_messages_recent on public.contact_messages (store_id, created_at desc);

create table if not exists public.subscribers (
  id         uuid primary key default gen_random_uuid(),
  store_id   text not null references public.stores (id) on delete cascade,
  contact    text not null,                                 -- an email address or a phone number
  source     text not null check (source in ('newsletter', 'welcome', 'stock', 'coming-soon')),
  detail     text not null default '',                      -- the product waited for, when there is one
  created_at timestamptz not null default now()
);
create unique index if not exists subscribers_once on public.subscribers (store_id, lower(contact), source, detail);

alter table public.contact_messages enable row level security;
alter table public.subscribers      enable row level security;

drop policy if exists "Staff read contact messages" on public.contact_messages;
create policy "Staff read contact messages"   on public.contact_messages for select to authenticated using ((select public.is_staff()));
drop policy if exists "Staff update contact messages" on public.contact_messages;
create policy "Staff update contact messages" on public.contact_messages for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
drop policy if exists "Staff read subscribers" on public.subscribers;
create policy "Staff read subscribers"        on public.subscribers for select to authenticated using ((select public.is_staff()));

grant select, update on public.contact_messages to authenticated;
grant select on public.subscribers to authenticated;

-- Saves a message from the Contact page and tells staff through the bell. Returns its reference (HC-SUP-2300).
create or replace function public.send_contact_message(p_store text, p_name text, p_email text, p_phone text, p_topic text, p_order text, p_message text)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  v_name    text := left(btrim(coalesce(p_name, '')), 120);
  v_email   text := lower(left(btrim(coalesce(p_email, '')), 200));
  v_message text := left(btrim(coalesce(p_message, '')), 4000);
  v_ref     text;
begin
  if not exists (select 1 from public.stores s where s.id = p_store) then
    raise exception 'Unknown store';
  end if;
  if length(v_name) < 2 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_message) < 10 then
    raise exception 'Enter your name, a valid email address and a message';
  end if;
  insert into public.contact_messages (store_id, name, email, phone, topic, order_number, message)
  values (p_store, v_name, v_email, nullif(left(btrim(coalesce(p_phone, '')), 30), ''), left(btrim(coalesce(p_topic, '')), 80),
          nullif(upper(left(btrim(coalesce(p_order, '')), 20)), ''), v_message)
  returning reference into v_ref;
  insert into public.admin_notifications (store_id, kind, title, body, link)
  values (p_store, 'message', 'Message from ' || v_name, left(v_message, 140), '/admin/customers/messages');
  return v_ref;
end;
$$;

-- Adds an email address or phone number to one of the site's lists. Signing up twice is not an error.
create or replace function public.subscribe(p_store text, p_contact text, p_source text, p_detail text default '')
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  v_contact text := left(btrim(coalesce(p_contact, '')), 200);
begin
  if not exists (select 1 from public.stores s where s.id = p_store) then
    raise exception 'Unknown store';
  end if;
  if p_source not in ('newsletter', 'welcome', 'stock', 'coming-soon') then
    raise exception 'Unknown list';
  end if;
  if v_contact !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(regexp_replace(v_contact, '\D', '', 'g')) not between 9 and 15 then
    raise exception 'Enter a valid email address or phone number';
  end if;
  insert into public.subscribers (store_id, contact, source, detail)
  values (p_store, v_contact, p_source, left(btrim(coalesce(p_detail, '')), 200))
  on conflict do nothing;
end;
$$;

revoke all on function public.send_contact_message(text, text, text, text, text, text, text) from public;
revoke all on function public.subscribe(text, text, text, text) from public;
grant execute on function public.send_contact_message(text, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.subscribe(text, text, text, text) to anon, authenticated;

-- The welcome offer's code: GHS 50 off a first order of GHS 300 or more, once per customer.
insert into public.discounts (code, store_id, kind, value, min_spend, per_customer_limit, applies_to)
select 'WELCOME50', 'home-co', 'amount', 50, 300, 1, '{"first_order": true}'::jsonb
 where not exists (select 1 from public.discounts where upper(code) = 'WELCOME50');
