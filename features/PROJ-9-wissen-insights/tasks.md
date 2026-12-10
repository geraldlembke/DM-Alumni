# PROJ-9 Aufgaben

> Erstellt von `/tasks` aus `spec.md` + `design.md`. `[P]` = parallel: keine gemeinsamen Dateien mit anderen `[P]`-Aufgaben derselben Stufe.
> Stufen laufen nacheinander. Jede Aufgabe nennt die AC-IDs aus `spec.md` (Kette AC → Aufgabe → Test).

## Stufe 1 — Daten und Regeln

- [x] T1 [P]  Migration `wissensbeitraege` mit Prüfregeln und Zugriffsregeln  · files: supabase/migrations/20261116190000_wissensbeitraege.sql  · → AC-7, AC-8, AC-9, AC-11, EC-1, EC-4
- [x] T2 [P]  Schema und reine Regeln (Themen, Markdown-Auswahl zerlegen, Kurztext, Filter, Werkzeugleiste) + Tests  · files: src/features/wissen/wissen.schema.ts, src/features/wissen/wissen.rules.ts, src/features/wissen/wissen.rules.test.ts  · → AC-2, AC-5, AC-10, AC-12, EC-2, EC-4

## Stufe 2 — Server und Bausteine

- [x] T3 [P]  Daten laden und Server Actions (speichern, löschen) + Tests  · files: src/features/wissen/wissen.data.ts, src/features/wissen/wissen.actions.ts, src/features/wissen/wissen.actions.test.ts  · → AC-1, AC-3, AC-4, AC-6, AC-7, AC-11, EC-1, EC-5
- [x] T4 [P]  Formatierter Text, Beitragsliste, Beitragsansicht mit Autor-Dialog und Löschen + Tests  · files: src/features/wissen/formatierter-text.tsx, src/features/wissen/beitrags-liste.tsx, src/features/wissen/beitrag-ansicht.tsx, src/features/wissen/wissen-ansichten.test.tsx  · → AC-1, AC-2, AC-3, AC-6, AC-12, AC-13, EC-2, EC-3
- [x] T5 [P]  Beitragsformular mit Werkzeugleiste und Vorschau + Test  · files: src/features/wissen/beitrag-formular.tsx, src/features/wissen/beitrag-formular.test.tsx  · → AC-4, AC-5, AC-10, AC-11, AC-12, EC-4, EC-5

## Stufe 3 — Seiten und Anbindung

- [x] T6  Seiten `/wissen`, `/wissen/neu`, `/wissen/[id]`, `/wissen/[id]/bearbeiten`; Hinweise in der Rückmeldung  · files: src/app/wissen/page.tsx, src/app/wissen/neu/page.tsx, src/app/wissen/[id]/page.tsx, src/app/wissen/[id]/bearbeiten/page.tsx, src/components/rueckmeldung.tsx  · → AC-1 bis AC-8
- [x] T7  Dashboard-Kachel „Neueste Beiträge" + Test  · files: src/features/dashboard/beitrags-vorschau.tsx, src/features/dashboard/beitrags-vorschau.test.tsx, src/features/dashboard/dashboard-seite.tsx  · → PROJ-5 AC-16
- [ ] T8  Migration ins Test-Projekt, Zugriffsregeln als Besucher prüfen, `npm run check`, Browser  · files: —  · → AC-1 bis AC-13

## Parallelisierung

- Stufen sind Schranken; `[P]`-Aufgaben einer Stufe teilen keine Dateien. Keine `[user]`-Aufgaben.

## Stufe 4 — Änderung nach Review: Editor und Bilder (2026-11-16)

- [x] T9  Tiptap 3.32.2 einbinden; Migration: Spalte `inhalt`, Bucket `beitragsbilder` mit Zugriffsregeln  · files: package.json, supabase/migrations/20261116210000_beitragsbilder.sql  · → AC-12, AC-16
- [x] T10  Positivliste für Editor-Dokumente, reiner Text, Bilder im Dokument + Tests  · files: src/features/wissen/wissen.dokument.rules.ts (+test)  · → AC-12, AC-14, EC-2, EC-4
- [x] T11  Beitragsbilder aufbereiten (1600 px, WebP, ohne Metadaten) + Test  · files: src/lib/bild.ts (+test)  · → AC-14, AC-16
- [x] T12  Aktionen: Bild hochladen, Dokument speichern, Bilder aufräumen; Kontolöschung leert den Bildordner + Tests  · files: src/features/wissen/wissen.actions.ts (+test), src/features/konto/konto.data.ts, src/lib/supabase/profilfoto.ts  · → AC-14, EC-6, EC-7
- [x] T13  Editor mit Werkzeugleiste, Link- und Bild-Dialog; Formular + Tests  · files: src/features/wissen/beitrag-editor.tsx, src/features/wissen/beitrag-formular.tsx (+test)  · → AC-12, AC-14, AC-17
- [x] T14  Anzeige des Dokuments mit Bildern, Titelbild in Liste und Dashboard + Tests  · files: src/features/wissen/dokument-anzeige.tsx, src/features/wissen/beitrags-liste.tsx, src/features/dashboard/beitrags-vorschau.tsx  · → AC-14, AC-15
- [x] T15  Migration ins Test-Projekt übertragen und Zugriffsregeln als Besucher geprüft  · files: —  · → AC-1 bis AC-17
- [ ] T16  Browser-Prüfung eingeloggt (Beitrag mit Überschrift, Liste, Link und Bild schreiben, bearbeiten, löschen; zweites Konto ohne Bearbeiten)  · files: —  · → AC-1 bis AC-17

