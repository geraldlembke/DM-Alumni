# PROJ-2 Tasks

> Erzeugt von `/tasks` aus `spec.md` + `design.md`. Geordneter, nachvollziehbarer Bauplan (AC → Task → Test).
> `[P]` = parallelisierbar: Die Dateien sind in diesem Level disjunkt zu allen anderen `[P]`-Aufgaben.
> Level laufen nacheinander (jedes ist eine Schranke). Aufgaben innerhalb eines Levels laufen parallel, wo `[P]` steht.
> `[user]` = eine Einstellung, die nur ihr machen könnt: `where:` statt `files:`, nie `[P]`, abgehakt von euch – `/build` übergibt sie nur, `/deploy` veröffentlicht nicht, solange eine offen ist.
> `[user go-live]` = dasselbe, braucht aber die Live-Adresse: Das macht `/deploy` und hakt es erst ab, wenn es nachweislich funktioniert. Blockiert weder `/qa` noch „Approved".
> Owner: `/tasks` erstellt die Datei, `/build` hakt die Kästchen ab – außer `[user]`-Aufgaben, die hakt ihr ab.
> Kein Statusfeld: Der Fortschritt steht in den Kästchen, der Feature-Status nur in `features/INDEX.md`.

## Level 1 — Datenbank und Grundlagen

