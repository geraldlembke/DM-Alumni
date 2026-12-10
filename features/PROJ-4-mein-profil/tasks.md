# PROJ-4 Aufgaben

> Erstellt von `/tasks` aus `spec.md` + `design.md`. `[P]` = parallel: keine gemeinsamen Dateien mit anderen `[P]`-Aufgaben derselben Stufe.
> Stufen laufen nacheinander. Jede Aufgabe nennt die AC-IDs aus `spec.md` (Kette AC → Aufgabe → Test).

## Stufe 1 — Daten und Regeln

- [x] T1 [P]  Migration: Profilspalten mit Prüfregeln, Spaltenrechte, Sicht `profile_fuer_mitglieder`, privater Bucket `profilfotos` mit Zugriffsregeln  · files: supabase/migrations/20261116120000_profil_felder.sql  · → AC-6, AC-7, AC-8, AC-11, AC-13
- [x] T2 [P]  Zod-Schemas und reine Regeln (`istVollstaendig`, `sichtbareFelder`, `interessenBereinigen`, `initialen`) + Tests  · files: src/features/profil/profil.schema.ts, src/features/profil/profil.schema.test.ts, src/features/profil/profil.rules.ts, src/features/profil/profil.rules.test.ts  · → AC-2, AC-3, AC-6, AC-7, AC-9, EC-3, EC-6
- [x] T3 [P]  Bildaufbereitung (512 × 512, WebP, Metadaten weg) + Test; `sharp` als Abhängigkeit; Upload-Grenze 6 MB  · files: src/lib/bild.ts, src/lib/bild.test.ts, package.json, next.config.ts  · → AC-11, AC-14, EC-6

## Stufe 2 — Server und Anzeige

- [x] T4 [P]  Datenzugriff und Server Actions: `eigenesProfil`, `fotoAdresse`, `profilSpeichern`, `fotoHochladen`, `fotoEntfernen` + Tests  · files: src/features/profil/profil.data.ts, src/features/profil/profil.actions.ts, src/features/profil/profil.actions.test.ts  · → AC-3, AC-4, AC-8, AC-11, AC-12, AC-14, EC-1, EC-2, EC-6, EC-8
- [x] T5 [P]  Avatar (Foto oder Initialen), Profilansicht und Vorschau-Karte + Tests  · files: src/components/profil-avatar.tsx, src/features/profil/profil-ansicht.tsx, src/features/profil/profil-karte.tsx, src/features/profil/profil-ansicht.test.tsx  · → AC-9, AC-10, AC-11, EC-5

## Stufe 3 — Formular und Anbindung

- [x] T6 [P]  Profilformular mit Interessen- und Foto-Feld, Hinweisen, Abbrechen mit Rückfrage + Tests  · files: src/features/profil/profil-formular.tsx, src/features/profil/interessen-feld.tsx, src/features/profil/foto-feld.tsx, src/features/profil/profil-formular.test.tsx  · → AC-2, AC-3, AC-5, AC-6, AC-7, AC-15, EC-2, EC-3, EC-6, EC-8
- [x] T7 [P]  Foto im Profilkreis: `angemeldeterNutzer()` mit Name und Foto, Header zeigt Avatar + Tests  · files: src/lib/supabase/nutzer.ts, src/components/kopfzeile.tsx, src/components/profil-link.tsx, src/components/profil-link.test.tsx, src/components/mobil-menue.tsx  · → AC-11
- [x] T8 [P]  Erster Login zum Formular, Fotos beim Konto löschen entfernen, echter Vorname auf dem Dashboard + Tests  · files: src/features/konto/konto.actions.ts, src/features/konto/konto.actions.test.ts, src/features/konto/konto.data.ts, src/features/dashboard/dashboard.data.ts  · → AC-1, AC-16, EC-7

## Stufe 4 — Seiten und Abschluss

- [x] T9  Seiten `/profil` und `/profil/bearbeiten`, Hinweis „Profil gespeichert"  · files: src/app/profil/page.tsx, src/app/profil/bearbeiten/page.tsx, src/components/rueckmeldung.tsx, src/components/rueckmeldung.test.tsx  · → AC-1, AC-4, AC-5, AC-9
- [x] T10  Migration ins Test-Projekt übertragen; Zugriffsregeln mit dem öffentlichen Schlüssel prüfen (Sicht und Fotos für Besucher gesperrt, fremde Zeilen nicht änderbar)  · files: —  · → AC-7, AC-8, AC-13
- [x] T11  Prüfen: `npm run check`, Browser (Anlegen, Bearbeiten, Foto, Vorschau, 360 px, Tastatur)  · files: —  · → AC-1 bis AC-16

## Parallelisierung

- Stufen sind Schranken; `[P]`-Aufgaben einer Stufe teilen keine Dateien.
- Keine `[user]`-Aufgaben: Bucket und Zugriffsregeln kommen per Migration.

