-- 0005 Content and settings: what the storefront shows around the catalogue, and how each store is run.

-- ── Homepage ────────────────────────────────────────────────────────────────
-- The homepage's blocks, in order. `data` holds each block's own content (heading, chosen products…).
create table public.content_sections (
  id         uuid primary key default gen_random_uuid(),
  store_id   text not null references public.stores (id) on delete cascade,
  key        text not null,                                 -- 'hero', 'offers', 'new-arrivals'…
  title      text not null,
  data       jsonb not null default '{}',
  is_visible boolean not null default true,
  position   int not null default 0,
  updated_at timestamptz not null default now(),
  unique (store_id, key)
);
create trigger content_sections_updated before update on public.content_sections for each row execute function public.set_updated_at();

create table public.banners (
  id                uuid primary key default gen_random_uuid(),
  store_id          text not null references public.stores (id) on delete cascade,
  placement         text not null default 'hero',           -- 'hero', 'offer'
  title             text not null,
  subtitle          text not null default '',
  cta_label         text,
  link              text,
  image_path        text,                                   -- in the `content` bucket
  mobile_image_path text,
  status            text not null default 'draft' check (status in ('draft', 'scheduled', 'live', 'ended')),
  starts_at         timestamptz,
  ends_at           timestamptz,
  position          int not null default 0,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create trigger banners_updated before update on public.banners for each row execute function public.set_updated_at();

-- Messages in the bar across the top of the site.
create table public.announcements (
  id         uuid primary key default gen_random_uuid(),
  store_id   text not null references public.stores (id) on delete cascade,
  message    text not null,
  link       text,
  is_visible boolean not null default true,
  position   int not null default 0
);

create table public.nav_links (
  id         uuid primary key default gen_random_uuid(),
  store_id   text not null references public.stores (id) on delete cascade,
  menu       text not null default 'main',                  -- 'main', 'footer'
  label      text not null,
  link       text not null,
  is_visible boolean not null default true,
  position   int not null default 0
);

-- Written pages: About, policies, FAQs.
create table public.pages (
  id         uuid primary key default gen_random_uuid(),
  store_id   text not null references public.stores (id) on delete cascade,
  slug       text not null,
  title      text not null,
  body       jsonb not null default '{}',
  status     text not null default 'draft' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now(),
  unique (store_id, slug)
);
create trigger pages_updated before update on public.pages for each row execute function public.set_updated_at();

-- How the store appears in search results and when shared.
create table public.seo_settings (
  store_id    text primary key references public.stores (id) on delete cascade,
  title       text not null default '',
  description text not null default '',
  image_path  text,
  updated_at  timestamptz not null default now()
);

-- Files uploaded through the admin's media library (in the `content` bucket).
create table public.media (
  id          uuid primary key default gen_random_uuid(),
  store_id    text references public.stores (id) on delete set null,
  path        text not null unique,
  name        text not null,
  alt         text not null default '',
  size_bytes  bigint,
  uploaded_by uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);

-- ── Settings ────────────────────────────────────────────────────────────────
-- Staff-only settings, one row per store. Each column is one settings screen.
create table public.store_settings (
  store_id      text primary key references public.stores (id) on delete cascade,
  payments      jsonb not null default '{}',                -- which methods are on, settlement account (masked)
  delivery      jsonb not null default '{}',                -- cut-off time, packing days
  currency      jsonb not null default '{}',                -- USD display, exchange rates, tax
  notifications jsonb not null default '{}',
  whatsapp      jsonb not null default '{}',                -- number, templates
  security      jsonb not null default '{}',
  updated_at    timestamptz not null default now()
);
create trigger store_settings_updated before update on public.store_settings for each row execute function public.set_updated_at();
insert into public.store_settings (store_id) select id from public.stores;
insert into public.seo_settings (store_id) select id from public.stores;

-- ── Admin notifications ─────────────────────────────────────────────────────
create table public.admin_notifications (
  id         uuid primary key default gen_random_uuid(),
  store_id   text references public.stores (id) on delete cascade,
  kind       text not null,                                 -- 'order', 'payment', 'stock', 'return', 'review'
  title      text not null,
  body       text not null default '',
  link       text,
  created_at timestamptz not null default now()
);
create index admin_notifications_recent on public.admin_notifications (created_at desc);

create table public.admin_notification_reads (
  notification_id uuid not null references public.admin_notifications (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  read_at         timestamptz not null default now(),
  primary key (notification_id, user_id)
);

-- ── Access rules ────────────────────────────────────────────────────────────
alter table public.content_sections         enable row level security;
alter table public.banners                  enable row level security;
alter table public.announcements            enable row level security;
alter table public.nav_links                enable row level security;
alter table public.pages                    enable row level security;
alter table public.seo_settings             enable row level security;
alter table public.media                    enable row level security;
alter table public.store_settings           enable row level security;
alter table public.admin_notifications      enable row level security;
alter table public.admin_notification_reads enable row level security;

-- Shoppers see what is switched on or published; staff edit everything.
create policy "Anyone sees visible sections"   on public.content_sections for select to anon, authenticated using (is_visible or (select public.is_staff()));
create policy "Staff manage sections"          on public.content_sections for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Anyone sees live banners"       on public.banners for select to anon, authenticated
  using ((select public.is_staff()) or (status in ('live', 'scheduled') and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())));
create policy "Staff manage banners"           on public.banners for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Anyone sees visible announcements" on public.announcements for select to anon, authenticated using (is_visible or (select public.is_staff()));
create policy "Staff manage announcements"     on public.announcements for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Anyone sees visible links"      on public.nav_links for select to anon, authenticated using (is_visible or (select public.is_staff()));
create policy "Staff manage links"             on public.nav_links for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Anyone sees published pages"    on public.pages for select to anon, authenticated using (status = 'published' or (select public.is_staff()));
create policy "Staff manage pages"             on public.pages for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Anyone sees search settings"    on public.seo_settings for select to anon, authenticated using (true);
create policy "Staff manage search settings"   on public.seo_settings for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Staff manage media"             on public.media for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Staff see settings"             on public.store_settings for select to authenticated using ((select public.is_staff()));
create policy "Managers add settings"          on public.store_settings for insert to authenticated with check ((select public.is_manager()));
create policy "Managers change settings"       on public.store_settings for update to authenticated using ((select public.is_manager())) with check ((select public.is_manager()));

create policy "Staff see notifications"        on public.admin_notifications for select to authenticated using ((select public.is_staff()));
create policy "Staff mark their notifications read" on public.admin_notification_reads for all to authenticated
  using (user_id = (select auth.uid()) and (select public.is_staff()))
  with check (user_id = (select auth.uid()) and (select public.is_staff()));

grant select on public.content_sections, public.banners, public.announcements, public.nav_links, public.pages, public.seo_settings to anon;
grant select, insert, update, delete on
  public.content_sections, public.banners, public.announcements, public.nav_links, public.pages, public.seo_settings,
  public.media, public.admin_notification_reads
  to authenticated;
grant select, insert, update on public.store_settings to authenticated;
grant select on public.admin_notifications to authenticated;
