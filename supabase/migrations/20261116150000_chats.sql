-- PROJ-7: chats and group chats. Members read through row rules; everything that changes chats,
-- memberships or reports goes through the functions below, which check the rules themselves.

-- 1. Tables ---------------------------------------------------------------------------------------

create table public.chats (
  id uuid primary key default gen_random_uuid(),
  art text not null check (art in ('einzel', 'gruppe')),
  -- One direct chat per pair of members (AC-5, EC-4): both account ids, sorted.
  einzel_schluessel text unique,
  name text,
  beschreibung text,
  kategorie text,
  sichtbarkeit text,
  erstellt_von uuid references public.profiles (id) on delete set null,
  erstellt_am timestamptz not null default now(),
  letzte_nachricht_am timestamptz,
  constraint chats_einzel check (
    art <> 'einzel' or (einzel_schluessel is not null and name is null and kategorie is null and sichtbarkeit is null)
  ),
  constraint chats_gruppe check (
    art <> 'gruppe' or (
      einzel_schluessel is null
      and char_length(btrim(name)) between 3 and 60
      and (beschreibung is null or char_length(beschreibung) <= 300)
      and kategorie in ('studium', 'karriere', 'regionen', 'interessen')
      and sichtbarkeit in ('offen', 'privat')
    )
  )
);

-- EC-9: group names are unique regardless of case.
create unique index chats_gruppenname_eindeutig on public.chats (lower(btrim(name))) where art = 'gruppe';

create table public.chat_teilnahmen (
  chat_id uuid not null references public.chats (id) on delete cascade,
  profil_id uuid not null references public.profiles (id) on delete cascade,
  rolle text not null default 'mitglied' check (rolle in ('verwalter', 'mitglied')),
  status text not null default 'dabei' check (status in ('dabei', 'angefragt')),
  beigetreten_am timestamptz not null default now(),
  zuletzt_gelesen_am timestamptz not null default now(),
  stumm boolean not null default false,
  primary key (chat_id, profil_id)
);
create index chat_teilnahmen_profil on public.chat_teilnahmen (profil_id);

create table public.nachrichten (
  id bigint generated always as identity primary key,
  chat_id uuid not null references public.chats (id) on delete cascade,
  -- AC-12: a deleted account leaves its messages anonymous ("Ehemaliges Mitglied").
  absender_id uuid references public.profiles (id) on delete set null,
  text text not null check (char_length(btrim(text)) between 1 and 2000),
  -- EC-2: the browser's id for a message; sending it twice stores it once.
  client_id uuid not null,
  erstellt_am timestamptz not null default now(),
  unique (absender_id, client_id)
);
create index nachrichten_verlauf on public.nachrichten (chat_id, erstellt_am desc, id desc);

create table public.meldungen (
  id uuid primary key default gen_random_uuid(),
  melder_id uuid references public.profiles (id) on delete set null,
  gemeldet_id uuid references public.profiles (id) on delete set null,
  chat_id uuid references public.chats (id) on delete set null,
  grund text not null check (char_length(btrim(grund)) between 10 and 500),
  erstellt_am timestamptz not null default now()
);

comment on table public.meldungen is 'PROJ-7 AC-23: nobody reads these in the app; the moderation gets them by mail.';

-- 2. Helpers (security definer, so row rules can use them without recursion) ------------------------

create function public.ist_dabei(p_chat uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.chat_teilnahmen
    where chat_id = p_chat and profil_id = (select auth.uid()) and status = 'dabei'
  );
$$;

create function public.ist_verwalter(p_chat uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.chat_teilnahmen
    where chat_id = p_chat and profil_id = (select auth.uid()) and status = 'dabei' and rolle = 'verwalter'
  );
$$;

create function public.profil_vollstaendig(p_profil uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = p_profil and vorname is not null and nachname is not null
      and studiengang is not null and abschlussjahr is not null
  );
$$;

-- 3. Row rules -------------------------------------------------------------------------------------

alter table public.chats enable row level security;
alter table public.chat_teilnahmen enable row level security;
alter table public.nachrichten enable row level security;
alter table public.meldungen enable row level security;

