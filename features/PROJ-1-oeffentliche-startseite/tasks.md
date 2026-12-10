# PROJ-1 Tasks

> Erzeugt von `/tasks` aus `spec.md` + `design.md`. Geordneter, nachvollziehbarer Bauplan (AC → Task → Test).
> `[P]` = parallelisierbar: Die Dateien sind in diesem Level disjunkt zu allen anderen `[P]`-Aufgaben.
> Level laufen nacheinander (jedes ist eine Schranke). Aufgaben innerhalb eines Levels laufen parallel, wo `[P]` steht.
> Owner: `/tasks` erstellt die Datei, `/build` hakt die Kästchen ab.
> Kein Statusfeld: Der Fortschritt steht in den Kästchen, der Feature-Status nur in `features/INDEX.md`.
>
> Neu erstellt am 2026-11-11 für den Umbau auf Corporate Design Vorschlag D. Die vorherige Aufgabenliste (alter Aufbau, vollständig gebaut) steht in der Git-Historie.

## Level 1 — Grundlagen

- [x] T1 [P]  Tokens und Schriften nach `docs/design-system.md` (nur hell, `color-scheme: light`), Oswald + Plus Jakarta Sans über `next/font`, ThemeProvider und `next-themes` entfernen, Toaster fest hell  · files: src/app/globals.css, src/app/layout.tsx, src/components/theme-provider.tsx (löschen), src/components/ui/sonner.tsx, package.json  · → AC-9, AC-11, AC-19
- [x] T2 [P]  shadcn-Varianten: Button (rot, `contrast` schwarz, hellgrau, Umriss, Link; Pille 44 px, Großbuchstaben), Badge (`demo`, `mmk`, `mpg`, `neu`) und Pfeil-Punkt + Test  · files: src/components/ui/button.tsx, src/components/ui/badge.tsx, src/components/pfeil-punkt.tsx, src/components/pfeil-punkt.test.tsx  · → AC-7, AC-9, AC-12
- [x] T3 [P]  Inhaltsdatei neu: Hero, Zahlen, Was dich erwartet, So geht's, Jobs, Alumni-Story, FAQ, Dabei sein; Demo-Blöcke mit `demo: true`  · files: src/features/startseite/startseite.content.ts  · → AC-1, AC-2, AC-4, AC-12, AC-13, AC-14, AC-15, AC-16, AC-17
- [x] T4 [P]  Bausteine Kachel (grau/rot/schwarz/weiß), Stern, Bild-Platzhalter (Alt-Text, festes Seitenverhältnis, dekorativ-Option) + Test  · files: src/features/startseite/kachel.tsx, src/features/startseite/stern.tsx, src/features/startseite/bild-platzhalter.tsx, src/features/startseite/bild-platzhalter.test.tsx  · → AC-11, AC-18, EC-3

## Level 2 — Abschnitte

- [x] T5 [P]  SiteHeader (Bildmarke, Anmelden, Registrieren) und SiteFooter (FAQ, Kontakt, Impressum, Datenschutz) im neuen Look + Tests  · files: src/components/site-header.tsx, src/components/site-header.test.tsx, src/components/site-footer.tsx, src/components/site-footer.test.tsx  · → AC-5, AC-6, AC-7, AC-9
- [x] T6 [P]  Hero: Meta-Zeile, Display-h1, Erklärtext, Buttons, S/W-Bild mit schwebender Chat- und Job-Karte (aria-hidden, Demo) + Test  · files: src/features/startseite/hero.tsx, src/features/startseite/hero.test.tsx  · → AC-1, AC-7, AC-12, AC-18, EC-5
- [x] T7 [P]  Zahlen-Reihe und „Was dich erwartet" (4 nummerierte Kacheln) + Tests  · files: src/features/startseite/zahlen.tsx, src/features/startseite/zahlen.test.tsx, src/features/startseite/was-dich-erwartet.tsx, src/features/startseite/was-dich-erwartet.test.tsx  · → AC-2, AC-12, AC-13
- [x] T8 [P]  „So geht's" (geordnete Liste, 3 Schritte) und Jobs-Vorschau (Links → /registrieren) + Tests  · files: src/features/startseite/so-gehts.tsx, src/features/startseite/so-gehts.test.tsx, src/features/startseite/jobs-vorschau.tsx, src/features/startseite/jobs-vorschau.test.tsx  · → AC-12, AC-14, AC-15
- [x] T9 [P]  Alumni-Story (figure/blockquote) und „Dabei sein" (rote + schwarze Kachel) + Tests  · files: src/features/startseite/alumni-story.tsx, src/features/startseite/alumni-story.test.tsx, src/features/startseite/dabei-sein.tsx, src/features/startseite/dabei-sein.test.tsx  · → AC-12, AC-16, AC-17
- [x] T10 [P]  FAQ-Accordion und Platzhalterseite im neuen Look + Tests  · files: src/features/startseite/faq.tsx, src/features/startseite/faq.test.tsx, src/features/startseite/placeholder-page.tsx, src/features/startseite/placeholder-page.test.tsx  · → AC-4, AC-7, EC-1

