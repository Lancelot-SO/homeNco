-- 0011 Admin catalogue: what the admin's Products and Inventory screens need on top of 0002 and 0004.
--
-- Staff already add and edit products, variants and photos directly (see the access rules in 0002).
-- The two functions here keep stock counts and their history in step:
--   admin_set_stock()   sets what is on hand for one variant and writes the change to the stock history
--   admin_hold_stock()  holds the items of an order staff entered by hand, as placing an order on the site does

-- Sets what is on hand for one variant. Nothing happens when the count is unchanged.
create or replace function public.admin_set_stock(p_variant uuid, p_on_hand int, p_reason text default 'Stock count', p_reference text default null)
returns public.product_variants
language plpgsql security definer
set search_path = ''
as $$
declare
  v public.product_variants;
  v_before int;
begin
  if not public.is_staff() then
    raise exception 'Only staff can change stock';
  end if;
  if p_on_hand is null or p_on_hand < 0 then
    raise exception 'Stock must be 0 or more';
  end if;
  select * into v from public.product_variants where id = p_variant for update;
  if not found then
    raise exception 'We can’t find that item';
  end if;
  v_before := v.on_hand;
  if v_before = p_on_hand then
    return v;
  end if;
  update public.product_variants set on_hand = p_on_hand where id = p_variant returning * into v;
  insert into public.stock_movements (variant_id, change, on_hand_after, reason, reference, actor_id)
  values (p_variant, p_on_hand - v_before, p_on_hand, left(coalesce(nullif(btrim(p_reason), ''), 'Stock count'), 100),
          nullif(left(btrim(coalesce(p_reference, '')), 100), ''), (select auth.uid()));
  return v;
end;
$$;

-- Holds the stock for every line of an order that names a variant. Called once, straight after staff enter the order.
create or replace function public.admin_hold_stock(p_order uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if not public.is_staff() then
    raise exception 'Only staff can hold stock';
  end if;
  update public.product_variants v
     set reserved = v.reserved + i.quantity
    from (select variant_id, sum(quantity)::int as quantity from public.order_items
           where order_id = p_order and variant_id is not null group by variant_id) i
   where v.id = i.variant_id;
end;
$$;

revoke all on function public.admin_set_stock(uuid, int, text, text) from public, anon;
revoke all on function public.admin_hold_stock(uuid) from public, anon;
grant execute on function public.admin_set_stock(uuid, int, text, text) to authenticated;
grant execute on function public.admin_hold_stock(uuid) to authenticated;
