-- 0017 Purchasing and referrals: what the admin's Suppliers, Purchase orders and Refer-a-friend screens keep.
alter table public.suppliers add column if not exists location text;
alter table public.suppliers add column if not exists supplies text;
-- A purchase order as staff record it: { summary, total, expected, note, items: [{ name, detail, ordered, received, variantId }] }.
alter table public.purchase_orders add column if not exists data jsonb not null default '{}';
-- The refer-a-friend rules: { friendGets, customerGets, minimumOrder, expires, programmeOn, payAfterDelivery }.
alter table public.store_settings add column if not exists referrals jsonb not null default '{}';
