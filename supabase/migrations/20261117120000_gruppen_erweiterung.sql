-- PROJ-7 (2026-11-17): group image, deleting a group. The member list needs nothing new: participants
-- already read the memberships of their chats (row rule "chat_teilnahmen: … Mitchat-Teilnehmer").

-- 1. Group image (AC-27) ----------------------------------------------------------------------------

alter table public.chats add column bild_pfad text;
alter table public.chats add constraint chats_bild_nur_gruppe check (bild_pfad is null or art = 'gruppe');

-- All members see the image on the card (AC-27), so the overview carries its path (appended at the end).
create or replace view public.gruppen_uebersicht
with (security_barrier = true)
as
select
  c.id,
  c.name,
  c.beschreibung,
  c.kategorie,
  c.sichtbarkeit,
  c.letzte_nachricht_am,
  (select count(*) from public.chat_teilnahmen t where t.chat_id = c.id and t.status = 'dabei')::int as mitglieder,
  coalesce((
    select case when t.status = 'angefragt' then 'angefragt' when t.rolle = 'verwalter' then 'verwalter' else 'dabei' end
    from public.chat_teilnahmen t
    where t.chat_id = c.id and t.profil_id = (select auth.uid())
  ), 'keiner') as mein_status,
  c.bild_pfad
from public.chats c
where c.art = 'gruppe' and (select auth.uid()) is not null;

-- The chat list shows the group image too: same function, one more column.
drop function public.meine_chats();
create function public.meine_chats()
returns table (
  id uuid,
  art text,
  name text,
  partner_id uuid,
  foto_pfad text,
  letzte_nachricht text,
  letzte_nachricht_am timestamptz,
  letzter_absender uuid,
  ungelesen boolean,
  stumm boolean,
  bild_pfad text
)
language sql stable security definer set search_path = ''
as $$
  select
    c.id,
    c.art,
    case when c.art = 'gruppe' then c.name else nullif(btrim(concat_ws(' ', p.vorname, p.nachname)), '') end,
    partner.profil_id,
    case when c.art = 'einzel' then p.foto_pfad end,
    n.text,
    c.letzte_nachricht_am,
    n.absender_id,
    coalesce(c.letzte_nachricht_am > t.zuletzt_gelesen_am, false),
    t.stumm,
    c.bild_pfad
  from public.chat_teilnahmen t
  join public.chats c on c.id = t.chat_id
  left join lateral (
    select o.profil_id from public.chat_teilnahmen o
    where c.art = 'einzel' and o.chat_id = c.id and o.profil_id <> t.profil_id
    limit 1
  ) partner on true
  left join public.profiles p on p.id = partner.profil_id
  left join lateral (
    select x.text, x.absender_id from public.nachrichten x
    where x.chat_id = c.id order by x.erstellt_am desc, x.id desc limit 1
  ) n on true
  where t.profil_id = (select auth.uid()) and t.status = 'dabei'
  order by coalesce(c.letzte_nachricht_am, c.erstellt_am) desc;
$$;

-- AC-27, AC-30: sets (or clears) the image and returns the old path, so the server can delete that file.
-- Only admins, and only a file in this group's own folder.
create function public.gruppenbild_setzen(p_chat uuid, p_pfad text)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  v_alt text;
begin
  perform public.angemeldet();
  if not public.ist_verwalter(p_chat) then
    raise exception 'nicht_erlaubt' using errcode = '42501';
  end if;
  if p_pfad is not null and p_pfad !~ ('^' || p_chat::text || '/[0-9a-f-]{36}\.webp$') then
    raise exception 'ungueltig' using errcode = '22023';
  end if;
  select bild_pfad into v_alt from public.chats where id = p_chat and art = 'gruppe' for update;
  update public.chats set bild_pfad = p_pfad where id = p_chat and art = 'gruppe';
  return v_alt;
end;
$$;

-- 2. Deleting a group (AC-26, EC-13) -----------------------------------------------------------------
-- Messages and memberships go with it (on delete cascade); the clean-up trigger skips a deleted chat.
-- A group that is already gone ends quietly: two admins wanted the same thing.
create function public.gruppe_loeschen(p_chat uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  perform public.angemeldet();
  if not exists (select 1 from public.chats where id = p_chat and art = 'gruppe') then
    return;
  end if;
  if not public.ist_verwalter(p_chat) then
    raise exception 'nicht_erlaubt' using errcode = '42501';
  end if;
  delete from public.chats where id = p_chat and art = 'gruppe';
end;
$$;

-- Storage rules ask "is this an admin of the group named by the folder?" – a folder that is no
-- group id is simply "no".
create function public.ist_verwalter_ordner(p_ordner text)
returns boolean language plpgsql stable security definer set search_path = ''
as $$
begin
  if p_ordner !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  return public.ist_verwalter(p_ordner::uuid);
end;
$$;

revoke execute on function
  public.meine_chats(), public.gruppenbild_setzen(uuid, text), public.gruppe_loeschen(uuid), public.ist_verwalter_ordner(text)
from public, anon;
grant execute on function
  public.meine_chats(), public.gruppenbild_setzen(uuid, text), public.gruppe_loeschen(uuid), public.ist_verwalter_ordner(text)
to authenticated;

-- 3. Storage for group images (AC-28): private, members only, one folder per group. The server
-- prepares the file (960 × 540 WebP without metadata), so the bucket accepts only that.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gruppenbilder', 'gruppenbilder', false, 1048576, array['image/webp'])
on conflict (id) do nothing;

create policy "gruppenbilder: Mitglieder sehen Bilder"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'gruppenbilder');

create policy "gruppenbilder: Verwalter laden hoch"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'gruppenbilder' and public.ist_verwalter_ordner((storage.foldername(name))[1]));

create policy "gruppenbilder: Verwalter löschen"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'gruppenbilder' and public.ist_verwalter_ordner((storage.foldername(name))[1]));
