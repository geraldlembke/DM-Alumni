# QA-Testergebnisse – PROJ-3 App-Shell & Navigation

**Getestet:** 2026-12-07 (Re-Verifikation; voriger Lauf 2026-12-07 (frühere Läufe desselben Tages))
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI): zwei unabhängige `qa-engineer`-Läufe (Akzeptanz; Sicherheit + Regression), zusammengeführt von der /qa-Session
**Scope:** `re-verification` – `git diff --stat dded431..HEAD` (Usertesting-Runde 2026-12-07), Details im ersten Abschnitt

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
>
> **Rahmen:** Es gibt keine Testkonten, und eingeloggte Browser-Tests scheitern an Turnstile (der Agent wird als Bot erkannt). Alles Eingeloggte ist deshalb über Code und Unit-Tests belegt. Das Laufzeitverhalten eingeloggt ist **NICHT VERIFIZIERT** und eine Aufgabe fürs Team, ebenso der offene Browser-Check T10 (Tastatur, mobil).

## Re-Verifikation 2026-12-07, Bug-Batch vor dem Start (Stand `ba548b2`)

**Umfang:** `git diff --stat 1babffa..HEAD -- src/components src/app next.config.ts src/proxy.ts`. Neu sind `src/app/not-found.tsx`, `error.tsx` und `global-error.tsx`. Geändert ist `src/components/dashboard-seitenleiste.tsx`, dazu kommen drei Testdateien. `next.config.ts` und `src/proxy.ts` sind unverändert. Geprüft wurden die behobenen BUG-1 und BUG-8 mit ihren Klassen, außerdem BUG-3 und BUG-9.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf in drei Schritten: Akzeptanz, Sicherheit, Regression. Die /qa-Session hat die Ergebnisse zusammengeführt und BUG-11 im Framework-Code nachgeprüft. Die Gegenproben liefen nur im Scratchpad.

**Testsuite:** einmal vorab mit `npm test`: 86 Dateien, 525/525 grün. `npm run build`: EXIT 0.

**Browser:** vom Team im Browser bestätigt (2026-12-07, nach den Fixes). Zu bestimmten Breiten hat das Team nichts gesagt.

### Behobene Bugs
- **BUG-1: Closed.**
  - `find src/app -name not-found.tsx -o -name error.tsx` findet jetzt 2 Dateien, vorher 0. Dazu kommt `global-error.tsx`.
  - Per curl liefern `/gibtsnicht`, `/gibts/nicht/tief`, `/dashboardx`, `/impressum/x` und `/%E4%BA%BA` alle 404. Die Seite hat:
    - `lang="de"` und den Titel „Seite nicht gefunden – …“
    - eine Kopfzeile mit Logo `href="/"`, „Anmelden“ und „Registrieren“
    - `main#inhalt` mit „Zur Startseite“
    - den Footer
    - `robots noindex`
  - Die drei `notFound()`-Aufrufe (Beitrag, Beitrag bearbeiten, Chat) landen auf dieser Root-Seite. Es gibt keine doppelte Kopfzeile, aber auch keine Seitenleiste.
  - `global-error.tsx` bringt ein eigenes `<html lang="de"><body>` mit.
- **BUG-8: Closed** (aus Code und Test).
  - `dashboard-seitenleiste.tsx:42-53` zentriert den aktiven Reiter bei jedem Pfadwechsel. Dafür wird nur `scrollLeft` der Liste gesetzt. Die `ul` ist `relative`, also stimmt `offsetLeft`.
  - Der Wisch-Verlauf (`:93-104`) ist `aria-hidden` und `pointer-events-none` und ändert nur die Deckkraft. Ohne Smooth-Scroll gibt es auch kein Problem mit Reduced Motion.
  - Der Test fängt den Bug: Gegen `git show 1babffa:src/components/dashboard-seitenleiste.tsx` schlagen 2 von 7 Tests fehl, auf HEAD sind alle 7 grün.
  - Die Ansicht bei 360 px ist NICHT VERIFIZIERT, weil das Team keine Breite genannt hat.

### Weiter offen bzw. teilweise erledigt
- **BUG-3 (Medium): teilweise erledigt, weiter Deferred.**
  - Erledigt: Fehler landen jetzt auf der deutschen `error.tsx` mit `FehlerZustand`.
  - Noch offen:
    - (a) Es gibt kein `loading.tsx`: `find src/app -name loading.tsx` ergibt 0.
    - (b) Es gibt nur die oberste Fehlergrenze. Ein Fehler im Dashboard zeigt weder Kopfzeile noch Seitenleiste, weil `src/app/dashboard/error.tsx` fehlt.
    - (c) „Erneut versuchen“ lädt nicht neu, siehe BUG-11.
  - Die 10 werfenden Loader sind unverändert.
- **BUG-9 (Low): weiter Deferred.** `dashboard-seitenleiste.tsx:66` hat `overflow-x-auto` ohne Innenabstand oben, der `ring-2 ring-offset-2` wird oben abgeschnitten. Sweep `overflow-x-auto`: 3 Treffer, die Filterzeilen in PROJ-7 und PROJ-9 haben dasselbe Muster.
- **BUG-5, BUG-7: weiter Deferred.** Bei BUG-7 landet ein Absturz jetzt immerhin auf der deutschen `global-error.tsx`.

### Acceptance Criteria
- [x] **AC-1:** Die 404-Seite hat eine Kopfzeile (curl). Die 8 öffentlichen Seiten sind intakt.
  - [ ] BUG-12 (Low): Die Fehlerseite `error.tsx` hat keine Kopfzeile.
- [x] **AC-8:** Der Footer steht auf der 404-Seite (curl) und auf der Fehlerseite (`error.tsx:25`, Test `src/app/error.test.tsx:12`).
- [ ] **AC-9:** weiter fehlerhaft, Medium. Gründe: BUG-3 (kein Ladezustand, keine Grenze im Bereich) und BUG-11 („Erneut versuchen“ ohne Wirkung).
- [x] **AC-10:** `main#inhalt` gibt es auf der 404-Seite, auf der Fehlerseite und auf der globalen Fehlerseite. Der Skip-Link hat jetzt ein Ziel.
  - [ ] BUG-9 und BUG-13 (Low): Der Fokus im mobilen Reiter ist teilweise abgeschnitten oder überdeckt.
- [x] **AC-15:** Reiterleiste mit `nav aria-label`, Scroll ins Bild und Wisch-Verlauf. Test: 7/7.
- [x] **AC-16:** „Beiträge“ ist auf allen vier Unterseiten aktiv und scrollt mobil ins Bild (Test `:28-35`, `:91-101`). Ein nicht gefundener Beitrag landet jetzt auf der deutschen 404-Seite. Eine ungültige ID landet dagegen auf der Fehlerseite, das gehört zu PROJ-9 BUG-6.

