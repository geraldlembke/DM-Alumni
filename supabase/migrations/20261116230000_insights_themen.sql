-- PROJ-9 (review): "Wissen & Insights" is now "Insights" with five topics. Existing posts move to the
-- closest new topic before the new rule applies.
alter table public.wissensbeitraege drop constraint wissensbeitraege_thema_check;

update public.wissensbeitraege set thema = case thema
  when 'studium-praxis' then 'praxis'
  when 'tools-skills' then 'tipps'
  when 'selbststaendigkeit' then 'karriere'
  when 'alumni-story' then 'sonstiges'
  when 'branche-trends' then 'sonstiges'
  else thema
end;

alter table public.wissensbeitraege
  add constraint wissensbeitraege_thema_check check (thema in ('hochschule', 'praxis', 'karriere', 'tipps', 'sonstiges'));