## Level 3 — Zusammenbau

- [x] T11  Startseite in der Reihenfolge aus `design.md` zusammensetzen; `nutzen` und `studiengaenge` samt Tests löschen  · files: src/app/page.tsx, src/features/startseite/nutzen.tsx, src/features/startseite/nutzen.test.tsx, src/features/startseite/studiengaenge.tsx, src/features/startseite/studiengaenge.test.tsx  · → AC-1, AC-2, AC-4, AC-5, AC-6, AC-7, AC-13, AC-14, AC-15, AC-16, AC-17, AC-18

## Level 4 — Absicherung

- [x] T12  Seitentest (eine h1, h2 je Abschnitt, Landmarks, Alt-Texte, jede Demo-Stelle gekennzeichnet, alle Links mit Ziel) und Prüfung im Browser: 360 px ohne seitliches Scrollen, über 1920 px zentriert, nur Tastatur, System im Dunkelmodus  · files: src/app/page.test.tsx  · → AC-8, AC-9, AC-11, AC-12, AC-19, EC-2, EC-3, EC-5

## Level 5 — Anpassung nach Review (2026-11-11)

> Nachgetragen nach dem zweiten `/refine`: öffentliche Seite ohne Einblicke. Alles läuft nacheinander, weil T13–T15 die Inhaltsdatei teilen.

- [x] T13  Header: neutraler Logo-Platzhalter „Logo" statt Bildmarke + Test  · files: src/components/site-header.tsx, src/components/site-header.test.tsx  · → AC-5
- [x] T14  Inhalte und Hero: „digital.connect", Meta „Digitale Medien", ohne Umschauen-Button und ohne Chat-/Job-Karten + Test  · files: src/features/startseite/startseite.content.ts, src/features/startseite/hero.tsx, src/features/startseite/hero.test.tsx  · → AC-1, AC-18, AC-20
- [x] T15  Studiengang-Kacheln mit Eckdaten und Quelle statt Zahlen + Test  · files: src/features/startseite/zahlen.tsx, src/features/startseite/zahlen.test.tsx  · → AC-13, AC-20
- [x] T16  „So geht's": großer Pfeil nach rechts als Link zur Registrierung + Test  · files: src/features/startseite/so-gehts.tsx, src/features/startseite/so-gehts.test.tsx  · → AC-14
- [x] T17  Jobs-Vorschau und Alumni-Story entfernen, Startseite neu zusammensetzen, Seitentest anpassen  · files: src/app/page.tsx, src/app/page.test.tsx, src/features/startseite/jobs-vorschau.tsx (+test, löschen), src/features/startseite/alumni-story.tsx (+test, löschen)  · → AC-15, AC-16, AC-20

## Level 6 — Kürzen und Anmeldeweg (2026-11-13)

- [x] T18  Studiengang-Kacheln entfernen  · files: src/app/page.tsx, src/features/startseite/zahlen.tsx (+test, löschen)  · → AC-13
- [x] T19  Inhalte: Was dich erwartet nur Titel, So geht's mit Passwort + Bestätigungslink, FAQ (Anmeldung, „Ist die Plattform kostenlos?"), Dabei sein ohne Zusatztexte  · files: src/features/startseite/startseite.content.ts, src/features/startseite/was-dich-erwartet.tsx, src/features/startseite/dabei-sein.tsx  · → AC-2, AC-4, AC-14, AC-17
- [x] T20  Tests nachziehen  · files: src/features/startseite/was-dich-erwartet.test.tsx, src/features/startseite/dabei-sein.test.tsx, src/features/startseite/so-gehts.test.tsx, src/features/startseite/faq.test.tsx, src/app/page.test.tsx  · → AC-2, AC-4, AC-14, AC-17

- [x] T21  „Dabei sein": FAQ-Kachel entfernen, ungenutzten Stern löschen + Test  · files: src/features/startseite/dabei-sein.tsx, src/features/startseite/dabei-sein.test.tsx, src/features/startseite/stern.tsx (löschen)  · → AC-17

## Parallelization

- **Level sind Schranken.** Ein Level startet erst, wenn das vorherige integriert und gegen seine AC-IDs geprüft ist.
- **`[P]` verlangt disjunkte Dateien.** Keine zwei `[P]`-Aufgaben eines Levels teilen sich einen Pfad.
- **Grob statt Kleinschritte,** jede Aufgabe passt in den Kontext eines Subagenten (ein Anliegen, höchstens etwa fünf Dateien).
- **Nicht umgesetzt:** EC-4 (eingeloggtes Mitglied) kommt mit PROJ-2/PROJ-3. AC-3, AC-10, AC-13, AC-15 und AC-16 sind in der Spec gestrichen.
- **Keine `[user]`-Aufgaben:** Die Seite braucht keine Einstellungen in einem Dashboard.
- Während `/build` läuft jede `[P]`-Aufgabe des aktiven Levels in einem eigenen Subagenten mit isoliertem Worktree. Der Hauptagent integriert, prüft gegen die AC-IDs des Levels und hakt die Kästchen ab.
