# PROJ-3 Tasks

> Erzeugt von `/tasks` aus `spec.md` + `design.md`. Geordneter, nachvollziehbarer Bauplan (AC → Task → Test).
> `[P]` = parallelisierbar: Die Dateien sind in diesem Level disjunkt zu allen anderen `[P]`-Aufgaben.
> Level laufen nacheinander (jedes ist eine Schranke). Aufgaben innerhalb eines Levels laufen parallel, wo `[P]` steht.
> Owner: `/tasks` erstellt die Datei, `/build` hakt die Kästchen ab.
> Kein Statusfeld: Der Fortschritt steht in den Kästchen, der Feature-Status nur in `features/INDEX.md`.

## Level 1 — Grundlagen

- [x] T1 [P]  Anmeldestatus lesen und gemeinsame Abmelde-Aktion (→ `/?hinweis=abgemeldet`) + Tests  · files: src/lib/supabase/nutzer.ts, src/lib/supabase/nutzer.test.ts, src/lib/supabase/abmelden.ts, src/lib/supabase/abmelden.test.ts  · → AC-2, AC-7, EC-1
- [x] T2 [P]  Seitenmuster: Seitenkopf, LadeZustand, LeerZustand, FehlerZustand mit „Erneut versuchen" + Test  · files: src/components/seitenmuster.tsx, src/components/seitenmuster.test.tsx  · → AC-9
- [x] T3 [P]  Rückmeldung nach Weiterleitungen (`?hinweis=`) und Toaster im Layout + Test  · files: src/components/rueckmeldung.tsx, src/components/rueckmeldung.test.tsx, src/app/layout.tsx  · → AC-7

## Level 2 — Bausteine

- [x] T4 [P]  Hauptnavigation mit aktiver Markierung und aria-current + Test  · files: src/components/haupt-navigation.tsx, src/components/haupt-navigation.test.tsx  · → AC-2, AC-3, AC-10
- [x] T5 [P]  Profilmenü (Anfangsbuchstabe, gekürzte E-Mail, Mein Konto, Abmelden) + Test  · files: src/components/profil-menue.tsx, src/components/profil-menue.test.tsx  · → AC-2, AC-7, EC-2
- [x] T6 [P]  Konto-Seite nutzt die gemeinsame Abmelde-Aktion, Löschen leitet zu `?hinweis=geloescht` + Tests  · files: src/features/konto/konto.actions.ts, src/features/konto/konto.actions.test.ts  · → AC-7

## Level 3 — Mobil

