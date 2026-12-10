# PROJ-2 — Tech Design

> Technisches Design (das WIE) für Benutzerkonto & Login. Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste folgt in `tasks.md`.
>
> Neu geschrieben am 2026-11-13 nach `/refine PROJ-2`: Registrierung mit E-Mail und Passwort, Bestätigung der Adresse per Link, Anmeldung mit E-Mail und Passwort, „Passwort vergessen" per Mail-Link. Die frühere Fassung (Anmeldung per E-Mail-Link ohne Passwort) steht in der Git-Historie.

## Komponentenstruktur

```
/registrieren                                                                  → AC-1, AC-3, AC-10, AC-11, AC-12, AC-15, AC-16, AC-19, EC-4, EC-7
+-- SiteHeader / SiteFooter (aus PROJ-1)
+-- Display-Überschrift „registrieren"
+-- Registrierungs-Formular
|   +-- E-Mail (Label, Beispiel „z. B. lea.mueller@web.de", Prüfung beim Tippen, autocomplete „email")
|   +-- Passwort (verdeckt, Button „Passwort anzeigen", Hinweis „mindestens 8 Zeichen", Prüfung beim Tippen, autocomplete „new-password")
|   +-- Checkbox „Ich akzeptiere die Nutzungsbedingungen" (Link /nutzungsbedingungen) + Hinweis auf die Datenschutzerklärung (Link /datenschutz)
|   +-- Bot-Schutz (Cloudflare Turnstile)
|   +-- Button „Registrieren" (gesperrt, solange gesendet wird)
+-- Zustände: Eingabe · Wird gesendet · Erfolg „Schau in dein Postfach" (mit „Mail nicht bekommen? Erneut senden") · Fehler · Zu viele Versuche
+-- Link „Schon dabei? Anmelden"

/anmelden                                                                      → AC-5, AC-6, AC-8, AC-10, AC-11, AC-12, AC-17, AC-19
+-- Display-Überschrift „anmelden"
+-- Anmelde-Formular
|   +-- E-Mail (autocomplete „username email")
|   +-- Passwort (verdeckt, „Passwort anzeigen", autocomplete „current-password")
|   +-- Bot-Schutz (Turnstile)
|   +-- Button „Anmelden"
+-- Link „Passwort vergessen?" → /passwort-vergessen
+-- Zustände: Eingabe · Wird gesendet · Fehler „E-Mail oder Passwort stimmt nicht" · Adresse noch nicht bestätigt (Hinweis + Button „Bestätigungslink erneut senden") · Zu viele Versuche
+-- Link „Noch kein Konto? Registrieren"

/passwort-vergessen                                                            → AC-8, AC-10, AC-11, AC-18
+-- E-Mail + Turnstile + Button „Link senden"
+-- Zustände: Eingabe · Wird gesendet · Erfolg (immer gleich: „Wenn es ein Konto zu dieser Adresse gibt, haben wir dir einen Link geschickt") · Zu viele Versuche

/auth/bestaetigen?token_hash=…&type=email   (Ziel des Bestätigungslinks)       → AC-2, AC-4, EC-1, EC-2
+-- Seite mit Button „E-Mail bestätigen" → erst der Klick (POST) bestätigt und meldet an
+-- Fehlerzustand „Link abgelaufen oder schon benutzt" + Formular „Neuen Bestätigungslink anfordern" (E-Mail + Turnstile)

/auth/passwort-neu?token_hash=…&type=recovery   (Ziel des Passwort-Links)      → AC-4, AC-16, AC-18, AC-19
+-- Formular „Neues Passwort" (verdeckt, „Passwort anzeigen", mind. 8 Zeichen, autocomplete „new-password") + Button „Passwort speichern"
+-- Erst das Absenden (POST) prüft den Link und setzt das Passwort
+-- Fehlerzustand „Link abgelaufen oder schon benutzt" + Link „Neuen Link anfordern" → /passwort-vergessen

/konto   (nur eingeloggt)                                                      → AC-5, AC-13, AC-14
+-- Abschnitt „Meine Daten herunterladen" (Button)
+-- Abschnitt „Konto löschen": Button → Bestätigungsdialog (zweite Bestätigung nötig)
+-- Button „Abmelden"

/nutzungsbedingungen   (Platzhalterseite wie Impressum, Text folgt)            → AC-15
```

Alle Seiten folgen dem Seitenmuster aus `docs/app-shell.md` und dem Look aus `docs/design-system.md` (Display-Überschrift, Pillen-Felder 48 px mit Label darüber, roter Primär-Button, Fehlermeldung rot unter dem Feld, Erfolg als schwarze Meldung).

**Ziel nach Anmeldung oder Bestätigung:** der Pfad aus `?weiter=` (nur interne Pfade), sonst `/konto`, bis es das Dashboard (PROJ-5) gibt. Dann wird das Standardziel `/dashboard`.

