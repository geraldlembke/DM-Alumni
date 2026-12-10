# PROJ-5: Dashboard

## Dependencies
- Requires: PROJ-3 (App-Shell & Navigation)
- Sitzt im Dashboard-Bereich mit Seitenleiste aus PROJ-3 (AC-11 bis AC-18); seit 2026-12-07 gibt es zusätzlich drei Einstiegs-Kacheln (AC-17)
- Kennzahlen und Neuigkeiten füllen sich mit echten Daten aus PROJ-7 (Chats, Gruppen), PROJ-4/PROJ-6 (Mitglieder) und PROJ-9 (Beiträge); bis dahin gekennzeichnete Demo-Daten

## User Stories
- Als Mitglied möchte ich nach dem Login einen Überblick sehen, damit ich schnell zu dem komme, was ich suche.
- Als Mitglied möchte ich die Hauptbereiche Mitglieder, Chats und Beiträge direkt auf der Übersicht anklicken können, damit ich ohne Suchen loslegen kann.
- Als Mitglied möchte ich auf einen Blick sehen, wie viele Chats und Gruppen ich habe und wie groß das Netzwerk ist.
- Als Mitglied möchte ich sehen, was im Netzwerk gerade passiert (neue Mitglieder, neue Gruppen, neue Beiträge).

## Out of Scope
- Eigene Inhalte der Bereiche (PROJ-6 bis PROJ-9)
- Anpassbares Dashboard, Benachrichtigungs-Einstellungen
- Bevorstehende Events (aus dem Wireframe, vom Team gestrichen, 2026-11-13)
- ~~Einstiegs-Karten zu den Bereichen (übernimmt die Seitenleiste aus PROJ-3)~~ _(seit 2026-12-07 im Umfang, AC-17)_
- Eine eigene Kachel für Gruppenchats (erreichbar über die Kachel „Chats" und die Seitenleiste)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied ist eingeloggt, wenn es das Dashboard öffnet, dann sieht es oben eine Begrüßung mit seinem Vornamen („Willkommen zurück, Lea!") und darunter in einer Zeile (ab Tablet-Breite) „Schön, dass du da bist. Hier findest du Mitglieder, Chats und Beiträge." _(neu gefasst 2026-12-07)_
- [ ] **AC-2** — ~~Angenommen das Dashboard ist geöffnet, wenn es angezeigt wird, dann bietet es Einstiegs-Karten für Networking (Mitgliederverzeichnis, Chats), Insights und Mein Profil, jeweils mit Beschriftung~~ _(gestrichen 2026-11-13: die Seitenleiste aus PROJ-3 übernimmt die Einstiege)_
- [ ] **AC-3** — ~~Angenommen ein Mitglied klickt auf eine Einstiegs-Karte, wenn der Klick erfolgt, dann gelangt es direkt zum Bereich (maximal 2 Klicks von der Startseite)~~ _(gestrichen 2026-11-13: die Seitenleiste aus PROJ-3 übernimmt die Einstiege)_
- [ ] **AC-4** — ~~Angenommen es gibt neue Inhalte, wenn das Dashboard lädt, dann zeigt es kleine, kompakte Vorschauen auf neue Nachrichten und die neuesten Alumni-Stories bzw. Beiträge (je bis zu 3) – ohne eigenen, großen Story-Abschnitt~~ _(ersetzt 2026-11-13 durch AC-10 und AC-11)_
- [ ] **AC-5** — ~~Angenommen ein Bereich hat noch keine Inhalte oder ist noch nicht gebaut, wenn das Dashboard angezeigt wird, dann steht in seiner Vorschau ein freundlicher Leer-Hinweis mit Weg zur ersten Aktion, keine Demo-Inhalte~~ _(ersetzt 2026-11-13 durch AC-12 und AC-13)_
- [ ] **AC-6** — Angenommen das Profil ist unvollständig, wenn das Dashboard geöffnet wird, dann erinnert ein Hinweis daran, das Profil zu vervollständigen
- [ ] **AC-7** — Angenommen Daten laden noch oder das Laden schlägt fehl, wenn das Dashboard angezeigt wird, dann sieht das Mitglied Skeletons bzw. eine Fehlermeldung mit „Erneut versuchen", ohne dass die ganze Seite ausfällt
- [ ] **AC-8** — Angenommen ein Besucher ist nicht eingeloggt, wenn er das Dashboard aufruft, dann wird er zum Login geleitet

