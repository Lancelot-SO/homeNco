-- Makes one existing account the store's owner, so it can sign in to /admin and invite everyone else.
-- Run it once, after migration 0009.
--
--   1. Create the account first if it does not exist yet (sign up on the website and confirm the email).
--   2. Replace the placeholder in the v_email line below with that account's email address.
--   3. Run this in the Supabase SQL editor.

do $$
declare
  v_email text := 'PUT-THE-OWNER-EMAIL-HERE';
  v_user  auth.users;
begin
  select * into v_user from auth.users where lower(email) = lower(v_email);
  if not found then
    raise exception 'No account uses the email "%". Sign up with it on the website first, then run this again.', v_email;
  end if;
  insert into public.staff (user_id, full_name, phone, email, role, job_title)
  values (v_user.id, coalesce(nullif(v_user.raw_user_meta_data ->> 'full_name', ''), 'Store owner'), v_user.raw_user_meta_data ->> 'phone', v_user.email, 'owner', 'Owner')
  on conflict (user_id) do update set role = 'owner', job_title = 'Owner', is_active = true, email = excluded.email;
  raise notice '% is now an owner.', v_user.email;
end;
$$;
