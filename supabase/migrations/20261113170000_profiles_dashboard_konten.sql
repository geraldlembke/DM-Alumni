-- PROJ-2: allow accounts the team creates in the Supabase dashboard (Auto Confirm User).
-- They never pass the sign-up form, so they carry no terms flag. Public sign-ups still need it:
-- with "Confirm email" on, a sign-up is always unconfirmed when it is inserted, while a dashboard
-- account with Auto Confirm arrives already confirmed.

alter table public.profiles alter column terms_accepted_at drop not null;

comment on column public.profiles.terms_accepted_at is
  'When the member accepted the terms at sign-up; empty for accounts the team created in the dashboard.';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  hat_zugestimmt boolean := coalesce(new.raw_user_meta_data ->> 'terms_accepted', '') = 'true';
begin
  if not hat_zugestimmt and new.email_confirmed_at is null then
    raise exception 'terms not accepted' using errcode = 'check_violation';
  end if;

  insert into public.profiles (id, terms_accepted_at)
  values (new.id, case when hat_zugestimmt then now() end)
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
