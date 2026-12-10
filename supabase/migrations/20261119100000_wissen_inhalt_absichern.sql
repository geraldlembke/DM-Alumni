-- PROJ-9 BUG-1 (QA): `inhalt`, `text` and `bearbeitet_am` stay writable through the member's own
-- session (the row rule still lets only the author change their post). The app checks every stored
-- document against its positive list when reading it; the database adds two limits of its own, so a
-- post written past the app can neither break the shape nor backdate an edit.

-- Only an editor document of bounded size – never a string, an array or megabytes of JSON.
alter table public.wissensbeitraege
  add constraint wissensbeitraege_inhalt_form check (
    inhalt is null or (
      jsonb_typeof(inhalt) = 'object'
      and inhalt ->> 'type' = 'doc'
      and jsonb_typeof(inhalt -> 'content') = 'array'
      and octet_length(inhalt::text) <= 200000
    )
  );

-- "Bearbeitet am" is the moment of the change, whatever the request says.
create or replace function public.wissensbeitrag_bearbeitet()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.bearbeitet_am := now();
  return new;
end;
$$;

create trigger wissensbeitrag_bearbeitet
  before update on public.wissensbeitraege
  for each row execute function public.wissensbeitrag_bearbeitet();