### Sicherheit
- [x] **Auth-Bypass:** Ohne Sitzung leiten alle geschützten Routen per 307 zum Login. Die 404-Seite zeigt keine Nutzerdaten.
- [x] **Injection auf der 404-Seite:** `/%3Cscript%3Ealert(1)%3C%2Fscript%3E` liefert 404, `<script>alert(1)` kommt 0-mal im HTML vor. POST auf `/gibtsnicht` liefert 404.
- [x] **Fehlerdetails:** `error.tsx` und `global-error.tsx` zeigen den Fehler nicht an. Test `error.test.tsx:16` prüft, dass „kaputt“ nicht erscheint.
- [!] NICHT VERIFIZIERT: Rate Limiting. Die neuen Seiten haben keinen Endpunkt.

### Regression
- [x] Die Suite ist mit 525/525 grün.
- [x] Die 8 öffentlichen Seiten liefern 200 mit Header, Footer, `#inhalt`, Skip-Link und Logo (curl). Die neue `not-found.tsx` ändert keine Statuscodes bestehender Routen.

### Nicht verifiziert
- Eingeloggte Laufzeit: `notFound()` mit Sitzung, die Fehlerseite im Dashboard sowie BUG-11 und PROJ-9 BUG-6 zur Laufzeit. Grund: Es gibt kein Testkonto.
- Ansicht bei 360 px: ob der Reiter zentriert ist und wie Fokusring und Verlauf wirken.
- `global-error.tsx` zur Laufzeit: Die Datei lässt sich mit curl nicht auslösen.
- Cross-Browser.

### Zusammenfassung (2026-12-07, Bug-Batch)
- **Bugs:**
  - Closed: BUG-1 und BUG-8.
  - Neu: BUG-11 (Medium), BUG-12 und BUG-13 (Low).
  - Offen: 0 Critical, 0 High, 2 Medium (BUG-3, BUG-11), 7 Low.
  - Open: 0, Deferred: 9.
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs.
- **Empfehlung:** BUG-11 ist eine Zeile (`retry` statt `reset`) und lohnt sich vor dem Start, weil die neue Fehlerseite sonst einen wirkungslosen Knopf hat.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-12-07 (frühere Läufe desselben Tages).** Unverändert seit 2026-12-07 (frühere Läufe desselben Tages), in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Re-Verifikation 2026-12-07 (Usertesting-Runde)

**Umfang:** `git diff --stat dded431..HEAD`. Für PROJ-3 sind das diese Produktionsdateien:
- `src/components/kopfzeile.tsx`, `dashboard-seitenleiste.tsx` und `profil-link.tsx`
- `src/components/haupt-navigation.tsx` und `mobil-menue.tsx` sind gelöscht
- `src/components/rueckmeldung.tsx`
- `next.config.ts` (Weiterleitungen)
- die vier Beitragsseiten, verschoben von `src/app/insights/**` nach `src/app/dashboard/beitraege/**`
- `src/features/konto/konto.rules.ts`

Neu bzw. neu gefasst sind AC-16, AC-17, AC-18 und EC-5. Ersetzt wurden AC-5 (Menü-Schublade, jetzt AC-18) und AC-2 (Kopfzeile eingeloggt ohne Hauptnavigation). Keine Migrationen im Diff.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf. Er hat in dieser Reihenfolge geprüft: Akzeptanz, Sicherheit, Regression. Die /qa-Session hat die Ergebnisse zusammengeführt.
- Testsuite einmal vorab: `npm test`, 78 Dateien, 479/479 grün.
- `npm run build`: EXIT 0. Die Routenliste enthält die vier `/dashboard/beitraege*`-Routen und kein `/insights` mehr.

**Eingeloggt und mobil:** Das Team hat die eingeloggten Seiten im Browser geprüft, am Desktop und bei 360 px Breite. **Vom Team im Browser bestätigt (2026-12-07).**

### Acceptance Criteria (neu bzw. vom Diff berührt)

#### AC-2: Kopfzeile eingeloggt
- [x] Nur Logo und Profilkreis, keine Hauptnavigation, kein „Menü“. Beleg: `src/components/kopfzeile.tsx:56-63`, Test `site-header.test.tsx:30-43`.
- [x] Darstellung eingeloggt: vom Team im Browser bestätigt (2026-12-07).

#### AC-3: Aktive Seite markiert
- [x] Die einzigen Navigationen sind die Seitenleiste (`dashboard-seitenleiste.tsx:36,39`, `aria-current` und `bg-accent`) und der Profilkreis (`profil-link.tsx:28,39`).
- [ ] BUG-8 (Medium, Verdacht aus dem Code): Mobil liegt der aktive Reiter unter Umständen außerhalb des Bildes, siehe unten.

#### AC-4 / AC-14: Logo-Ziel
- [x] Ausgeloggt `href="/"` (curl auf 8 öffentlichen Seiten). Eingeloggt `/dashboard` (`kopfzeile.tsx:59`, Test `site-header.test.tsx:34`). „Übersicht“ führt zu `/dashboard` (`dashboard-seitenleiste.tsx:11`).

#### AC-6: Geschützte Bereiche
- [x] Ohne Sitzung leiten alle diese Seiten mit 307 auf `/anmelden?weiter=<pfad>` weiter, die Query bleibt erhalten (`curl -i`):
  - `/dashboard`
  - `/dashboard/beitraege`, `/dashboard/beitraege/neu`, `/dashboard/beitraege/123`, `/dashboard/beitraege/123/bearbeiten`
  - `/dashboard/mitglieder`, `/dashboard/chats`, `/dashboard/gruppenchats`
  - `/profil`, `/chats`, `/netzwerk`, `/konto`
- [x] Zweite Prüfung im Layout (`src/app/dashboard/layout.tsx:11`) und in jeder Beitragsseite (`beitraege/page.tsx:17`, `[id]/page.tsx:13`, `neu/page.tsx:14`, `[id]/bearbeiten/page.tsx:14`).

#### AC-7: Abmelden
- [x] `konto-einstellungen.tsx:33` mit `method="POST"`, `lib/supabase/abmelden.ts:10-11`. Eingeloggt vom Team bestätigt.

#### AC-1, AC-8, AC-10: Kopf, Fußzeile, Skip-Link
- [x] Auf 8 öffentlichen Seiten vorhanden (curl).
- [ ] BUG-1: Die 404-Seite hat weiter keinen Kopf, keine Fußzeile und kein `#inhalt`.

