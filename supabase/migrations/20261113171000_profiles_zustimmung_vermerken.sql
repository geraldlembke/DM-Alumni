-- PROJ-2: the profile trigger no longer refuses accounts. Supabase also creates dashboard accounts
-- unconfirmed first and confirms them in a second step, so "confirmed on insert" cannot tell them
-- apart from public sign-ups (the previous migration's assumption was wrong).
-- The terms checkbox stays mandatory in the sign-up form, checked again in the Server Action
-- (AC-15). The database only records whether and when the terms were accepted; an empty value
-- means "not accepted at sign-up" (dashboard accounts, or a sign-up that bypassed our form).

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, terms_accepted_at)
  values (
    new.id,
    case when coalesce(new.raw_user_meta_data ->> 'terms_accepted', '') = 'true' then now() end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