**Eingeloggte Besucher** auf `/anmelden`, `/registrieren` oder `/passwort-vergessen` werden zu diesem Standardziel weitergeleitet (App-Shell: „Eingeloggt: Anmelden/Registrieren entfallen").

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/features/konto/konto.schema.ts` | Prüfregeln: E-Mail (gültig, höchstens 254 Zeichen, getrimmt, kleingeschrieben), Passwort (8 bis 72 Zeichen), Registrierung (E-Mail, Passwort, Pflicht-Haken, Bot-Token), Anmeldung (E-Mail, Passwort, Bot-Token), Passwort vergessen (E-Mail, Bot-Token), neues Passwort (Passwort, Token-Hash), Rückkehr-Pfad. Alle Fehlermeldungen auf Deutsch | nur Zod |
| `src/features/konto/konto.rules.ts` | Reine Regeln: Rückkehr-Pfad prüfen (nur interne Pfade mit `/`, nicht `//`), Throttle-Werte, Zuordnung von Supabase-Fehlern zu unseren Meldungen (alles außer „nicht bestätigt" und „zu viele" → „E-Mail oder Passwort stimmt nicht"), Standardtexte, Hash der E-Mail für die Zähler | `konto.schema.ts` |
| `src/features/konto/konto.actions.ts` | Server Actions: registrieren, anmelden, Bestätigungslink erneut senden, Passwort vergessen, Adresse bestätigen, neues Passwort setzen, abmelden, Konto löschen. Jede prüft die Eingabe serverseitig, dann das Throttle, dann ruft sie Supabase Auth auf und gibt einen Zustand ans Formular zurück | `konto.rules`, `konto.schema`, `konto.data`, `src/lib/rate-limit.ts`, `src/lib/supabase/server.ts` |
| `src/features/konto/konto.data.ts` | Nur Server: aktuellen Nutzer lesen, Datenexport zusammenstellen, Konto samt Daten löschen (privilegierter Schlüssel, nur hier) | `server-only`, Supabase-Server-Client |
| `src/features/konto/registrierungs-formular.tsx`, `anmelde-formular.tsx`, `passwort-vergessen-formular.tsx`, `neues-passwort-formular.tsx` | Client-Formulare: React Hook Form + Zod für die Prüfung beim Tippen; abgeschickt wird über die Server Action als Formular-`action` (POST, funktioniert auch ohne JavaScript) | shadcn `form`, `input`, `checkbox`, `button`, `alert`, `passwort-feld.tsx`, `turnstile-feld.tsx`, `konto.actions` |
| `src/features/konto/passwort-feld.tsx` | Passwort-Eingabe mit Button „Passwort anzeigen"/„Passwort verbergen" (beschriftet, `aria-pressed`) | shadcn `input`, `button` |
| `src/features/konto/turnstile-feld.tsx` | Bot-Schutz-Widget, legt das Token als verstecktes Formularfeld ab | Paket `@marsidev/react-turnstile` |
| `src/features/konto/bestaetigen-seite.tsx` | Button „E-Mail bestätigen", Fehlerzustand mit Formular für einen neuen Link | shadcn `button`, `alert`, `konto.actions` |
| `src/features/konto/konto-einstellungen.tsx` | Konto-Seite: Download, Löschen mit Dialog, Abmelden | shadcn `alert-dialog`, `button` |
| `src/lib/rate-limit.ts` | Nur Server: `zaehle(schluessel, grenze, zeitfenster)` und `ist_gesperrt(schluessel, grenze)`. Ruft die Datenbank-Funktion für die Zähler mit dem privilegierten Schlüssel auf; Ergebnis: erlaubt ja/nein und Sekunden bis zum Ablauf | `server-only`, Supabase-Server-Client (privilegiert) |
| `src/lib/supabase/session.ts` | Erneuert die Sitzung bei jeder Anfrage, liefert den Anmeldestatus | `@supabase/ssr` |
| `src/proxy.ts` | Schutz auf Anfrage-Ebene: geschützte Pfade leiten Ausgeloggte zu `/anmelden?weiter=…`; Eingeloggte auf den Auth-Seiten zum Standardziel | `src/lib/supabase/session.ts` |
| `src/app/{registrieren,anmelden,passwort-vergessen,auth/bestaetigen,auth/passwort-neu,konto,nutzungsbedingungen}/page.tsx` | Seiten; ersetzen die Platzhalter von `/anmelden` und `/registrieren` aus PROJ-1 | `src/features/konto/`, Header, Footer |
| `src/app/konto/export/route.ts` | Datei-Download der eigenen Daten (nur eingeloggt) | `konto.data.ts` |
| `supabase/migrations/<Zeitstempel>_profiles.sql` | Tabelle `profiles`, Zugriffsregeln, Anlege-Trigger | — |
| `supabase/migrations/<Zeitstempel>_anmelde_zaehler.sql` | Tabelle `anmelde_zaehler` und die Zähl-Funktion (siehe Data Model), Rechte nur für den privilegierten Schlüssel | — |

**Geschützte Bereiche** (Proxy leitet zum Login): `/konto`, `/dashboard`, `/profil`, `/netzwerk`, `/chats`, `/jobs`, `/wissen`. Spätere Features tragen ihre Pfade in dieselbe Liste ein.

## Footprint

- **Code und Tests:** `src/features/konto/`, `src/lib/rate-limit.ts`, `src/lib/supabase/session.ts`, `src/proxy.ts`, 7 Seiten und 1 Route unter `src/app/`; Tests (Vitest) neben den Modulen
- **Migrationen, Tabellen, Zugriffsregeln:** `profiles` (RLS an), Trigger beim Anlegen eines Nutzers; `anmelde_zaehler` (RLS an, keine Regeln für Nutzer) mit Zähl-Funktion
- **Umgebungsvariablen (nur Namen):**
  - vorhanden: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - neu: `SUPABASE_SERVICE_ROLE_KEY` (nur Server), `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_SITE_URL`
  - alle neuen als Platzhalter in `.env.local.example`
- **Pakete:** `@marsidev/react-turnstile`
- **Anbindung:**
  - Routen `/registrieren`, `/anmelden`, `/passwort-vergessen`, `/auth/bestaetigen`, `/auth/passwort-neu`, `/konto`, `/konto/export`, `/nutzungsbedingungen`
  - `src/proxy.ts` für alle Anfragen
  - externe Dienste: Supabase Auth (E-Mail + Passwort), Cloudflare Turnstile

## Data Model

**Konto** (Supabase Auth, nicht unsere Tabelle): E-Mail, Passwort nur als Hash, Zeitpunkt der Bestätigung, letzte Anmeldung. Verwaltet und gespeichert von Supabase Auth in der EU-Region des Projekts. Wir lesen davon nur die ID, die E-Mail und ob sie bestätigt ist.

**`profiles`** — eine Zeile pro Person, hängt 1:1 am Konto.

```
Jedes Profil hat:
- ID (eindeutig, identisch mit der Konto-ID von Supabase Auth; Pflicht)
- Erstellt am (Zeitstempel, automatisch)
- Geändert am (Zeitstempel, automatisch)
- Nutzungsbedingungen akzeptiert am (Zeitstempel; beim Registrieren über die Website gesetzt; leer, wenn ohne das Formular angelegt, z. B. im Supabase-Dashboard)
- Weitere Felder (Name, Studiengang, Abschlussjahr usw.) ergänzt PROJ-4

Gehört zu: genau einem Konto. Wird das Konto gelöscht, verschwindet das Profil sofort mit.
```

**Wann entsteht das Profil?** Beim Registrieren legt Supabase das Konto sofort an, unbestätigt. Der Trigger legt das Profil im selben Moment an, mit dem Zeitpunkt der Zustimmung, der beim Registrieren als Metadatum mitgeschickt wird. So existiert der Grundeintrag nach der Bestätigung garantiert (AC-2).

**Zugriff:**
- **Lesen:** nur die eigene Zeile. Die Freigabe einzelner Felder für andere Mitglieder baut PROJ-4/PROJ-6 über eine eigene, begrenzte Ansicht, nie über die Tabelle selbst.
- **Ändern:** nur die eigene Zeile und nur die Felder, die Mitglieder ändern dürfen, also nicht die ID und nicht den Zeitstempel der Bedingungen.
- **Anlegen:** nur durch den Trigger, nie direkt durch Nutzer.
- **Löschen:** nie direkt, nur durch das Löschen des Kontos.
- Unbestätigte Konten haben keine Sitzung und kommen damit an keine Daten.

**`anmelde_zaehler`** — technische Zähler für den Missbrauchsschutz, ohne Personenbezug im Klartext.

```
Jeder Zähler hat:
- Schlüssel (Text, Pflicht, eindeutig) – Art + Hash, z. B. „anmeldung:<Hash der E-Mail>", „links:<Hash der E-Mail>", „ip:<Hash der IP>"
- Anzahl (ganze Zahl ≥ 1, Pflicht)
- Läuft ab am (Zeitstempel, Pflicht) – Beginn des Zeitfensters + 15 Minuten bzw. 1 Stunde
```

**Zähl-Funktion** (in der Datenbank, eine einzige Anweisung):
- Ist der Zähler abgelaufen oder fehlt er, beginnt er mit 1 und einem neuen Ablaufzeitpunkt.
- Sonst erhöht sie die Anzahl um 1.
- Zurück kommen die neue Anzahl und der Ablaufzeitpunkt.
- Bei jedem Aufruf löscht sie außerdem bis zu 100 abgelaufene Zähler. Damit braucht es keinen eigenen Aufräum-Job.
- Eine zweite, lesende Funktion liefert nur den Stand, ohne zu zählen. Damit prüft die Anmeldung vorab, ob die Adresse schon gesperrt ist.

**Zugriff:**
- RLS ist an, und es gibt keine einzige Regel für Besucher oder Mitglieder. Über die öffentliche Schnittstelle kann also niemand Zähler lesen, ändern oder löschen.
- Die beiden Funktionen darf nur der privilegierte Schlüssel ausführen, also nur unser Server.

**Aufbewahrung:**
- **Profil:** bis zur Löschung des Kontos.
- **Unbestätigte Konten:** werden nicht automatisch gelöscht (offener Punkt unten).
- **Anmelde-Zähler (`anmelde_zaehler`):** enthalten nur einen Hash der E-Mail bzw. der IP-Adresse und werden nach Ablauf ihres Zeitfensters (15 Minuten bzw. 1 Stunde) gelöscht.

## Behaviors & Access

```
Operationen (alle als Server Action, alle per POST):
- Registrieren — jeder Besucher. Eingabe: E-Mail, Passwort (8–72 Zeichen), Haken Nutzungsbedingungen, Bot-Token.
  Legt bei neuer Adresse ein unbestätigtes Konto an und verschickt den Bestätigungslink.
  Bei schon vorhandener Adresse: kein zweites Konto, keine Fehlermeldung (EC-7).
  Antwort immer: „Schau in dein Postfach – wir haben dir einen Bestätigungslink geschickt."
- Anmelden — jeder Besucher. Eingabe: E-Mail, Passwort, Bot-Token.
  Erfolg: Sitzung gestartet, Weiterleitung zum Ziel.
  Falsches Passwort ODER unbekannte Adresse: immer „E-Mail oder Passwort stimmt nicht."
  Adresse noch nicht bestätigt (Passwort war richtig): Hinweis + „Bestätigungslink erneut senden" (AC-17).
- Bestätigungslink erneut senden — jeder Besucher. Eingabe: E-Mail, Bot-Token. Antwort immer gleich.
- Passwort vergessen — jeder Besucher. Eingabe: E-Mail, Bot-Token. Antwort immer gleich.
- Adresse bestätigen — jeder mit gültigem Link, erst per Klick auf den Button. Danach: Sitzung gestartet.
- Neues Passwort setzen — jeder mit gültigem Passwort-Link. Eingabe: neues Passwort (8–72), Token.
  Prüft den Link, setzt das Passwort, beendet alle anderen Sitzungen dieses Kontos, startet die eigene.
  Danach gilt nur noch das neue Passwort.
- Abmelden — nur eingeloggt.
- Daten herunterladen — nur eingeloggt; liefert die eigenen Daten als JSON-Datei.
- Konto löschen — nur eingeloggt; erst nach Bestätigung im Dialog; löscht Konto und alle Daten sofort, meldet ab.

Abgelehnt bei:
- ungültiger Eingabe (Meldung am Feld, Eingaben bleiben erhalten – das Passwortfeld wird geleert)
- zu vielen Versuchen (siehe Missbrauchsschutz) mit „Zu viele Versuche. Versuch es in 15 Minuten erneut."
- fehlendem oder falschem Bot-Token
- nicht eingeloggt bei allen geschützten Aktionen
- Zugriff auf Daten anderer Personen (auch direkt über die Datenbank-Schnittstelle)
```

### Missbrauchsschutz (AC-8 bis AC-12)

**Was Supabase selbst begrenzt:**
- Die Passwort-Anmeldung und die Link-Prüfung pro IP-Adresse. Diese Grenze ist fest und nicht änderbar.
- Mails (Bestätigung, Passwort vergessen) mit einstellbaren Grenzen und 60 Sekunden Mindestabstand pro Adresse.

**Was das nicht abdeckt:**
- Verteilte Angriffe auf ein einzelnes Konto über viele IPs.
- „Credential Stuffing", also ein häufiges Passwort gegen viele Konten.
- Unsere Zahlen aus der Spec.

Deshalb gibt es zusätzlich eigene Zähler in der Tabelle `anmelde_zaehler`, geprüft in der Server Action **vor** dem Aufruf von Supabase Auth:

| Zähler | Schlüssel | Grenze | Zählt | AC |
| --- | --- | --- | --- | --- |
| Fehlversuche Anmeldung | Hash der E-Mail | 5 in 15 Minuten, danach gesperrt bis zum Ablauf | nur fehlgeschlagene Anmeldungen | AC-8 |
| Link-Anfragen | Hash der E-Mail | 5 in 15 Minuten | Registrieren, Bestätigung erneut senden, Passwort vergessen | AC-8 |
| Anfragen pro IP | Hash der IP-Adresse | 20 pro Stunde | jede Anfrage an Registrieren, Anmelden, erneut senden, Passwort vergessen | AC-9 |

- **Bot-Schutz:** Turnstile auf Registrieren, Anmelden, Passwort vergessen und erneut senden. Supabase prüft das Token selbst (AC-11).
- **Keine Hinweise auf Konten (AC-10):**
  - Gleiche Meldung für falsches Passwort und unbekannte Adresse.
  - Gleiche Bestätigung bei Registrieren und Passwort vergessen, egal ob die Adresse bekannt ist.
  - Die Antwortzeit bleibt vergleichbar, weil jede Anfrage Supabase aufruft. Die Antwort wartet nicht auf den Mailversand.
  - Einzige Ausnahme ist „Adresse noch nicht bestätigt". Das sieht nur, wer das richtige Passwort kennt.
- **Passwort-Regel (AC-16):**
  - Mindestens 8 Zeichen, geprüft im Formular, in der Server Action und zusätzlich in Supabase (Mindestlänge 8).
  - Höchstens 72 Zeichen. Mehr verarbeitet das Hash-Verfahren nicht.
  - Keine Pflicht-Zeichenklassen.
- **Geleakte Passwörter:**
  - Die Prüfung gegen bekannte, geleakte Passwörter (HaveIBeenPwned) gibt es bei Supabase nur im kostenpflichtigen Pro-Tarif.
  - Vorschlag: vorerst aus. Einschalten, sobald ihr den Pro-Tarif habt. Das ist eure Entscheidung, siehe Settings.
- **POST (AC-12):** Alle Formulare senden über die Server Action, auch ohne JavaScript. E-Mail und Passwort stehen nie in der URL. In der URL stehen nur `token_hash` und `type` aus den Mail-Links.
- **Zwei-Faktor-Anmeldung:** nicht vorgesehen (Out of Scope). Optional später, Supabase bietet sie kostenlos an.

## Dependencies

- `@marsidev/react-turnstile` — Bot-Schutz-Widget im Formular

## Settings the user makes

| Setting | Where | When | Value | Why | → AC |
| --- | --- | --- | --- | --- | --- |
| Turnstile-Widget anlegen | Cloudflare → Turnstile → Add widget; Site Key in `.env.local` als `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | now | Hostname `localhost` (später die Live-Adresse), Modus „Managed" | Bot-Schutz für alle Formulare | AC-11 |
| CAPTCHA in Supabase einschalten | Supabase (Dev-Projekt) → Authentication → Attack Protection → Enable CAPTCHA protection | now | Anbieter Turnstile, Secret Key aus Cloudflare | Supabase prüft das Token auf dem Server | AC-11 |
| E-Mail-Bestätigung an, Mindestlänge Passwort | Supabase → Authentication → Sign In / Providers → Email | now | „Confirm email" an, „Minimum password length" 8, „Secure email change" an | Konto erst nach Klick auf den Link aktiv; Regel zusätzlich serverseitig | AC-1, AC-16, AC-17 |
| Mail-Vorlage „Confirm signup" | Supabase → Authentication → Email Templates → Confirm signup | now | Link auf `{{ .SiteURL }}/auth/bestaetigen?token_hash={{ .TokenHash }}&type=email`, Betreff und Text auf Deutsch | Bestätigung erst per Button, damit Mail-Scanner den Link nicht verbrauchen | AC-1, AC-2, AC-4 |
| Mail-Vorlage „Reset Password" | Supabase → Authentication → Email Templates → Reset Password | now | Link auf `{{ .SiteURL }}/auth/passwort-neu?token_hash={{ .TokenHash }}&type=recovery`, Text auf Deutsch | Passwort wird erst beim Absenden des Formulars geprüft und gesetzt | AC-18, AC-4 |
| Adressen für Weiterleitung | Supabase → Authentication → URL Configuration | now | Site URL `http://localhost:3000`, Redirect-URL `http://localhost:3000/**` | Links zeigen auf die richtige Seite | AC-2, AC-18 |
| Service-Schlüssel eintragen | Supabase → Project Settings → API → `service_role`; in `.env.local` als `SUPABASE_SERVICE_ROLE_KEY` | now | nur Server, nie mit `NEXT_PUBLIC_` | Konto löschen und Daten exportieren | AC-13, AC-14 |
| Supabase-Mailgrenzen prüfen | Supabase → Authentication → Rate Limits | now (Live: go-live) | Standardwerte lassen; „Rate limit for sending emails" muss mindestens 5 je 15 Min erlauben; im Live-Projekt mit eigenem SMTP 200 je Stunde, weil die Grenze für das ganze Projekt gilt (Start-Ansturm) | Unsere Zähler greifen vor Supabase | AC-8 |
| Anmeldegrenze je IP senken | Supabase (Dev-Projekt, beim Livegang auch Live-Projekt) → Authentication → Rate Limits → „Rate limit for sign ups and sign ins" | now (Live: go-live) | 150 Anfragen je 5 Minuten je IP (bis 2026-12-07: 10) | Bremst Raten auf dem direkten Weg zu Supabase. Achtung: Anmeldungen über die App kommen alle von der Server-IP und teilen sich diese Grenze (QA BUG-14) – deshalb hoch genug für einen Start-Ansturm | AC-21 |
| Grenze für Token-Verifikationen anheben | Supabase (Dev-Projekt, beim Livegang auch Live-Projekt) → Authentication → Rate Limits → „Rate limit for token verifications“ | now (Live: go-live) | 150 je 5 Minuten je IP (Standard 30) | Bestätigungslinks und Passwort-Resets laufen als Server Action von der Server-IP; mit 30 scheitert nach einem Start-Mailing schon der 31. Klick (QA BUG-16, Klasse von BUG-14) | AC-1, AC-12 |
| Geleakte Passwörter ablehnen (optional) | Supabase → Authentication → Attack Protection → Prevent use of leaked passwords | now, nur mit Pro-Tarif | an | Zusätzlicher Schutz vor bekannten Passwörtern; kostenpflichtig – eure Entscheidung | AC-16 |
| Eigener E-Mail-Versand (SMTP) | Supabase → Authentication → SMTP Settings | go-live | EU-Anbieter, Absender mit eigener Domain | Der eingebaute Versand ist für Tests gedacht, stark begrenzt und liefert nur an Mitglieder des Supabase-Teams. Testersatz: der eingebaute Versand an eure eigenen Adressen | AC-1, AC-18 |
| Live-Adressen eintragen | Supabase (Prod-Projekt) → Authentication → URL Configuration; Turnstile-Hostname ergänzen | go-live | Site URL und Redirect-URL auf die Produktionsadresse | Links zeigen nicht mehr auf `localhost` | AC-2, AC-18 |

Alle `now`-Werte gehören zum Dev-Projekt. Das Prod-Projekt bekommt dieselben Einstellungen bei `/deploy`. Es gibt kein lokales Supabase (`supabase/config.toml` fehlt, Strategie „two-projects"), deshalb sind alle Einstellungen Handgriffe im Dashboard.

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| ~~Anmeldung per E-Mail-Link ohne Passwort~~ – ersetzt am 2026-11-13 | So im alten PRD festgelegt | Passwort-Anmeldung | – | 2026-11-04 |
| E-Mail + Passwort über Supabase Auth, „Confirm email" an | Spec 2026-11-13; Supabase speichert Passwörter nur als Hash und begrenzt seine Endpunkte selbst | Eigene Passwort-Verwaltung | Passwörter können erraten werden, deshalb Missbrauchsschutz mit eigenen Zählern | 2026-11-13 |
| Anmelde- und Registrierungs-Logik in Server Actions mit `@supabase/ssr` | Laut Supabase-Pack der sichere Weg: POST per Design, Passwort nie in der URL, Sitzung als Cookie | Formular im Browser direkt gegen Supabase | Seiten sind Server-gerendert, Formulare brauchen eine Client-Komponente für die Prüfung beim Tippen | 2026-11-13 |
| Bestätigung und Passwort-Reset über `token_hash`-Links auf eigene Seiten, wirksam erst per POST | Mail-Programme und Virenscanner rufen Links vorab ab und würden einmalige Links verbrauchen | Direkte Bestätigung beim Aufruf | Ein Klick mehr | 2026-11-13 |
| Eigene Zähler in einer Supabase-Tabelle: Fehlversuche pro E-Mail, Link-Anfragen pro E-Mail, Anfragen pro IP | Supabase begrenzt nur pro IP und kennt unsere Zahlen nicht; eine Tabelle in der vorhandenen Datenbank braucht keinen weiteren Dienst, keinen weiteren Auftragsverarbeitungsvertrag und keinen Eintrag mehr in der Datenschutzerklärung | Upstash Redis (bisheriger Plan, Projekt-Standard im Pack) | Ein paar Datenbankaufrufe pro Anmeldung; bei der erwarteten Nutzerzahl unproblematisch | 2026-11-13 |
| Fehlversuche zählen nur gescheiterte Anmeldungen | Wer sich richtig anmeldet, soll nicht durch frühere Tippfehler gesperrt werden | Jede Anmeldung zählen | Ein Zähler mehr | 2026-11-13 |
| E-Mail wird für die Zähler gehasht | Datensparsamkeit: Im Zähler steht nie die Klartext-Adresse | Klartext | — | 2026-11-04 |
| Eine Sammelmeldung für alle Anmeldefehler außer „nicht bestätigt" und „zu viele" | AC-10; verrät nicht, ob es ein Konto gibt | Genaue Fehlertexte | Wer sich vertippt, erfährt nicht, ob E-Mail oder Passwort falsch war | 2026-11-13 |
| Passwort 8–72 Zeichen, keine Pflicht-Zeichenklassen | Spec AC-16; 72 ist die Grenze des Hash-Verfahrens bcrypt | Komplexitätsregeln | — | 2026-11-13 |
| Prüfung gegen geleakte Passwörter vorerst aus | Nur im kostenpflichtigen Pro-Tarif von Supabase | Sofort Pro-Tarif | Ein bekanntes, geleaktes Passwort mit 8+ Zeichen wird akzeptiert; die Zähler und das CAPTCHA bremsen Raten trotzdem | 2026-11-13 |
| Nach „Neues Passwort setzen" werden alle anderen Sitzungen beendet | Wer sein Passwort zurücksetzt, will meist einen fremden Zugriff beenden | Sitzungen laufen weiter | Auf anderen Geräten muss man sich neu anmelden | 2026-11-13 |
| Turnstile statt hCaptcha | Datenschutzfreundlich, kostenlos, meist ohne Rätsel; Supabase unterstützt es | hCaptcha, reCAPTCHA | Cloudflare als zusätzlicher Dienst, in der Datenschutzerklärung zu nennen | 2026-11-04 |
| Passwortfeld mit „anzeigen" als eigene Komposition aus shadcn `input` + `button` | shadcn hat kein Passwortfeld; Regel „nichts nachbauen" bleibt gewahrt | Fremdbibliothek | — | 2026-11-13 |
| Zugriffsschutz doppelt: Proxy auf Anfrage-Ebene und RLS in der Datenbank | Zwei unabhängige Prüfungen (AC-6, AC-7) | Nur Prüfung in der Seite | Etwas mehr Code | 2026-11-04 |
| Rückkehr nach Login über `?weiter=<Pfad>`, nur interne Pfade | Verhindert Weiterleitung auf fremde Seiten | Beliebige Adressen | — | 2026-11-04 |
| Standardziel nach Login vorerst `/konto`, später `/dashboard` | Das Dashboard (PROJ-5) gibt es noch nicht | Startseite | PROJ-5 stellt das Ziel um | 2026-11-13 |
| Konto-Löschung sofort statt innerhalb von 30 Tagen | Strenger als gefordert, ein einziger Löschvorgang | Wartefrist | Kein Rückgängig | 2026-11-04 |
| Privilegierter Schlüssel nur im Server-Modul für Löschen und Export | Minimaler Einsatz, nie im Browser | Datenbank-Funktion | Schlüssel muss in der Server-Umgebung geschützt werden | 2026-11-04 |
| Zustimmung zu den Bedingungen als Zeitstempel, beim Registrieren als Metadatum an Supabase, vom Trigger ins Profil übernommen | Nachweis ohne weitere Daten; das Profil existiert ab dem ersten Moment | Haken nur im Formular | — | 2026-11-13 |
| **EC-1 (zwei schnelle Link-Anfragen):** Supabase hält pro Konto nur den neuesten Link gültig und verlangt 60 Sekunden Abstand; die Zähler zählen jede Anfrage | Nur der neueste Link gilt | — | Wer innerhalb von 60 Sekunden erneut anfordert, sieht dieselbe Bestätigung, aber es kommt keine zweite Mail | 2026-11-13 |
| **EC-4 (Doppelklick auf Registrieren):** Button während des Sendens gesperrt; die E-Mail ist in Supabase Auth eindeutig, ein zweites Konto ist unmöglich | Nur ein Konto, nur eine Mail | — | — | 2026-11-13 |
| **EC-7 (Registrieren mit vorhandener Adresse):** Supabase legt bei „Confirm email" kein zweites Konto an und meldet keinen Fehler; wir zeigen dieselbe Bestätigung | Keine Hinweise auf Konten | Fehlermeldung „Adresse vergeben" | Wer sein Konto vergessen hat, bekommt keinen Hinweis; der Weg ist „Passwort vergessen" | 2026-11-13 |
| **Profil-Anlage ist wiederholungssicher:** Profil-ID = Konto-ID | Doppelte Auslösung erzeugt keine zweite Zeile | Prüfung im Code | — | 2026-11-04 |
| **Ablauf der Sitzung (EC-6):** Der Proxy erneuert die Sitzung bei jeder Anfrage; abgelaufen → `/anmelden?weiter=…` | Nutzer landet nach dem Login wieder dort, wo er war | — | Formulare anderer Features bewahren ihre Eingaben selbst | 2026-11-04 |
| **Gleichzeitige Versuche:** Die Zähl-Funktion erhöht in einer einzigen Anweisung; zwei Anfragen in derselben Millisekunde werden beide gezählt | Kein Versuch geht am Zähler vorbei | Zählen im Programmcode | — | 2026-11-13 |
| Auch die IP-Adresse wird für den Zähler gehasht | Datensparsamkeit wie bei der E-Mail | IP im Klartext | — | 2026-11-13 |
| Datenexport enthält heute E-Mail und Profil; jedes spätere Feature ergänzt seine Daten | Ein Ort, an dem alle Daten einer Person zusammenlaufen | Export später | Jedes neue Feature muss daran denken | 2026-11-04 |

## Open Questions

- [ ] Nachrichten und Beiträge gelöschter Konten (EC-5): Entscheidung fällt in PROJ-7 bis PROJ-9, bis dahin gibt es keine solchen Daten.
- [ ] Text der Nutzungsbedingungen und der Datenschutzerklärung (rechtlich zu klären). Turnstile (Cloudflare) und Supabase müssen in der Datenschutzerklärung stehen; mit beiden braucht es einen Auftragsverarbeitungsvertrag.
- [ ] Unbestätigte Konten, deren Link nie geklickt wurde: nach einer Frist (z. B. 7 Tage) automatisch löschen? Vorschlag für später; bis dahin bleiben sie liegen und enthalten nur E-Mail und Passwort-Hash.
- [x] Das Dev-Projekt in Supabase (EU, Frankfurt) und seine Schlüssel in `.env.local` müssen vor dem Bauen stehen. → steht, geprüft am 2026-11-13
- [ ] Konten mit leerem Zustimmungs-Zeitpunkt (am Formular vorbei angelegt): Sollen sie beim ersten Login die Nutzungsbedingungen bestätigen müssen? Vorschlag: ja, mit PROJ-4 (Profil anlegen).

## Umsetzungsnotizen (`/build`, 2026-11-13)

- **Gebaut ohne parallele Sub-Agenten.** Alle Aufgaben liefen nacheinander im Hauptkontext. Die Level 4 und 5 sind in einem Commit zusammengefasst.
- **Zusätzliche Dateien, die nicht in `tasks.md` stehen:**
  - `src/lib/supabase/admin.ts`: privilegierter Client, gemeinsam für Zähler und Löschen
  - `formular-teile.tsx`, `konto-rahmen.tsx`, `bestaetigung-erneut-senden.tsx`: gemeinsame Teile der Formulare
  - Kleiner `ResizeObserver`-Ersatz in `src/test/setup.ts`, damit die Radix-Checkbox im Test lädt
- **`supabase init`:** `config.toml` spiegelt die Dashboard-Werte (Bestätigung an, Passwort mindestens 8 Zeichen, `localhost:3000`). Das gehostete Projekt liest die Datei nicht, `supabase config push` wird bewusst nicht benutzt.
- **Zustimmung zu den Nutzungsbedingungen:** Das Formular schickt `terms_accepted: true` als Metadatum. Der Trigger verweigert Konten ohne dieses Kennzeichen und setzt die Uhrzeit selbst. Der Zeitpunkt kommt also nie vom Browser.
- **Formulare** prüfen beim Tippen und senden über `startTransition` an die Server Action. `method="post"` bleibt gesetzt, damit ohne JavaScript nie GET entsteht. Ohne JavaScript funktionieren die Formulare nicht, weil das CAPTCHA JavaScript braucht.
- **Rückkehr-Ziel nach dem Bestätigen:** `/konto?willkommen=1`. Nach neuem Passwort: `/konto?passwort=neu`.
- **Automatisch geprüft (T22, Teil 1):**
  - Beide Migrationen sind im Dev-Projekt eingespielt (`supabase migration list --remote`).
  - `/konto` und `/konto/export` leiten Ausgeloggte zu `/anmelden?weiter=…` weiter.
  - Alle Seiten antworten mit 200 und scrollen bei 375 px nicht seitlich.
  - Das Turnstile-Widget lädt mit dem echten Site Key.
- **Nicht automatisch geprüft (T22, Teil 2, Durchlauf durch das Team):** Registrieren mit echter Mail, Bestätigen, Anmelden, Abmelden, Passwort vergessen, neues Passwort, Sperre nach 5 Fehlversuchen, Löschen und Export. Der Grund: Das CAPTCHA verlangt einen Klick von einem Menschen, und der Testversand von Supabase liefert nur an Team-Adressen.
- **RLS live gegengeprüft:** noch nicht. `supabase db dump` braucht Docker, das hier nicht installiert ist. Die Zugriffsregeln stehen in den Migrationen; `/qa` prüft sie mit dem öffentlichen Schlüssel gegen.
- **Konten aus dem Dashboard (2026-11-13):** Der erste Trigger hat jedes Konto ohne Zustimmungs-Kennzeichen abgelehnt, also auch Test-Nutzer aus dem Supabase-Dashboard. Ein erster Versuch, solche Konten am Status „bestätigt“ zu erkennen (`20261113170000_…`), hat nicht funktioniert: Supabase legt auch Dashboard-Konten zuerst unbestätigt an. Seit `20261113171000_profiles_zustimmung_vermerken.sql` lehnt der Trigger nichts mehr ab. Er hält nur fest, ob und wann zugestimmt wurde. **Die Pflicht zur Zustimmung (AC-15) setzen das Formular und die Server Action durch.** Ein leerer Zeitstempel heißt „bei der Registrierung nicht zugestimmt“. Das betrifft Dashboard-Konten oder eine Registrierung direkt über die Supabase-Schnittstelle am Formular vorbei, die das CAPTCHA trotzdem verlangt.
- **Fehlermeldungen nachgeschärft beim Durchlauf:**
  - `email_address_invalid` → „Bitte gib eine gültige E-Mail-Adresse ein …“
  - `over_email_send_rate_limit` → eigene Meldung „in einer Stunde“
  - Schutzprüfung gegen einen geheimen Schlüssel in `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - Prüfung der Projekt-Adresse (ohne Pfad)
  - Ablehnungs-Codes von Supabase stehen im Server-Protokoll
- **Konto-Seite → „Mein Profil“ (2026-11-13, durch PROJ-3):** Die Seite liegt jetzt unter `/profil`, `/konto` leitet dorthin weiter. `STANDARD_ZIEL` ist `/profil`. Abmelden kommt aus `src/lib/supabase/abmelden.ts`.

## Änderung 2026-12-07: „Konto löschen" als Textlink (AC-20)
In `KontoEinstellungen` bleibt nur die graue Kachel „Abmelden" (volle Breite). Darunter ein kleiner Textbutton „Konto löschen" (Link-Stil, gedämpfte Farbe) mit dem Satz „Löscht dein Konto und alle Daten sofort." Er öffnet dieselbe Rückfrage wie bisher; die rote Kachel entfällt.

## Änderung 2026-12-07: direkter Supabase-Login als angenommenes Restrisiko (AC-21, QA BUG-1)
Die Sperre je Konto (AC-8) zählt nur Versuche über die App. Wer mit dem öffentlichen Schlüssel direkt `/auth/v1/token` aufruft, umgeht sie. Eine Durchsetzung dort ginge nur mit dem Password Verification Hook von Supabase, der laut Supabase-Doku erst ab dem Team-Tarif verfügbar ist; der kostenlose Custom-Access-Token-Hook greift erst nach einem erfolgreichen Passwort und zählt Fehlversuche nicht. Das Team nimmt das Restrisiko an (2026-12-07). Auf dem direkten Weg bleiben: Turnstile bei jedem Versuch (in Supabase erzwungen) und Supabases Grenze je IP, 150 je 5 Minuten (Einstellung oben; 10 war zu niedrig, weil die App vom Server aus anfragt und sich alle Nutzer die Server-IP teilen – QA BUG-14). Kein Code-Änderung.

| Decision | Rationale | Alternative considered | Trade-off | Date |
|----------|-----------|------------------------|-----------|------|
| Kein Schutz je Konto auf dem direkten Supabase-Weg, dafür Turnstile + IP-Grenze | Hook nur im Team-Tarif; Kosten stehen in keinem Verhältnis | Supabase Team-Tarif mit Password Verification Hook | Verteiltes Raten mit gelösten Captchas bleibt theoretisch möglich | 2026-12-07 |
