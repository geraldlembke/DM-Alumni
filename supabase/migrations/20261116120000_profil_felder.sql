-- PROJ-4: the profile itself. New columns on profiles (own row only, as before), a view with the
-- fields other members may see, and a private bucket for profile photos.

-- 1. Columns. All empty at first; the form decides what is required, the database what is allowed.
alter table public.profiles
  add column vorname text,
  add column nachname text,
  add column studiengang text,
  add column abschlussjahr smallint,
  add column beruf text,
  add column stadt text,
  add column kurzvorstellung text,
  add column interessen text[] not null default '{}',
  add column linkedin text,
  add column foto_pfad text,
  -- Privacy by default (Art. 25(2) GDPR): the city is hidden until the member releases it.
  add column stadt_sichtbar boolean not null default false,
  add column beruf_sichtbar boolean not null default true,
  add column linkedin_sichtbar boolean not null default true;

create function public.interessen_gueltig(liste text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(array_length(liste, 1), 0) <= 10
     and not exists (select 1 from unnest(liste) as i where char_length(i) not between 2 and 30);
$$;

alter table public.profiles
  add constraint profiles_vorname_laenge check (vorname is null or char_length(vorname) between 1 and 50),
  add constraint profiles_nachname_laenge check (nachname is null or char_length(nachname) between 1 and 50),
  add constraint profiles_studiengang check (studiengang is null or studiengang in ('MMK', 'MPG')),
  add constraint profiles_abschlussjahr check (abschlussjahr is null or abschlussjahr between 1990 and 2100),
  add constraint profiles_beruf_laenge check (beruf is null or char_length(beruf) <= 100),
  add constraint profiles_stadt_laenge check (stadt is null or char_length(stadt) <= 60),
  add constraint profiles_kurzvorstellung_laenge check (kurzvorstellung is null or char_length(kurzvorstellung) <= 500),
  add constraint profiles_interessen check (public.interessen_gueltig(interessen)),
  add constraint profiles_linkedin check (linkedin is null or linkedin ~ '^https://(www\.)?linkedin\.com/'),
  -- A photo always lies in the member's own folder.
  add constraint profiles_foto_pfad check (foto_pfad is null or foto_pfad like id::text || '/%');

-- 2. Members may change exactly these columns of their own row (the row policy from PROJ-2 limits
-- it to the own row; id, timestamps and terms consent stay locked) – AC-8.
grant update (
  vorname, nachname, studiengang, abschlussjahr, beruf, stadt, kurzvorstellung, interessen, linkedin,
  foto_pfad, stadt_sichtbar, beruf_sichtbar, linkedin_sichtbar
) on public.profiles to authenticated;

-- 3. What other members see (AC-7): only complete profiles, hidden fields are empty. The view runs
-- with its owner's rights, so it is granted to logged-in members only and checks the login itself.
create view public.profile_fuer_mitglieder
with (security_barrier = true)
as
select
  p.id,
  p.vorname,
  p.nachname,
  p.studiengang,
  p.abschlussjahr,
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
  and p.abschlussjahr is not null;

comment on view public.profile_fuer_mitglieder is 'PROJ-4 AC-7: the only way to read other members'' profiles.';

revoke all on public.profile_fuer_mitglieder from public, anon;
grant select on public.profile_fuer_mitglieder to authenticated;

-- 4. Profile photos (AC-11 to AC-13): private bucket, members only, one folder per member.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profilfotos', 'profilfotos', false, 1048576, array['image/webp'])
on conflict (id) do nothing;

create policy "profilfotos: Mitglieder sehen Fotos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'profilfotos');

create policy "profilfotos: eigenes Foto hochladen"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'profilfotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "profilfotos: eigenes Foto ersetzen"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'profilfotos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'profilfotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "profilfotos: eigenes Foto löschen"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'profilfotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
