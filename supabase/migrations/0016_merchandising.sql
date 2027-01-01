-- 0016 Merchandising: what the admin's Collections and Reviews screens keep that had no column.
-- A collection's type, rule and status as staff describe them; and whether a review is featured on its product page.
alter table public.collections add column if not exists data jsonb not null default '{}';
alter table public.reviews add column if not exists is_featured boolean not null default false;