#### AC-9: Lade- und Fehlerzustand
- [x] Die Beitragsseiten nutzen `Seitenkopf` und `LeerZustand` (`neu/page.tsx:18-25`).
- [ ] BUG-3 bleibt offen: 0 `loading.tsx`/`error.tsx`. `dashboard/beitraege/page.tsx:34` ist jetzt ebenfalls betroffen.

#### AC-11 / AC-13: Seitenleiste
- [x] Übersicht, Mitglieder, Chats, Gruppenchats und Beiträge, jeweils mit Icon und Text. Beleg: `dashboard-seitenleiste.tsx:10-16`.
- [x] „Übersicht“ ist nur auf der exakten Adresse aktiv, die anderen Einträge auch auf Unterseiten (`:19-22`). Test: `dashboard-seitenleiste.test.tsx`.

#### AC-12: Gemeinsames Segment-Layout
- [x] `src/app/dashboard/layout.tsx:13-24`. Die Beitragsseiten liegen jetzt darunter.

#### AC-15 / AC-18: Mobil
- [x] Reiterleiste: `dashboard-seitenleiste.tsx:29` (`flex overflow-x-auto` unter md, `md:grid`).
- [x] Header gleich auf allen Breiten: `mobil-menue.tsx` gelöscht, Test `site-header.test.tsx:41` (kein „Menü“-Button).
- [x] 360 px: vom Team im Browser bestätigt (2026-12-07).
- [ ] BUG-8 und BUG-9 sind Verdachtsfälle aus dem Code, siehe unten.

#### AC-16: Beiträge im Dashboard-Bereich
- [x] Alle vier Seiten liegen unter `src/app/dashboard/beitraege/` ohne eigenen `SiteHeader` und ohne eigenes `<main>`. Beleg per grep.
- [x] Test `dashboard-seitenleiste.test.tsx` deckt `/dashboard/beitraege`, `/neu` und `/7/bearbeiten` ab.
- [x] Ein nicht gefundener Beitrag (`notFound()`) landet auf der 404 ohne Shell. Das gehört zu BUG-1.

#### AC-17: Profilkreis als aktuelle Seite
- [x] `profil-link.tsx:23,28,39`: aktiv auf `/profil` und `/profil/*`, mit `aria-current` und `ring-2`. Test `site-header.test.tsx:45-53`.
- [ ] BUG-10 (Low): Aktiv sieht genauso aus wie Hover.

#### EC-2: Lange E-Mail
- [x] Im Kreis stehen höchstens 2 Initialen. Die E-Mail steht nur im `title` (`profil-link.tsx:29`).

#### EC-4: Seiten ohne Seitenleiste
- [x] `DashboardSeitenleiste` steckt nur in `dashboard/layout.tsx:17`. Auf `/profil` führt das Logo zurück.

#### EC-5: Alte Adressen
- [x] `curl -i` ergibt jeweils mit einem einzigen Sprung:
  - `/insights` → 308 `/dashboard/beitraege`
  - `/insights/abc` → 308 `/dashboard/beitraege/abc`
  - entsprechend für `/insights/neu` und `/insights/abc/bearbeiten`
  - `/wissen` und `/wissen/x` → direkt nach `/dashboard/beitraege…`
  - die Query bleibt erhalten
- [x] `/INSIGHTS` → 308. Quelle: `next.config.ts:8-11`.
- [x] Alte Verweise im Code: `grep -rnE '["'\''`(]/(insights|wissen)' src` ergibt nur eine Negativ-Prüfung im Test. Nach `haupt-navigation|mobil-menue|HauptNavigation|MobilMenue` gibt es 0 Treffer.

AC-19, EC-1 und EC-3 sind seit 2026-11-17 unverändert und wurden in diesem Lauf nicht erneut ausgeführt.

### Sicherheit (Diff)
- [x] **Auth-Bypass:** Alle neuen Routen liefern 307. Ebenso abgewiesen wurden:
  - `RSC: 1` und `x-middleware-subrequest` (Proxy-Variante)
  - `/dashboard//beitraege` (308, normalisiert)
  - `/%64ashboard/beitraege` und `/Dashboard/beitraege` (404)
- [x] **Open Redirect und Header-Injection über die Weiterleitungen:** Ausprobiert wurden `/insights/%2F%2Fevil.com`, `/insights/%5Cevil.com`, `/insights//evil.com` und `/insights/%0d%0aSet-Cookie:x=1`. Die Weiterleitung bleibt immer relativ zum eigenen Host, ein `Set-Cookie` entsteht nicht.
- [x] **Eingabe-Injektion:** `/dashboard/beitraege/<script>` landet doppelt kodiert in `weiter`.
- [x] **Secrets im Client-Bundle:** `grep -rlE "service_role|sb_secret_|xkeysib-|TURNSTILE_SECRET|SUPABASE_SERVICE" .next/static` findet nur Präfix-Literale der Schutzprüfung und den öffentlichen Schlüssel.
- [x] **Zugangsdaten in der URL:** Die Shell hat keine Formulare mehr. Abmelden läuft per POST.
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei Nutzern, weil es kein Testkonto gibt.
- [!] NICHT VERIFIZIERT: Rate Limiting. Nicht implementiert, optional.
- [!] NICHT VERIFIZIERT: Brute Force. Gehört zu PROJ-2.
- [!] NICHT VERIFIZIERT: Security-Header. Gehört zu `/deploy`.

### Regression
- [x] Die Suite ist grün, der Build ist grün. Gelöschte Komponenten werden nirgends mehr importiert.
- [x] Kein Feature hat den Status „Deployed“.
- [x] Header, Footer und Skip-Link sind auf 8 öffentlichen Seiten intakt (PROJ-1, PROJ-2).

### Unit-Tests in diesem Lauf
Keine neuen geschrieben. Die neue Logik ist schon abgedeckt:
- `istBereichAktiv` in `dashboard-seitenleiste.test.tsx`
- der Aktiv-Zustand des Profilkreises in `site-header.test.tsx`
- die Weiterleitungsregeln in `konto.rules.test.ts`

