-- PROJ-4 (2026-12-10, AC-37): Instagram as a voluntary field, same pattern as LinkedIn.

alter table public.profiles
  add column instagram text,
  add column instagram_sichtbar boolean not null default true;

alter table public.profiles
  add constraint profiles_instagram check (instagram is null or instagram ~ '^https://(www\.)?instagram\.com/');

grant update (instagram, instagram_sichtbar) on public.profiles to authenticated;

-- The view keeps its old columns and gains instagram, masked the same way as linkedin (AC-7).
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
  case when p.linkedin_sichtbar then p.linkedin end as linkedin,
  case when p.instagram_sichtbar then p.instagram end as instagram
from public.profiles p
where (select auth.uid()) is not null
  and p.vorname is not null
  and p.nachname is not null
  and p.studiengang is not null
  and p.anfangsjahr is not null;

comment on view public.profile_fuer_mitglieder is 'PROJ-4 AC-7: the only way to read other members'' profiles.';
revoke all on public.profile_fuer_mitglieder from public, anon;
grant select on public.profile_fuer_mitglieder to authenticated;