- [ ] **AC-9** — Angenommen ein Mitglied meldet sich an oder bestätigt seine E-Mail-Adresse, wenn es nicht von einer bestimmten Seite kam, dann landet es auf dem Dashboard; das Logo im Header führt ebenfalls dorthin
- [ ] **AC-10** — ~~Angenommen das Dashboard ist geöffnet, wenn es angezeigt wird, dann stehen unter der Begrüßung drei Kennzahlen nebeneinander (mobil untereinander), jeweils mit Zahl und Beschriftung: „Aktive Chats", „Gruppenchats" und „Mitglieder im Netzwerk"~~ _(ersetzt 2026-12-07 durch AC-17)_
- [ ] **AC-11** — ~~Angenommen das Dashboard ist geöffnet, wenn es angezeigt wird, dann zeigt darunter „Neuigkeiten aus dem Netzwerk" die neuesten Aktivitäten anderer Mitglieder oder Gruppen (bis zu 5), jeweils mit Profil- bzw. Gruppenbild (sonst Initialen), Name, kurzer Beschreibung und Zeitpunkt („vor 2 Stunden")~~ _(gestrichen 2026-11-16: die Neuigkeiten aus dem Netzwerk entfallen auf Wunsch des Teams)_
- [ ] **AC-12** — Angenommen Chats, Gruppen und Mitglieder sind noch nicht an die Datenbank angebunden, wenn das Dashboard angezeigt wird, dann zeigen Kennzahlen und Neuigkeiten Beispieldaten, die sichtbar als „Demo" gekennzeichnet sind; ein Klick darauf tut nicht so, als gäbe es echte Inhalte _(seit PROJ-7 sind die Kennzahlen echt; die Neuigkeiten sind gestrichen)_
- [ ] **AC-13** — ~~Angenommen es gibt mit echten Daten noch keine Neuigkeiten, wenn das Dashboard angezeigt wird, dann steht dort ein freundlicher Leer-Hinweis mit einem Weg zur ersten Aktion~~ _(gestrichen 2026-11-16 mit AC-11)_
- [ ] **AC-14** — ~~Angenommen andere Mitglieder sind aktiv, wenn Neuigkeiten entstehen, dann erscheinen nur Dinge, die ohnehin alle Mitglieder sehen dürfen (z. B. neues Mitglied, neue offene Gruppe, neuer Beitrag), nie Inhalte privater Chats oder nicht freigegebene Profilfelder~~ _(gestrichen 2026-11-16 mit AC-11)_
- [ ] ~~**AC-15**~~ _(gestrichen 2026-12-07, siehe AC-19: die Übersicht zeigt keine Chat-Vorschau mehr)_ — Angenommen ein Mitglied hat ungelesene Chats, wenn das Dashboard angezeigt wird, dann zeigt „Deine ungelesenen Chats" einen Satz wie „Du hast 2 ungelesene Chats." und bis zu drei Einträge „Ungelesene Nachricht von Lisa Müller" (bei Gruppen „… in MMK 2023") mit Bild, letzter Nachricht und Zeit; ein Klick öffnet den Chat, „Alle Chats" führt zur Chat-Seite; stummgeschaltete zählen nicht; ist alles gelesen, steht „Du hast keine ungelesenen Nachrichten.", ohne Chats ein Leer-Hinweis mit Weg zum Mitgliederverzeichnis _(neu gefasst 2026-11-16)_
- [ ] **AC-16** — Angenommen es gibt Beiträge, wenn das Dashboard angezeigt wird, dann zeigt „Neueste Beiträge" unter den ungelesenen Chats die drei neuesten mit Titel, Thema, Autor:in und Datum; ein Klick öffnet den Beitrag, „Alle Beiträge" führt zu den Beiträgen; ohne Beiträge lädt ein Hinweis ein, den ersten zu schreiben _(neu gefasst 2026-12-07: „Beiträge" statt „Insights")_
- [ ] **AC-17** — Angenommen das Dashboard ist geöffnet, wenn es angezeigt wird, dann stehen direkt unter der Begrüßung (und vor dem Profil-Hinweis aus AC-6) drei große Kacheln nebeneinander (mobil untereinander): „Mitglieder", „Chats" und „Beiträge", jeweils mit Icon, Beschriftung, einem kurzen Satz, was man dort tut, und einer Zahl („Mitglieder im Netzwerk", „aktive Chats" = Einzel- und Gruppenchats mit einer Nachricht in den letzten 30 Tagen, „Beiträge im Netzwerk"); die ganze Kachel ist ein Link zum Bereich, hat sichtbaren Fokus und einen Hover-Zustand
- [ ] **AC-18** — Angenommen eine Zahl einer Kachel lädt noch oder kann nicht geladen werden, wenn das Dashboard angezeigt wird, dann bleibt die Kachel trotzdem sofort klickbar; statt der Zahl steht ein Platzhalter bzw. nichts, ohne Fehlermeldung in der Kachel
- [ ] **AC-19** — Angenommen ein Mitglied öffnet die Übersicht, wenn sie angezeigt wird, dann gibt es keinen Bereich „Deine ungelesenen Chats" mehr; zu den Chats führt die Kachel „Chats" mit ihrer Zahl (AC-17)