### Alte Bugs neu bewertet
- **BUG-2 (mobile Schublade): Closed.** `mobil-menue.tsx` ist gelöscht. Beide Navigationen setzen `aria-current`: `profil-link.tsx:28` und `dashboard-seitenleiste.tsx:36`.
- **BUG-4 (doppeltes `aria-current`): Closed.** `haupt-navigation.tsx` ist gelöscht. Sweep: 2 Treffer, die nie gleichzeitig gelten. Der Profilkreis ist nur auf `/profil*` aktiv, die Seitenleiste erscheint nur unter `/dashboard`.
- **BUG-1, BUG-3, BUG-5, BUG-6, BUG-7: weiter Deferred.** Die Sweeps sind neu gelaufen, Details in den Bugs unten. BUG-5 betrifft auch `/dashboard/beitraege/x.png`. Dort greift erst der Layout-Guard, ausgeliefert wird nur der `<title>`.

### Nicht verifiziert in diesem Lauf
- Autorisierung zwischen zwei Nutzern: zwei Konten nötig.
- Ob sich der Bereichswechsel ohne Neu-Rendern des Layouts anfühlt (AC-12): nur im Browser prüfbar. Der eingeloggte Durchlauf wurde vom Team bestätigt.
- BUG-8 und BUG-9: Verdacht aus dem Code. Das Team hat bei 360 px nichts gemeldet. Gezielt nachsehen: aktiver Reiter „Beiträge“ beim direkten Aufruf, Fokusring der Reiter.
- Cross-Browser (Firefox, Safari).
- Security-Header (`/deploy`) und Rate Limiting (nicht implementiert).

### Zusammenfassung (2026-12-07)
- **Acceptance Criteria im Diff:** AC-2, 3, 4, 6, 7, 11 bis 18 und EC-2, 4, 5 bestanden, Darstellung vom Team bestätigt. Fehlerhaft bleiben, wie vorher, AC-1, 8 und 10 auf der 404-Seite (BUG-1) und AC-9 (BUG-3).
- **Bugs:** 10 insgesamt.
  - 2 Closed (BUG-2, BUG-4).
  - 3 neu: BUG-8 Medium, BUG-9 und BUG-10 Low.
  - Offen bleiben 0 Critical, 0 High, 3 Medium (BUG-1, 3, 8) und 5 Low.
  - Open: 0, Deferred: 8.
- **Sicherheit:** 5 Prüfungen im Diff verifiziert, 4 NICHT VERIFIZIERT (zwei Nutzer, Rate Limiting, Brute Force → PROJ-2, Header → `/deploy`).
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs. Die neuen Funktionen sind im Code, per curl und vom Team im Browser bestätigt.
- **Empfehlung:** Deploy möglich. Vorher BUG-8 kurz auf dem Handy ansehen: `/dashboard/beitraege` direkt öffnen und prüfen, ob „Beiträge“ in der Reiterleiste zu sehen ist. Die Medium-Bugs am besten gesammelt mit `/build PROJ-3 deferred` beheben.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-11-17.** Unverändert seit 2026-11-17, in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Acceptance Criteria

#### AC-1: Kopfzeile ausgeloggt (Logo, Anmelden, Registrieren)
- [x] Geprüft auf 10 öffentlichen Seiten: Logo-Link `href="/"` mit `aria-label`, „Anmelden" und „Registrieren". Beleg: curl auf `/`, `/impressum`, `/kontakt`, `/datenschutz`, `/nutzungsbedingungen`, `/anmelden`, `/registrieren`, `/passwort-vergessen`, `/auth/bestaetigen`, `/auth/passwort-neu`; Code `src/components/kopfzeile.tsx:27-45`.
- [ ] BUG-1: Die 404-Seite hat keine Kopfzeile (siehe unten).

#### AC-2: Kopfzeile eingeloggt (Dashboard, Insights, Profilkreis)
- [x] Code + Test: `src/components/haupt-navigation.tsx:9-12` (genau Dashboard und Insights), `src/components/profil-link.tsx:24-31` (ein Klick auf `/profil`). Tests `haupt-navigation.test.tsx`, `profil-link.test.tsx`, `site-header.test.tsx` (im Suite-Lauf grün).
- [!] NICHT VERIFIZIERT: Laufzeit nur eingeloggt prüfbar.

#### AC-3: Aktive Seite markiert
- [x] Desktop: `aria-current="page"` plus Füllung, `haupt-navigation.tsx:35,40`, `profil-link.tsx:27,38`.
- [ ] BUG-2: In der mobilen Schublade ist „Mein Profil" nicht als aktive Seite markiert (`src/components/mobil-menue.tsx:34-40`).

#### AC-4: Logo führt zur Startseite bzw. zum Dashboard
- [x] Ausgeloggt `href="/"` (curl `/`). Eingeloggt `<Logo href="/dashboard">` in `kopfzeile.tsx:60`, Test `site-header.test.tsx`.
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit.

#### AC-5: Mobiles Menü
- [x] Code + Test: `kopfzeile.tsx:61-69` (`hidden md:block` / `md:hidden`); `mobil-menue.tsx:17-24` beschrifteter Button „Menü" öffnet shadcn-Sheet. Tests in `mobil-menue.test.tsx` „öffnet über einen beschrifteten Menü-Button" und „schließt per Esc-Taste".
- [!] NICHT VERIFIZIERT: Viewport unter md, Fokusfalle und Tastatur im echten Browser (offener Team-Check T10).

#### AC-6: Geschützte Seiten nur mit Login
- [x] Ohne Sitzung liefern alle geschützten Routen aus der Build-Liste 307 auf `/anmelden?weiter=<pfad>`, die Query bleibt erhalten. Geprüft per curl: `/dashboard` mit allen Unterseiten, `/profil`, `/profil/bearbeiten`, `/insights` mit `/neu`, `/[id]` und `/[id]/bearbeiten`, `/konto`, `/chats`, `/netzwerk`. Code: `src/proxy.ts:6-15`, `src/features/konto/konto.rules.ts:11,53-62`; zweite Prüfung in `src/app/dashboard/layout.tsx:11`, `src/app/profil/page.tsx:20`, `src/app/insights/page.tsx:18`.
- [x] Umgehungsversuche abgewiesen:
  - Pfad-Varianten: `/Dashboard`, `/%64ashboard`, `//dashboard`, `/./dashboard`, `..`-Pfade
  - `x-middleware-subrequest`-Header (CVE-2025-29927-Muster)
  - fremder `Host`/`X-Forwarded-Host`
  - RSC-Anfragen
  - gefälschte JWT-Cookies (alg none, HS256 und ES256 mit falscher Signatur) → alle 307 bzw. 404
- [ ] BUG-5 (Low): Der Proxy-Matcher lässt Pfade mit Bildendung aus. Die zweite Prüfung im Layout hält aber.

