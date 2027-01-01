-- 0015 Store details: the business registration number shown on receipts and invoices.
alter table public.stores add column if not exists registration text;
