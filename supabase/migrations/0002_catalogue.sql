-- 0002 Catalogue: categories, products, variants (stock), photos, collections and reviews.

create type public.product_status as enum ('active', 'draft', 'archived');
create type public.review_status  as enum ('pending', 'approved', 'rejected');

-- ── Categories ──────────────────────────────────────────────────────────────
-- Two levels: a category ("Cookware") and its sub-categories ("Woks").
create table public.categories (
  id         uuid primary key default gen_random_uuid(),
  store_id   text not null references public.stores (id) on delete cascade,
  parent_id  uuid references public.categories (id) on delete cascade,
  name       text not null,
  slug       text not null,
  image_path text,
  is_visible boolean not null default true,
  position   int not null default 0,
  created_at timestamptz not null default now(),
  unique (store_id, slug)
);
create index categories_parent on public.categories (parent_id);

-- ── Products ────────────────────────────────────────────────────────────────
create table public.products (
  id             uuid primary key default gen_random_uuid(),
  store_id       text not null references public.stores (id) on delete restrict,
  slug           text not null,
  name           text not null,
  short_name     text,
  description    text not null default '',
  brand          text,
  category_id    uuid references public.categories (id) on delete set null,
  subcategory_id uuid references public.categories (id) on delete set null,
  status         public.product_status not null default 'draft',
  price          numeric(12,2) not null check (price >= 0),
  was_price      numeric(12,2) check (was_price is null or was_price >= price),
  labels         text[] not null default '{}',              -- 'Bestseller', 'Sale', 'New', 'Local favourite'
  tags           text[] not null default '{}',
  options        jsonb not null default '[]',               -- [{ "name": "Size", "values": ["28cm", "32cm"] }]
  details        jsonb not null default '{}',               -- extra detail-page content (specs, care, video…)
  low_stock_at   int not null default 5,
  restock_due    date,
  rating_avg     numeric(2,1) not null default 0,
  rating_count   int not null default 0,
  sold_count     int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (store_id, slug)
);
create index products_store_status on public.products (store_id, status);
create index products_category on public.products (category_id);
create trigger products_updated before update on public.products for each row execute function public.set_updated_at();

-- What the product costs the business. Kept apart so shoppers can never read it.
create table public.product_costs (
  product_id uuid primary key references public.products (id) on delete cascade,
  cost       numeric(12,2) not null check (cost >= 0),
  updated_at timestamptz not null default now()
);

-- One row per thing you can put in a basket. A product without options has exactly one variant.
create table public.product_variants (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete cascade,
  sku           text not null unique,
  option_values text[] not null default '{}',               -- one per product option, in order: {'Sand','XS'}
  price         numeric(12,2) check (price is null or price >= 0),   -- null = the product's price
  on_hand       int not null default 0 check (on_hand >= 0),
  reserved      int not null default 0 check (reserved >= 0),        -- in paid orders that have not left yet
  target        int,                                                 -- stock level to reorder up to
  low_stock_at  int,                                                 -- null = the product's level
  position      int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index product_variants_product on public.product_variants (product_id);
create trigger product_variants_updated before update on public.product_variants for each row execute function public.set_updated_at();

-- Photos live in the `product-images` storage bucket; `path` is the file's path inside it.
create table public.product_images (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  variant_id uuid references public.product_variants (id) on delete set null,
  path       text not null,
  alt        text not null default '',
  position   int not null default 0,
  created_at timestamptz not null default now()
);
create index product_images_product on public.product_images (product_id, position);

-- ── Collections and bundles ─────────────────────────────────────────────────
create table public.collections (
  id           uuid primary key default gen_random_uuid(),
  store_id     text not null references public.stores (id) on delete cascade,
  slug         text not null,
  name         text not null,
  kind         text not null default 'collection' check (kind in ('collection', 'bundle')),
  description  text not null default '',
  image_path   text,
  bundle_price numeric(12,2),                               -- bundles only
  is_visible   boolean not null default true,
  position     int not null default 0,
  created_at   timestamptz not null default now(),
  unique (store_id, slug)
);

create table public.collection_products (
  collection_id uuid not null references public.collections (id) on delete cascade,
  product_id    uuid not null references public.products (id) on delete cascade,
  position      int not null default 0,
  primary key (collection_id, product_id)
);

-- ── Reviews ─────────────────────────────────────────────────────────────────
-- Shoppers write them; they show on the site once staff approve them.
create table public.reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  user_id     uuid references auth.users (id) on delete set null,
  author_name text not null,
  rating      int not null check (rating between 1 and 5),
  title       text,
  body        text not null default '',
  photos      text[] not null default '{}',                 -- paths in the `review-photos` bucket
  status      public.review_status not null default 'pending',
  reply       text,
  replied_at  timestamptz,
  created_at  timestamptz not null default now()
);
create index reviews_product on public.reviews (product_id, status);