#### AC-7: Abmelden mit Bestätigung
- [x] Code + Test: `src/features/konto/konto-einstellungen.tsx:34` (`<form action={abmelden} method="POST">`), `src/lib/supabase/abmelden.ts:8-11` (`signOut`, dann `redirect('/?hinweis=abgemeldet')`), Toast in `src/components/rueckmeldung.tsx:10,29-37`. Test `rueckmeldung.test.tsx` (AC-7).
- [x] Gegen CSRF geschützt: `abmelden` mit fremdem `Origin` → 500 „Invalid Server Actions request".
- [!] NICHT VERIFIZIERT: Ablauf eingeloggt, Toast (wird client-seitig gerendert).

#### AC-8: Fußzeile mit Kontakt, Impressum, Datenschutz, ©
- [x] curl auf 10 öffentlichen Seiten: Links `/kontakt`, `/impressum`, `/datenschutz` und „© 2026 digital.connect", kein FAQ im Footer. Code `src/components/site-footer.tsx:3-7,13`.
- [ ] BUG-1: Die 404-Seite hat keine Fußzeile.
- [ ] BUG-6 (Low, Doku): Der AC-Text sagt „© digital.connect", Decision Log und Code sagen „© 2026 digital.connect".

#### AC-9: Gemeinsames Seitenmuster mit Lade-, Leer- und Fehlerzustand
- [x] Das Muster existiert: `src/components/seitenmuster.tsx:37-79`. Die Dashboard-Übersicht nutzt es (`src/features/dashboard/dashboard-seite.tsx:43-61`).
- [ ] BUG-3: Die übrigen datenladenden Routen haben keine Lade- und Fehlergrenze. Es gibt kein `loading.tsx`, `error.tsx` oder `not-found.tsx` in `src/app`.

#### AC-10: Zum Inhalt springen, sichtbarer Fokus
- [x] „Zum Inhalt springen" ist das erste Element (`src/app/layout.tsx:30-35`, curl auf allen öffentlichen Seiten). `main#inhalt` kommt genau einmal vor. Rote Fokusringe an allen Shell-Elementen (u. a. `kopfzeile.tsx:16`, `haupt-navigation.tsx:38`, `profil-link.tsx:29`, `site-footer.tsx:20`, `ui/sheet.tsx:68`; `--ring` in `globals.css:94`).
- [ ] BUG-1: Auf der 404-Seite zeigt der Skip-Link ins Leere.
- [!] NICHT VERIFIZIERT: sichtbarer Fokus und Tab-Reihenfolge im echten Browser (T10).

#### AC-11: Dashboard-Seitenleiste mit vier beschrifteten Unterseiten
- [x] `src/app/dashboard/layout.tsx:15-22`, `src/components/dashboard-seitenleiste.tsx:10-15,27` (`<nav aria-label="Dashboard-Bereich">`, Icon plus Text). Test `dashboard-seitenleiste.test.tsx` (AC-11).
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit.

#### AC-12: Seitenleiste bleibt beim Wechsel stehen
- [x] Code: Alle vier Unterseiten teilen das Segment-Layout `src/app/dashboard/layout.tsx`, nur `{children}` wechselt.
- [!] NICHT VERIFIZIERT: Dass nicht neu gerendert wird, sieht man nur im Browser.

#### AC-13: Aktive Unterseite markiert
- [x] `dashboard-seitenleiste.tsx:18-21,35`, `haupt-navigation.tsx:14-16`. Tests `dashboard-seitenleiste.test.tsx` (AC-13), `haupt-navigation.test.tsx`.
- [ ] BUG-4 (Low): Zwei Links tragen gleichzeitig `aria-current="page"`.

#### AC-14: Dashboard-Link führt zur Übersicht
- [x] `kopfzeile.tsx:60`, `haupt-navigation.tsx:10`, `src/app/dashboard/page.tsx:8-11`.
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit.

#### AC-15: Seitenleiste mobil als wischbare Reiterleiste über dem Inhalt
- [x] Code: `dashboard-seitenleiste.tsx:27-28` (`flex overflow-x-auto` unter md, `md:grid`). Die Leiste steht vor `main` (`dashboard/layout.tsx:16-20`).
- [!] NICHT VERIFIZIERT: Wischen und Viewport (kein Browser; T10).

## Edge Cases

#### EC-1: Kein Flackern zwischen aus- und eingeloggter Kopfzeile
- [x] Der Header ist eine async Server-Komponente und liest den Status vor der Auslieferung (`src/components/site-header.tsx:7-11`, `src/lib/supabase/nutzer.ts:8-14`). Das SSR-HTML hat keinen Zwischenzustand (curl `/`). Ein gefälschtes Cookie schaltet den eingeloggten Header nicht frei.
- [!] NICHT VERIFIZIERT: eingeloggte Darstellung.

#### EC-2: Lange Namen und E-Mails
- [x] Im Kreis stehen höchstens 2 Initialen (`src/lib/supabase/profilfoto.ts:41`; neuer Unit-Test `src/lib/supabase/profilfoto.test.ts`). Die feste Kreisgröße `size-10` steht in `profil-avatar.tsx:20`. Die E-Mail ist mobil mit `truncate` gekürzt (`mobil-menue.tsx:27`).
- [!] NICHT VERIFIZIERT: Layout im Viewport.

#### EC-3: Sitzung läuft ab bzw. ist ungültig
- [x] Ungültige oder gefälschte Tokens gelten als ausgeloggt: geschützte Seiten → 307, öffentliche Seiten zeigen den ausgeloggten Header (`src/lib/supabase/session.ts:24`, `getClaims`).
- [!] NICHT VERIFIZIERT: echter Sitzungsablauf in einem zweiten Tab (nur eingeloggt). Laut design.md bleibt eine auf einem anderen Gerät widerrufene Sitzung bis zum Token-Ablauf gültig. Das ist ein bewusster Trade-off.

#### EC-4: Insights und Profil ohne Seitenleiste
- [x] `DashboardSeitenleiste` wird nur in `src/app/dashboard/layout.tsx:17` verwendet (grep).
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit.

#### EC-5: Alte Adressen leiten weiter
- [x] `/wissen` → 308 `/insights`, `/wissen/abc` → 308 `/insights/abc` (curl, `next.config.ts:7-8`). `/chats`, `/netzwerk`, `/konto` → `permanentRedirect` auf feste interne Ziele (`src/app/chats/page.tsx:5`, `src/app/netzwerk/page.tsx:5`, `src/app/konto/page.tsx:5`). Ausgeloggt greift vorher der Login-Schutz.
- [!] NICHT VERIFIZIERT: letzter Sprung eingeloggt.

## Sicherheits-Audit

