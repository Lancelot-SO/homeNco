-- 0007 Shopper accounts: what sign-up, email changes and account deletion need.

-- New shopper accounts: also record whether they asked for WhatsApp updates when signing up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  wants_whatsapp boolean := coalesce(new.raw_user_meta_data ->> 'whatsapp_updates', 'false') = 'true';
begin
  -- Staff are invited from the admin and do not get a shopper profile.
  if coalesce(new.raw_user_meta_data ->> 'account_type', '') = 'staff' then
    return new;
  end if;

  update public.customers
     set user_id = new.id
   where id = (select id from public.customers where user_id is null and lower(email) = lower(new.email) order by created_at limit 1);

  if not found then
    insert into public.customers (user_id, full_name, email, phone, whatsapp_opt_in)
    values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), new.email, new.raw_user_meta_data ->> 'phone', wants_whatsapp);
  end if;
  return new;
end;
$$;

-- Shoppers still cannot change the protected parts of their profile themselves, but the server functions
-- below may. This check deliberately runs as whoever is making the change: a request from the website runs as
-- 'authenticated', while the server functions and the SQL editor run as the database owner.
create or replace function public.guard_customer_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('authenticated', 'anon') and not public.is_staff() then
    if new.user_id is distinct from old.user_id
       or new.email is distinct from old.email
       or new.tags is distinct from old.tags
       or new.referral_code is distinct from old.referral_code
       or new.referred_by is distinct from old.referred_by then
      raise exception 'You cannot change that part of a customer profile';
    end if;
  end if;
  return new;
end;
$$;

-- When a shopper confirms a new email address, their customer profile follows.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.customers set email = new.email where user_id = new.id;
  return new;
end;
$$;
create trigger on_auth_user_email_changed after update of email on auth.users
  for each row when (old.email is distinct from new.email) execute function public.handle_user_email_change();

-- "Delete my account": removes the sign-in and everything personal that is not an order record.
-- Customers who have ordered keep a profile row with no sign-in attached, so order records stay complete.
create or replace function public.delete_my_account()
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  mine uuid;
begin
  if me is null then
    raise exception 'Sign in first';
  end if;
  if exists (select 1 from public.staff where user_id = me) then
    raise exception 'Staff accounts are removed from the admin';
  end if;

  select id into mine from public.customers where user_id = me;
  if mine is not null then
    delete from public.addresses      where customer_id = mine;
    delete from public.wishlist_items where customer_id = mine;
    delete from public.basket_items   where customer_id = mine;
    delete from public.stock_alerts   where customer_id = mine;
    if exists (select 1 from public.orders where customer_id = mine) then
      update public.customers
         set user_id = null, whatsapp_opt_in = false, marketing_opt_in = false, referral_code = null
       where id = mine;
    else
      delete from public.customers where id = mine;
    end if;
  end if;

  delete from auth.users where id = me;
end;
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
