-- Authentication support: a `profiles` table linked 1:1 to auth.users, an
-- auto-provisioning signup trigger, and a first-run setup detector.
--
-- Scope: this migration only adds scoped RLS to the NEW profiles table. The
-- existing application tables keep their permissive policies untouched — the app
-- is gated at the routing layer (see src/routes/__root.tsx), not via RLS, for now.

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  full_name   text,
  position    text,
  role        text not null default 'member',   -- 'admin' | 'member'
  status      text not null default 'active',    -- 'active' | 'disabled'
  created_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;

-- Any authenticated user may read profiles (needed for the user list + own profile).
drop policy if exists "profiles select" on public.profiles;
create policy "profiles select" on public.profiles
  for select to authenticated using (true);

-- A user may update only their own row. role/status changes are performed with
-- the service-role key inside server functions, never from the client.
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Provision a profile whenever an auth user is created (admin createUser, invite,
-- or self-serve signup). Metadata keys are written by the auth server functions.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, position, role, status)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'position', ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'role', ''), 'member'),
    'active'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- True when no admin profile exists yet -> the app shows the first-run /setup page.
-- SECURITY DEFINER so anon can ask the question without being able to read rows.
create or replace function public.needs_setup()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select not exists (select 1 from public.profiles where role = 'admin');
$$;

grant execute on function public.needs_setup() to anon, authenticated;
