# PROJ-5 Aufgaben

> Erstellt von `/tasks` aus `spec.md` + `design.md`. Neu gefasst am 2026-11-13 nach dem Wireframe; die erste Fassung (T1–T10) steht unten als abgelöst.
> `[P]` = parallel: Die Dateien der Aufgabe überschneiden sich mit keiner anderen `[P]`-Aufgabe derselben Stufe.
> Stufen laufen nacheinander. Jede Aufgabe nennt die AC-IDs aus `spec.md` (Kette AC → Aufgabe → Test).
> Voraussetzung: PROJ-3 Level 7 und 8 (Dashboard-Layout mit Seitenleiste).

## Stufe 1 — Grundlagen

- [x] T11 [P]  Reine Regeln: `begruessung` („Willkommen zurück, …!"), `kennzahlText` („999+"), `relativeZeit`, `initialen` + Test  · files: src/features/dashboard/dashboard.rules.ts, src/features/dashboard/dashboard.rules.test.ts  · → AC-1, AC-11, EC-2, EC-3
- [x] T12 [P]  Demo-Daten und Datenfunktionen `kennzahlen()`, `neuigkeiten()` mit `demo: true` + Test der Demo-Daten (nur erlaubte Arten, AC-14)  · files: src/features/dashboard/dashboard.demo.ts, src/features/dashboard/dashboard.demo.test.ts, src/features/dashboard/dashboard.data.ts  · → AC-10, AC-11, AC-12, AC-14
- [x] T13 [P]  Rückbau der ersten Fassung: Einstiege, Vorschau, Vorschau-Quellen löschen; Fehlergrenze umbenennen  · files: src/features/dashboard/einstiege.tsx (+test), src/features/dashboard/vorschau.tsx (+test), src/features/dashboard/vorschau-quellen.ts, src/features/dashboard/vorschau-fehlergrenze.tsx (+test) → bereich-fehlergrenze.tsx (+test)  · → AC-7, EC-1

## Stufe 2 — Bausteine

- [x] T14 [P]  Kennzahlen: drei Kacheln mit Icon, Zahl, Beschriftung, Demo-Badge + Test  · files: src/features/dashboard/kennzahlen.tsx, src/features/dashboard/kennzahlen.test.tsx  · → AC-10, AC-12, EC-3
- [x] T15 [P]  Neuigkeiten: Liste (Avatar, Name, Beschreibung, Zeit), Leer-Hinweis, Demo-Badge, keine Links + Test  · files: src/features/dashboard/neuigkeiten.tsx, src/features/dashboard/neuigkeiten.test.tsx  · → AC-11, AC-12, AC-13

## Stufe 3 — Seite und Abschluss

- [x] T16  Übersichtsseite: Seitenkopf, Profil-Hinweis, Kennzahlen und Neuigkeiten mit je Suspense + Fehlergrenze; Seite ohne eigenen Header (kommt aus dem Layout) + Test  · files: src/features/dashboard/dashboard-seite.tsx, src/features/dashboard/dashboard-seite.test.tsx, src/app/dashboard/page.tsx  · → AC-1, AC-6, AC-7, AC-8, EC-1
- [x] T17  Prüfen: `npm run check`, Browser (Desktop, 360 px, Tastatur), Login landet auf der Übersicht  · files: —  · → AC-1, AC-6 bis AC-14

## Erste Fassung (abgelöst am 2026-11-13)

T1–T9 wurden gebaut (Commits 6e3105c, d634013, 822f594). T1, T4 und T5 bleiben gültig (Regeln werden in T11 neu gefasst; Landung auf dem Dashboard und Einblendungen bleiben). T2, T6, T7, T8, T9 werden durch T12–T16 und PROJ-3 T14 ersetzt. T10 entfällt.

## Parallelisierung

- Stufen sind Schranken; `[P]`-Aufgaben einer Stufe teilen keine Dateien.
- Keine `[user]`-Aufgaben.

## Änderung nach User-Testing (2026-12-07): drei Einstiegs-Kacheln

> Gemeinsame Reihenfolge mit PROJ-3 T17–T19 und PROJ-9 T24–T28: **A** → **B** → **C** → **D** (siehe PROJ-3 `tasks.md`).

### Stufe A
- [x] T18 [P]  Zahlzeile je Bereich mit Einzahl/Mehrzahl („1 aktiver Chat", „N Beiträge im Netzwerk"), 999+ bleibt + Test  · files: src/features/dashboard/dashboard.rules.ts, src/features/dashboard/dashboard.rules.test.ts  · → AC-17, EC-3

### Stufe B
- [x] T19  Komponente EinstiegsKacheln: drei ganz klickbare Kacheln (grau/rot/schwarz) mit Icon, Titel, Satz, Platz für die Zahlzeile, Hover und Fokus; ersetzt Kennzahlen + Test  · files: src/features/dashboard/einstiegs-kacheln.tsx, src/features/dashboard/einstiegs-kacheln.test.tsx, src/features/dashboard/kennzahlen.tsx (+test, löschen)  · → AC-17, AC-18

### Stufe C
- [x] T20  Übersicht: Kacheln direkt unter der Begrüßung, Zahlen einzeln nachladen und still abfangen; neuer Untertitel; Vorschau „Neueste Beiträge" mit neuen Links und Texten + Tests  · files: src/features/dashboard/dashboard.data.ts, src/features/dashboard/dashboard-seite.tsx, src/features/dashboard/dashboard-seite.test.tsx, src/features/dashboard/beitrags-vorschau.tsx, src/features/dashboard/beitrags-vorschau.test.tsx  · → AC-1, AC-6, AC-16, AC-17, AC-18

### Stufe D
- [ ] T21  Browser-Prüfung (mit PROJ-3 T19): Kacheln klickbar per Maus und Tastatur, gestapelt auf 360 px, Zahlen erscheinen  · files: —  · → AC-1, AC-16 bis AC-18

## Änderung 2026-12-07
- [x] T22  Chat-Vorschau von der Übersicht entfernen + Tests  · files: src/features/dashboard/dashboard-seite.tsx, src/features/dashboard/dashboard-seite.test.tsx, src/features/dashboard/chat-vorschau.tsx, src/features/dashboard/chat-vorschau.test.tsx  · → AC-19