### Ebene 5 — Zuschneiden beim Einfügen (2026-11-19)
- [x] T17 [P]  `beitragsbildAufbereiten` mit optionalem Ausschnitt; `beitragsbildHochladen` liest und prüft ihn + Tests  · files: src/lib/bild.ts (+test), src/features/wissen/wissen.actions.ts (+test)  · → AC-18
- [x] T18 [P]  Bild-Dialog: Zuschnitt mit Formatwahl (Original, 16:9, 4:3, 1:1), Ausschnitt nur bei Änderung mitsenden, Abbrechen lädt nichts hoch + Tests  · files: src/features/wissen/beitrag-editor.tsx, src/features/wissen/beitrag-formular.test.tsx  · → AC-18, EC-8
- [x] T19  Browser-Prüfung: Bild in jedem Format zuschneiden, unverändert einfügen, abbrechen  · files: —  · → AC-18, EC-8

### Ebene 6 — Bildgröße im Text (2026-11-19)
- [x] T20  Positivliste übernimmt `groesse`; Anzeige und Editor mit Größen-Knöpfen; gemeinsame CSS-Regel + Tests  · files: src/features/wissen/wissen.dokument.rules.ts (+test), src/features/wissen/dokument-anzeige.tsx (+test), src/features/wissen/beitrag-editor.tsx, src/app/globals.css  · → AC-19
- [x] T21  Browser-Prüfung: Größe wählen (Maus und Tastatur), veröffentlichen, auf dem Handy ansehen  · files: —  · → AC-19

### Ebene 7 — Bildposition (2026-11-19)
- [x] T22  Positivliste übernimmt `position`; Anzeige im Textfluss; Editor mit Positions-Knöpfen; CSS fürs Umfließen + Tests  · files: src/features/wissen/wissen.dokument.rules.ts (+test), src/features/wissen/dokument-anzeige.tsx (+test), src/features/wissen/beitrag-editor.tsx, src/app/globals.css  · → AC-20
- [x] T23  Browser-Prüfung: links und rechts mit Text daneben, Mitte, Handy  · files: —  · → AC-20

## Änderung nach User-Testing (2026-12-07): „Beiträge" im Dashboard-Bereich

> Gemeinsame Reihenfolge mit PROJ-3 T17–T19 und PROJ-5 T18–T21: **A** → **B** → **C** → **D** (siehe PROJ-3 `tasks.md`).

### Stufe A
- [x] T24 [P]  Anzahl aller Beiträge lesen (nur zählen, Sitzung des Mitglieds) + Test  · files: src/features/wissen/wissen.data.ts, src/features/wissen/wissen.data.test.ts  · → PROJ-5 AC-17
- [x] T25 [P]  Vier Seiten nach `/dashboard/beitraege/…` ziehen, ohne eigenen Header/Footer, Rücksprungadressen neu; `src/app/insights/` löschen; Weiterleitungen `/insights…` und `/wissen…`; `/insights` aus den geschützten Pfaden  · files: src/app/dashboard/beitraege/page.tsx, src/app/dashboard/beitraege/neu/page.tsx, src/app/dashboard/beitraege/[id]/page.tsx, src/app/dashboard/beitraege/[id]/bearbeiten/page.tsx, src/app/insights/** (löschen), next.config.ts, src/features/konto/konto.rules.ts (+test)  · → AC-8, AC-22
- [x] T26 [P]  Links, Ziele nach Speichern/Löschen, neu zu ladende Pfade und Texte im Feature auf „Beiträge" + Tests  · files: src/features/wissen/wissen.actions.ts (+test), src/features/wissen/beitrags-liste.tsx, src/features/wissen/beitrag-ansicht.tsx, src/features/wissen/beitrag-formular.tsx (+test), src/features/wissen/wissen-ansichten.test.tsx  · → AC-21, AC-22
- [x] T27 [P]  Wording außerhalb: Startseiten-Kachel 03 und Datenschutz-Abschnitt 6 + Tests  · files: src/features/startseite/startseite.content.ts, src/features/startseite/was-dich-erwartet.test.tsx, src/features/rechtliches/datenschutz.tsx, src/features/rechtliches/rechtliches.test.tsx  · → AC-21

### Stufe D
- [ ] T28  Sweep: Suche nach „Insights" und `/insights` in `src/` findet nur noch die Weiterleitungen; `npm run check`; Browser-Prüfung (mit PROJ-3 T19): Liste, Lesen, Schreiben, Bearbeiten, Löschen, alte Links mit Filter  · files: —  · → AC-1, AC-21, AC-22
