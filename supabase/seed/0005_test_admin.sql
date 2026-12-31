-- A ready-made owner account for testing the admin. Run 0005_test_admin_remove.sql before going live:
-- the password is easy to guess and this account can do everything.
--
--   Email:    admin@gmail.com
--   Password: admin12345
--
-- Run this in the Supabase SQL editor, after migration 0009. It is safe to run again: it puts the
-- password and the owner role back to the values above.
-- The account is created already confirmed, so no email is sent to that address.

do $$
declare
  v_email    text := 'admin@gmail.com';
  v_password text := 'admin12345';
  v_uid      uuid;
begin
  select id into v_uid from auth.users where lower(email) = lower(v_email);

  if v_uid is null then
    v_uid := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                            raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                            confirmation_token, recovery_token, email_change, email_change_token_new)
    values ('00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated', v_email,
            extensions.crypt(v_password, extensions.gen_salt('bf')), now(),
            '{"provider":"email","providers":["email"]}',
            '{"full_name":"Test Admin","account_type":"staff"}',   -- 'staff' = no shopper profile is made
            now(), now(), '', '', '', '');
  else
    update auth.users
       set encrypted_password = extensions.crypt(v_password, extensions.gen_salt('bf')),
           email_confirmed_at = coalesce(email_confirmed_at, now()),
           banned_until = null,
           updated_at = now()
     where id = v_uid;
  end if;

  -- The email sign-in method for the account. Without it the password is not accepted.
  if not exists (select 1 from auth.identities where user_id = v_uid and provider = 'email') then
    insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), v_uid, v_uid::text, 'email',
            jsonb_build_object('sub', v_uid::text, 'email', v_email, 'email_verified', true, 'phone_verified', false),
            now(), now(), now());
  end if;

  insert into public.staff (user_id, full_name, email, role, job_title)
  values (v_uid, 'Test Admin', v_email, 'owner', 'Owner')
  on conflict (user_id) do update set role = 'owner', job_title = 'Owner', is_active = true, email = excluded.email;

  raise notice 'Test admin ready: sign in at /admin with % / %', v_email, v_password;
end;
$$;
