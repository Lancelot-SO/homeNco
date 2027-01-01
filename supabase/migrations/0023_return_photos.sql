-- 0023 Photos on a return request are kept.
--   The shopper's photos are uploaded to the `review-photos` bucket under <their user id>/returns/ (the bucket's
--   existing rule lets a signed-in shopper write only inside their own folder), then attached to the return here.
--   return_json (0008) now includes them, so the shopper's return page and the admin can show them.

create or replace function public.return_json(p_id uuid)
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', r.id, 'number', r.number, 'order_number', o.number, 'status', r.status,
    'reason', r.reason, 'details', r.details, 'method', r.method, 'pickup', r.pickup,
    'resolution', r.resolution, 'refund_amount', r.refund_amount, 'photos', to_jsonb(r.photos),
    'requested_at', r.requested_at, 'resolved_at', r.resolved_at, 'updated_at', r.updated_at,
    'items', coalesce((select jsonb_agg(jsonb_build_object('order_item_id', ri.order_item_id, 'quantity', ri.quantity))
                         from public.return_items ri where ri.return_id = r.id), '[]'::jsonb))
    from public.returns r join public.orders o on o.id = r.order_id
   where r.id = p_id;
$$;

-- Attaches up to four uploaded photos to the shopper's own return, while it is still waiting to be looked at.
create or replace function public.attach_return_photos(p_number text, p_paths text[])
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  v_uid      uuid := (select auth.uid());
  v_customer uuid := public.my_customer_id();
  r          public.returns;
  v_paths    text[];
begin
  if v_uid is null or v_customer is null then
    raise exception 'Sign in to add photos';
  end if;
  select * into r from public.returns
   where upper(number) = upper(btrim(coalesce(p_number, ''))) and customer_id = v_customer
     for update;
  if not found then
    raise exception 'We can’t find that return';
  end if;
  if r.status <> 'requested' then
    raise exception 'Photos can no longer be added to this return';
  end if;
  -- Only files in the shopper's own returns folder count.
  select coalesce(array_agg(s.path), '{}') into v_paths
    from (select p as path from unnest(coalesce(p_paths, '{}')) p
           where p like v_uid::text || '/returns/%' and position('..' in p) = 0
           limit 4) s;
  update public.returns set photos = v_paths where id = r.id;
  return public.return_json(r.id);
end;
$$;

revoke all on function public.return_json(uuid) from public, anon, authenticated;
revoke all on function public.attach_return_photos(text, text[]) from public, anon;
grant execute on function public.attach_return_photos(text, text[]) to authenticated;
