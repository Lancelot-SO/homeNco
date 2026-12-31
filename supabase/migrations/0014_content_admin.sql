-- 0014 Content admin: room for what the banner editor keeps that has no column of its own
-- (the name staff see, whether it is the large banner, the hero's second button, its publishing history).
alter table public.banners add column if not exists data jsonb not null default '{}';
