-- PROJ-7 (2026-11-17, AC-35 to AC-37): before the first chat every member confirms a notice – messages are
-- protected in transit and at rest, but not end-to-end encrypted, so no sensitive data. Until then the
-- whole chat feature is closed, also through the API.

alter table public.profiles add column chat_hinweis_bestaetigt_am timestamptz;
-- No column grant: members set it only through chat_hinweis_bestaetigen() below.

create function public.chat_hinweis_ok()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and chat_hinweis_bestaetigt_am is not null
  );
$$;

-- AC-36: once per account; repeating it keeps the first moment.
create function public.chat_hinweis_bestaetigen()
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'nicht_angemeldet' using errcode = '42501';
  end if;
  update public.profiles set chat_hinweis_bestaetigt_am = coalesce(chat_hinweis_bestaetigt_am, now())
  where id = (select auth.uid());
end;
$$;

-- AC-37: every chat function starts with angemeldet(), every row rule of chats, memberships and
-- messages (and so Realtime) asks ist_dabei() – both now require the confirmation.
create or replace function public.angemeldet()
returns uuid language plpgsql stable set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'nicht_angemeldet' using errcode = '42501';
  end if;
  if not public.chat_hinweis_ok() then
    raise exception 'chat_hinweis_fehlt' using errcode = '42501';
  end if;
  return (select auth.uid());
end;
$$;

create or replace function public.ist_dabei(p_chat uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select public.chat_hinweis_ok() and exists (
    select 1 from public.chat_teilnahmen
    where chat_id = p_chat and profil_id = (select auth.uid()) and status = 'dabei'
  );
$$;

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
where c.art = 'gruppe' and (select auth.uid()) is not null and public.chat_hinweis_ok();

create or replace function public.meine_chats()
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
    where x.chat_id = c.id and x.erstellt_am > coalesce(t.geloescht_am, '-infinity'::timestamptz)
    order by x.erstellt_am desc, x.id desc limit 1
  ) n on true
  where t.profil_id = (select auth.uid()) and t.status = 'dabei'
    and (t.geloescht_am is null or c.letzte_nachricht_am > t.geloescht_am)
    and public.chat_hinweis_ok()
  order by coalesce(c.letzte_nachricht_am, c.erstellt_am) desc;
$$;

create or replace function public.anzahl_ungelesen()
returns integer language sql stable security definer set search_path = ''
as $$
  select count(*)::int
  from public.chat_teilnahmen t
  join public.chats c on c.id = t.chat_id
  where t.profil_id = (select auth.uid()) and t.status = 'dabei' and not t.stumm
    and c.letzte_nachricht_am > t.zuletzt_gelesen_am
    and (t.geloescht_am is null or c.letzte_nachricht_am > t.geloescht_am)
    and public.chat_hinweis_ok();
$$;

revoke execute on function public.chat_hinweis_ok(), public.chat_hinweis_bestaetigen() from public, anon;
grant execute on function public.chat_hinweis_ok(), public.chat_hinweis_bestaetigen() to authenticated;
