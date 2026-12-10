# PROJ-6 Aufgaben

> Erstellt von `/tasks` aus `spec.md` + `design.md`. `[P]` = parallel: keine gemeinsamen Dateien mit anderen `[P]`-Aufgaben derselben Stufe.
> Stufen laufen nacheinander. Jede Aufgabe nennt die AC-IDs aus `spec.md` (Kette AC → Aufgabe → Test).

## Stufe 1 — Grundlagen

- [x] T1 [P]  Städteliste mit Koordinaten, Erkennung und Vorschlägen + Test  · files: src/lib/staedte.rules.ts, src/lib/staedte.rules.test.ts  · → AC-5, AC-12, PROJ-4 AC-20
- [x] T2 [P]  Deutschland-Umriss als SVG-Pfad (Skript + erzeugte Datei)  · files: scripts/deutschland-umriss.mjs, src/features/mitglieder/deutschland-umriss.rules.ts  · → AC-5
- [x] T3 [P]  Filter-Schema und reine Regeln (Projektion, Filtern, Zählen, Kreisgröße, Optionen) + Tests  · files: src/features/mitglieder/mitglieder.schema.ts, src/features/mitglieder/mitglieder.rules.ts, src/features/mitglieder/mitglieder.rules.test.ts  · → AC-2, AC-3, AC-4, AC-5, AC-12, AC-13, EC-2

## Stufe 2 — Bausteine

- [x] T4 [P]  Daten laden aus `profile_fuer_mitglieder` mit signierten Fotos + Test  · files: src/features/mitglieder/mitglieder.data.ts, src/features/mitglieder/mitglieder.data.test.ts  · → AC-1, AC-8, AC-10
- [x] T5 [P]  Liste mit „Weitere anzeigen" und Profil-Dialog mit „Nachricht schreiben" + Tests  · files: src/features/mitglieder/mitglieder-liste.tsx, src/features/mitglieder/mitglied-dialog.tsx, src/features/mitglieder/mitglieder-liste.test.tsx  · → AC-1, AC-6, AC-7, AC-9, EC-3
- [x] T6 [P]  Deutschlandkarte mit Kreisen als Knöpfen + Test  · files: src/features/mitglieder/deutschland-karte.tsx, src/features/mitglieder/deutschland-karte.test.tsx  · → AC-5, AC-13, AC-14, EC-1, EC-2
- [x] T7 [P]  Profilformular: Stadt-Vorschläge und Schalter „Stadt zeigen" mit Karten-Hinweis + Test  · files: src/features/profil/profil-formular.tsx, src/features/profil/profil-formular.test.tsx  · → PROJ-4 AC-20, PROJ-4 AC-21

## Stufe 3 — Zusammenbau

- [x] T8  Verzeichnis mit Filterleiste (Adresse), Liste und Karte verbunden, Fehlergrenze für die Karte; Seite + Test  · files: src/features/mitglieder/mitglieder-verzeichnis.tsx, src/features/mitglieder/mitglieder-verzeichnis.test.tsx, src/app/dashboard/mitglieder/page.tsx  · → AC-2, AC-3, AC-4, AC-13, EC-4
- [x] T9  Prüfen: `npm run check`, Browser (Filter, Kreis anklicken, Profil öffnen, Nachricht schreiben, 360 px, Tastatur)  · files: —  · → AC-1 bis AC-14

## Parallelisierung

- Stufen sind Schranken; `[P]`-Aufgaben einer Stufe teilen keine Dateien.
- Keine `[user]`-Aufgaben, keine Migration.

## Änderung 2026-12-07
- [x] T-K1  Satz unter der Karte nennt unbekannte kleine Orte + Tests
- [x] T-K2  Gründe getrennt zählen, Texte ohne „freigeben“ + Tests  · files: src/features/mitglieder/mitglieder.rules.ts, src/features/mitglieder/mitglieder.rules.test.ts, src/features/mitglieder/deutschland-karte.tsx, src/features/mitglieder/deutschland-karte.test.tsx, src/features/mitglieder/mitglieder-verzeichnis.tsx  · → AC-15, EC-1  · files: src/features/mitglieder/deutschland-karte.tsx, src/features/mitglieder/deutschland-karte.test.tsx, src/features/mitglieder/mitglieder-verzeichnis.test.tsx  · → AC-15
- [x] T-K3  Leere Karte: eine Meldung mit Grund + Tests  · files: src/features/mitglieder/mitglieder.rules.ts, src/features/mitglieder/mitglieder.rules.test.ts, src/features/mitglieder/deutschland-karte.tsx, src/features/mitglieder/deutschland-karte.test.tsx  · → EC-1
