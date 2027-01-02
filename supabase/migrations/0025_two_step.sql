-- 0025 Two-step verification for the admin.
--   Staff can add an authenticator app to their account (Settings → Security). From then on their admin access
--   needs the app's code as well as the password. The owner can also require it of everyone (the "Two-step
--   verification for everyone" switch, store_settings.security.options.two-step): staff without an app are then
--   asked to set one up before they can use the admin.
--   The rule lives in is_staff / is_manager / is_owner, which every admin access rule already goes through.
--   It is not needed for anyone while no app is set up and the switch is off.
--   If someone loses their phone, an owner of the Supabase project can remove their app in the SQL editor:
--     delete from auth.mfa_factors where user_id = (select id from auth.users where email = '<their email>');

create or replace function public.two_step_required()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.store_settings s where coalesce((s.security #>> '{options,two-step}')::boolean, false));
$$;

-- True when this session may use staff access: it has passed two-step, or two-step does not apply to it.
create or replace function public.two_step_ok()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select case
    when coalesce((select auth.jwt()) ->> 'aal', 'aal1') = 'aal2' then true
    when exists (select 1 from auth.mfa_factors f where f.user_id = (select auth.uid()) and f.status = 'verified') then false
    else not public.two_step_required()
  end;
$$;

create or replace function public.is_staff()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()) and s.is_active) and public.two_step_ok();
$$;

create or replace function public.is_manager()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()) and s.is_active and s.role in ('owner', 'manager')) and public.two_step_ok();
$$;

create or replace function public.is_owner()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff s where s.user_id = (select auth.uid()) and s.is_active and s.role = 'owner') and public.two_step_ok();
$$;

revoke all on function public.two_step_required(), public.two_step_ok() from public;
grant execute on function public.two_step_required(), public.two_step_ok() to anon, authenticated;