revoke all on public.chats, public.chat_teilnahmen, public.nachrichten, public.meldungen from anon, authenticated;
grant select on public.chats, public.chat_teilnahmen, public.nachrichten to authenticated;

-- AC-8: only participants see a chat and its messages – also through the API.
create policy "chats: Teilnehmer sehen den Chat"
  on public.chats for select to authenticated
  using (public.ist_dabei(id));

create policy "chat_teilnahmen: eigene, Mitchat-Teilnehmer, Anfragen für Verwalter"
  on public.chat_teilnahmen for select to authenticated
  using (
    profil_id = (select auth.uid())
    or (status = 'dabei' and public.ist_dabei(chat_id))
    or public.ist_verwalter(chat_id)
  );

create policy "nachrichten: Teilnehmer lesen"
  on public.nachrichten for select to authenticated
  using (public.ist_dabei(chat_id));

-- meldungen: no policy at all – only the functions below write, nobody reads.

-- 4. What all members see of groups (AC-17, AC-21): no member lists, only the count and the own status.
create view public.gruppen_uebersicht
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
  ), 'keiner') as mein_status
from public.chats c
where c.art = 'gruppe' and (select auth.uid()) is not null;

revoke all on public.gruppen_uebersicht from public, anon;
grant select on public.gruppen_uebersicht to authenticated;

-- 5. Bookkeeping triggers --------------------------------------------------------------------------

create function public.nachricht_vermerken()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  update public.chats set letzte_nachricht_am = new.erstellt_am where id = new.chat_id;
  -- The sender has read their own message.
  update public.chat_teilnahmen set zuletzt_gelesen_am = new.erstellt_am
  where chat_id = new.chat_id and profil_id = new.absender_id;
  return new;
end;
$$;

create trigger nachrichten_vermerken
  after insert on public.nachrichten
  for each row execute function public.nachricht_vermerken();

-- AC-24, EC-8: after someone leaves (or deletes their account) – empty chats go, groups keep an admin.
create function public.teilnahme_aufraeumen()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_art text;
begin
  select art into v_art from public.chats where id = old.chat_id;
  if v_art is null then
    return old; -- the chat itself is being deleted
  end if;

  if not exists (select 1 from public.chat_teilnahmen where chat_id = old.chat_id and status = 'dabei') then
    delete from public.chats where id = old.chat_id;
  elsif v_art = 'gruppe'
    and not exists (select 1 from public.chat_teilnahmen where chat_id = old.chat_id and status = 'dabei' and rolle = 'verwalter') then
    update public.chat_teilnahmen set rolle = 'verwalter'
    where (chat_id, profil_id) = (
      select chat_id, profil_id from public.chat_teilnahmen
      where chat_id = old.chat_id and status = 'dabei'
      order by beigetreten_am, profil_id
      limit 1
    );
  end if;
  return old;
end;
$$;

create trigger chat_teilnahmen_aufraeumen
  after delete on public.chat_teilnahmen
  for each row execute function public.teilnahme_aufraeumen();

-- 6. Functions members call -------------------------------------------------------------------------
-- Errors carry a short key in the message (e.g. 'nicht_erlaubt'); the app turns it into German text.

create function public.angemeldet()
returns uuid language plpgsql stable set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'nicht_angemeldet' using errcode = '42501';
  end if;
  return (select auth.uid());
end;
$$;

-- AC-5, EC-4: opens the one direct chat with a member, creating it if needed.
create function public.einzelchat_oeffnen(p_mit uuid)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_ich uuid := public.angemeldet();
  v_schluessel text;
  v_chat uuid;
begin
  if p_mit = v_ich or not public.profil_vollstaendig(v_ich) or not public.profil_vollstaendig(p_mit) then
    raise exception 'nicht_erlaubt' using errcode = '42501';
  end if;
  v_schluessel := least(v_ich, p_mit)::text || ':' || greatest(v_ich, p_mit)::text;

  insert into public.chats (art, einzel_schluessel, erstellt_von)
  values ('einzel', v_schluessel, v_ich)
  on conflict (einzel_schluessel) do nothing;
  select id into v_chat from public.chats where einzel_schluessel = v_schluessel;

  insert into public.chat_teilnahmen (chat_id, profil_id) values (v_chat, v_ich), (v_chat, p_mit)
  on conflict (chat_id, profil_id) do nothing;
  return v_chat;
