-- 0009 Admin sign-in: what the staff screens need on top of the staff tables from 0001.
--
-- How someone joins the team:
--   1. An owner adds an invite (Settings → Staff & roles) for their email address.
--   2. They open /admin/invite, create an account with that email and confirm it from their inbox
--      (or sign in, if they already have an account).
--   3. accept_staff_invite() turns the open invite into their staff record.
-- The very first owner is added by hand: see supabase/seed/0004_first_owner.sql.

-- The email shown in the team list (auth.users cannot be read from the website), and the job the admin
-- screens call a role: 'Packer' and 'Rider' are both the 'staff' access level.
alter table public.staff         add column if not exists email text, add column if not exists job_title text;
alter table public.staff_invites add column if not exists job_title text, add column if not exists phone text;

-- There must always be an owner who can sign in: the last one cannot be removed, demoted or switched off.
create or replace function public.keep_an_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.role = 'owner' and old.is_active
     and (tg_op = 'DELETE' or new.role <> 'owner' or not new.is_active)
     and not exists (select 1 from public.staff s where s.role = 'owner' and s.is_active and s.user_id <> old.user_id) then
    raise exception 'The store needs at least one owner';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;
drop trigger if exists staff_keep_an_owner on public.staff;
create trigger staff_keep_an_owner before update or delete on public.staff for each row execute function public.keep_an_owner();

-- Joins the team with the open invite for the signed-in user's (confirmed) email address. Invites last 7 days.
-- Returns their staff record, or null when there is no invite waiting.
create or replace function public.accept_staff_invite(p_name text default null, p_phone text default null)
returns public.staff
language plpgsql security definer
set search_path = ''
as $$
declare
  v_uid    uuid := (select auth.uid());
  v_email  text;
  v_meta   jsonb;
  v_invite public.staff_invites;
  v_staff  public.staff;
begin
  if v_uid is null then
    return null;
  end if;
  select * into v_staff from public.staff where user_id = v_uid;
  if found then
    return v_staff;
  end if;

  select u.email, u.raw_user_meta_data into v_email, v_meta from auth.users u where u.id = v_uid and u.email_confirmed_at is not null;
  if v_email is null then
    return null;
  end if;
  select * into v_invite from public.staff_invites i
   where lower(i.email) = lower(v_email) and i.accepted_at is null and i.created_at > now() - interval '7 days'
     for update;
  if not found then
    return null;
  end if;

  insert into public.staff (user_id, full_name, phone, email, role, job_title, store_ids)
  values (v_uid,
          coalesce(nullif(btrim(p_name), ''), nullif(v_meta ->> 'full_name', ''), nullif(v_invite.full_name, ''), split_part(v_email, '@', 1)),
          coalesce(nullif(btrim(p_phone), ''), nullif(v_meta ->> 'phone', ''), v_invite.phone),
          v_email, v_invite.role, v_invite.job_title, v_invite.store_ids)
  returning * into v_staff;
  update public.staff_invites set accepted_at = now() where id = v_invite.id;
  return v_staff;
end;
$$;

-- Staff change their own name and phone number; role, stores and access stay with the owner.
create or replace function public.update_my_staff_profile(p_name text, p_phone text)
returns public.staff
language plpgsql security definer
set search_path = ''
as $$
declare
  v_staff public.staff;
begin
  if length(btrim(coalesce(p_name, ''))) < 2 then
    raise exception 'Enter your name';
  end if;
  update public.staff
     set full_name = btrim(p_name), phone = nullif(btrim(coalesce(p_phone, '')), '')
   where user_id = (select auth.uid()) and is_active
  returning * into v_staff;
  if not found then
    raise exception 'You are not a member of staff';
  end if;
  return v_staff;
end;
$$;

-- When a member of staff confirms a new email address, the team list follows.
create or replace function public.handle_staff_email_change()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.staff set email = new.email where user_id = new.id;
  return new;
end;
$$;
drop trigger if exists on_auth_user_email_changed_staff on auth.users;
create trigger on_auth_user_email_changed_staff after update of email on auth.users
  for each row when (old.email is distinct from new.email) execute function public.handle_staff_email_change();

revoke all on function public.accept_staff_invite(text, text) from public, anon;
revoke all on function public.update_my_staff_profile(text, text) from public, anon;
grant execute on function public.accept_staff_invite(text, text) to authenticated;
grant execute on function public.update_my_staff_profile(text, text) to authenticated;