-- Keeps each product's star average and count in step with its approved reviews.
create or replace function public.refresh_product_rating()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  target uuid := coalesce(new.product_id, old.product_id);
begin
  update public.products p
     set rating_count = r.total, rating_avg = r.average
    from (select count(*)::int as total, coalesce(round(avg(rating)::numeric, 1), 0) as average
            from public.reviews where product_id = target and status = 'approved') r
   where p.id = target;
  return null;
end;
$$;
create trigger reviews_rating after insert or update or delete on public.reviews for each row execute function public.refresh_product_rating();

-- ── Access rules ────────────────────────────────────────────────────────────
alter table public.categories          enable row level security;
alter table public.products            enable row level security;
alter table public.product_costs       enable row level security;
alter table public.product_variants    enable row level security;
alter table public.product_images      enable row level security;
alter table public.collections         enable row level security;
alter table public.collection_products enable row level security;
alter table public.reviews             enable row level security;

-- Shoppers see what is published; staff see and change everything.
create policy "Anyone sees visible categories"  on public.categories for select to anon, authenticated using (is_visible or (select public.is_staff()));
create policy "Staff manage categories"         on public.categories for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Anyone sees active products"     on public.products for select to anon, authenticated using (status = 'active' or (select public.is_staff()));
create policy "Staff manage products"           on public.products for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Staff manage costs"              on public.product_costs for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Anyone sees variants of active products" on public.product_variants for select to anon, authenticated
  using ((select public.is_staff()) or exists (select 1 from public.products p where p.id = product_id and p.status = 'active'));
create policy "Staff manage variants"           on public.product_variants for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Anyone sees photos of active products" on public.product_images for select to anon, authenticated
  using ((select public.is_staff()) or exists (select 1 from public.products p where p.id = product_id and p.status = 'active'));
create policy "Staff manage photos"             on public.product_images for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Anyone sees visible collections" on public.collections for select to anon, authenticated using (is_visible or (select public.is_staff()));
create policy "Staff manage collections"        on public.collections for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Anyone sees collection contents" on public.collection_products for select to anon, authenticated using (true);
create policy "Staff manage collection contents" on public.collection_products for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Anyone sees approved reviews"    on public.reviews for select to anon, authenticated
  using (status = 'approved' or user_id = (select auth.uid()) or (select public.is_staff()));
-- A shopper's own review always starts as pending and without a reply; only staff can change it afterwards.
create policy "Shoppers write reviews"          on public.reviews for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending' and reply is null);
create policy "Staff moderate reviews"          on public.reviews for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "Staff delete reviews"            on public.reviews for delete to authenticated using ((select public.is_staff()));

grant select on public.categories, public.products, public.product_variants, public.product_images, public.collections, public.collection_products, public.reviews to anon;
grant select, insert, update, delete on public.categories, public.products, public.product_costs, public.product_variants, public.product_images, public.collections, public.collection_products, public.reviews to authenticated;

-- ── File storage ────────────────────────────────────────────────────────────
-- Public buckets: anyone can view a file by its address; who may upload is decided below.
insert into storage.buckets (id, name, public) values
  ('product-images', 'product-images', true),
  ('content',        'content',        true),
  ('review-photos',  'review-photos',  true)
on conflict (id) do nothing;

create policy "Staff upload product and content files" on storage.objects for insert to authenticated
  with check (bucket_id in ('product-images', 'content') and (select public.is_staff()));
create policy "Staff replace product and content files" on storage.objects for update to authenticated
  using (bucket_id in ('product-images', 'content') and (select public.is_staff()));
create policy "Staff delete product, content and review files" on storage.objects for delete to authenticated
  using (bucket_id in ('product-images', 'content', 'review-photos') and (select public.is_staff()));
-- Shoppers upload review photos into a folder named after their own user id.
create policy "Shoppers upload their review photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'review-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