end;
$$;

-- AC-16: the creator becomes the group's first admin.
create function public.gruppe_erstellen(p_name text, p_beschreibung text, p_kategorie text, p_sichtbarkeit text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_ich uuid := public.angemeldet();
  v_chat uuid;
begin
  if not public.profil_vollstaendig(v_ich) then
    raise exception 'profil_unvollstaendig' using errcode = '42501';
  end if;
  insert into public.chats (art, name, beschreibung, kategorie, sichtbarkeit, erstellt_von)
  values ('gruppe', btrim(p_name), nullif(btrim(p_beschreibung), ''), p_kategorie, p_sichtbarkeit, v_ich)
  returning id into v_chat;
  insert into public.chat_teilnahmen (chat_id, profil_id, rolle) values (v_chat, v_ich, 'verwalter');
  return v_chat;
end;
$$;

-- AC-19, AC-20, EC-10, EC-11: open groups let you in at once, private ones record a request.
create function public.gruppe_beitreten(p_chat uuid)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  v_ich uuid := public.angemeldet();
  v_sichtbarkeit text;
  v_status text;
begin
  select sichtbarkeit into v_sichtbarkeit from public.chats where id = p_chat and art = 'gruppe';
  if v_sichtbarkeit is null then
    raise exception 'nicht_gefunden' using errcode = 'P0002';
  end if;
  if not public.profil_vollstaendig(v_ich) then
    raise exception 'profil_unvollstaendig' using errcode = '42501';
  end if;
  insert into public.chat_teilnahmen (chat_id, profil_id, status)
  values (p_chat, v_ich, case when v_sichtbarkeit = 'offen' then 'dabei' else 'angefragt' end)
  on conflict (chat_id, profil_id) do nothing;
  select status into v_status from public.chat_teilnahmen where chat_id = p_chat and profil_id = v_ich;
  return v_status;
end;
$$;

-- AC-20, EC-11: admins accept or decline; a declined member may ask again.
create function public.anfrage_beantworten(p_chat uuid, p_profil uuid, p_annehmen boolean)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  perform public.angemeldet();
  if not public.ist_verwalter(p_chat) then
    raise exception 'nicht_erlaubt' using errcode = '42501';
  end if;
  if p_annehmen then
    update public.chat_teilnahmen set status = 'dabei', beigetreten_am = now(), zuletzt_gelesen_am = now()
    where chat_id = p_chat and profil_id = p_profil and status = 'angefragt';
  else
    delete from public.chat_teilnahmen where chat_id = p_chat and profil_id = p_profil and status = 'angefragt';
  end if;
end;
$$;

-- AC-22
create function public.zum_verwalter_machen(p_chat uuid, p_profil uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  perform public.angemeldet();
  if not public.ist_verwalter(p_chat) then
    raise exception 'nicht_erlaubt' using errcode = '42501';
  end if;
  update public.chat_teilnahmen set rolle = 'verwalter'
  where chat_id = p_chat and profil_id = p_profil and status = 'dabei';
end;
$$;

-- AC-22
create function public.gruppe_bearbeiten(p_chat uuid, p_name text, p_beschreibung text, p_kategorie text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  perform public.angemeldet();
  if not public.ist_verwalter(p_chat) then
    raise exception 'nicht_erlaubt' using errcode = '42501';
  end if;
  update public.chats set name = btrim(p_name), beschreibung = nullif(btrim(p_beschreibung), ''), kategorie = p_kategorie
  where id = p_chat and art = 'gruppe';
end;
$$;

-- AC-7: also withdraws an open request. The trigger keeps an admin or removes the empty group.
create function public.gruppe_verlassen(p_chat uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_ich uuid := public.angemeldet();
begin
  delete from public.chat_teilnahmen
  where chat_id = p_chat and profil_id = v_ich
    and exists (select 1 from public.chats where id = p_chat and art = 'gruppe');
end;
$$;

-- AC-11
create function public.stummschalten(p_chat uuid, p_stumm boolean)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  update public.chat_teilnahmen set stumm = p_stumm
  where chat_id = p_chat and profil_id = public.angemeldet();
end;
$$;

-- AC-1, AC-10
create function public.als_gelesen_markieren(p_chat uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  update public.chat_teilnahmen set zuletzt_gelesen_am = now()
  where chat_id = p_chat and profil_id = public.angemeldet() and status = 'dabei';
end;
$$;

-- AC-3, AC-9, EC-2, EC-3: stores a message once per client id and returns it (also when it existed).
create function public.nachricht_senden(p_chat uuid, p_text text, p_client_id uuid)
returns setof public.nachrichten language plpgsql security definer set search_path = ''
as $$
declare
  v_ich uuid := public.angemeldet();
begin
  if not public.ist_dabei(p_chat) then
    raise exception 'nicht_erlaubt' using errcode = '42501';
  end if;
  insert into public.nachrichten (chat_id, absender_id, text, client_id)
  values (p_chat, v_ich, btrim(p_text), p_client_id)
  on conflict (absender_id, client_id) do nothing;
  return query select * from public.nachrichten where absender_id = v_ich and client_id = p_client_id;
end;
$$;

-- AC-23: a member reports another participant of a shared chat.
create function public.person_melden(p_chat uuid, p_gemeldet uuid, p_grund text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  v_ich uuid := public.angemeldet();
  v_id uuid;
begin
  if p_gemeldet = v_ich or not public.ist_dabei(p_chat)
    or not exists (select 1 from public.chat_teilnahmen where chat_id = p_chat and profil_id = p_gemeldet) then
    raise exception 'nicht_erlaubt' using errcode = '42501';
  end if;
  insert into public.meldungen (melder_id, gemeldet_id, chat_id, grund)
  values (v_ich, p_gemeldet, p_chat, btrim(p_grund))
  returning id into v_id;
  return v_id;
end;
$$;

-- AC-1, AC-13: the own chats for the list, newest first, with partner or group name.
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
  stumm boolean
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
    t.stumm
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

-- AC-10: chats with unread messages, muted ones left out.
create function public.anzahl_ungelesen()
returns integer language sql stable security definer set search_path = ''
as $$
  select count(*)::int
  from public.chat_teilnahmen t
  join public.chats c on c.id = t.chat_id
  where t.profil_id = (select auth.uid()) and t.status = 'dabei' and not t.stumm
    and c.letzte_nachricht_am > t.zuletzt_gelesen_am;
$$;

-- Only logged-in members may call any of this; visitors get nothing.
revoke execute on function
  public.ist_dabei(uuid), public.ist_verwalter(uuid), public.profil_vollstaendig(uuid), public.angemeldet(),
  public.einzelchat_oeffnen(uuid), public.gruppe_erstellen(text, text, text, text), public.gruppe_beitreten(uuid),
  public.anfrage_beantworten(uuid, uuid, boolean), public.zum_verwalter_machen(uuid, uuid),
  public.gruppe_bearbeiten(uuid, text, text, text), public.gruppe_verlassen(uuid), public.stummschalten(uuid, boolean),
  public.als_gelesen_markieren(uuid), public.nachricht_senden(uuid, text, uuid), public.person_melden(uuid, uuid, text),
  public.meine_chats(), public.anzahl_ungelesen(), public.nachricht_vermerken(), public.teilnahme_aufraeumen()
from public, anon;

grant execute on function
  public.ist_dabei(uuid), public.ist_verwalter(uuid), public.profil_vollstaendig(uuid), public.angemeldet(),
  public.einzelchat_oeffnen(uuid), public.gruppe_erstellen(text, text, text, text), public.gruppe_beitreten(uuid),
  public.anfrage_beantworten(uuid, uuid, boolean), public.zum_verwalter_machen(uuid, uuid),
  public.gruppe_bearbeiten(uuid, text, text, text), public.gruppe_verlassen(uuid), public.stummschalten(uuid, boolean),
  public.als_gelesen_markieren(uuid), public.nachricht_senden(uuid, text, uuid), public.person_melden(uuid, uuid, text),
  public.meine_chats(), public.anzahl_ungelesen()
to authenticated;

-- 7. Realtime (AC-4): new messages are pushed to participants; Realtime applies the row rule above.
alter publication supabase_realtime add table public.nachrichten;
