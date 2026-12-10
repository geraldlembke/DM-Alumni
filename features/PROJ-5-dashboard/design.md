# PROJ-5 — Tech Design

> Technisches Design (das WIE) für die Dashboard-Übersicht. Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste in `tasks.md`.
>
> Neu gefasst am 2026-11-13 nach dem Wireframe. Die Übersicht ist die Seite `/dashboard` im Dashboard-Bereich aus PROJ-3 (Seitenleiste, gemeinsames Layout). Einstiegs-Karten und Vorschauen der ersten Fassung entfallen.

## Komponentenstruktur

```
/dashboard   (Layout aus PROJ-3: Header, Seitenleiste, Footer)
+-- Seitenkopf                                                                   → AC-1, EC-2
|     h1: „Willkommen zurück, Lea!" bzw. „Willkommen zurück!"
|     Text: „Schön, dass du da bist. Hier findest du deine Chats, Gruppen und Kontakte."
+-- Profil-Hinweis (nur bei unvollständigem Profil, wie bisher)                  → AC-6
+-- Kennzahlen  (h2 „Deine Zahlen", nur für Screenreader)                        → AC-10, AC-12, EC-3
|     Badge „Demo" solange Demo-Daten
|     3 Kacheln nebeneinander (mobil untereinander), je Icon, große Zahl, Beschriftung:
|     Aktive Chats (rot zart) · Gruppenchats (hellgrau) · Mitglieder im Netzwerk (grau)
+-- Neuigkeiten aus dem Netzwerk  (h2, weiße Kachel, volle Breite)               → AC-11, AC-12, AC-13, AC-14
      Badge „Demo" solange Demo-Daten
      Liste mit bis zu 5 Einträgen: Avatar (Initialen bzw. Gruppen-Icon), Name fett,
      Beschreibung, Zeitpunkt („vor 2 Stunden") – keine Links (AC-12)
      leer (nur mit echten Daten möglich): LeerZustand „Noch ist es ruhig im Netzwerk.
      Finde Leute aus deinem Jahrgang." → /dashboard/mitglieder
Kennzahlen und Neuigkeiten laden je für sich (eigene Suspense- und Fehlergrenze) → AC-7, EC-1
```

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/features/dashboard/dashboard.rules.ts` | Rein: `begruessung(vorname)`, `kennzahlText(n)` („999+" ab 1000), `relativeZeit(zeitpunkt, jetzt)` („gerade eben", „vor 5 Minuten", „vor 2 Stunden", „gestern", „vor 3 Tagen", ab 7 Tagen Datum „4. Nov."), `initialen(name)` | keine |
| `src/features/dashboard/dashboard.demo.ts` | Rein: Demo-Kennzahlen (12 · 5 · 248) und 5 Demo-Neuigkeiten (erfundene Namen, Zeitpunkte als Abstand zu „jetzt") | keine |
| `src/features/dashboard/dashboard.data.ts` | Nur Server: `profilUebersicht()` (wie bisher), `kennzahlen()` → `{ werte, demo: true }`, `neuigkeiten()` → `{ eintraege, demo: true }`. Heute aus der Demo-Datei; PROJ-4/6/7/9 tauschen die Quelle | `server-only`, `dashboard.demo` |
| `src/features/dashboard/bereich-fehlergrenze.tsx` | Client: Fehlergrenze je Abschnitt mit „Erneut versuchen" (umbenannt aus `vorschau-fehlergrenze.tsx`) | `seitenmuster` |
| `src/features/dashboard/kennzahlen.tsx` | Die drei Kennzahl-Kacheln + Demo-Badge (Töne: Rot zart, Hellgrau, Weiß mit Rahmen – Grau als Fläche hätte zu wenig Kontrast für die kleine Beschriftung) | `kachel`, `badge`, `lucide-react`, `dashboard.rules` |
| `src/features/dashboard/neuigkeiten.tsx` | Die Liste bzw. LeerZustand + Demo-Badge | `avatar`, `badge`, `seitenmuster`, `dashboard.rules` |
| `src/features/dashboard/dashboard-seite.tsx` | Setzt Seitenkopf, Profil-Hinweis, Kennzahlen und Neuigkeiten mit je Suspense + Fehlergrenze zusammen | die obigen |
| `src/app/dashboard/page.tsx` | lädt `profilUebersicht()`, rendert `DashboardSeite` (Header, Footer und Anmeldeprüfung kommen aus dem Layout von PROJ-3) | `src/features/dashboard/` |
| entfällt | `einstiege.tsx`, `vorschau.tsx`, `vorschau-quellen.ts` samt Tests | — |

## Footprint

- **Code und Tests:** `src/features/dashboard/` (8 Module mit Tests), `src/app/dashboard/page.tsx`
- **Migrationen, Tabellen, Zugriffsregeln:** none (Demo-Daten; echte Quellen kommen mit PROJ-4/6/7/9)
- **Umgebungsvariablen:** none
- **Pakete:** none (shadcn `avatar`, `badge`, `lucide-react` sind installiert)
- **Anbindung:** Route `/dashboard`, Ziel nach dem Login (besteht)

## Data Model

Keine eigenen Daten. Die Demo-Daten liegen im Code und sind erfunden. Echte Kennzahlen zählen später Chats, Gruppen und Profile über deren Zugriffsregeln. Echte Neuigkeiten entstehen nur aus Dingen, die alle Mitglieder sehen dürfen (AC-14); wie sie gespeichert werden, klärt die nächste Design-Runde mit `/dsgvo PROJ-5`.

## Behaviors & Access

```
- Übersicht ansehen — nur eingeloggt (Proxy + Layout aus PROJ-3)
- keine Schreib-Aktionen; Demo-Einträge sind keine Links
```

## Design-Umsetzung

- Kennzahl-Kacheln im Stil der Wireframe-Karten, aber mit unserer Palette: Icon im Kreis links, Zahl in Oswald groß, Beschriftung klein darunter. Töne: Rot zart, Hellgrau, Grau (kein Violett, kein Grün).
- „Demo"-Badge (bestehende Variante `demo`) oben rechts am Abschnitt, damit niemand Beispielzahlen für echt hält.
- Neuigkeiten: Zeilen mit Trennlinie, Avatar 40 px, Zeit klein und grau.

## Dependencies

Keine neuen Pakete.

## Settings the user makes

none

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Dashboard als eigenes Feature-Modul `src/features/dashboard/` | Pack-Konvention | — | — | 2026-11-13 |
| Demo-Daten in eigener reiner Datei, Datenfunktionen liefern `demo: true` mit | Die Seite zeigt die Kennzeichnung aus den Daten selbst; wer die Quelle tauscht, entfernt die Kennzeichnung automatisch (AC-12) | Demo-Badge fest in der Oberfläche | — | 2026-11-13 |
| Kennzahlen und Neuigkeiten mit je eigener Suspense- und Fehlergrenze | AC-7, EC-1 | Ein gemeinsamer Ladezustand | — | 2026-11-13 |
| Zeitpunkte relativ, Rechnung als reine Regel mit „jetzt" als Eingabe | Testbar ohne Uhr; Wireframe zeigt „vor 2 Stunden" | Datum/Uhrzeit absolut | — | 2026-11-13 |
| Avatar mit Initialen statt Profilfotos | Profilfotos gibt es erst mit PROJ-4 (Einwilligung offen) | Platzhalter-Fotos | Weniger lebendig als im Wireframe | 2026-11-13 |
| ~~Einstiegs-Karten und Vorschauen mit Leer-Hinweisen~~ – ersetzt durch Kennzahlen und Neuigkeiten nach Wireframe | Spec neu gefasst (AC-2 bis AC-5 → AC-10 bis AC-14) | — | Gebauter Code der ersten Fassung wird zurückgebaut | 2026-11-13 |
| `kachel` liegt in `src/components/` | Zwei Aufrufer (Startseite, Dashboard) | — | — | 2026-11-13 |
| Willkommen und Passwort-geändert als `?hinweis=` (Rückmeldung) | Ein Muster für Bestätigungen nach Weiterleitungen | — | — | 2026-11-13 |

## Open Questions

- [ ] Wann gilt ein Profil als „vollständig"? Vorschlag: alle Pflichtfelder aus PROJ-4. Legt PROJ-4 fest.
- [ ] Speicherung echter Neuigkeiten (eigene Tabelle oder aus bestehenden Daten zusammengesetzt) – mit `/dsgvo PROJ-5`, bevor echte Daten angebunden werden.

## Umsetzungsnotizen (/build, 2026-11-13, erste Fassung)

- `MELDUNGEN.passwortGeaendert` ist entfallen; der Text steht nur noch in der Rückmeldung (`?hinweis=passwort`).
- Die Anmeldeprüfung nutzt `angemeldeterNutzer()` aus `src/lib/supabase/nutzer.ts`.

## Änderung nach User-Testing (2026-12-07): drei Einstiegs-Kacheln (AC-1 neu gefasst, AC-10 ersetzt, AC-16 neu gefasst, AC-17, AC-18)

### Komponentenstruktur

```
/dashboard (Übersicht)
+-- Seitenkopf: „Willkommen zurück, Lea!" / „Schön, dass du da bist. Hier findest du Mitglieder, Chats und Beiträge."  → AC-1
+-- EinstiegsKacheln  section „Deine Bereiche" (Überschrift nur für Screenreader)       → AC-17, AC-18
|   +-- Kachel „Mitglieder"  grau     → /dashboard/mitglieder
|   |     Icon Users · „Finde Studis und Alumni aus MMK und MPG." · „128 Mitglieder im Netzwerk"
|   +-- Kachel „Chats"       rot      → /dashboard/chats
|   |     Icon MessageCircle · „Schreib Mitgliedern direkt oder in Gruppen." · „3 aktive Chats"
|   +-- Kachel „Beiträge"    weiß mit Rahmen → /dashboard/beitraege
|         Icon Newspaper · „Lies Alumni-Stories und teil dein Wissen." · „12 Beiträge im Netzwerk"
|   ab sm nebeneinander, darunter gestapelt; jede Kachel ganz ein Link mit Pfeil-Punkt
+-- Profil-Hinweis (nur bei unvollständigem Profil, unverändert)                        → AC-6
+-- „Deine ungelesenen Chats" (unverändert)                                              → AC-15
+-- „Neueste Beiträge" (Texte und Links auf „Beiträge" umgestellt)                       → AC-16
```

- **Aussehen:** grau · rot · weiß mit Rahmen nach dem Kachel-Rhythmus des Design-Guides, keine schwarze Fläche (Team-Entscheidung 2026-12-07). Titel als Kachel-Titel (Plus Jakarta Sans, Großbuchstaben, 24 px), darunter der Satz, unten die Zahl und der Pfeil-Punkt.
- **Zustände:** nach `docs/design-system.md`: beim Hover wird die Fläche eine Stufe dunkler (grau → `--muted-hover`, rot → `--primary-hover`, weiß → `--muted`), beim Fokus der rote Fokusring (2 px, 3 px Abstand). Auf der roten Fläche ist der Pfeil-Punkt hell mit rotem Pfeil, damit er sichtbar bleibt. Die ganze Fläche ist ein einziger Link (keine Links in Links); der zugängliche Name ist der Titel, Satz und Zahl sind Beschreibung.
- **Zahlen (AC-17, AC-18):** Titel, Satz und Link stehen sofort da. Nur die Zahlzeile lädt nachträglich (Suspense, Platzhalter: schmaler grauer Balken). Schlägt eine Zahl fehl, fehlt nur die Zahlzeile dieser Kachel, ohne Fehlermeldung; die Kachel bleibt klickbar.
- **Zahlenformat:** über 999 → „999+" (EC-3, bestehende Regel). Einzahl/Mehrzahl: „1 Mitglied im Netzwerk" / „N Mitglieder im Netzwerk", „1 aktiver Chat" / „N aktive Chats", „1 Beitrag im Netzwerk" / „N Beiträge im Netzwerk"; bei 0 die Mehrzahl („0 aktive Chats").
- **Demo-Kennzeichnung (AC-12):** Alle drei Zahlen sind echt, das „Demo"-Abzeichen entfällt mit den alten Kennzahlen.

### Data Model / Behaviors & Access

Keine neuen Daten. Die drei Zahlen werden mit der Sitzung des Mitglieds gelesen, die bestehenden Zeilenregeln gelten:
- **Mitglieder im Netzwerk:** Anzahl der Einträge in der Mitglieder-Sicht (wie bisher).
- **Aktive Chats:** eigene Einzel- und Gruppenchats mit einer Nachricht in den letzten 30 Tagen (wie bisher).
- **Beiträge im Netzwerk:** Anzahl aller Beiträge; nur zählen, keine Inhalte laden (neu, in PROJ-9s Datenmodul).

Die Gruppenchat-Zahl wird auf dem Dashboard nicht mehr gebraucht.

### Code Structure (Ergänzung)

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/features/dashboard/einstiegs-kacheln.tsx` | Darstellung der drei Kacheln; nimmt für jede Kachel einen Platz für die Zahlzeile entgegen. **Ersetzt** `kennzahlen.tsx` (+ Test) | `components/kachel`, `pfeil-punkt`, `lucide-react`, `dashboard.rules` |
| `src/features/dashboard/dashboard.rules.ts` | ergänzt: Zahlzeile mit Einzahl/Mehrzahl je Bereich; `kennzahlText` (999+) bleibt | — (rein) |
| `src/features/dashboard/dashboard.data.ts` | `kennzahlen()` liefert Mitglieder, aktive Chats, Beiträge; jede Zahl einzeln abgesichert (Fehler → keine Zahl) | `chats.data`, `wissen.data` |
| `src/features/dashboard/dashboard-seite.tsx` | Reihenfolge: Seitenkopf, Kacheln, Profil-Hinweis, Vorschauen; neuer Untertitel | wie bisher |
| `src/features/dashboard/beitrags-vorschau.tsx` | Links auf `/dashboard/beitraege…`, Texte ohne „Insights" | wie bisher |

