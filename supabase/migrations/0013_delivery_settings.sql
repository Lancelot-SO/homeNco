-- 0013 Delivery settings: lets the shop read the delivery fees the admin sets, so the prices shoppers see
-- at checkout are the ones place_order() (0008) charges.
--
-- The options are the rows of delivery_options (0004); the free-delivery threshold, the standard fee and the
-- same-day cut-off are in store_settings.delivery, which only staff can read. This function hands the shop
-- just those figures.
create or replace function public.delivery_settings(p_store text)
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'free_from', coalesce((s.delivery ->> 'free_from')::numeric, 500),
    'standard_fee', coalesce((s.delivery ->> 'standard_fee')::numeric, 30),
    'cutoff', coalesce(s.delivery ->> 'cutoff', '12:00pm'),
    'options', coalesce((select jsonb_agg(jsonb_build_object('code', d.code, 'name', d.name, 'note', d.note, 'fee', d.fee,
                                                             'regions', d.regions, 'is_active', d.is_active) order by d.position, d.created_at)
                           from public.delivery_options d), '[]'::jsonb))
    from public.store_settings s
   where s.store_id = p_store;
$$;

revoke all on function public.delivery_settings(text) from public;
grant execute on function public.delivery_settings(text) to anon, authenticated;

-- The shop's checkout was designed without pickup, and from now on it offers every option that is switched
-- on. Pickup starts switched off so checkout stays as it was; it can be turned on from the admin's Delivery screen.
update public.delivery_options set is_active = false where code = 'pickup';
