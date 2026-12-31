-- Run in the Supabase SQL Editor after the Auth user exists.
-- This promotes the specified account and leaves exactly one primary admin.

alter table public.admins
  add column if not exists is_primary boolean not null default false;

create or replace function public.is_primary_admin() returns boolean
language sql security definer set search_path = public as
$$
  select exists (
    select 1
    from public.admins
    where user_id = auth.uid()
      and is_primary
  )
$$;

revoke all on function public.is_primary_admin() from public;
grant execute on function public.is_primary_admin() to authenticated;

do $$
declare
  primary_admin_id uuid;
begin
  select id into primary_admin_id
  from auth.users
  where lower(email) = 'marufsharkermunna@gmail.com'
  order by created_at
  limit 1;

  if primary_admin_id is null then
    raise exception 'No Supabase Auth user found for marufsharkermunna@gmail.com. Create that account first.';
  end if;

  update public.admins
  set is_primary = false
  where is_primary;

  insert into public.admins (user_id, is_primary)
  values (primary_admin_id, true)
  on conflict (user_id)
  do update set is_primary = true;
end $$;