### Footprint (Änderung)

Code: 4 Dateien geändert, 1 Komponente ersetzt (+ Test). Migrationen, Tabellen, Policies: keine. Umgebungsvariablen: keine. Pakete: keine. Attach points: Übersicht `/dashboard`; liest eine neue Zählfunktion aus PROJ-9.

### Technical Decisions (Ergänzung)

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Kachel und Link sofort, nur die Zahl nachladen | AC-18: der Einstieg darf nie auf eine langsame Zählung warten | Ganze Kachelreihe in einem Suspense mit Skeleton | Zahlen erscheinen einen Moment später als der Rest | 2026-12-07 |
| Fehler einer Zahl still abfangen statt Fehlergrenze mit „Erneut versuchen" | Die Zahl ist Zusatzinfo; eine Fehlermeldung in einer Einstiegs-Kachel würde vom Klick ablenken | `BereichFehlergrenze` wie bei den Vorschauen | Ein Zählfehler fällt nur durch die fehlende Zeile auf | 2026-12-07 |
| Flächen der Startseiten-Kacheln wiederverwenden | Konsistenz zwischen Startseite und Übersicht (Heuristik 4), kein neues Muster | Neue, neutrale Kachel | Die rote Chat-Kachel ist auffällig; das passt, weil Chats der häufigste Weg sind | 2026-12-07 |
| Kacheln grau · rot · weiß statt grau · rot · schwarz; Kachel-Titel in Plus Jakarta Sans | Team-Entscheidung im Design-Guide: keine schwarzen Flächen; Titel-Schrift laut Guide | Schwarz wie auf der Startseite | Die Beiträge-Kachel hebt sich weniger ab | 2026-12-07 |

## Änderung 2026-12-07: keine Chat-Vorschau mehr (AC-15 gestrichen, AC-19)
`ChatVorschauLaden` und `chat-vorschau.tsx` samt Test entfallen; die Übersicht zeigt Begrüßung, Kacheln, Profil-Hinweis und die Beitrags-Vorschau. Die Chats-Kachel zählt weiter über `chatKennzahlen`.