- [x] Authentifizierung: Ohne Login gibt es keinen Zugriff. Alle geschützten Routen liefern 307 (curl, siehe AC-6); `src/proxy.ts` und zweite Prüfung in Layout/Seite.
- [x] Autorisierung, Datenschicht für Besucher: Mit dem öffentlichen anon-Schlüssel liefert `profiles` → `[]`.
  - Abgelehnt mit 42501: `profile_fuer_mitglieder`, `chats`, `chat_teilnahmen`, `nachrichten`, `meldungen`, `wissensbeitraege`, `anmelde_zaehler`, `gruppen_uebersicht` sowie die RPCs `angemeldet`, `anzahl_ungelesen`, `meine_chats`, `chat_hinweis_ok`.
  - Die Storage-Listen aller drei Buckets sind leer.
  - INSERT/PATCH sowie Uploads in alle Buckets wurden abgewiesen.
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei Nutzern (X liest Daten von Y). Nur eingeloggt prüfbar, Aufgabe fürs Team.
- [x] Offene Weiterleitung: `sichererRueckkehrPfad` (`konto.rules.ts:39-45`) setzt `//evil.com`, `/\evil.com`, `https://…` und `javascript:` auf `/dashboard` zurück. Die Location ist immer relativ (curl mit fremdem Host-Header).
- [x] Eingabe-Injektion: `weiter="><script>` landet escaped im HTML. `?hinweis=` wird nur gegen eine feste Liste ausgewertet (`rueckmeldung.tsx:30`).
- [!] Rate Limiting auf normalen Endpunkten: NICHT VERIFIZIERT, nicht implementiert (optional für MVP). 30× `/dashboard` liefen ohne Drosselung durch.
- [!] Brute Force und Konto-Enumeration: NICHT VERIFIZIERT. PROJ-3 hat keine eigene Credential-Prüfung; das prüft der Bericht zu PROJ-2.
- [x] Zugangsdaten nie in der URL: Die Shell hat kein Formular mit Zugangsdaten. Abmelden nutzt `method="POST"` (`konto-einstellungen.tsx:34`), die Login-Formulare rendern `method="post"`.
- [x] Keine Secrets im Client-Bundle: `grep -rlE "service_role|sb_secret_|xkeysib-|TURNSTILE_SECRET|BREVO" .next/static` → nur Präfix-Literale der Schutzprüfung in `schluessel.ts`, keine Werte. Die Git-Historie enthält keine Schlüssel.
- [!] Security-Header (X-Frame-Options, nosniff, Referrer-Policy, HSTS): NICHT VERIFIZIERT. Sie fehlen lokal (`next.config.ts` ohne `headers()`, `curl -D -` zeigt keinen davon) und werden laut Regeln bei `/deploy` gesetzt und gegen die Live-URL geprüft.

## Regression

- [x] Test-Suite (einmal vor dem Fan-out): `npm test` → 76 Dateien, 416 Tests bestanden, EXIT 0. Produktions-Build `npm run build` → EXIT 0.
- [x] Es gibt keine Features mit Status „Deployed" (INDEX). Die geteilten Teile wurden ausgeloggt gegen die laufende App geprüft: Header, Footer, Skip-Link auf 9 öffentlichen Seiten sowie der Proxy-Schutz.
- [!] Keine E2E-Suite vorhanden (`tests/` fehlt), deshalb übersprungen.

## Unit-Tests aus diesem QA-Lauf

