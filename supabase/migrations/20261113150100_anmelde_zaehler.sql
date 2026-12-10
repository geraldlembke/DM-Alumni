-- PROJ-2: counters against password guessing (AC-8, AC-9). Keys only ever hold a hash of the
-- e-mail or IP address. Nobody but our server (service role) can read or change them.

create table public.anmelde_zaehler (
  schluessel text primary key check (char_length(schluessel) between 1 and 200),
  anzahl integer not null check (anzahl >= 1),
  laeuft_ab_am timestamptz not null
);

comment on table public.anmelde_zaehler is 'PROJ-2: throttle counters, key = kind + hash; rows expire after their window.';

create index anmelde_zaehler_laeuft_ab_am_idx on public.anmelde_zaehler (laeuft_ab_am);

-- RLS on and no policy at all: the public API (anon, authenticated) gets nothing.
alter table public.anmelde_zaehler enable row level security;
revoke all on public.anmelde_zaehler from anon, authenticated;

-- Counts one attempt in a single statement, so two simultaneous requests are both counted.
-- An expired counter starts again at 1 with a new window. Each call also removes up to 100
-- other expired counters, so no separate clean-up job is needed.
create function public.anmelde_zaehler_erhoehen(p_schluessel text, p_fenster_sekunden integer)
returns table (anzahl integer, laeuft_ab_am timestamptz)
language sql
security definer
set search_path = ''
as $$
  delete from public.anmelde_zaehler
  where schluessel in (
    select alt.schluessel from public.anmelde_zaehler alt
    where alt.laeuft_ab_am <= now() and alt.schluessel <> p_schluessel
    limit 100
  );

  insert into public.anmelde_zaehler as z (schluessel, anzahl, laeuft_ab_am)
  values (p_schluessel, 1, now() + make_interval(secs => p_fenster_sekunden))
  on conflict (schluessel) do update set
    anzahl = case when z.laeuft_ab_am <= now() then 1 else z.anzahl + 1 end,
    laeuft_ab_am = case when z.laeuft_ab_am <= now() then excluded.laeuft_ab_am else z.laeuft_ab_am end
  returning z.anzahl, z.laeuft_ab_am;
$$;

-- Reads a running counter without counting (used to check a lock before a login attempt).
create function public.anmelde_zaehler_lesen(p_schluessel text)
returns table (anzahl integer, laeuft_ab_am timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select z.anzahl, z.laeuft_ab_am
  from public.anmelde_zaehler z
  where z.schluessel = p_schluessel and z.laeuft_ab_am > now();
$$;

revoke execute on function public.anmelde_zaehler_erhoehen(text, integer) from public, anon, authenticated;
revoke execute on function public.anmelde_zaehler_lesen(text) from public, anon, authenticated;
grant execute on function public.anmelde_zaehler_erhoehen(text, integer) to service_role;
grant execute on function public.anmelde_zaehler_lesen(text) to service_role;