- [x] T7  Mobiles Menü (Button „Menü", Schublade, schließt mit Esc und bei Linkklick) + Test  · files: src/components/mobil-menue.tsx, src/components/mobil-menue.test.tsx  · → AC-5, AC-10

## Level 4 — Header und Seiten

- [x] T8 [P]  Kopfzeilen aus-/eingeloggt und SiteHeader als Server-Komponente; Seitentests mocken den Header  · files: src/components/kopfzeile.tsx, src/components/site-header.tsx, src/components/site-header.test.tsx, src/app/page.test.tsx, src/features/startseite/placeholder-page.test.tsx  · → AC-1, AC-2, AC-4, EC-1
- [x] T9 [P]  Platzhalterseiten Dashboard, Mein Profil, Insights  · files: src/app/dashboard/page.tsx, src/app/profil/page.tsx, src/app/wissen/page.tsx  · → AC-2, AC-6

## Level 5 — Durchlauf

- [ ] T10  Prüfung im Browser: aus-/eingeloggt, Desktop und Handy, nur Tastatur, Abmelden mit Hinweis, Sitzung im zweiten Tab, geschützte Seiten, Footer; Abschluss-Checks; Notizen ans Ende von `design.md`  · files: features/PROJ-3-app-shell-navigation/design.md  · → AC-1 bis AC-10, EC-1 bis EC-3

## Level 6 — Änderung nach Review (2026-11-13)

- [x] T11  Navigation nur Dashboard · Insights; Profilkreis als direkter Link zu Mein Profil statt Profilmenü + Tests  · files: src/components/haupt-navigation.tsx (+test), src/components/profil-link.tsx (+test), src/components/kopfzeile.tsx, src/components/profil-menue.tsx (+test, löschen)  · → AC-2, AC-3
- [x] T12  Konto-Seite wird „Mein Profil" unter /profil, /konto leitet weiter, Standardziel /profil; mobiles Menü mit Link „Mein Profil" + Tests  · files: src/app/profil/page.tsx, src/app/konto/page.tsx, src/features/konto/konto.rules.ts, src/components/mobil-menue.tsx (+test)  · → AC-2, AC-5, AC-7

## Level 7 — Dashboard-Bereich: Bausteine (2026-11-13)

- [x] T13 [P]  Dashboard-Seitenleiste: vier Punkte mit Icon und Beschriftung, aktive Markierung (Übersicht nur exakt), ab md links und sticky, darunter waagerechte Reiter + Test  · files: src/components/dashboard-seitenleiste.tsx, src/components/dashboard-seitenleiste.test.tsx  · → AC-11, AC-13, AC-15
- [x] T14 [P]  Platzhalter-Unterseiten Chats, Gruppenchats, Mitgliederverzeichnis; `/chats` und `/netzwerk` leiten dauerhaft weiter  · files: src/app/dashboard/chats/page.tsx, src/app/dashboard/gruppenchats/page.tsx, src/app/dashboard/mitglieder/page.tsx, src/app/chats/page.tsx, src/app/netzwerk/page.tsx  · → AC-12, EC-5

## Level 8 — Dashboard-Bereich: Rahmen

- [x] T15  Gemeinsames Layout `/dashboard`: Anmeldeprüfung, Header, Seitenleiste + `main#inhalt`, Footer  · files: src/app/dashboard/layout.tsx  · → AC-11, AC-12, AC-14, EC-4
- [x] T16  Prüfung im Browser und Abschluss-Checks (mit PROJ-5 zusammen)  · files: —  · → AC-11 bis AC-15, EC-4, EC-5

## Parallelization

- **Level sind Schranken.** Ein Level startet erst, wenn das vorherige integriert und gegen seine AC-IDs geprüft ist.
- **`[P]` verlangt disjunkte Dateien.** Keine zwei `[P]`-Aufgaben eines Levels teilen sich einen Pfad.
- **Bestehendes aus PROJ-1/PROJ-2:** AC-6 (Proxy), AC-8 (Footer) und AC-10 (Link „Zum Inhalt springen") sind gebaut und werden in T10 im Zusammenspiel geprüft.
- **Keine `[user]`-Aufgaben.**

## Änderung nach User-Testing (2026-12-07): eine Navigation statt zwei

> Wird zusammen mit PROJ-5 T18–T21 und PROJ-9 T24–T28 gebaut. Gemeinsame Reihenfolge der Stufen: **A** (alle `[P]` der drei Features) → **B** (PROJ-5 T19) → **C** (PROJ-5 T20) → **D** (Prüfung). Die `files:` aller `[P]`-Aufgaben in Stufe A sind auch über die drei Features hinweg disjunkt.

### Stufe A
- [x] T17 [P]  Kopfzeile eingeloggt nur Logo + Profilkreis (alle Breiten); Aktiv-Regel in den Profilkreis ziehen; HauptNavigation und MobilMenue samt Tests löschen; Header-Test anpassen  · files: src/components/kopfzeile.tsx, src/components/profil-link.tsx, src/components/haupt-navigation.tsx (+test, löschen), src/components/mobil-menue.tsx (+test, löschen), src/components/site-header.test.tsx  · → AC-2, AC-5, AC-17, AC-18
- [x] T18 [P]  Seitenleiste: Übersicht · Mitglieder · Chats · Gruppenchats · Beiträge mit Icons, Markierung auch auf Unterseiten (z. B. ein Beitrag) + Test  · files: src/components/dashboard-seitenleiste.tsx, src/components/dashboard-seitenleiste.test.tsx  · → AC-11, AC-13, AC-14, AC-15, AC-16

### Stufe D
- [ ] T19  Browser-Prüfung (mit PROJ-5 T21, PROJ-9 T28): Desktop, 360 px, nur Tastatur; eine Navigation, Profilkreis auf „Mein Profil" markiert, Seiten außerhalb ohne Leiste, alte Adressen  · files: —  · → AC-2, AC-11 bis AC-18, EC-4, EC-5