- `src/lib/supabase/profilfoto.test.ts` (neu, 6 Tests: Initialen aus Name, E-Mail oder „?", signierte Fotoadresse, Mehrfach-Signierung ohne Duplikate). Grün. Rot-Probe gemacht: alle Erwartungen umgedreht, Datei einzeln gelaufen, 6/6 rot; danach wiederhergestellt, 6/6 grün.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] Alle eingeloggten Laufzeit-Zustände (AC-2, AC-3 Desktop, AC-4 eingeloggt, AC-5, AC-7, AC-11 bis AC-15, EC-1, EC-3 bis EC-5): keine Testkonten, Turnstile blockt den Agenten. **Aufgabe fürs Team.**
- [!] Tastaturbedienung und mobile Ansicht (Team-Check T10): Fokusfalle der Schublade, Tab-Reihenfolge, sichtbarer Fokus, wischbare Reiterleiste. Kein Browser.
- [!] Cross-Browser und Responsive-Darstellung bei 375 / 768 / 1440 px: kein Browser.
- [!] Autorisierung zwischen zwei eingeloggten Nutzern: nur eingeloggt prüfbar.
- [!] Fehlerzustand bei DB-Ausfall (AC-9): nicht provoziert, aus dem Code abgeleitet.
- [!] Security-Header: Aufgabe von `/deploy`, gegen die Live-URL.
- [!] Rate Limiting auf normalen Endpunkten: nicht implementiert (optional).

## Gefundene Bugs

#### BUG-1: 404-Seite ist englisch und ohne Shell
- **Severity:** Medium
- **Status:** Closed (2026-12-07, re-verifiziert: deutsche `not-found.tsx` mit Shell, `error.tsx`, `global-error.tsx`; curl auf 5 Pfade)
- **Class:** Fehlende App-Router-Sonderseiten (`not-found.tsx` / `error.tsx`), deshalb Seiten außerhalb der Shell
- **Sweep:** `find src/app -name not-found.tsx -o -name error.tsx` → 0 Treffer; `grep -rn "notFound()" src/app src/features | grep -v test` → 3 Aufrufe (`dashboard/chats/[id]`, `insights/[id]`, `insights/[id]/bearbeiten`)
- **Schritte:**
  1. `http://localhost:3000/gibtsnicht` öffnen (oder einen gelöschten Chat bzw. Beitrag).
  2. Erwartet: deutsche Fehlerseite mit Kopf- und Fußzeile und einem Weg zur Startseite (AC-1, AC-8, AC-10, Heuristik 3 und 9).
  3. Tatsächlich: „404: This page could not be found." ohne Header und Footer. Der Skip-Link zeigt auf ein nicht vorhandenes `#inhalt`.

#### BUG-2: „Mein Profil" in der mobilen Schublade nicht als aktiv markiert
- **Severity:** Medium
- **Status:** Closed (2026-12-07, re-verifiziert: `mobil-menue.tsx` entfernt, beide Navigationen setzen `aria-current`)
- **Class:** Navigationslink ohne Aktiv-Zustand (`aria-current`) in einer Variante der Navigation
- **Sweep:** `grep -n '<Link' -A3 src/components/{mobil-menue,haupt-navigation,profil-link,dashboard-seitenleiste}.tsx | grep -c aria-current` → 3 von 4. Fehlende Stelle: `mobil-menue.tsx:34`
- **Schritte:**
  1. Eingeloggt, Fensterbreite unter md, `/profil` öffnen.
  2. „Menü" öffnen.
  3. Erwartet: „Mein Profil" ist als aktuelle Seite markiert (AC-3).
  4. Tatsächlich: weder sichtbare Markierung noch `aria-current`.

#### BUG-3: Datenladende Seiten ohne Lade- und Fehlerzustand des Seitenmusters
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Datenladende Routen nicht an das gemeinsame Lade- und Fehlermuster angeschlossen (fehlende `loading.tsx` / `error.tsx`)
- **Sweep:** `grep -rnE "throw new Error\(\`[^\`]*nicht lesbar" src/features --include='*.data.ts'` → 10 werfende Loader; `find src/app \( -name error.tsx -o -name loading.tsx \)` → 0. Betroffene Seiten:
  - `src/app/dashboard/mitglieder/page.tsx:12`
  - `src/app/dashboard/chats/layout.tsx:9`
  - `src/app/insights/page.tsx:37`
  - `src/app/profil/page.tsx:21`
- **Schritte:**
  1. Eingeloggt `/dashboard/mitglieder` oder `/insights` öffnen, während die Datenbank nicht antwortet.
  2. Erwartet: FehlerZustand mit „Erneut versuchen" (AC-9).
  3. Tatsächlich laut Code: die Standard-Fehlerseite von Next, beim Laden kein Skeleton. Nicht provoziert.

#### BUG-4: Zwei Links gleichzeitig `aria-current="page"`
- **Severity:** Low
- **Status:** Closed (2026-12-07, re-verifiziert: `haupt-navigation.tsx` entfernt, die zwei verbleibenden `aria-current` gelten nie gleichzeitig)
- **Class:** Übergeordneter Navigationspunkt mit `aria-current="page"` statt Bereichs-Kennzeichnung (`"true"` / `"location"`)
- **Sweep:** `grep -rn 'aria-current={aktiv ? "page"' src/components | grep -v test` → 3 Treffer. Der übergeordnete ist `haupt-navigation.tsx:35`.
- **Schritte:** Eingeloggt `/dashboard/chats` öffnen. „Dashboard" oben und „Chats" in der Seitenleiste melden beide „aktuelle Seite".

#### BUG-5: Proxy-Matcher überspringt geschützte Pfade mit Bildendung
- **Severity:** Low (die zweite Prüfung im Layout hält, es wurden keine Nutzerdaten ausgeliefert)
- **Status:** Deferred
- **Class:** Die Auth-Schicht deckt nicht alle geschützten Pfade ab. Der Matcher schließt Pfade per Dateiendung aus, und vier Seiten prüfen nur im Layout.
- **Sweep:**
  - `find src/app -type d -name '\[*\]'` → 3 dynamische Routen
  - `for f in $(find src/app/dashboard src/app/profil src/app/insights src/app/konto -name page.tsx); do grep -qE "angemeldeterNutzer|redirect\(" $f || echo $f; done` → 4 Seiten ohne eigene Prüfung
- **Schritte:**
  1. `curl -s -o /dev/null -w "%{http_code} %{redirect_url}" http://localhost:3000/dashboard/chats/x.png`
  2. Erwartet: Der Proxy leitet mit `weiter=/dashboard/chats/x.png` um.
  3. Tatsächlich: Die Seite wird gerendert und erst der Layout-Guard leitet um (`weiter=%2Fdashboard`). Ursache: `src/proxy.ts:19`.

#### BUG-6: Doku-Abweichungen (Spec und Design)
- **Severity:** Low
- **Status:** Deferred
- **Class:** Feature-Doku nicht auf den gebauten Stand nachgezogen
- **Sweep:** `grep -nE "Profilmenü|/wissen|/konto/export|FAQ" features/PROJ-3-app-shell-navigation/design.md` → mehrere Treffer im ursprünglichen Abschnitt
- **Details:**
  - AC-8 nennt „© digital.connect", gebaut ist „© 2026 digital.connect".
  - Der obere Teil von `design.md` nennt noch Profilmenü, `/wissen`, Footer-FAQ und `/konto/export` (entfernt in 65529bb).
  - Am besten per `/refine PROJ-3` bereinigen.

#### BUG-7: `?hinweis=constructor` bringt die Seite zum Absturz (gefunden im Sicherheitslauf von PROJ-5)
- **Severity:** Low (kein XSS, keine Daten, aber ein präparierter Link lässt die Seite clientseitig abstürzen)
- **Status:** Deferred
- **Class:** URL-Wert wird in einem Objekt-Literal ohne `Object.hasOwn` bzw. `Map` nachgeschlagen
- **Sweep:** `grep -rnE "[A-Z_]{3,}\[[a-zA-Z.]+\]" src | grep -v .test.` → 15 Treffer, davon nur 1 mit einem URL-Wert als Schlüssel (`src/components/rueckmeldung.tsx:30-32`)
- **Schritte:**
  1. `/dashboard?hinweis=constructor` öffnen (oder über `weiter=` nach dem Login).
  2. `HINWEISE[hinweis]` trifft die geerbte Prototyp-Funktion. Sonner ruft Titel, die Funktionen sind, auf (`node_modules/sonner/dist/index.mjs:860`), das Rendern wirft.
  3. Erwartet: unbekannter Hinweis wird ignoriert.
  4. Tatsächlich laut Code: Absturz. Im Browser nicht beobachtet.

#### BUG-8: Mobil ist der aktive Reiter unter Umständen nicht zu sehen (gefunden 2026-12-07)
- **Severity:** Medium (Verdacht aus dem Code; AC-3, AC-15, AC-16, Heuristik 1)
- **Status:** Closed (2026-12-07, re-verifiziert: aktiver Reiter wird zentriert, Wisch-Verlauf; Test 2/7 rot auf altem Code; 360 px nicht gesehen)
- **Class:** Waagerecht scrollende Navigation, die den aktiven Eintrag nicht ins Bild scrollt
- **Sweep:** `grep -rn "scrollIntoView\|scrollLeft" src/components` → 0 Treffer
- **Schritte:**
  1. Eingeloggt, 360 px Breite, `/dashboard/beitraege` direkt öffnen (Lesezeichen, `/insights` oder die Beitrags-Vorschau der Übersicht).
  2. Erwartet: „Beiträge“ ist in der Reiterleiste sichtbar markiert.
  3. Laut Code: Die Leiste mit 5 Reitern ist geschätzt etwa 630 px breit und startet bei `scrollLeft 0`. „Gruppenchats“ und „Beiträge“ liegen außerhalb des Bildes. Es gibt keinen Hinweis, dass man wischen kann (`dashboard-seitenleiste.tsx:28-55`).
- **Hinweis:** Die Breite ist aus den Klassen geschätzt, nicht gemessen. Beim Check des Teams bei 360 px ist nichts aufgefallen. Gezielt nachsehen.

#### BUG-9: Fokusring der Reiter mobil oben abgeschnitten (gefunden 2026-12-07)
- **Severity:** Low (Verdacht aus dem Code; AC-10, AC-15)
- **Status:** Deferred
- **Class:** Fokusring in einem Container mit Overflow abgeschnitten
- **Sweep:** `grep -rn "overflow-x-auto" src --include=*.tsx | grep -v test` → 1 Treffer in der Navigation (`dashboard-seitenleiste.tsx:29`)
- **Schritte:** Mobil mit der Tastatur durch die Reiter gehen. Wegen `overflow-x-auto` gilt auch vertikal `overflow: auto`. Die `ul` hat oben kein Padding, der Ring (`ring-2 ring-offset-2`, 4 px) wird oben abgeschnitten. Im Browser nicht beobachtet.

#### BUG-10: Profilkreis „aktuelle Seite“ sieht aus wie Hover (gefunden 2026-12-07)
- **Severity:** Low (AC-17, Heuristik 1)
- **Status:** Deferred
- **Class:** Aktiver Zustand optisch gleich dem Hover-Zustand
- **Sweep:** none
- **Schritte:** `profil-link.tsx:38` (`group-hover:ring-2 ring-foreground`) und `:39` (aktiv `ring-2 ring-foreground`) sind gleich. Am Desktop erkennt man den aktiven Zustand nur ohne Maus darüber. `aria-current` ist korrekt gesetzt.

#### BUG-11: „Erneut versuchen“ auf der Fehlerseite lädt nicht neu (gefunden 2026-12-07, Bug-Batch)
- **Severity:** Medium (AC-9, Heuristik 9: der Knopf wirkt bei Serverfehlern tot)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet. Neuer, nicht blockierender Befund einer Re-Verifikation)
- **Class:** Fehlergrenze nutzt `reset()` statt `retry()`
- **Sweep:** `grep -rnE "\breset\b" src/app --include='*error.tsx'` → 4 Treffer in 2 Dateien (`error.tsx:10,18`, `global-error.tsx:8,18`)
- **Schritte:**
  1. Ein Server-Loader wirft, z. B. weil die Datenbank nicht erreichbar ist (die 10 Loader aus BUG-3).
  2. Auf der Fehlerseite „Erneut versuchen“ klicken.
  3. Erwartet: Die Daten werden neu geladen.
  4. Tatsächlich: In Next 16.4.6 setzt `reset` nur den Fehlerzustand zurück. Neu geladen wird nur mit `retry` (`node_modules/next/dist/client/components/error-boundary.js:39-47`). Die Doku sagt dazu: „In most cases, you should use retry()“. Es erscheint also dieselbe Antwort, der Fehler bleibt. Der Test `src/app/error.test.tsx:13-14` prüft den falschen Prop.
