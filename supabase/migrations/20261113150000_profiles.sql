-- PROJ-2: one profile per account. Supabase Auth owns the account (e-mail, password hash);
-- this table hangs 1:1 off it and is created by a trigger, never directly by members.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  terms_accepted_at timestamptz not null
);

comment on table public.profiles is 'PROJ-2: one row per account; further fields are added by PROJ-4.';

alter table public.profiles enable row level security;

-- Members read only their own row. Other members will see released fields through a separate,
-- limited view (PROJ-4/PROJ-6), never through this table.
create policy "profiles: read own row"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

-- Members may update only their own row – and only columns explicitly granted below.
-- Today no column is member-editable; PROJ-4 grants its profile fields.
create policy "profiles: update own row"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- No insert or delete policy: rows appear through the trigger and vanish with the account.
revoke insert, update, delete on public.profiles from anon, authenticated;

create function public.profiles_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.profiles_set_updated_at();

-- Runs when Supabase Auth creates an account (unconfirmed at first). The sign-up form sends
-- terms_accepted = true as user metadata; the time is taken from the server, never from the client.
-- Without the flag the sign-up fails, so no account exists without accepted terms (AC-15).
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(new.raw_user_meta_data ->> 'terms_accepted', '') <> 'true' then
    raise exception 'terms not accepted' using errcode = 'check_violation';
  end if;

  insert into public.profiles (id, terms_accepted_at)
  values (new.id, now())
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
