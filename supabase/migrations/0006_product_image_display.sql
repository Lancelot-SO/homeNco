-- 0006 How a product photo should be shown (fill the tile, blend into the tile colour, crop, focal point).
-- The storefront's product tiles use these so photos with and without their own backdrop both look right.
alter table public.product_images add column display jsonb not null default '{}';
alter table public.categories add column short_name text;
