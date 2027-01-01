-- 0021 The shop reads the currency settings staff save in the admin (Settings → Currency & tax):
--   which currency estimates are shown in, its exchange rate, and whether totals say "incl. VAT".
-- delivery_settings() is the one settings read the shop makes, so they travel with it. This is the 0013
-- function with `currency` added; it holds nothing private: { estimates, rounding, rates, vatIncluded }.
create or replace function public.delivery_settings(p_store text)
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'free_from', coalesce((s.delivery ->> 'free_from')::numeric, 500),
    'standard_fee', coalesce((s.delivery ->> 'standard_fee')::numeric, 30),
    'cutoff', coalesce(s.delivery ->> 'cutoff', '12:00pm'),
    'currency', coalesce(s.currency, '{}'::jsonb),
    'options', coalesce((select jsonb_agg(jsonb_build_object('code', d.code, 'name', d.name, 'note', d.note, 'fee', d.fee,
                                                             'regions', d.regions, 'is_active', d.is_active) order by d.position, d.created_at)
                           from public.delivery_options d), '[]'::jsonb))
    from public.store_settings s
   where s.store_id = p_store;
$$;