- **Hinweis:** Aus Framework-Code und Doku belegt, zur Laufzeit nicht provoziert.

#### BUG-12: Fehlerseite ohne Kopfzeile (gefunden 2026-12-07, Bug-Batch)
- **Severity:** Low (AC-1, Heuristik 4; ein Weg zur Startseite ist da)
- **Status:** Deferred
- **Class:** Sonderseite außerhalb der Shell
- **Sweep:** `grep -L "SiteHeader\|Kopfzeile" src/app/error.tsx src/app/global-error.tsx src/app/not-found.tsx` → 2 Treffer (`global-error.tsx` ist gewollt)
- **Schritte:** Ein Fehler irgendwo, auch im Dashboard, führt zu einer Seite ohne Logo oben links. `error.tsx:9` begründet das damit, dass der Header die Sitzung serverseitig liest. Eine Grenze in `src/app/dashboard/error.tsx` könnte das Layout samt Header behalten.

#### BUG-13: Fokussierter Reiter am Rand unter dem Wisch-Verlauf (gefunden 2026-12-07, Bug-Batch)
- **Severity:** Low (nur aus dem Code; WCAG 2.4.11 nicht verletzt, der Fokus ist nicht ganz verdeckt)
- **Status:** Deferred
- **Class:** Fokussierbares Element unter einem dekorativen Overlay
- **Sweep:** `grep -rn "pointer-events-none absolute" src --include='*.tsx' | grep -v test`, bekannter Fall: `dashboard-seitenleiste.tsx:99`
- **Schritte:**
  1. Mobil mit Tab durch die Reiter gehen.
  2. Zentriert wird nur bei einem Pfadwechsel (`:53`). Beim Tabben scrollt der Browser den Reiter nur bündig an den Rand.
  3. Dort überdeckt der 40 px breite Verlauf (`absolute inset-y-0 w-10`) Ring und Text teilweise.

## Zusammenfassung (Lauf 2026-11-17)
- **Acceptance Criteria:** 15 AC und 5 EC.
  - Fehlerhaft mit Medium-Bug: AC-3, AC-9 sowie AC-1, AC-8 und AC-10 (nur die 404-Seite).
  - Im Code bzw. per curl bestanden: alle übrigen.
  - Eingeloggte Laufzeit: bei 12 AC/EC NICHT VERIFIZIERT.
- **Bugs:** 7 insgesamt (0 Critical, 0 High, 3 Medium, 4 Low). Open: 0, Deferred: 7. Bei den Medium-Bugs schlägt die QA Open vor, die Entscheidung liegt beim Team.
- **Sicherheit:** 7 von 11 Prüfungen verifiziert, 4 NICHT VERIFIZIERT (Autorisierung zwischen zwei Nutzern, Rate Limiting, Brute Force (gehört zu PROJ-2), Security-Header (gehört zu /deploy)).
- **Production Ready:** JA. Es gibt keine Critical- oder High-Bugs. Ausgeloggt wurde die Laufzeit per HTTP geprüft, eingeloggt nicht.
- **Empfehlung:** Deploy möglich. Vorher sollte das Team T10 (Tastatur, mobil) und den eingeloggten Durchlauf im Browser machen. Die drei Medium-Bugs am besten gesammelt mit `/build PROJ-3 deferred` beheben.

> „Production Ready: JA" heißt nur, dass es keine Critical- oder High-Bugs gibt. Es heißt nicht, dass alles geprüft wurde. Die NICHT VERIFIZIERT-Punkte oben bleiben offen.
