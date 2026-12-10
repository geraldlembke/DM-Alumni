-- PROJ-4 (2026-11-17, AC-22, AC-23): the year group is the year studies began, not the graduation year.
-- Existing entries move back three years (six semesters); members can correct them in their profile.

alter table public.profiles rename column abschlussjahr to anfangsjahr;
update public.profiles set anfangsjahr = anfangsjahr - 3 where anfangsjahr is not null;
alter table public.profiles drop constraint profiles_abschlussjahr;
alter table public.profiles
  add constraint profiles_anfangsjahr check (anfangsjahr is null or anfangsjahr between 1990 and 2100);
-- The column grant for updates (PROJ-4 AC-8) follows the rename.

-- The view keeps its old column name after a rename, so it is built again with the new one.
drop view public.profile_fuer_mitglieder;
create view public.profile_fuer_mitglieder
with (security_barrier = true)
as
select
  p.id,
  p.vorname,
  p.nachname,
  p.studiengang,
  p.anfangsjahr,
  p.kurzvorstellung,
  p.interessen,
  p.foto_pfad,
  case when p.stadt_sichtbar then p.stadt end as stadt,
  case when p.beruf_sichtbar then p.beruf end as beruf,
  case when p.linkedin_sichtbar then p.linkedin end as linkedin
from public.profiles p
where (select auth.uid()) is not null
  and p.vorname is not null
  and p.nachname is not null
  and p.studiengang is not null
  and p.anfangsjahr is not null;

comment on view public.profile_fuer_mitglieder is 'PROJ-4 AC-7: the only way to read other members'' profiles.';
revoke all on public.profile_fuer_mitglieder from public, anon;
grant select on public.profile_fuer_mitglieder to authenticated;

-- SQL function bodies are stored as text and do not follow the rename.
create or replace function public.profil_vollstaendig(p_profil uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = p_profil and vorname is not null and nachname is not null
      and studiengang is not null and anfangsjahr is not null
  );
$$;
