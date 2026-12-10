-- PROJ-9 (review): posts are written in a rich-text editor and may contain images.
-- `inhalt` holds the checked editor document (JSON); `text` keeps the plain text for search and limits.

alter table public.wissensbeitraege add column inhalt jsonb;
grant insert (inhalt) on public.wissensbeitraege to authenticated;
grant update (inhalt) on public.wissensbeitraege to authenticated;

-- AC-16: images of posts in a private bucket, members only, one folder per author. Prepared on the
-- server (resized WebP without metadata), so the bucket accepts only that.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('beitragsbilder', 'beitragsbilder', false, 2097152, array['image/webp'])
on conflict (id) do nothing;

create policy "beitragsbilder: Mitglieder sehen Bilder"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'beitragsbilder');

create policy "beitragsbilder: eigene Bilder hochladen"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'beitragsbilder' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "beitragsbilder: eigene Bilder löschen"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'beitragsbilder' and (storage.foldername(name))[1] = (select auth.uid())::text);