- [x] T1 [P]  Migration `profiles` (eingespielt ins Dev-Projekt): Tabelle, RLS (nur eigene Zeile lesen/ändern, keine direkten Anlagen/Löschungen), Trigger beim Anlegen eines Kontos inkl. Zeitpunkt der Zustimmung aus den Metadaten  · files: supabase/migrations/<Zeitstempel>_profiles.sql  · → AC-2, AC-7, AC-15
- [x] T2 [P]  Migration `anmelde_zaehler`: Tabelle (RLS an, keine Regeln für Nutzer), Zähl-Funktion (in einer Anweisung, räumt bis zu 100 abgelaufene Zähler auf) und Lese-Funktion, Ausführung nur für den privilegierten Schlüssel  · files: supabase/migrations/<Zeitstempel>_anmelde_zaehler.sql  · → AC-8, AC-9
- [x] T3 [P]  Prüfregeln und Regeln: E-Mail, Passwort 8–72, Registrierung, Anmeldung, Passwort vergessen, neues Passwort, Rückkehr-Pfad, Zuordnung der Supabase-Fehler zu einheitlichen Meldungen, Hash für die Zähler + Tests  · files: src/features/konto/konto.schema.ts, src/features/konto/konto.schema.test.ts, src/features/konto/konto.rules.ts, src/features/konto/konto.rules.test.ts  · → AC-3, AC-6, AC-10, AC-16
- [x] T4 [P]  Sitzung erneuern und Zugriffsschutz: geschützte Pfade → `/anmelden?weiter=…`, Eingeloggte auf Auth-Seiten → `/konto` + Test  · files: src/lib/supabase/session.ts, src/proxy.ts, src/proxy.test.ts  · → AC-5, AC-6, EC-6
- [x] T5 [user]  Supabase-CLI mit dem Testprojekt verknüpfen, damit die Migrationen dort angelegt werden können  · where: Terminal im Projektordner: `npx supabase login`, dann `npx supabase link --project-ref <Projekt-ID aus der Supabase-Adresse>` (fragt nach dem Datenbank-Passwort des Projekts)  · → AC-2, AC-7, AC-8 _(vom Team im Terminal ausgeführt, 2026-11-13)_
- [x] T6 [user]  Mailgrenzen von Supabase prüfen  · where: Supabase (Dev-Projekt) → Authentication → Rate Limits → „Rate limit for sending emails" mindestens 5 je 15 Minuten, sonst Standardwerte lassen  · → AC-8 · Ergebnis 2026-12-07: mit dem eingebauten Mailversand nicht einstellbar, steht auf 2 Mails pro Stunde – Supabase greift also vor unserer Grenze; einstellbar erst mit eigenem Mailversand (T23, go-live), dann dort mindestens 5 je 15 Minuten setzen
- [x] T7 [user]  Turnstile-Widget anlegen, Site Key in `.env.local` als `NEXT_PUBLIC_TURNSTILE_SITE_KEY`  · where: Cloudflare → Turnstile → Add widget (Hostname `localhost`, Modus „Managed")  · → AC-11 _(laut Team erledigt, 2026-11-13)_
- [x] T8 [user]  CAPTCHA in Supabase einschalten  · where: Supabase → Authentication → Attack Protection → Enable CAPTCHA protection, Anbieter Turnstile, Secret Key aus Cloudflare  · → AC-11 _(laut Team erledigt, 2026-11-13)_
- [x] T9 [user]  E-Mail-Bestätigung an, Passwort-Mindestlänge 8, „Secure email change" an  · where: Supabase → Authentication → Sign In / Providers → Email  · → AC-1, AC-16, AC-17 _(laut Team erledigt, 2026-11-13)_
- [x] T10 [user]  Mail-Vorlagen „Confirm signup" (`/auth/bestaetigen?token_hash={{ .TokenHash }}&type=email`) und „Reset Password" (`/auth/passwort-neu?token_hash={{ .TokenHash }}&type=recovery`) auf Deutsch  · where: Supabase → Authentication → Email Templates  · → AC-1, AC-2, AC-4, AC-18 _(laut Team erledigt, 2026-11-13)_
- [x] T11 [user]  Weiterleitungs-Adressen  · where: Supabase → Authentication → URL Configuration → Site URL `http://localhost:3000`, Redirect-URL `http://localhost:3000/**`  · → AC-2, AC-18 _(laut Team erledigt, 2026-11-13)_
- [x] T12 [user]  Service-Schlüssel in `.env.local` als `SUPABASE_SERVICE_ROLE_KEY`, dazu `NEXT_PUBLIC_SITE_URL`  · where: Supabase → Project Settings → API → `service_role`  · → AC-13, AC-14 _(laut Team erledigt, 2026-11-13)_

## Level 2 — Server-Bausteine

- [x] T13 [P]  Zähler-Anbindung: zählen und Sperre lesen über die Datenbank-Funktionen, nur Server + Test  · files: src/lib/rate-limit.ts, src/lib/rate-limit.test.ts  · → AC-8, AC-9
- [x] T14 [P]  Datenexport zusammenstellen und Konto samt Daten löschen (privilegierter Schlüssel, nur Server) + Test  · files: src/features/konto/konto.data.ts, src/features/konto/konto.data.test.ts  · → AC-13, AC-14

## Level 3 — Abläufe

- [x] T15  Server Actions: registrieren, anmelden, Bestätigungslink erneut senden, Passwort vergessen, Adresse bestätigen, neues Passwort setzen (andere Sitzungen beenden), abmelden, Konto löschen – jeweils Eingabeprüfung, Zähler, CAPTCHA-Token, einheitliche Meldungen + Tests  · files: src/features/konto/konto.actions.ts, src/features/konto/konto.actions.test.ts  · → AC-1, AC-2, AC-4, AC-5, AC-8, AC-9, AC-10, AC-11, AC-12, AC-13, AC-17, AC-18, EC-1, EC-4, EC-7

## Level 4 — Gemeinsame Bausteine der Oberfläche

- [x] T16 [P]  Passwortfeld mit „Passwort anzeigen" und Turnstile-Feld + Tests  · files: src/features/konto/passwort-feld.tsx, src/features/konto/passwort-feld.test.tsx, src/features/konto/turnstile-feld.tsx, package.json  · → AC-11, AC-19
- [x] T17 [P]  Konto-Seite (Download, Löschen mit Sicherheitsabfrage, Abmelden) und Export-Route + Test  · files: src/features/konto/konto-einstellungen.tsx, src/features/konto/konto-einstellungen.test.tsx, src/app/konto/page.tsx, src/app/konto/export/route.ts  · → AC-5, AC-13, AC-14

## Level 5 — Seiten

- [x] T18 [P]  Registrieren (ersetzt den Platzhalter) und Nutzungsbedingungen (Platzhalter) + Test  · files: src/features/konto/registrierungs-formular.tsx, src/features/konto/registrierungs-formular.test.tsx, src/app/registrieren/page.tsx, src/app/nutzungsbedingungen/page.tsx  · → AC-1, AC-3, AC-10, AC-12, AC-15, AC-16, EC-3, EC-4
- [x] T19 [P]  Anmelden (ersetzt den Platzhalter) mit „nicht bestätigt" und „zu viele Versuche" + Test  · files: src/features/konto/anmelde-formular.tsx, src/features/konto/anmelde-formular.test.tsx, src/app/anmelden/page.tsx  · → AC-6, AC-8, AC-10, AC-12, AC-17, AC-19, EC-3
- [x] T20 [P]  Passwort vergessen und neues Passwort + Tests  · files: src/features/konto/passwort-vergessen-formular.tsx, src/features/konto/neues-passwort-formular.tsx, src/features/konto/passwort-formulare.test.tsx, src/app/passwort-vergessen/page.tsx, src/app/auth/passwort-neu/page.tsx  · → AC-4, AC-10, AC-12, AC-16, AC-18, EC-3
- [x] T21 [P]  Bestätigungsseite hinter dem Mail-Link (Button, Fehlerzustand mit neuem Link) + Test  · files: src/features/konto/bestaetigen-seite.tsx, src/features/konto/bestaetigen-seite.test.tsx, src/app/auth/bestaetigen/page.tsx  · → AC-2, AC-4, EC-1, EC-2

## Level 6 — Durchlauf und Absicherung

- [x] T22  Durchlauf gegen das Dev-Projekt: registrieren → Mail → bestätigen → anmelden → abmelden → Passwort vergessen → neues Passwort; Sperre nach 5 Fehlversuchen; geschützte Seiten; RLS-Gegenprobe mit fremdem Konto; Notizen ans Ende von `design.md`  · files: features/PROJ-2-benutzerkonto-login/design.md  · → AC-1 bis AC-19, EC-1 bis EC-4, EC-6, EC-7 · 2026-12-07 vom Team im Dev-Projekt mit echter Mail durchgespielt: registrieren, bestätigen, anmelden, Passwort zurücksetzen – alles in Ordnung
  - _Stand 2026-11-13:_ Vom Team im Browser bestätigt: Anmelden, Abmelden, Weiterleitung geschützter Seiten, falsches Passwort, Konto löschen (nach Fix). Automatisch geprüft: CAPTCHA wird erzwungen (`captcha_failed` bei ungültigem Token), RLS mit öffentlichem Schlüssel, Zähler über den Service-Schlüssel. **Offen:** Bestätigungslink und „Passwort vergessen“ mit echter Mail (Mail-Grenze des eingebauten Supabase-Versands erreicht), Sperre nach 5 Fehlversuchen.
- [ ] T23 [user go-live]  Eigener Mailversand  · where: Supabase (Prod-Projekt) → Authentication → SMTP Settings, EU-Anbieter, Absender mit eigener Domain; Testersatz bis dahin: eingebauter Versand an Team-Adressen  · → AC-1, AC-18
- [ ] T24 [user go-live]  Live-Adressen  · where: Supabase (Prod-Projekt) → Authentication → URL Configuration (Site URL und Redirect-URL auf die Produktionsadresse); Cloudflare → Turnstile → Hostname ergänzen  · → AC-2, AC-18

## Parallelization

- **Level sind Schranken.** Ein Level startet erst, wenn das vorherige integriert und gegen seine AC-IDs geprüft ist.
- **`[P]` verlangt disjunkte Dateien.** Keine zwei `[P]`-Aufgaben eines Levels teilen sich einen Pfad.
- **Grob statt Kleinschritte,** jede Aufgabe passt in den Kontext eines Subagenten. T15 ist bewusst groß (eine Datei laut Design) und wird nicht verteilt, sondern Ablauf für Ablauf gebaut.
- **Nicht umgesetzt:** EC-5 (Nachrichten gelöschter Konten) kommt mit PROJ-7 bis PROJ-9.
- **`[user]`-Aufgaben:** T5 und T6 sind offen und werden in Level 1 übergeben. T7–T12 hat das Team als erledigt gemeldet. Ob sie wirken, zeigt T22.
- Während `/build` läuft jede `[P]`-Aufgabe des aktiven Levels in einem eigenen Subagenten mit isoliertem Worktree. Der Hauptagent integriert, prüft gegen die AC-IDs des Levels und hakt die Kästchen ab.

## Änderung 2026-12-07
- [x] T-U1  „Konto löschen" als dezenter Textlink unter „Abmelden" + Test  · files: src/features/konto/konto-einstellungen.tsx, src/features/konto/konto-einstellungen.test.tsx  · → AC-20, AC-13
- [x] T25 [user]  Anmeldegrenze je IP · where: Supabase (Dev-Projekt) → Authentication → Rate Limits → „Rate limit for sign ups and sign ins“ = 150 je 5 Minuten (vorher auf 10 gesetzt – zu niedrig, QA BUG-14) · → AC-21 · auf 150 gesetzt im Dev-Projekt 2026-12-07
- [ ] T26 [user go-live]  Mailgrenze nach eigenem Mailversand · where: Supabase (Live-Projekt) → Authentication → Rate Limits → „Rate limit for sending emails“ mindestens 5 je 15 Minuten (erst nach T23 einstellbar) · → AC-8
- [ ] T27 [user go-live]  Anmeldegrenze im Live-Projekt · where: Supabase (Live-Projekt) → Authentication → Rate Limits → „Rate limit for sign ups and sign ins“ = 150 je 5 Minuten · → AC-21
- [x] T28 [user]  Grenze für Token-Verifikationen · where: Supabase (Dev-Projekt) → Authentication → Rate Limits → „Rate limit for token verifications“ = 150 je 5 Minuten · → AC-1, AC-12 (QA BUG-16) · auf 150 gesetzt im Dev-Projekt 2026-12-07
- [ ] T29 [user go-live]  Dasselbe im Live-Projekt · where: Supabase (Live-Projekt) → Authentication → Rate Limits → „Rate limit for token verifications“ = 150 je 5 Minuten · → AC-1, AC-12
