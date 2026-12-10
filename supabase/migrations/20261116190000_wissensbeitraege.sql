-- PROJ-9: posts in "Wissen & Insights". All logged-in members read; members with a complete profile
-- write under their own name; only the author changes or deletes. Posts go with the account (AC-9).

create table public.wissensbeitraege (
  id uuid primary key default gen_random_uuid(),
  autor_id uuid not null references public.profiles (id) on delete cascade,
  titel text not null check (char_length(btrim(titel)) between 5 and 120),
  thema text not null check (thema in ('alumni-story', 'karriere', 'studium-praxis', 'tools-skills', 'selbststaendigkeit', 'branche-trends')),
  -- EC-4: at most 10 000 characters, in the small Markdown selection the app renders.
  text text not null check (char_length(btrim(text)) between 20 and 10000),
  -- EC-1: the form's id for this post; sending it twice stores it once.
  client_id uuid not null,
  erstellt_am timestamptz not null default now(),
  bearbeitet_am timestamptz,
  unique (autor_id, client_id)
);

create index wissensbeitraege_neueste on public.wissensbeitraege (erstellt_am desc);
create index wissensbeitraege_autor on public.wissensbeitraege (autor_id);

alter table public.wissensbeitraege enable row level security;

revoke all on public.wissensbeitraege from anon, authenticated;
grant select, delete on public.wissensbeitraege to authenticated;
grant insert (autor_id, titel, thema, text, client_id) on public.wissensbeitraege to authenticated;
grant update (titel, thema, text, bearbeitet_am) on public.wissensbeitraege to authenticated;

-- AC-8: members read, visitors get nothing.
create policy "wissensbeitraege: Mitglieder lesen"
  on public.wissensbeitraege for select to authenticated
  using (true);

-- AC-11: only as oneself and only with a complete profile (helper from PROJ-7).
create policy "wissensbeitraege: mit vollständigem Profil schreiben"
  on public.wissensbeitraege for insert to authenticated
  with check (autor_id = (select auth.uid()) and public.profil_vollstaendig((select auth.uid())));

-- AC-6, AC-7: only the author changes or deletes.
create policy "wissensbeitraege: Autor:in ändert"
  on public.wissensbeitraege for update to authenticated
  using (autor_id = (select auth.uid()))
  with check (autor_id = (select auth.uid()));

create policy "wissensbeitraege: Autor:in löscht"
  on public.wissensbeitraege for delete to authenticated
  using (autor_id = (select auth.uid()));
