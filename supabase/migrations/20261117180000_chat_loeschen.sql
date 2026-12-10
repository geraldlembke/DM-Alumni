-- PROJ-7 (2026-11-17): deleting a direct chat – only for oneself (AC-32 to AC-34, EC-17, EC-18).
-- Each membership gets the moment it was deleted; the member sees only messages written after that.

alter table public.chat_teilnahmen add column geloescht_am timestamptz;

-- The member's own deletion moment in a chat (null = never deleted). Security definer, so the row rule
-- below can use it without recursion.
create function public.mein_loeschzeitpunkt(p_chat uuid)
returns timestamptz language sql stable security definer set search_path = ''
as $$
  select geloescht_am from public.chat_teilnahmen
  where chat_id = p_chat and profil_id = (select auth.uid());
$$;

-- AC-33, EC-17: older messages stay hidden – on the chat page, in "ältere laden", in Realtime, via the API.
drop policy "nachrichten: Teilnehmer lesen" on public.nachrichten;
create policy "nachrichten: Teilnehmer lesen, ab dem eigenen Löschen"
  on public.nachrichten for select to authenticated
  using (
    public.ist_dabei(chat_id)
    and erstellt_am > coalesce(public.mein_loeschzeitpunkt(chat_id), '-infinity'::timestamptz)
  );

-- EC-18: sending and deleting take the same lock on the chat row, and a message gets its time only once
-- it holds that lock. So a message is either before the deletion (hidden) or after it (chat comes back).
create function public.nachricht_zeitpunkt()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform 1 from public.chats where id = new.chat_id for update;
  new.erstellt_am := clock_timestamp();
  return new;
end;
$$;

create trigger nachrichten_zeitpunkt
  before insert on public.nachrichten
  for each row execute function public.nachricht_zeitpunkt();

-- AC-32, AC-34: hides the chat for the caller; once everyone has deleted it and nobody wrote since,
-- the chat and its messages are gone for good.
create function public.chat_loeschen(p_chat uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_ich uuid := public.angemeldet();
  v_letzte timestamptz;
  v_jetzt timestamptz;
begin
  if not exists (select 1 from public.chats where id = p_chat and art = 'einzel') or not public.ist_dabei(p_chat) then
    raise exception 'nicht_erlaubt' using errcode = '42501';
  end if;
  select coalesce(letzte_nachricht_am, erstellt_am) into v_letzte from public.chats where id = p_chat for update;
  v_jetzt := clock_timestamp();
  update public.chat_teilnahmen set geloescht_am = v_jetzt, zuletzt_gelesen_am = v_jetzt
  where chat_id = p_chat and profil_id = v_ich;

  if not exists (
    select 1 from public.chat_teilnahmen
    where chat_id = p_chat and (geloescht_am is null or geloescht_am < v_letzte)
  ) then
    delete from public.chats where id = p_chat;
  end if;
end;
$$;

-- The list leaves out a deleted chat until somebody writes again, and shows only a visible last message.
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
    and (t.geloescht_am is null or c.letzte_nachricht_am > t.geloescht_am);
$$;

revoke execute on function
  public.mein_loeschzeitpunkt(uuid), public.chat_loeschen(uuid), public.nachricht_zeitpunkt(),
  public.meine_chats(), public.anzahl_ungelesen()
from public, anon;
grant execute on function
  public.mein_loeschzeitpunkt(uuid), public.chat_loeschen(uuid), public.meine_chats(), public.anzahl_ungelesen()
to authenticated;