## Edge Cases
- **EC-1** — ~~Angenommen die Kennzahlen oder die Neuigkeiten laden nicht, wenn der andere Teil lädt, dann fällt nur dieser Teil aus~~ _(gestrichen 2026-11-16: ohne Neuigkeiten gibt es nur noch einen Teil; AC-7 gilt weiter)_
- **EC-2** — Angenommen der Vorname ist leer, wenn die Begrüßung entsteht, dann steht dort „Willkommen zurück!" ohne Namen _(neu gefasst 2026-11-13)_
- **EC-3** — Angenommen eine Kennzahl ist sehr groß, wenn sie angezeigt wird, dann wird sie gekürzt (z. B. „999+"), ohne das Layout zu brechen _(neu gefasst 2026-11-13)_

## Open Questions
- [x] Sollen die Vorschauen anfangs Demo-Daten zeigen? → Nein, Leer-Hinweise, bis die Bereiche gebaut sind (2026-11-13) – am selben Tag durch das Wireframe abgelöst: Demo-Daten mit Kennzeichnung (AC-12)
- [x] Welche Aktivitäten zählen genau als Neuigkeit, und wo werden sie gespeichert? → entfällt, die Neuigkeiten sind gestrichen (2026-11-16)
- [x] Was zählt als „aktiver" Chat (z. B. Nachricht in den letzten 30 Tagen)? Klären mit PROJ-7. → Einzel- und Gruppenchats mit einer Nachricht in den letzten 30 Tagen, so wie schon gebaut (AC-17, 2026-12-07)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Karten + kurze Vorschauen statt Statistiken | Klarer Nutzen, wenig Text (Heuristik 8) | 2026-11-04 |
| Networking-Unterseiten über das Dashboard erreichbar | Vorgabe des Teams | 2026-11-04 |
| Dashboard ist die Startseite nach dem Login (AC-9) | UX: Knotenpunkt für alle Bereiche, Mitglieder und Chats sind nur von hier erreichbar | 2026-11-13 |
| Alumni-Stories und neue Nachrichten nur als kleine Vorschau, kein eigener Abschnitt (AC-4 neu gefasst) | Vom Team so gewünscht; das Dashboard bleibt knapp | 2026-11-13 |
| Keine Demo-Inhalte, Leer-Hinweise bis die Bereiche gebaut sind (AC-5 neu gefasst) | Ehrlich, kein späterer Austausch nötig | 2026-11-13 |
| Keine Jobbörse: keine Einstiegs-Karte und keine Vorschau (AC-2 neu gefasst) | Die Jobbörse ist aus dem ganzen Produkt gestrichen (PROJ-8) | 2026-11-13 |
| Übersicht nach Wireframe: Begrüßung, drei Kennzahlen, „Neuigkeiten aus dem Netzwerk"; Einstiegs-Karten und Vorschauen entfallen (AC-2 bis AC-5 ersetzt, AC-10 bis AC-14 neu) | Vom Team mit Wireframe vorgegeben; die Seitenleiste aus PROJ-3 übernimmt die Einstiege | 2026-11-13 |
| Keine Events auf dem Dashboard | Vom Team gestrichen | 2026-11-13 |
| Demo-Daten mit sichtbarer Kennzeichnung, bis echte Daten angebunden sind (AC-12; ersetzt „keine Demo-Inhalte") | Vom Team gewünscht, damit die Übersicht schon wie geplant aussieht; PRD erlaubt Demo-Daten mit Kennzeichnung | 2026-11-13 |
| Neuigkeiten nur aus Dingen, die ohnehin alle Mitglieder sehen (AC-14) | Datenschutz-Grundsätze aus dem PRD: private Nachrichten und nicht freigegebene Felder nie zeigen | 2026-11-13 |
| „Neuigkeiten aus dem Netzwerk" gestrichen (AC-11, AC-13, AC-14, EC-1); Willkommenstext in einer Zeile (AC-1) | Vom Team gewünscht | 2026-11-16 |
| Vorschau „Deine Chats" mit bis zu drei Chats auf dem Dashboard (AC-15) | Vom Team gewünscht | 2026-11-16 |
| Vorschau zeigt nur ungelesene Chats als „Ungelesene Nachricht von …" (AC-15 neu gefasst) | Vom Team gewünscht | 2026-11-16 |
| Vorschau „Neueste Beiträge" (AC-16) | Vom Team gewünscht, kommt mit PROJ-9 | 2026-11-16 |
| Vorschau-Einträge (ungelesene Chats, neueste Beiträge) bleiben als Ganzes ein Link zum Chat bzw. Beitrag; das Profil öffnet sich dort per Klick auf den Namen (PROJ-7 AC-31, PROJ-9 AC-13) | Keine Links in Links (Barrierefreiheit) | 2026-11-17 |
| Drei große, ganz klickbare Kacheln Mitglieder · Chats · Beiträge statt der drei Kennzahlen (AC-10 ersetzt, AC-17, AC-18) | User-Testing: Die Übersicht muss ein klarer Einstieg sein, die Zahlen waren nicht klickbar; Zahlen bleiben als Zusatzinfo in den Kacheln | 2026-12-07 |
| Vorschauen (ungelesene Chats, neueste Beiträge) bleiben unter den Kacheln | Vom Team entschieden: neue Nachrichten sieht man sofort | 2026-12-07 |
| Keine Gruppenchat-Kachel und keine Gruppenchat-Zahl mehr | Drei Hauptbereiche, Gruppen erreicht man über Chats und die Seitenleiste | 2026-12-07 |
| Vorschau der ungelesenen Chats entfernt (AC-15 gestrichen, AC-19) | Usertesting: doppelt zur Chats-Kachel | 2026-12-07 |