## Erweiterung 2026-11-17: Jahrgang (Studienbeginn)

- [x] T12  Migration: `abschlussjahr` → `anfangsjahr` (minus 3), Sicht `profile_fuer_mitglieder` und `profil_vollstaendig()` neu  · files: supabase/migrations/20261117200000_jahrgang_studienbeginn.sql  · → AC-22, AC-23
- [x] T13  Umbenennung im Code (Profil, Verzeichnis, Insights) mit Formular-Feld „Jahrgang (Studienbeginn)" + Tests  · files: src/features/profil/*, src/features/mitglieder/*, src/features/wissen/wissen.data.ts  · → AC-22
- [x] T14  Migration ins Test-Projekt; `npm run check`; Browser-Prüfung (durch das Team)  · files: —  · → AC-22, AC-23


## Erweiterung 2026-12-07: Usertesting (AC-24 bis AC-30, EC-10)

### Stufe 1 — Logik
- [x] T15  Speichern: vorher unvollständig → `/dashboard?hinweis=profil-angelegt`; Rückmeldung „Profil angelegt – willkommen in deiner Übersicht!"; Eingabe-Fehlertext „Ort" + Tests  · files: src/features/profil/profil.actions.ts, src/features/profil/profil.actions.test.ts, src/features/profil/profil.schema.ts, src/components/rueckmeldung.tsx, src/components/rueckmeldung.test.tsx  · → AC-25, AC-28

### Stufe 2 — Oberfläche
- [x] T16 [P]  Formular: Abschnitt „Damit dich die Richtigen finden" mit Nutzen-Sätzen, Wohnort, Sichtbarkeits-Statuszeilen, „Später ausfüllen" im neuen Fall; Interessen mit „Hinzufügen" + Tests  · files: src/features/profil/profil-formular.tsx, src/features/profil/interessen-feld.tsx, src/features/profil/profil-formular.test.tsx  · → AC-24, AC-26, AC-27, AC-28, AC-29, AC-30
- [x] T17 [P]  Seite „Profil anlegen": Schritt-Zeile, `neu` ans Formular  · files: src/app/profil/bearbeiten/page.tsx  · → AC-24, EC-10
- [x] T18 [P]  „Wohnort" in Profilkarte, Verzeichnis-Filter, Karte und Datenschutzerklärung + Tests  · files: src/features/profil/profil-karte.tsx, src/features/mitglieder/mitglieder-verzeichnis.tsx, src/features/mitglieder/deutschland-karte.tsx, src/features/rechtliches/datenschutz.tsx, zugehörige Tests  · → AC-28

### Stufe 3 — Prüfen
- [ ] T19  `npm run check`; Browser (ausgeloggt) und eingeloggte Prüfung durch das Team: erster Login → Schritt-Zeile → Speichern → Übersicht; Interessen per Button; Schalter-Texte  · files: —  · → AC-24 bis AC-30, EC-10
- [x] T20  Abschnitt ohne graue Fläche, Jahrgang-Hinweis, „Beruf und Unternehmen" in Formular, Karte, Datenschutz + Tests  · files: src/features/profil/profil-formular.tsx, src/features/profil/profil-formular.test.tsx, src/features/profil/profil-karte.tsx, src/features/rechtliches/datenschutz.tsx  · → AC-26, AC-31, AC-32
- [x] T21  Hinweis bei unbekanntem Ort, Abschnitt gekürzt + Tests  · files: src/features/profil/profil-formular.tsx, src/features/profil/profil-formular.test.tsx  · → AC-33, AC-34
- [x] T22  Wohnort als Link ins gefilterte Verzeichnis + Tests  · files: src/features/profil/profil-karte.tsx, src/features/profil/profil-ansicht.test.tsx, src/features/profil/profil-formular.tsx, src/features/mitglieder/mitglied-dialog.tsx  · → AC-35
- [x] T23  Hinweis „nicht auf der Karte“ im eigenen Profil + Tests  · files: src/features/profil/profil-karte.tsx, src/features/profil/profil-ansicht.tsx, src/features/profil/profil-ansicht.test.tsx  · → AC-36
- [x] T24  Ein Satz für kleine Orte; Hinweis auch beim Öffnen mit gespeichertem Ort + Tests  · files: src/lib/staedte.rules.ts, src/features/profil/profil-formular.tsx, src/features/profil/profil-karte.tsx, src/features/mitglieder/mitglieder.rules.ts, zugehörige Tests  · → AC-33, AC-36, PROJ-6 EC-1
- [x] T25  Satz im Profil mit „nächste größere Stadt“ (Formular, eigene Ansicht) + Tests  · files: src/lib/staedte.rules.ts, src/features/profil/profil-formular.tsx, src/features/profil/profil-karte.tsx, zugehörige Tests  · → AC-33, AC-36
