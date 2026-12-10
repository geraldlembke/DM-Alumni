# QA-Testergebnisse – PROJ-2 Benutzerkonto & Login

**Getestet:** 2026-12-07 (Re-Verifikation; voriger Lauf 2026-12-07 (frühere Läufe desselben Tages))
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI). Zwei unabhängige `qa-engineer`-Läufe (Akzeptanz; Sicherheit + Regression), zusammengeführt von der /qa-Session.
**Scope:** `re-verification` – `git diff --stat dded431..HEAD` (Usertesting-Runde 2026-12-07), Details im ersten Abschnitt

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
>
> **Rahmen:** Es gibt keine Testkonten, und Turnstile erkennt den Agenten als Bot. Deshalb konnte kein Konto angelegt, kein Captcha gelöst und keine Mail empfangen werden.
> - Geprüft wurde ausgeloggt per HTTP gegen die App, direkt gegen die Supabase-Auth-API mit dem öffentlichen Schlüssel, im Code und mit den Unit-Tests.
> - Der Browser-Durchlauf T22 (Registrieren → Mail → Bestätigen → Login → Passwort vergessen) bleibt **Aufgabe fürs Team**.
> - Die Proben haben Zähler in `anmelde_zaehler` für `*@example.invalid` und Test-IPs aus 198.51.100.x / 203.0.113.x angelegt. Sie verfallen nach 15 bzw. 60 Minuten.

## Re-Verifikation 2026-12-07, vierter Lauf: BUG-16 (Stand `18cefcf`)

**Umfang:** `git diff --stat 6aee7c7..HEAD`. Für PROJ-2 betrifft das nur Dokumente:
- `design.md`: neue Zeile „Rate limit for token verifications“ = 150 je 5 Minuten
- `spec.md`: neue Product Decision
- `tasks.md`: T28 `[user]` abgehakt, T29 `[user go-live]`
- `docs/go-live-uebergabe.md`

Am Code hat sich nichts geändert.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf (Akzeptanz, Sicherheit, Regression), zusammengeführt von der /qa-Session.

**Testsuite:** einmal vorab mit `npm test`: 526/526 grün. `npm run build`: EXIT 0.

### BUG-16: Closed
- **Sweep:** `grep -rnE "auth\.(verifyOtp|getClaims|refreshSession)\(" src | grep -v test` findet 4 Treffer.
  - `konto.actions.ts:235` und `:259` (`/verify`) sind jetzt abgedeckt: im Dev-Projekt durch T28, im Live-Projekt durch T29 (`[user go-live]`).
  - Die beiden Treffer für den Token-Refresh (`session.ts:24`, `nutzer.ts:10`) sind ein ungeregelter Rest. Sie stehen jetzt als BUG-23.
- **Doku:** Überall stehen 150 je 5 Minuten (`design.md:230`, `spec.md:84`, `tasks.md:68,69`, `docs/go-live-uebergabe.md:45`).
- **Offene Aufgaben:** Der `[user]`-Sweep findet 0 offene Aufgaben. Offen sind nur `[user go-live]`-Aufgaben: T23, T24, T26, T27 und T29.
- [!] NICHT VERIFIZIERT: der Wert im Dashboard. Das Team hat ihn gesetzt (T28). Nachsehen unter Supabase (Dev) → Authentication → Rate Limits → „Rate limit for token verifications“. Für das Live-Projekt ist das ein go-live-Schritt (T29).

### Acceptance Criteria
- [x] **AC-12:** `/anmelden`, `/registrieren`, `/passwort-vergessen` und `/auth/passwort-neu` senden per `method="post"` (curl). `/auth/bestaetigen` hat kein natives GET.
- [!] NICHT VERIFIZIERT: **AC-1 und AC-18** zur Laufzeit. Dafür wären Registrierung, Passwort und Captcha nötig. Die Codepfade sind unverändert.

### Neue Befunde
BUG-23 und BUG-24 (Medium) sowie BUG-25 und BUG-26 (Low), alle Deferred. Details unten.

### Zusammenfassung (2026-12-07, vierter Lauf)
- **Bugs:**
  - Closed: BUG-16.
  - Neu: BUG-23 und BUG-24 (Medium), BUG-25 und BUG-26 (Low).
  - Offen: 0 Critical, 0 High, 8 Medium, 10 Low.
  - Open: 0, Deferred: 18.
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs mehr.
- **Empfehlung:**
  - BUG-24 betrifft die Sicherheit (Raten von OTP-Codes auf dem direkten Weg). Vor dem Start bewusst entscheiden: OTP länger machen, Ablaufzeit kürzen oder das Restrisiko in `spec.md` festhalten.
  - BUG-23 lässt sich mit einer weiteren Dashboard-Einstellung lösen.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-12-07 (frühere Läufe desselben Tages).** Unverändert seit 2026-12-07 (frühere Läufe desselben Tages), in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Re-Verifikation 2026-12-07, dritter Lauf: Bug-Batch vor dem Start (Stand `ba548b2`)

**Umfang:** `git diff 1babffa..HEAD`. Für PROJ-2 geändert:
- `src/features/konto/{konto.actions,konto.rules,konto.data}.ts`
- 8 Formular- und Seitenkomponenten, jetzt mit dem Wrapper `abgesichert`
- neu: `src/lib/server-aktion.ts` und `src/hooks/use-hydriert.ts`
- `spec.md` (AC-21 auf 150), `design.md`, `tasks.md` (T25, neu T26 und T27) und `docs/go-live-uebergabe.md`

Keine Migrationen. Geprüft habe ich die behobenen BUG-3, BUG-6, BUG-8, BUG-9, BUG-14 und BUG-15 samt ihrer Klassen, außerdem die zugehörigen AC und EC.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf (Akzeptanz, Sicherheit, Regression). Die /qa-Session hat die Ergebnisse zusammengeführt und BUG-16 im Code nachgeprüft.
- Gegenproben im Scratchpad: Die aktuellen Konto-Tests gegen den Code von `1babffa` ergeben 5 rote Tests: BUG-3, zweimal BUG-6, zweimal BUG-8. Dazu ist der BUG-9-Test in `anmelde-formular.test.tsx` rot.
- Auf HEAD sind 47/47 grün.
- Spuren der Proben: Zähler in `anmelde_zaehler` für 198.51.100.150–153 und .160 sowie für `qa-*@example.invalid`. Sie verfallen nach 15 bzw. 60 Minuten.

**Testsuite:** einmal vorab mit `npm test`, 86 Dateien, 525/525 grün. `npm run build`: EXIT 0.

**Browser:** vom Team im Browser bestätigt (2026-12-07, nach den Fixes).

### Behobene Bugs
- **BUG-3: im Code behoben, Abschluss erst bei go-live. Bleibt Deferred.**
  - `clientIp()` zählt jetzt den letzten `X-Forwarded-For`-Eintrag (`konto.actions.ts:71`).
  - Laufzeitprobe mit `passwortVergessen`:
    - `XFF: 198.51.100.151` 20-mal, dann ist die 21. Anfrage gesperrt.
    - `XFF: …151, …152` geht durch, `XFF: …152, …151` ist gesperrt. Gezählt wird also nachweislich der letzte Eintrag.
  - **Ohne vorgeschalteten Proxy bleibt die Umgehung:** Next ergänzt XFF nur, wenn der Header fehlt (`node_modules/next/dist/server/base-server.js:604`). Ein selbst gesetzter Wert ist dann der letzte. Aus demselben Grund greift der Fallback auf `x-real-ip` praktisch nie.
  - Hinter Hostinger hängt alles am Proxy:
    - Er hängt die echte IP an oder überschreibt den Header: Die Grenze passt.
    - Er reicht den Header nur durch: Die Umgehung bleibt.
    - Zwei Hops oder nur `X-Real-IP`: Alle Nutzer teilen sich 20 Anfragen je Stunde, das wäre eine Aussperrung für die ganze App.
  - [!] NICHT VERIFIZIERT, go-live. Der Prüfschritt ist bisher keine `[user go-live]`-Aufgabe, siehe BUG-21.
- **BUG-6: Closed.**
  - Für `over_email_send_rate_limit` gibt `linkFehler` jetzt `null` zurück (`konto.rules.ts:86-101`). Registrieren, Passwort vergessen und „erneut senden“ antworten einheitlich.
  - `grep -rn mailGrenze src` ergibt 0.
  - Sweep: 2 Treffer, nämlich das Login-Mapping (`:75`, die genannte Ausnahme) und ein Kommentar.
  - Folgeeffekt: BUG-18.
- **BUG-8: Closed.** Sweep `.list(`: 3 Treffer, alle mit `limit`/`offset` in einer Schleife. Es wird erst vollständig gelistet, dann gelöscht (`konto.data.ts:25-37`). Der Test mit 250 Dateien je Bucket ist auf dem alten Code rot und auf HEAD grün.
- **BUG-9: Closed für die Klasse aus dem Bug.**
  - `error.tsx` und `global-error.tsx` sind vorhanden. Alle 12 `useActionState`-Aufrufe laufen über `abgesichert`, ebenso alle 8 Aufrufstellen im Konto.
  - `NEXT_REDIRECT` wird weitergereicht, die Login-Weiterleitung (AC-6) bleibt erhalten. `server-aktion.test.ts` ist grün.
  - 7 direkte Action-Aufrufe in PROJ-4, PROJ-7 und PROJ-9 laufen ohne Transition. Sie führen zu keinem Absturz, scheitern aber still. Erfasst ist das bei den Features (PROJ-7 BUG-9 und BUG-25).
  - EC-6 ist weiter nicht erfüllt, siehe BUG-17.
- **BUG-14: Closed.**
  - 150 je 5 Minuten stehen einheitlich in `spec.md:48`, `design.md:229,307`, `tasks.md:65,67` und `docs/go-live-uebergabe.md:45`. Der alte Wert 10 kommt nirgends mehr vor.
  - 150 je 5 Minuten heißt rund 30 Logins und Registrierungen pro Minute für die ganze App. Das reicht für den Normalbetrieb.
  - [!] NICHT VERIFIZIERT:
    - der Wert im Dashboard (T25)
    - ob Supabase Anfragen mit abgelehntem Captcha auf diese Grenze anrechnet. Falls ja, ließe sich die Anmeldung für alle ohne ein gelöstes Captcha sperren, wenn die Anfragen von genug IPs kommen. Prüfweg: Supabase → Logs → Auth.
  - Dieselbe Klasse trifft die Token-Verifikation, siehe BUG-16.
- **BUG-15: Closed.**
  - T26 und T27 sind eigene `[user go-live]`-Aufgaben. Offene `[user]`-Aufgaben: 0.
  - Der verbleibende Treffer bei T6 ist nur noch eine historische Notiz.
  - Eine neue Stelle derselben Klasse ist BUG-21.

### Acceptance Criteria / Edge Cases
- [x] **AC-8 (App-Weg):** Die Reihenfolge Grenze → `istGesperrt` → Supabase → `zaehle` ist unverändert (`konto.actions.ts:157-172`).
- [x] **AC-9:** Zur Laufzeit wird die 21. Anfrage von einer festen IP gesperrt. Wie weit sich das umgehen lässt, steht bei BUG-3.
- [x] **AC-10:** Registrieren, Passwort vergessen und „erneut senden“ antworten einheitlich, auch wenn die Mail-Grenze erreicht ist (Code und Tests).
- [x] **AC-11:** Das Captcha-Widget steht im SSR, Absenden ist im SSR gesperrt. Ein falsches Token ergibt „Bot-Schutz hat nicht geklappt“.
- [x] **AC-12:** Die Formulare auf `/anmelden`, `/registrieren`, `/passwort-vergessen` und `/auth/passwort-neu` haben `method="post"`. `/auth/bestaetigen` rendert `action="javascript:throw …"`. Das ist kein GET und kein Leck, siehe aber BUG-20. Ein fremder `Origin` wird mit 500 abgewiesen.
- [x] **AC-13:** Löschen arbeitet seitenweise. Ohne Sitzung führt der Action-POST mit 307 zu `/anmelden`.
- [x] **AC-21:** Die Doku ist einheitlich (150). Der Dashboard-Wert ist NICHT VERIFIZIERT.
- [x] **EC-3 (teilweise):** Bei einem Netzfehler bleiben die Eingaben in den Formularen erhalten. Der Test ist auf dem alten Code rot.
  - [ ] BUG-19: Auf `/auth/bestaetigen` geht die E-Mail verloren.
  - [ ] BUG-18: Ist die Mail-Quote aufgebraucht, kommt eine stille Erfolgsmeldung.
- [ ] **EC-6:** Bei abgelaufener Sitzung zeigt eine Server Action „Keine Verbindung“, statt zum Login zu leiten (BUG-17).

### Sicherheit
- [x] Konto-Enumeration über die Mail-Grenze ist geschlossen (BUG-6).
- [x] Keine Zugangsdaten in der URL. CSRF mit fremdem Origin ergibt 500.
- [x] Die neuen Logzeilen (`konto.actions.ts:114,199`) enthalten nur Code und Status, keine E-Mail-Adresse.
- [x] Keine Secrets im Bundle: nur Prüfcode und `sb_publishable_`, keine JWTs.
- [x] Auth-Bypass: Geschützte Routen und Action-POSTs liefern ohne Sitzung 307.
- [ ] BUG-16 (High): Die Grenze für Token-Verifikationen gilt je Server-IP.
- [!] NICHT VERIFIZIERT:
  - BUG-3 hinter dem Host (go-live)
  - ob abgelehnte Captchas das IP-Kontingent von Supabase verbrauchen
  - Rate Limiting auf Löschen, Bestätigen und neues Passwort (nicht implementiert)

### Regression
- [x] Suite 525/525 grün. Die geänderten Testdefinitionen habe ich geprüft: Keine wurde ohne Grund abgeschwächt. Ein `beforeEach` wurde korrigiert, eine Erwartung an die neue Signatur und eine an das neue `null` angepasst.
- [x] 10 öffentliche Seiten antworten mit 200, eine unbekannte Seite mit der deutschen 404. Kein Feature steht auf „Deployed“.

### Nicht verifiziert
- BUG-3 hinter Hostinger: go-live, siehe BUG-21.
- Dashboard-Werte (T25, Token-Verifikationen) und ob abgelehnte Captchas mitzählen.
- Eingeloggte Abläufe und der Eingang von Mails: kein Testkonto, kein Captcha.
- Ob Supabase das Konto anlegt, wenn die Mail-Grenze erreicht ist (BUG-18).

### Zusammenfassung (2026-12-07, dritter Lauf)
- **Bugs:**
  - Closed: BUG-6, BUG-8, BUG-9, BUG-14, BUG-15.
  - BUG-3 ist im Code behoben, der Nachweis hinter dem Host fehlt (go-live).
  - Neu: BUG-16 (High), BUG-17 und BUG-18 (Medium), BUG-19 bis BUG-22 (Low).
  - Offen: 0 Critical, 1 High, 6 Medium, 8 Low.
  - Open: 1 (BUG-16), Deferred: 14.
- **Production Ready:** **NEIN.** BUG-16 ist High: Ab der 31. Bestätigung bzw. Passwort-Neusetzung in 5 Minuten würde die App für alle melden, der Link sei abgelaufen. Der Befund ist aus dem Code abgeleitet. Bestätigen lässt er sich im Dashboard über die Grenze „token verifications“ und die Remote-IP in den Auth-Logs.
- **Empfehlung:** BUG-16 wie BUG-14 lösen, also die Grenze „Rate limit for token verifications“ für das Dev-Projekt anheben und für Live eine `[user go-live]`-Aufgabe anlegen. Danach `/qa PROJ-2`. BUG-17 betrifft alle Features und lohnt sich vor dem Start.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-12-07 (frühere Läufe desselben Tages).** Unverändert seit 2026-12-07 (frühere Läufe desselben Tages), in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Re-Verifikation 2026-12-07, zweiter Lauf (BUG-1 und BUG-2 nach `/refine`)

**Umfang:** `git diff --stat d529436..HEAD` (Stand `58a228a`). Geändert sind nur Dokumente:
- `spec.md`: AC-8 gilt nur noch für den Weg über die App, AC-21 ist neu.
- `design.md`: Abschnitt „direkter Supabase-Login als angenommenes Restrisiko“.
- `tasks.md`: T6 abgehakt mit dem Ergebnis „2 Mails pro Stunde, nicht einstellbar“, T25 `[user]` neu und abgehakt.
- `docs/go-live-uebergabe.md`.

Am Code hat sich nichts geändert: `git diff --stat d529436..HEAD -- src supabase` ist leer. Die Suiten sind deshalb nicht erneut gelaufen, der letzte Lauf war 479/479 grün. Der Vertrag ist nur bei AC-8 und AC-21 geändert. Deshalb sind diese beiden, BUG-1, BUG-2, BUG-6 und die `[user]`-Aufgaben geprüft und nicht die volle Breite.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf (Akzeptanz und Sicherheit), zusammengeführt von der /qa-Session. Die /qa-Session hat BUG-14 selbst im Code nachgeprüft (`src/lib/supabase/server.ts`). Es gab kein Testkonto, kein Passwort, kein gelöstes Captcha und keine Lastprobe.

### Acceptance Criteria
#### AC-21: Direkter Supabase-Weg
- [x] Jeder Versuch auf dem direkten Weg verlangt ein Turnstile-Token. Geprüft wurde gegen das Testprojekt mit dem öffentlichen Schlüssel aus `.next/static`, ohne `captcha_token`, jeweils mit `400 captcha_failed` („no captcha_token found“) als Antwort:
  - `POST /auth/v1/recover`
  - `POST /auth/v1/otp`
  - `POST /auth/v1/token?grant_type=password`, ohne Passwortfeld
- [x] `GET /auth/v1/settings` liefert `mailer_autoconfirm:false`, `disable_signup:false` und nur E-Mail als Anbieter.
- [!] NICHT VERIFIZIERT: die IP-Grenze von 10 Versuchen je 5 Minuten (T25). Das ist eine Einstellung im Dashboard, laut Team gesetzt. Nachzusehen unter Supabase (Dev) → Authentication → Rate Limits → „Rate limit for sign ups and sign ins“. Die Antworten enthalten keine `x-ratelimit`-Header.
- [!] NICHT VERIFIZIERT: ob ein gelöstes Token nur einmal gilt. Dafür müsste ein Captcha gelöst werden.
- [!] NICHT VERIFIZIERT: ob es den Password Verification Hook nur im Team-Tarif gibt. Das ist eine Tarifangabe des Anbieters.
- [ ] BUG-14 (High): Die Grenze je IP gilt vermutlich nicht nur für den direkten Weg, sondern für alle Anmeldungen über die App zusammen. Siehe unten.

#### AC-8: Sperre je Konto auf dem App-Weg
- [x] Der Code ist unverändert:
  - Grenzen in `konto.rules.ts:18-20`: 5 Fehlversuche je 15 Minuten, 5 Links je 15 Minuten, 20 je IP und Stunde.
  - Sperrprüfung `konto.actions.ts:152`, Zählen nach falschem Passwort `:165`, Link-Zähler `:76`.
  - `src/lib/rate-limit.ts` ist unverändert.
- [x] `/anmelden`, `/registrieren` und `/passwort-vergessen` haben `method="post"` und das Turnstile-Widget (curl).
- [x] Im Testprojekt gilt eine Mail-Grenze von 2 Mails je Stunde für das ganze Projekt (T6). Ab der dritten Link-Anfrage in der Stunde antwortet Supabase mit `over_email_send_rate_limit`, die App zeigt „in einer Stunde“ (`konto.rules.ts:93`). Die eigene Sperre der App greift trotzdem, weil sie vor dem Senden zählt (`konto.actions.ts:76`).
- [!] NICHT VERIFIZIERT: AC-8 zur Laufzeit, weil es kein Testkonto gibt.
- [!] NICHT VERIFIZIERT: AC-1, AC-18 und AC-21 in Produktion. Das ist go-live und wird in `/deploy` mit T23, T24 und dem Live-Teil von T25 gemacht und geprüft.

### `[user]`-Aufgaben
- [x] `grep -n "^- \[ \] T[0-9]* \[user\]" features/PROJ-2-benutzerkonto-login/tasks.md` ergibt 0 Treffer. Offen sind nur T23 und T24, beide `[user go-live]` und damit kein Bug.
- [x] Zur Laufzeit belegt sind T7 und T8 (Captcha, siehe AC-21) und teilweise T9 (`mailer_autoconfirm:false`).
- [!] NICHT VERIFIZIERT: T6, T9 (Passwortlänge) und T25 lassen sich nur im Dashboard ablesen. Die Werte stammen vom Team.

### Bugs neu bewertet
- **BUG-1: Closed.** Das Team nimmt das Restrisiko an und hat den Vertrag per `/refine` geändert (AC-8 eingegrenzt, AC-21, Decision vom 2026-12-07). Belegt sind das Captcha bei jedem direkten Versuch und die unveränderte Sperre auf dem App-Weg.
  - Das ist eine **bewusste Abweichung** von `.claude/rules/security.md`, die eine Sperre je Konto und je IP verlangt. Auf dem direkten Weg schützen nur das Captcha und die Plattformgrenze je IP. Gegen verteiltes Raten mit gelösten Captchas hilft das nicht.
  - Sweep: 4 Treffer, unverändert (`konto.actions.ts:100,155,204,211`). Das ist der angenommene Rest.
- **BUG-2: Closed.** T6 ist abgehakt und das Ergebnis vermerkt. Mit dem eingebauten Mailversand lässt sich der Wert nicht einstellen. Sweep: 0 offene `[user]`-Aufgaben. Mit dem eigenen Mailversand (go-live) muss die Grenze auf mindestens 5 Mails je 15 Minuten gesetzt werden. Das steht bisher nur in der Notiz bei T6 und in `docs/go-live-uebergabe.md`, siehe BUG-15.
- **BUG-6: weiter Deferred, Medium.** Im Testprojekt ist BUG-6 durch T6 leichter auszunutzen. Ist das Kontingent von 2 Mails je Stunde verbraucht, verrät eine einzige Anfrage je Adresse (mit Captcha) für den Rest der Stunde, ob ein Konto existiert:
  - Bei „Passwort vergessen“ und „erneut senden“ bekommt eine bekannte Adresse die Mail-Grenze, eine unbekannte die Erfolgsmeldung.
  - Beim Registrieren ist es umgekehrt (`konto.actions.ts:108-113`).
  - Sweep `grep -n over_email_send_rate_limit src/features/konto/konto.rules.ts` ergibt 2 Treffer, unverändert. Das ist aus dem Code abgeleitet, nicht provoziert.
- **BUG-14 (neu, High, Open)** und **BUG-15 (neu, Low, Deferred):** siehe unten.

### Zusammenfassung (2026-12-07, zweiter Lauf)
- **Acceptance Criteria:**
  - AC-21: Captcha bestanden. Die IP-Grenze ist NICHT VERIFIZIERT und betrifft laut BUG-14 auch den App-Weg.
  - AC-8 (App-Weg): im Code bestanden.
- **Bugs:** 15 insgesamt.
  - Closed: BUG-1, BUG-2.
  - Neu: BUG-14 (High), BUG-15 (Low).
  - Offen: 0 Critical, 1 High, 7 Medium, 5 Low.
  - Open: 1 (BUG-14), Deferred: 12.
- **Sicherheit:** Captcha auf dem direkten Weg belegt. BUG-1 ist als angenommenes Restrisiko geschlossen.
- **Production Ready:** **NEIN.** BUG-14 (High) ist offen. Er ist aus dem Code abgeleitet, eine Bestätigung über die Auth-Logs steht im Bug. Bestätigen die Logs etwas anderes, also die IPs der einzelnen Nutzer, wird BUG-14 geschlossen und PROJ-2 ist bereit.
- **Empfehlung:**
  1. In den Supabase-Auth-Logs nachsehen, welche IP eine Anmeldung über die App hat.
  2. Ist es die Server-IP: die Grenze aus T25 wieder anheben, oder die Nutzer-IP an Supabase weitergeben (`/refine PROJ-2` bzw. `/build PROJ-2`).
  3. Danach `/qa PROJ-2`.

---

## Re-Verifikation 2026-12-07 (Usertesting-Runde)

**Umfang:** `git diff --stat dded431..HEAD`. Für PROJ-2 betrifft das zwei Produktionsdateien:
- `src/features/konto/konto-einstellungen.tsx`: AC-20, „Konto löschen“ als Textlink
- `src/features/konto/konto.rules.ts`: `/insights` ist nicht mehr in `GESCHUETZTE_PFADE`

Dazu kommen geteilte Dateien: `src/components/kopfzeile.tsx` (Hauptnavigation und Mobilmenü entfernt) und `next.config.ts` (`/insights` und `/wissen` leiten mit 308 auf `/dashboard/beitraege` weiter).

Seit dem Lauf vom 2026-11-17 hat sich an `supabase/config.toml`, an den Auth-Migrationen, an `konto.actions.ts`, an `src/lib/rate-limit.ts`, an `src/lib/supabase/*` und an `src/proxy.ts` nichts geändert. Beleg: `git diff --stat 0d59534..HEAD -- supabase src/features/konto src/lib/rate-limit.ts src/lib/supabase src/proxy.ts`.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf mit den Scopes Akzeptanz, Sicherheit und Regression, zusammengeführt von der /qa-Session.

**Testsuite:** einmal vor der Prüfung gelaufen: `npm test`, 78 Dateien, 479/479 grün. Dazu `npm run build` mit EXIT 0.

**Eingeloggt und mobil:** Das Team hat die eingeloggten Seiten im Browser geprüft, am Desktop und bei 360 px Breite: **vom Team im Browser bestätigt (2026-12-07)**.

### Acceptance Criteria (neu bzw. vom Diff berührt)

#### AC-20: „Konto löschen“ als dezenter Textlink
- [x] „Abmelden“ ist die einzige Kachel (`bg-muted`). Darunter steht „Konto löschen“ als `<Button variant="link">` mit `text-sm text-muted-foreground` und dem Satz „Löscht dein Konto und alle Daten sofort.“. Beleg: `src/features/konto/konto-einstellungen.tsx:28-69`, Test `konto-einstellungen.test.tsx:51` und `:20`. Einzeln gelaufen: `npx vitest run src/features/konto/konto-einstellungen.test.tsx`, 7/7 grün.
- [x] Der Link öffnet denselben Dialog „Konto wirklich löschen?“ mit „Abbrechen“ und „Endgültig löschen“. Beleg: `konto-einstellungen.tsx:43-68`.
- [x] Kontrast: `--muted-foreground` auf Weiß ergibt etwa 6:1, AA ist erfüllt. Beleg: `src/app/globals.css:86`.
- [x] Darstellung eingeloggt, Desktop und 360 px: vom Team im Browser bestätigt (2026-12-07).

#### AC-13: Löschen nur nach Rückfrage, serverseitig geschützt
- [x] Ein Klick auf den Link löst die Aktion nicht aus. Erst „Endgültig löschen“ sendet per POST. Beleg: Test `konto-einstellungen.test.tsx:20-49`, `konto-einstellungen.tsx:59`.
- [x] Die Aktion nimmt keine Eingabe an. Die ID kommt aus `getUser()`, ohne Nutzer folgt `redirect('/anmelden')`. Beleg: `konto.actions.ts:268-283`.
- [x] Laufzeit ohne Sitzung: `POST /profil` mit der `Next-Action`-ID von `kontoLoeschenAktion` endet in 307 auf `/anmelden`. Mit einem gefälschten `sb-…-auth-token`-Cookie ebenso, das Cookie wird gelöscht.

#### AC-5: Abmelden
- [x] Abmelden gibt es nur auf `/profil` (`konto-einstellungen.tsx:33`, `method="POST"`). Kopfzeile und Mobilmenü hatten schon vorher kein Abmelden: `git show dded431:src/components/mobil-menue.tsx | grep -i abmeld` ergibt 0 Treffer. Durch den Diff ist also kein Zugang verloren gegangen.

#### AC-6: Geschützte Seiten ohne Login
- [x] `curl -i` ohne Sitzung liefert 307 auf `/anmelden?weiter=<pfad>` für diese Pfade: `/profil`, `/konto`, `/dashboard`, `/dashboard/beitraege`, `/dashboard/beitraege/neu`, `/dashboard/beitraege/42/bearbeiten`, `/dashboard/mitglieder`, `/dashboard/chats`, `/dashboard/gruppenchats`, `/netzwerk`, `/chats`.
- [x] `/insights/42?x=1` → 308 → 307 mit dem Ziel `/anmelden?weiter=%2Fdashboard%2Fbeitraege%2F42%3Fx%3D1` (`curl -L`).
- [x] Dass `/insights` aus `GESCHUETZTE_PFADE` entfernt wurde, ist unschädlich. Unter `src/app` gibt es keine `insights`-Route mehr, und die Weiterleitung aus `next.config.ts` greift vorher.
- [x] Pfadtricks: `/DASHBOARD` und `/%64ashboard` liefern 404, `/dashboard/../profil` liefert 307.

#### AC-12: Formulare senden per POST
- [x] Alle Formulare auf `/anmelden`, `/registrieren`, `/passwort-vergessen`, `/auth/passwort-neu` und `/auth/bestaetigen` haben `method="post"` (SSR per curl). Ebenso `konto-einstellungen.tsx:33,59`.

#### AC-11: Captcha
- [x] Das `cf-turnstile`-Widget steht im SSR-HTML von `/anmelden`, `/registrieren` und `/passwort-vergessen`.
- [!] NICHT VERIFIZIERT: Die Captcha-Pflicht beim Anbieter wurde nicht erneut gesendet, weil keine Passwörter eingegeben werden.

#### AC-8, EC-3, EC-6: unverändert fehlerhaft
- [ ] BUG-1 und BUG-2 sind weiter offen (AC-8), BUG-9 ebenso (EC-3, EC-6). Siehe unten.

Alle übrigen AC und EC sind unverändert seit 2026-11-17 und wurden in diesem Lauf nicht erneut ausgeführt, weil der Diff ihre Dateien nicht berührt.

### Sicherheit (Diff)
- [x] Auth-Bypass beim Löschen und Abmelden: Ohne Sitzung kommt 307. Über öffentliche Seiten antwortet die Aktion mit `{}` und läuft nicht.
- [x] CSRF: Ein `POST` mit der Lösch-Aktions-ID und `Origin: https://boese.example` liefert 500. Die Origin-Prüfung von Next greift, `allowedOrigins` ist nicht gesetzt (`next.config.ts`).
- [x] Keine Secrets im Client: `grep -rlE "service_role|sb_secret_|SUPABASE_SERVICE_ROLE_KEY|BREVO|xkeysib-|sk_live|PRIVATE KEY" .next/static` findet nur Library- und Guard-Code ohne Werte. Im Client stehen nur die drei `NEXT_PUBLIC_*`-Werte.
- [x] Keine Zugangsdaten in der URL, siehe AC-12.
- [x] Open Redirect über die neuen Weiterleitungen: `/insights//evil.com` → 308 auf `/insights/evil.com` (lokal), kein Open Redirect.
- [ ] Brute Force: BUG-1 und BUG-2 sind weiter offen.
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei eingeloggten Konten. Dafür sind zwei Konten nötig.
- [!] NICHT VERIFIZIERT: Rate Limiting auf `kontoLoeschenAktion` und `abmelden`. Nicht implementiert, optional für das MVP.
- [!] NICHT VERIFIZIERT: Security-Header und Clickjacking-Schutz des Löschdialogs. Das ist go-live und wird in `/deploy` gemacht.

### Regression
- [x] Die Testsuite ist grün (siehe oben). Kein Feature hat den Status „Deployed“: `grep -c "| Deployed |" features/INDEX.md` ergibt 0.
- [x] `/`, `/datenschutz`, `/nutzungsbedingungen`, `/impressum` und `/kontakt` antworten 200. `/konto` antwortet 307.

### Unit-Tests in diesem Lauf
Keine neuen. Die neue Logik ist schon abgedeckt: Die Weiterleitungsregeln für `/dashboard/beitraege` stehen in `konto.rules.test.ts:6,20`, der Textlink in `konto-einstellungen.test.tsx`.

### Bugs neu bewertet
- **BUG-1 (High): weiter Open.**
  - Sweep wie zuvor: 4 Treffer (`konto.actions.ts:100,155,204,211`).
  - Alle `[auth.hook.*]` in `supabase/config.toml:290-297` sind auskommentiert.
  - `grep -rliE "password_verification|hook" supabase/migrations` ergibt 0 Treffer.
  - `GET /auth/v1/settings` des Testprojekts zeigt keine Hooks.
  - Zu prüfen bzw. zu bauen ist ein Hook unter Supabase → Authentication → Hooks → „Password Verification Attempt“ oder eine gleichwertige Sperre.
- **BUG-2 (High): weiter Open.** Sweep `grep -n "^- \[ \] T[0-9]* \[user\] " features/PROJ-2-benutzerkonto-login/tasks.md` ergibt 1 Treffer: T6 in Zeile 18 ist nicht abgehakt.
- **BUG-9 (Medium): weiter Deferred.** `find src/app -name error.tsx -o -name global-error.tsx` ergibt 0 Treffer.
- Alle anderen Bugs sind unverändert. Der Diff berührt sie nicht.
- **Keine neuen Bugs.**
- Doku-Hinweise ohne Bug:
  - `src/lib/supabase/abmelden.ts:3` nennt noch „header, mobile menu“ als Aufrufer.
  - `docs/app-shell.md:45` nennt noch „Profilmenü mit Abmelden“ (PROJ-3).

### Nicht verifiziert in diesem Lauf
- Autorisierung zwischen zwei Konten (AC-7, Löschen): zwei Konten nötig.
- Dashboard-Einstellungen zu BUG-1 (Auth Hook) und BUG-2 (Mailgrenze): nur im Supabase-Dashboard ablesbar.
- Captcha-Pflicht beim Anbieter: keine Passworteingabe erlaubt.
- Security-Header, T23 und T24: go-live, werden in `/deploy` gemacht und geprüft.
- Cross-Browser (Firefox, Safari): nicht geprüft.

### Zusammenfassung (2026-12-07)
- **Acceptance Criteria im Diff:** AC-20, AC-13, AC-5, AC-6, AC-12 und AC-11 (Widget) bestanden. AC-8 ist weiter fehlerhaft (BUG-1, BUG-2).
- **Bugs:** 13 insgesamt (0 Critical, 2 High, 7 Medium, 4 Low), keine neuen. Open: 2 (BUG-1, BUG-2), Deferred: 11.
- **Sicherheit:** 5 Prüfungen im Diff verifiziert, Brute Force weiter Bug, 3 NICHT VERIFIZIERT (zwei Konten, Rate Limiting optional, Header → `/deploy`).
- **Production Ready:** **NEIN.** BUG-1 und BUG-2 (High) sind weiter offen. Die Usertesting-Änderung AC-20 selbst ist in Ordnung.
- **Empfehlung:** T6 im Supabase-Dashboard ablesen und abhaken (BUG-2). Für BUG-1 die Sperre je Konto am direkten Supabase-Login entscheiden (`/refine PROJ-2` oder `/build PROJ-2`). Danach `/qa PROJ-2`.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-11-17.** Unverändert seit 2026-11-17, in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Acceptance Criteria

#### AC-1: Registrierung mit Bestätigungsmail
- [x] Antwort immer „Schau in dein Postfach …“ (`src/features/konto/konto.actions.ts:118-119`, Test `konto.actions.test.ts:67`). „Confirm email“ ist im Testprojekt an: `GET /auth/v1/settings` → `mailer_autoconfirm:false`.
- [!] NICHT VERIFIZIERT: Mail-Eingang. Braucht ein echtes Konto und ein gelöstes Captcha (T22, Team).

#### AC-2: Klick auf den Link aktiviert das Konto und legt das Profil an
- [x] Code: Bestätigung per POST mit `verifyOtp` und `token_hash` (`konto.actions.ts:216-236`). Das Profil legt ein Trigger an (`supabase/migrations/20261113171000_profiles_zustimmung_vermerken.sql:15-20`, `on conflict do nothing`). Das SSR von `/auth/bestaetigen?token_hash=abc` zeigt den POST-Button. Test `bestaetigen-seite.test.tsx:12`.
- [!] NICHT VERIFIZIERT: echter Link (T22).

#### AC-3: E-Mail-Prüfung
- [x] Serverseitig: `email=keine-mail` liefert „Bitte gib eine gültige E-Mail-Adresse ein.“ (Action ohne JS abgeschickt; `konto.schema.ts:6,12-16`). Clientseitig: Test `registrierungs-formular.test.tsx:34`.
- [ ] BUG-11 (Low): Die Prüfung greift erst nach dem Verlassen des Felds, nicht schon beim Tippen.

#### AC-4: Abgelaufener oder benutzter Link
- [x] Laufzeit, Bestätigungslink: Absenden mit `tokenHash=abc` zeigt „Dieser Link ist abgelaufen oder wurde schon benutzt …“ und „Neuen Link senden“. Supabase `/auth/v1/verify` liefert 403 `otp_expired`.
- [x] Laufzeit, Passwort-Link: Das Formular zeigt den Zustand `linkUngueltig` mit „Neuen Link anfordern“ (`neues-passwort-formular.tsx:28-41`).
- [ ] BUG-13 (Low): Die Meldung kommt erst nach dem Absenden. Die Spec sagt „wenn er geöffnet wird“, design.md:242 sagt „beim Absenden“.

#### AC-5: Abmelden
- [x] Code: `src/lib/supabase/abmelden.ts:8-11` ruft `signOut()` auf, das Formular schickt per POST (`konto-einstellungen.tsx:34`). Test `konto-einstellungen.test.tsx:14`.
- [!] NICHT VERIFIZIERT: Ablauf eingeloggt.

#### AC-6: Geschützte Seiten leiten zum Login und danach zurück
- [x] Laufzeit: `/dashboard`, `/konto`, `/profil`, `/profil/bearbeiten`, `/netzwerk`, `/insights` und `/chats?x=1` liefern 307 auf `/anmelden?weiter=<pfad>`. Das Hidden-Feld enthält `/chats?x=1`.
- [x] Gefälschte JWT-Cookies (`alg:none`) und Müll-Cookies führen ebenfalls zu 307 (`src/lib/supabase/session.ts:24`, `getClaims`).
- [x] Code: Die Rückkehr nach dem Login läuft über `sichererRueckkehrPfad`, nur interne Pfade (`konto.rules.ts:39-45`, `konto.actions.ts:148,173`; Test `konto.actions.test.ts:127`).

#### AC-7: Jede Person sieht und ändert nur ihre eigenen Daten
- [x] anon-Proben: `GET profiles` liefert `[]`. PATCH, POST und DELETE auf `profiles` liefern 42501. `profile_fuer_mitglieder`, `anmelde_zaehler` und die RPCs `anmelde_zaehler_lesen`/`_erhoehen`/`profil_vollstaendig` liefern 42501.
- [x] Policies: `20261113150000_profiles.sql:17-31`, Spalten-Grants in `20261116120000_profil_felder.sql:46-49`.
- [!] NICHT VERIFIZIERT: eingeloggt die Zeile einer anderen Person lesen oder ändern. Nur mit zwei Konten möglich, Aufgabe fürs Team.

#### AC-8: Sperre nach 5 Fehlversuchen bzw. 5 Link-Anfragen je E-Mail in 15 Minuten
- [x] Link-Anfragen, Laufzeit: Für eine Adresse liefern Anfrage 1–5 den Bot-Schutz-Fehler, ab der 6. kommt „Zu viele Versuche. Versuch es in 15 Minuten erneut.“ (`konto.rules.ts:18-21`, `konto.actions.ts:72-80`).
- [x] Fehlversuche seriell: im App-Pfad vorhanden (`konto.actions.ts:152,165`, `src/lib/rate-limit.ts:28-35`). Test `konto.actions.test.ts:140` („sperrt nach 5 Fehlversuchen“) ist grün.
- [ ] BUG-1 (High): Die Sperre gilt nicht auf dem direkten Supabase-Login.
- [ ] BUG-2 (High): Die `[user]`-Aufgabe T6 ist offen.
- [ ] BUG-5 (Medium): Parallele Versuche umgehen die Sperre.
- [ ] BUG-4 (Medium): Fremde Adressen lassen sich ohne Captcha sperren.
- [!] NICHT VERIFIZIERT: die Sperre nach 5 echten Fehlversuchen zur Laufzeit. Ein Fehlversuch zählt erst mit gültigem Captcha.

#### AC-9: Höchstens 20 Anfragen je IP und Stunde
- [x] Laufzeit: Mit fester IP werden Anfrage 1–20 bearbeitet, die 21. liefert „Von deinem Netzwerk kamen gerade sehr viele Anfragen …“ (`rate-limit.ts:24`).
- [ ] BUG-3 (Medium): Die IP kommt aus einem Header, den der Client selbst setzen kann. Ein anderer `X-Forwarded-For`-Wert hebt die Grenze sofort auf.

#### AC-10: Keine Aussage darüber, ob ein Konto existiert
- [x] Anmelden: Alle Fehler außer „nicht bestätigt“, „zu viele“ und Bot-Schutz ergeben die Sammelmeldung „E-Mail oder Passwort stimmt nicht.“ (`konto.rules.ts:64-84`, Test `konto.rules.test.ts:37`). Vor dem Captcha bekam jede Adresse dieselbe Antwort.
- [x] Registrieren mit vorhandener Adresse liefert dieselbe Bestätigung (`konto.actions.ts:118-119`, Test `konto.rules.test.ts:52`).
- [ ] BUG-6 (Medium): Supabases Mail-Grenze bekommt eine eigene Meldung und verrät so vorhandene Konten.
- [!] NICHT VERIFIZIERT: Antwortzeiten für bekannte und unbekannte Adressen. Nur mit echtem Konto und Captcha messbar.

#### AC-11: CAPTCHA bei Registrierung, Login und Passwort vergessen
- [x] Laufzeit, Supabase direkt ohne Token: `/auth/v1/token?grant_type=password`, `/signup`, `/otp`, `/recover` und `/resend` liefern 400 `captcha_failed`.
- [x] Laufzeit, App: Ohne Token kommt „Bitte warte kurz, bis der Bot-Schutz bestätigt ist.“, mit gefälschtem Token „Der Bot-Schutz hat nicht geklappt …“.
- [x] Das Widget `cf-turnstile` steht im HTML von `/anmelden`, `/registrieren` und `/passwort-vergessen`.
- [x] Massen-Registrierung ohne gelöstes Captcha ist auf keinem Weg möglich.

#### AC-12: Formulare senden per POST, keine Zugangsdaten in der URL
- [x] SSR-HTML: `<form … method="post">` auf `/anmelden`, `/registrieren`, `/passwort-vergessen` und `/auth/passwort-neu`. `method="POST"` auf `/auth/bestaetigen`, `bestaetigung-erneut-senden.tsx:18` und `konto-einstellungen.tsx:34,66`.
- [x] Die Absende-Buttons sind im SSR `disabled`, bis Turnstile bereit ist. In URLs stehen nur `weiter`, `token_hash` und `type`.
- [x] Schutz gegen CSRF: Eine Server Action mit fremdem `Origin` liefert 500 „Invalid Server Actions request“.

#### AC-13: Konto löschen
- [x] Code: Die Fotos und Beitragsbilder werden gelöscht, dann `auth.admin.deleteUser` (`konto.data.ts:17-32`). Das Profil hängt per Cascade am Konto (`profiles.sql:5`). Dialog mit Bestätigung in `konto-einstellungen.tsx:48-75`, Test `konto-einstellungen.test.tsx:20`.
- [x] Zugriffsschutz: Ohne Nutzer folgt `redirect('/anmelden')` (`konto.actions.ts:268-270`), gelöscht wird immer nur die eigene ID.
- [ ] BUG-8 (Medium): Ab der 101. Datei bleiben Bilder liegen.
- [!] NICHT VERIFIZIERT: Löschen eingeloggt zur Laufzeit.

#### AC-14: Datendownload
- [x] Gestrichen laut Spec (2026-11-16). Test `konto-einstellungen.test.tsx:9` bestätigt, dass es keinen Download gibt. `/konto/export` leitet ausgeloggt zum Login, eine Route gibt es nicht (Build-Liste).

#### AC-15: Zustimmung zu Nutzungsbedingungen und Datenschutz
- [x] SSR `/registrieren`: Links auf `/nutzungsbedingungen` und `/datenschutz` (beide 200), Checkbox vorhanden. Registrieren ohne Haken liefert serverseitig „Bitte akzeptiere die Nutzungsbedingungen.“ (`konto.schema.ts:34`).
- [ ] BUG-10 (Low): Auf Datenbankebene wird die Zustimmung nicht erzwungen.

#### AC-16: Passwort mindestens 8 Zeichen
- [x] Server: 7 Zeichen liefern „Dein Passwort braucht mindestens 8 Zeichen.“, 73 Zeichen „… höchstens 72 Zeichen“, auch bei `neuesPasswortSetzen`. Tests `registrierungs-formular.test.tsx:34`, `passwort-formulare.test.tsx:42`.
- [!] NICHT VERIFIZIERT: die Mindestlänge in Supabase selbst (T9). Nicht über die öffentliche API abfragbar. Prüfen unter Supabase → Authentication → Sign In / Providers → Email → Minimum password length.

#### AC-17: Unbestätigtes Konto beim Login
- [x] Code: `email_not_confirmed` wird zum Hinweis „bestätigen“ mit „Bestätigungslink erneut senden“ (`konto.rules.ts:73-74`, `anmelde-formular.tsx:45,92-94`). Tests `anmelde-formular.test.tsx:56`, `konto.actions.test.ts:146`.
- [!] NICHT VERIFIZIERT: Laufzeit, braucht ein unbestätigtes Konto.

#### AC-18: Passwort vergessen
- [x] Code: `verifyOtp(recovery)`, dann `updateUser`, dann `signOut({scope:'others'})` (`konto.actions.ts:238-266`). Test `konto.actions.test.ts:201`. Ein ungültiger Link liefert serverseitig „Dieser Link ist abgelaufen …“ (Laufzeit).
- [ ] BUG-7 (Medium): Ein abgelehntes neues Passwort verbraucht den Link.
- [!] NICHT VERIFIZIERT: Mail, neues Passwort, und dass das alte Passwort danach nicht mehr gilt (T22).

#### AC-19: Passwortfelder, Passwort-Manager, Anzeigen-Schalter
- [x] SSR: `type="password"` mit `autoComplete="current-password"` bzw. `"new-password"`. Umschalter mit `aria-pressed` (`passwort-feld.tsx:24-33`, Test `passwort-feld.test.tsx:5`).
- [!] NICHT VERIFIZIERT: ob ein Passwort-Manager speichert und ausfüllt. Braucht einen Browser.

## Edge Cases

#### EC-1: Mehrere Bestätigungslinks, nur der neueste gilt
- [!] NICHT VERIFIZIERT: Dafür braucht es zwei echte Mails. Laut design.md:258 liegt die Garantie bei Supabase Auth, im Projektcode ist nichts zu zitieren.
- [ ] BUG-6: Das Begleitversprechen „dieselbe Bestätigung bei erneuter Anforderung binnen 60 s“ ist im Code gebrochen.

#### EC-2: Bestätigung auf einem anderen Gerät
- [x] Code: `token_hash` + `verifyOtp` (`konto.actions.ts:226`) braucht keinen PKCE-Verifier vom Registrierungsgerät.
- [!] NICHT VERIFIZIERT: Laufzeit.

#### EC-3: Server oder Netz nicht erreichbar
- [x] Serverseitig: Supabase-5xx, ein ausgefallener Zähler oder geworfene Fehler ergeben „Da ist gerade etwas schiefgelaufen …“ (`konto.actions.ts:109-116,194-196`, `rate-limit.ts:22`; Test `konto.actions.test.ts:120`).
- [ ] BUG-9 (Medium): Bei Netzausfall im Browser stürzt die Seite ohne Fehlergrenze ab.

#### EC-4: Doppelt abschicken
- [x] Garantie: Der Button ist während des Sendens gesperrt (`registrierungs-formular.tsx:125`, `turnstile-feld.tsx:21-28`). Die E-Mail ist in Supabase Auth eindeutig, der Profil-PK ist die Konto-ID mit `on conflict do nothing`.

#### EC-5: Was mit den Daten bei Kontolöschung passiert
- [x] Schema: Nachrichten bleiben anonymisiert (`nachrichten.absender_id … on delete set null`, `20261116150000_chats.sql:51`). Beiträge werden gelöscht (`wissensbeitraege.autor_id … on delete cascade`, `20261116190000_wissensbeitraege.sql:6`). Teilnahmen werden per Cascade gelöscht. Bei Meldungen wird der Personenbezug auf null gesetzt (`chats.sql:37,62-63`).

#### EC-6: Sitzung läuft ab
- [x] Navigation: 307 mit `weiter` (Laufzeit). Der Proxy erneuert die Sitzung (`session.ts:24`).
- [ ] BUG-9: Eine Server Action ohne Sitzung bekommt eine rohe 307, danach antwortet das Ziel mit 409 „Server Action unavailable“. Ohne Fehlergrenze gehen die Eingaben verloren.

#### EC-7: Schon registrierte Adresse
- [x] `email_exists` und `user_already_exists` werden als Erfolg behandelt (`konto.rules.ts`). Tests `konto.rules.test.ts:52`, `konto.actions.test.ts:77`. Siehe aber BUG-6.

## Sicherheits-Audit

- [x] Authentifizierung: Ohne Login gibt es keinen Zugriff. Alle geschützten Routen liefern 307, auch mit gefälschtem JWT oder Müll-Cookie. Pfadvarianten liefern 404.
- [x] Autorisierung für Besucher (anon): RLS lehnt Lesen und Schreiben auf `profiles`, `anmelde_zaehler` und die RPCs ab (siehe AC-7).
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei eingeloggten Nutzern. Aufgabe fürs Team.
- [x] Eingabevalidierung: `<script>…@example.invalid`, `x' OR 1=1--@…` und `' OR '1'='1` werden serverseitig von Zod abgelehnt (`konto.schema.ts:12-16`). `dangerouslySetInnerHTML` kommt in `src` nicht vor. Datenzugriffe laufen parametrisiert über PostgREST.
- [!] Rate Limiting auf normalen Endpunkten (`neuesPasswortSetzen`, `adresseBestaetigen`, `abmelden`, `kontoLoeschenAktion`): NICHT VERIFIZIERT, nicht implementiert (optional für MVP). Die token_hash-Prüfung begrenzt Supabase pro IP.
- [ ] Brute Force: BUG-1 (High), BUG-3, BUG-4, BUG-5 (Medium). Erreicht wurden 23 Versuche über die App: 1–20 lehnte das Captcha ab, ab 21 die IP-Grenze. Ohne gelöstes Captcha ging es auf keinem Weg weiter. Supabases eigenes Limit pro IP ist die Untergrenze, keine Antwort im Sinne von `security.md`.
- [ ] Konto-Enumeration: BUG-6 (Medium). Die Login-Meldung selbst ist einheitlich.
- [x] Massen-Registrierung: blockiert durch das Captcha im App-Pfad und direkt (AC-11).
- [x] Zugangsdaten nie in der URL: Alle Auth-Formulare senden per POST (AC-12).
- [x] Keine Secrets im Client-Bundle: `grep -rlE "service_role|sb_secret_|SUPABASE_SERVICE_ROLE_KEY|BREVO|xkeysib-|sk_live|PRIVATE KEY" .next/static` findet nur den Library-Code und die Präfix-Prüfung `startsWith("sb_secret_")`. Kein JWT, nur `sb_publishable_` und der öffentliche Turnstile-Site-Key. Git-Historie: 0 Treffer. `npm audit --omit=dev`: 0 Schwachstellen.
- [x] Sensible Daten in Antworten: Action-Antworten enthalten nur `status`, `meldung`, `feldFehler` und die eingegebene E-Mail, keine Stacktraces.
- [!] Security-Header (X-Frame-Options, nosniff, Referrer-Policy, HSTS): NICHT VERIFIZIERT, go-live. Lokal ist keiner gesetzt (`next.config.ts` ohne `headers()`). Ohne Header lassen sich die Login-Seite und der Dialog „Konto löschen“ einbetten (Clickjacking). `/deploy` muss sie setzen und gegen die Live-URL prüfen.

## Regression

- [x] Test-Suite (einmal vor dem Fan-out): `npm test` → 76 Dateien, 416 Tests bestanden, EXIT 0. In `src` gibt es kein `.skip`, `.only` oder `.todo`. Produktions-Build: EXIT 0.
- [x] Es gibt keine Features mit Status „Deployed“.
- [x] Mitbenutzte Abläufe ausgeloggt geprüft:
  - PROJ-1: Startseite mit Links zu Registrieren und Anmelden, Rechtsseiten 200.
  - Proxy-Schutz aller Bereiche von PROJ-3 bis PROJ-9.
  - `/wissen` → 308.
- [!] Keine E2E-Suite vorhanden. Übersprungen, kein Browser installiert.

## Unit-Tests aus diesem QA-Lauf

- Keine neuen. Die isolierte Logik ist schon abgedeckt: `konto.rules.test.ts`, `konto.schema`- und Formular-Tests, `src/lib/rate-limit.test.ts` und `konto.actions.test.ts`. Die gefundenen Bugs liegen in der Reihenfolge der Aufrufe und an der Grenze zum Anbieter, nicht in ungetesteter reiner Logik.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] **T22, Browser-Durchlauf** Registrieren → Mail → Bestätigen → Login → Abmelden → Passwort vergessen: betrifft AC-1 (Mail), AC-2, AC-5, AC-17, AC-18, EC-1, EC-2. Keine Testkonten, Turnstile blockt den Agenten. **Aufgabe fürs Team.**
- [!] Sperre nach 5 echten Fehlversuchen (AC-8): Zum Testen ein Testkonto 6× mit falschem Passwort anmelden. Beim 6. Versuch muss „Zu viele Versuche…“ erscheinen.
- [!] Antwortzeiten bekannte gegen unbekannte Adresse (AC-10). Hinweis: `konto.actions.ts:190` wartet auf `resetPasswordForEmail`, design.md:201 sagt etwas anderes. Bitte messen.
- [!] Autorisierung zwischen zwei eingeloggten Nutzern (AC-7), Abmelden (AC-5) und Konto löschen (AC-13) zur Laufzeit.
- [!] Supabase-Einstellungen, die die öffentliche API nicht zeigt: Passwort-Mindestlänge 8 (T9), Mailgrenze (T6, siehe BUG-2).
- [!] **T23, T24 `[user go-live]`** (eigener SMTP, Live-Adressen, Turnstile-Hostname): NOT VERIFIED, go-live, wird bei `/deploy` gemacht und geprüft. Im Test bestätigt sind Captcha-Pflicht und `mailer_autoconfirm:false`. Nur im Test gilt: Der eingebaute Mailversand lehnt Nicht-Team-Adressen mit `email_address_not_authorized` ab, was einen Enumerationsunterschied ergibt. Mit eigenem SMTP fällt das weg.
- [!] Ob der spätere Host `X-Forwarded-For` überschreibt (BUG-3): Das Deploy-Ziel ist noch offen.
- [!] Security-Header: Aufgabe von `/deploy`.
- [!] Passwort-Manager (AC-19), Cross-Browser, Responsive bei 375 / 768 / 1440 px, Fokus: kein Browser.

## Gefundene Bugs

#### BUG-1: Sperre je Konto gilt nicht auf dem direkten Supabase-Login
- **Severity:** High
- **Status:** Closed (2026-12-07, re-verifiziert: vom Team angenommenes Restrisiko, Vertrag per `/refine` geändert (AC-8 eingegrenzt, AC-21); Captcha auf dem direkten Weg belegt)
- **Class:** Eigener Missbrauchsschutz nur im App-Pfad, während der Auth-Endpunkt des Anbieters mit dem öffentlichen Schlüssel erreichbar bleibt.
- **Sweep:** `grep -rnE "auth\.(signInWithPassword|signUp|resetPasswordForEmail|resend)\(" src | grep -v test` → 4 Treffer (`konto.actions.ts:100,155,204,211`). Alle Abläufe sind auch direkt beim Anbieter aufrufbar. `anmelde_zaehler` wird nur in `konto.actions.ts:150-165` angefasst.
- **Schritte:**
  1. Den öffentlichen Schlüssel aus dem Client-Bundle nehmen.
  2. `POST https://xqaspevwojyqahjkuxty.supabase.co/auth/v1/token?grant_type=password` mit E-Mail, Passwort und einem gelösten Turnstile-Token, beliebig oft.
  3. Erwartet (AC-8, `security.md`): Nach 5 Fehlversuchen je Konto ist 15 Minuten Schluss.
  4. Tatsächlich: Auf diesem Weg prüfen nur das Captcha und Supabases eigenes Limit je IP. Der App-Zähler bleibt unberührt. Mit Captcha-Lösediensten und verteilten IPs ist Raten je Konto unbegrenzt.
- **Hinweis:** Laufzeit bis zum Captcha belegt (`captcha_failed` ist die einzige Ablehnung). Weiter ging es ohne gelöstes Token nicht. Die Behebung braucht eine Architekturentscheidung, z. B. einen Auth-Hook beim Anbieter oder eine Sperre auf Datenbank-Ebene. Das ist eine Sache für `/build` bzw. `/refine`.

#### BUG-2: `[user]`-Aufgabe T6 (Mailgrenzen in Supabase) ist offen
- **Severity:** High (Regel: offene `[user]`-Aufgabe auf einem Credential-Pfad)
- **Status:** Closed (2026-12-07, re-verifiziert: T6 abgehakt, Ergebnis vermerkt (2 Mails je Stunde, mit eingebautem Versand nicht einstellbar); Rest go-live, siehe BUG-15)
- **Class:** Offene Dashboard-Einstellung auf dem Anmelde- und Passwort-Pfad
- **Sweep:** `grep -n "^- \[ \] T[0-9]* \[user\] " features/PROJ-2-benutzerkonto-login/tasks.md` → 1 Treffer (T6)
- **Schritte:**
  1. Supabase (Dev-Projekt) → Authentication → Rate Limits → „Rate limit for sending emails“ ablesen. Es sollen mindestens 5 je 15 Minuten sein.
  2. T6 in `tasks.md` abhaken.
- **Hinweis:** T6 ist kein Schutz gegen Raten. Die Aufgabe stellt sicher, dass Supabases Mailquote nicht vor der eigenen Grenze greift, sonst sieht ein echter Nutzer „in einer Stunde“ statt „15 Minuten“. Mit dem eingebauten Mailversand ist die Quote evtl. nicht einstellbar. Dann bitte so vermerken, das schließt den Bug.

#### BUG-3: IP-Grenze per `X-Forwarded-For` umgehbar
- **Severity:** Medium. Wird zu High, falls der gewählte Host den Header nicht überschreibt; Vercel überschreibt ihn, Hostinger ist ungeprüft.
- **Status:** Deferred (2026-12-07, re-verifiziert: im Code behoben, letzter XFF-Eintrag wird gezählt; Abschluss hängt am Proxy des Hosts → go-live, siehe BUG-21)
- **Class:** Client-IP aus einem Header gelesen, den der Client selbst setzen kann
- **Sweep:** `grep -rn "x-forwarded-for" src | grep -v test` → 1 Treffer (`konto.actions.ts:65`)
- **Schritte:**
  1. 21 Anfragen mit `X-Forwarded-For: 198.51.100.41` schicken. Die 21. ist gesperrt.
  2. Dieselbe Anfrage mit `198.51.100.42` geht sofort wieder durch.
  3. Umgekehrt lässt sich jede fremde IP gezielt sperren (siehe BUG-4).

#### BUG-4: Zähler zählen vor der Captcha-Prüfung
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Missbrauchszähler vor der Bot- bzw. Echtheitsprüfung erhöht
- **Sweep:** `grep -n "await grenzeUeberschritten" src/features/konto/konto.actions.ts` → 3 Treffer (Zeilen 96, 150, 188)
- **Schritte:**
  1. 5× „Passwort vergessen“ für eine fremde Adresse mit `cf-turnstile-response=fake-token` absenden.
  2. Erwartet: Ohne gelöstes Captcha zählt nichts.
  3. Tatsächlich: Ab der 6. Anfrage sind „Passwort vergessen“, „Registrieren“ und „erneut senden“ für diese Adresse 15 Minuten gesperrt, und das lässt sich wiederholen.
  4. 20 Anfragen ohne Captcha sperren eine geteilte IP (z. B. das Campus-WLAN) eine Stunde lang.

#### BUG-5: Fehlversuch-Sperre ist nicht atomar (prüfen, dann zählen)
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Check-then-act statt atomarem Reservieren des Versuchs
- **Sweep:** `grep -rn "istGesperrt(" src | grep -v test` → 1 Aufrufstelle (`konto.actions.ts:152`)
- **Schritte:**
  1. Parallel mehrere Anmeldeversuche mit gültigem Captcha abschicken.
  2. Alle passieren `istGesperrt`, bevor `zaehle` (Zeile 165) läuft. Mehr als 5 Versuche je Fenster sind möglich.
  3. design.md:263 („kein Versuch geht am Zähler vorbei“) gilt fürs Zählen, nicht fürs Sperren.
  4. Nicht provoziert, aus dem Code belegt.

#### BUG-6: Konto-Enumeration über Supabases Mail-Grenze
- **Severity:** Medium (Regel: Meldung verrät, ob ein Konto existiert)
- **Status:** Closed (2026-12-07, re-verifiziert: `linkFehler` gibt bei Mail-Grenze `null`, Test rot→grün)
- **Class:** Konto-abhängiger Fehlercode des Auth-Anbieters wird an der Oberfläche unterschieden
- **Sweep:** `grep -n over_email_send_rate_limit src/features/konto/konto.rules.ts` → 2 Treffer. Betroffen ist Zeile 93 (`linkFehler`); Zeile 76 ist der Login und unkritisch.
- **Schritte (Team, mit Captcha):**
  1. „Passwort vergessen“ für eine Team-Adresse zweimal binnen 60 s abschicken. Die zweite Meldung ist „Gerade wurden zu viele Mails verschickt …“.
  2. Dasselbe für eine unbekannte Adresse ergibt zweimal „Wenn es ein Konto …“.
  3. Erwartet (AC-10, design.md:258): dieselbe Bestätigung. Der Test `konto.rules.test.ts:59` schreibt das Fehlverhalten fest.
- **Hinweis:** Aus dem Code und dem bekannten Verhalten von Supabase Auth abgeleitet, zur Laufzeit nicht provoziert.

#### BUG-7: Abgelehntes neues Passwort verbraucht den Reset-Link
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Einmal-Token wird eingelöst, bevor die davon abhängige Operation sicher gelingt
- **Sweep:** `grep -n verifyOtp src/features/konto/konto.actions.ts` → 2 Treffer, betroffen ist Zeile 250
- **Schritte:**
  1. Den Passwort-Link öffnen und das bisherige Passwort eingeben. Ergebnis: „Bitte wähl ein anderes Passwort als bisher.“
  2. Ein neues Passwort eingeben. Ergebnis: „Link abgelaufen oder schon benutzt“.
  3. Nebenbei ist die Person über die Recovery-Sitzung eingeloggt, ohne ein neues Passwort gesetzt zu haben.

#### BUG-8: Kontolöschung lässt ab der 101. Datei Bilder liegen
- **Severity:** Medium (personenbezogene Bilder bleiben nach der Löschung, DSGVO)
- **Status:** Closed (2026-12-07, re-verifiziert: Storage seitenweise gelistet, Sweep 3/3 mit limit/offset, Test rot→grün)
- **Class:** Storage-`list` ohne Paginierung
- **Sweep:** `grep -rn "\.list(" src | grep -v test` → 3 Treffer (`konto.data.ts:22`, `profil.actions.ts:51`, `wissen.actions.ts:39`)
- **Schritte:**
  1. Ein Konto hat mehr als 100 Beitragsbilder unter `<id>/` (bis zu 10 je Beitrag).
  2. Konto löschen.
  3. `list(nutzerId)` liefert ohne `limit` nur 100 Einträge (Standard von storage-js). Der Rest bleibt im Bucket.

#### BUG-9: Keine Fehlergrenze. Server-Action-Fehler (offline, abgelaufene Sitzung) lassen die Seite abstürzen
- **Severity:** Medium
- **Status:** Closed (2026-12-07, re-verifiziert: `error.tsx`/`global-error.tsx`, alle 12 `useActionState` über `abgesichert`, Test rot→grün; Restklasse siehe BUG-17)
- **Class:** Unbehandelte Ablehnung von Server Actions und fehlende Fehlergrenze. Gleiche Klasse wie PROJ-3 BUG-1/BUG-3.
- **Sweep:** `find src/app -name error.tsx -o -name global-error.tsx` → 0; `grep -rl useActionState src | grep -v .test.` → 12 Dateien
- **Schritte:**
  1. Eine Seite mit Formular öffnen und das Netzwerk trennen. Alternativ die Sitzung auf einem anderen Gerät beenden.
  2. Absenden.
  3. Erwartet (EC-3, EC-6): Hinweis, die Eingaben bleiben erhalten.
  4. Tatsächlich laut Code und curl (307, dann 409 `x-nextjs-action-not-found`): die Standard-Fehlerseite von Next, die Eingaben sind weg. Im Browser nicht beobachtet.

#### BUG-10: Zustimmung zu den Nutzungsbedingungen nur im App-Code erzwungen
- **Severity:** Low
- **Status:** Deferred
- **Class:** Pflichtzustimmung ohne zweite, unabhängige Prüfung auf Datenbank-Ebene
- **Sweep:** none
- **Schritte:** Registrierung direkt über `/auth/v1/signup` mit gelöstem Captcha ergibt ein Konto mit `terms_accepted_at = null`. Bewusst so in design.md:293 und als offene Frage dokumentiert. `security.md` verlangt aber zwei unabhängige Prüfungen.

#### BUG-11: E-Mail- und Passwortprüfung erst nach dem Verlassen des Felds
- **Severity:** Low
- **Status:** Deferred
- **Class:** Validierungsmodus `onTouched` statt Prüfung beim Tippen (Heuristik 5)
- **Sweep:** `grep -rn 'mode: "onTouched"' src | grep -v .test.` → 5 Treffer (4 in PROJ-2, 1 in PROJ-4 `profil-formular.tsx`)
- **Schritte:** In `/registrieren` ins leere E-Mail-Feld tippen. Erst beim Verlassen des Felds erscheint die Meldung.

#### BUG-12: Unbekannte 4xx-Fehler des Anbieters gelten als Erfolg
- **Severity:** Low (aus dem Code, nicht provoziert)
- **Status:** Deferred
- **Class:** Sammelfall „alles andere = Erfolg“ verschluckt echte Eingabefehler
- **Sweep:** `sed -n 86,102p src/features/konto/konto.rules.ts` → 1 Funktion (`linkFehler`)
- **Schritte:**
  1. Registrieren mit einem Passwort aus 72 Zeichen mit Umlauten, also mehr als 72 Bytes.
  2. Supabase lehnt ab (`validation_failed`).
  3. Die Person sieht trotzdem „Schau in dein Postfach“, und es kommt keine Mail.

#### BUG-13: Meldung zum ungültigen Link erst nach dem Absenden
- **Severity:** Low (Abweichung zwischen Spec und design.md)
- **Status:** Deferred
- **Class:** Spec und Design widersprechen sich im Zeitpunkt der Meldung
- **Sweep:** none
- **Schritte:** `/auth/passwort-neu?token_hash=abc` öffnen. Das Formular erscheint normal, „abgelaufen“ erst nach dem Absenden. Die Spec sagt „wenn er geöffnet wird“. Klären per `/refine PROJ-2`.

#### BUG-14: IP-Grenze aus T25 trifft alle Anmeldungen über die App gemeinsam (gefunden 2026-12-07, zweiter Lauf)
- **Severity:** High (abgeleitet, nicht provoziert): Korrekte Anmeldungen und Registrierungen werden abgelehnt (AC-1, AC-3). Wer 10 Versuche mit gelösten Captchas schickt, sperrt für 5 Minuten alle Nutzer aus.
- **Status:** Closed (2026-12-07, re-verifiziert: Grenze auf 150 je 5 Min, Doku einheitlich; gleiche Klasse bei Token-Verifikationen als BUG-16)
- **Class:** Plattform-Ratenlimit je IP auf serverseitig weitergeleitete Aufrufe gesetzt, die alle von einer gemeinsamen Server-IP kommen
- **Sweep:** `grep -rnE "auth\.(signInWithPassword|signUp|resetPasswordForEmail|resend)\(" src | grep -v test` → 4 Treffer. Von „sign ups and sign ins“ betroffen sind `konto.actions.ts:100` und `:155`. `grep -rniE "forwarded|x-real-ip" src/lib/supabase/*.ts` → 0 Treffer: `src/lib/supabase/server.ts` gibt die IP der Nutzer nicht weiter.
- **Schritte:**
  1. Alle Konto-Aufrufe laufen als Server Action (`konto.actions.ts:1`). Supabase sieht dabei die IP des Next-Servers, nicht die der Nutzer.
  2. Mit „Rate limit for sign ups and sign ins“ = 10 je 5 Minuten (T25) hat die ganze App zusammen höchstens 10 Anmeldungen und Registrierungen je 5 Minuten.
  3. Erwartet: Nur Raten von einer IP wird gebremst. So steht es in `design.md`: „10 lässt genug Luft für viele Studis hinter einer Hochschul-IP“.
  4. Tatsächlich laut Code: Der 11. Versuch bekommt `over_request_rate_limit`. Die App zeigt „Zu viele Versuche. Versuch es in 15 Minuten erneut“ (`konto.rules.ts:75-77`), auch bei richtigem Passwort.
- **Bestätigen ohne Fluten:** Supabase → Logs → Auth → die Remote-IP einer Anmeldung über die App ablesen. Ist es die IP des Servers bzw. des Entwicklungsrechners, gilt der Befund.
- **Lösungswege (Entscheidung des Teams):**
  - die Grenze aus T25 wieder anheben,
  - oder die Nutzer-IP an Supabase weitergeben, falls der Anbieter das für Server-Aufrufe unterstützt.

#### BUG-15: Live-Schritte stecken in abgehakten `[user]`-Aufgaben (gefunden 2026-12-07, zweiter Lauf)
- **Severity:** Low
- **Status:** Closed (2026-12-07, re-verifiziert: T26/T27 als `[user go-live]`; neue Instanz BUG-21)
- **Class:** Produktionsschritt nicht als `[user go-live]`-Aufgabe geführt
- **Sweep:** `grep -nE "^- \[x\] T[0-9]+ \[user\].*(Livegang|go-live|Live-Projekt)" features/PROJ-2-benutzerkonto-login/tasks.md` → 2 Treffer (T6 `:18`, T25 `:65`)
- **Schritte:**
  1. In T6 steckt: nach dem eigenen Mailversand mindestens 5 Mails je 15 Minuten einstellen.
  2. In T25 steckt: dieselbe Grenze im Live-Projekt setzen.
  3. Beide Schritte stehen nur als Notiz in einer abgehakten Aufgabe. T23 und T24 nennen sie nicht. `/deploy` liest `docs/go-live-uebergabe.md` nicht (grep 0 Treffer) und könnte sie übersehen.
  4. Lösung: als eigene `[user go-live]`-Aufgaben führen.

#### BUG-16: Supabase-Grenze für Token-Verifikationen trifft alle Bestätigungen und Passwort-Resets gemeinsam (gefunden 2026-12-07, dritter Lauf)
- **Severity:** High (abgeleitet, nicht provoziert; gleiche Begründung wie BUG-14: korrekte Vorgänge werden abgelehnt)
- **Status:** Closed (2026-12-07, re-verifiziert: Grenze „token verifications“ 150 je 5 Min (T28 Dev, T29 go-live), Doku einheitlich; Rest Token-Refresh als BUG-23)
- **Class:** Plattform-Ratenlimit je IP auf serverseitig weitergeleitete Aufrufe, die alle von der Server-IP kommen (Klasse von BUG-14; der Fix von BUG-14 hat sie nicht gesweept)
- **Sweep:** `grep -rnE "auth\.(verifyOtp|getClaims|refreshSession)\(" src | grep -v test` → 4 Treffer:
  - `konto.actions.ts:235` und `:259`: `/verify`. Standard bei Supabase sind 30 je 5 Minuten und IP.
  - `session.ts:24` und `nutzer.ts:10`: Token-Refresh. Standard 150 je 5 Minuten, geringeres Risiko.
- **Schritte:**
  1. `design.md:228` sagt „Standardwerte lassen“. `verifyOtp` läuft als Server Action (`konto.actions.ts:1`) und damit von der Server-IP. `src/lib/supabase/server.ts` gibt keine Nutzer-IP weiter.
  2. Mehr als 30 Personen bestätigen innerhalb von 5 Minuten ihren Link oder setzen ihr Passwort neu, z. B. nach dem Start-Mailing.
  3. Der 31. Aufruf bekommt eine 429. `konto.actions.ts:236` bzw. `:260` zeigt dann „Dieser Link ist abgelaufen oder wurde schon benutzt.“
  4. Die Person fordert einen neuen Link an und verbraucht damit die Mail-Quote.
- **Bestätigen:** Supabase → Authentication → Rate Limits → „Rate limit for token verifications“ ablesen und in den Auth-Logs die Remote-IP eines `/verify` prüfen.

#### BUG-17: Der Action-Wrapper meldet „Keine Verbindung – deine Eingaben sind noch da“ auch bei abgelaufener Sitzung, ohne Eingaben und bei Serverfehlern (gefunden 2026-12-07, dritter Lauf, in den Läufen zu PROJ-2, 6, 7 und 9)
- **Severity:** Medium (EC-6, Heuristik 9: Die Ursache ist falsch benannt. Bei abgelaufener Sitzung scheitert jeder weitere Versuch, bis man sich in einem anderen Tab neu anmeldet.)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Ein Fehlertext für jeden Action-Aufruf, unabhängig von der Ursache. Dazu antwortet der Proxy auf Action-POSTs ohne Sitzung mit einer rohen 307, die der Action-Client nicht lesen kann.
- **Sweep:**
  - `grep -rnE "abgesichert\(|sicherAufrufen\(|weiterwerfen\(" src --include='*.ts' --include='*.tsx' | grep -v '\.test\.' | grep -v src/lib/server-aktion.ts` → 27 Aufrufstellen mit derselben Meldung (`server-aktion.ts:7`)
  - `grep -n "NextResponse.redirect" src/proxy.ts` → 1 Treffer (`:11`, gilt für alle Methoden)
- **Schritte:**
  1. `curl -i -L -X POST http://localhost:3000/profil/bearbeiten -H "Next-Action: <ID>" -H "Origin: http://localhost:3000"` ohne Cookie ergibt 307 zu `/anmelden`, danach 200 `application/json` `{}`.
  2. Der Client wirft „An unexpected response was received from the server.“ (`server-action-reducer.js:137-141`). Daraus macht `abgesichert` die Meldung „Keine Verbindung – deine Eingaben sind noch da …“.
  3. Erwartet laut EC-6: Weiterleitung zum Login, oder eine Meldung, dass man sich neu anmelden muss.
- **Weitere Fälle derselben Meldung:**
  - Aktionen ohne Eingaben: `mitglied-dialog.tsx:23`, `chat-hinweis.tsx:26,30`, die Löschdialoge, `gruppen-karte.tsx:31`, `beitrag-ansicht.tsx:40` u. a.
  - Echte Serverausnahmen werden ebenfalls als „Keine Verbindung“ gemeldet.

#### BUG-18: Ist die Mail-Quote aufgebraucht, erscheint eine Erfolgsmeldung, obwohl keine Mail kommt (gefunden 2026-12-07, dritter Lauf)
- **Severity:** Medium (Spec-Konflikt AC-10 gegen EC-3, per `/refine PROJ-2` zu klären)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Der Sammelfall „alles andere ist Erfolg“ verschluckt echte Fehler (Klasse von BUG-12, durch den BUG-6-Fix erweitert)
- **Sweep:** `sed -n 86,101p src/features/konto/konto.rules.ts` → 1 Funktion (`linkFehler`)
- **Schritte:**
  1. Im Testprojekt gelten 2 Mails je Stunde für das ganze Projekt (T6).
  2. Ab der 3. Registrierung in der Stunde zeigt die App „Schau in dein Postfach …“, eine Mail kommt aber nicht.
  3. EC-3 verlangt eine verständliche Fehlermeldung, wenn der Mailversand scheitert.
- **Hinweis:** Die Supabase-Grenze „sending emails“ gilt je Stunde für das ganze Projekt. Der Wert aus T26 („mindestens 5 je 15 Minuten“, also 20 je Stunde) wäre für einen Start-Ansturm zu knapp.

#### BUG-19: „Neuen Link senden“ verliert bei einem Netzfehler die getippte E-Mail (gefunden 2026-12-07, dritter Lauf)
- **Severity:** Low
- **Status:** Deferred
- **Class:** Ein Formular mit `action={…}` wird von React nach der Action zurückgesetzt. Der Fehlerzustand des Wrappers kennt die neue Eingabe nicht (`server-aktion.ts:51-53` gibt nur `vorher` zurück).
- **Sweep:** `grep -rln "<form action={" src | xargs grep -ln defaultValue` → 1 Treffer (`bestaetigung-erneut-senden.tsx:19,30`)
- **Schritte:** Auf `/auth/bestaetigen` eine E-Mail tippen und bei Netzfehler absenden. Es erscheint „Keine Verbindung“, das Feld ist danach leer (Wegwerf-Probe). Bei einem Fehler vom Server bleibt die E-Mail stehen.

#### BUG-20: Absenden vor der Hydration tut auf `/auth/bestaetigen` nichts (gefunden 2026-12-07, dritter Lauf)
- **Severity:** Low
- **Status:** Deferred
- **Class:** Ein Client-Wrapper um die Server Action nimmt die Progressive Enhancement weg
- **Sweep:** `grep -rnE "<form action=\{(aktion|loeschen)\}" src/features/konto` → 3 Treffer. Wirksam ist nur `bestaetigen-seite.tsx:29`, die anderen brauchen ohnehin JavaScript.
- **Schritte:**
  1. `curl -s "http://localhost:3000/auth/bestaetigen?token_hash=abc&type=email" | grep '<form'` liefert `action="javascript:throw …"` und keine `$ACTION`-Felder.
  2. Der Knopf ist im SSR aktiv, ein Klick vor der Hydration bewirkt nichts.
  3. `design.md:210` verspricht „auch ohne JavaScript“.
- **Ähnlich, älter:** Auf `/auth/passwort-neu` ist der Knopf im SSR ebenfalls aktiv. Ein Klick vor der Hydration schickt das Passwort per nativem POST im Body an die Seite. Dort geht es verloren, in der URL landet es nicht.

#### BUG-21: Die Go-live-Prüfung der echten Nutzer-IP (BUG-3) ist keine `[user go-live]`-Aufgabe (gefunden 2026-12-07, dritter Lauf)
- **Severity:** Low
- **Status:** Deferred
- **Class:** Produktionsschritt nicht als `[user go-live]`-Aufgabe geführt (Klasse von BUG-15)
- **Sweep:** `grep -n "PROJ-2" docs/go-live-uebergabe.md | grep -vE "T[0-9]+"` → 2 Treffer, relevant ist `:49`
- **Schritte:**
  1. `/deploy` sammelt nur die `[user go-live]`-Zeilen aus `tasks.md` und kennt `docs/go-live-uebergabe.md` nicht.
  2. Der beschriebene Prüfweg „im Server-Log ansehen, welche IP ankommt“ setzt voraus, dass die App die IP protokolliert. `clientIp()` loggt nichts (`konto.actions.ts:69-73`).

#### BUG-22: Nach einem Transportfehler bleiben veraltete Feldfehler stehen (gefunden 2026-12-07, dritter Lauf, im Lauf zu PROJ-9)
- **Severity:** Low (nur per Code-Inspektion)
- **Status:** Deferred
- **Class:** Der Fehlerzustand nach einem Transportfehler übernimmt alte `feldFehler`
- **Sweep:** `server-aktion.ts:24` (`{ ...vorher, status: "fehler", … }`), dazu 12 `abgesichert(`-Stellen. 11 Client-Dateien nutzen `feldFehler`.
- **Schritte:** Ein Formular hat Feldfehler, der Nutzer behebt sie, dann bricht beim Absenden die Verbindung ab. Die behobenen Feldfehler werden wieder angezeigt, z. B. in `beitrag-formular.tsx:51`.

#### BUG-23: Die Supabase-Grenze für den Token-Refresh gilt für alle Nutzer zusammen (gefunden 2026-12-07, vierter Lauf)
- **Severity:** Medium (abgeleitet, nicht provoziert)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Plattform-Ratenlimit je IP auf serverseitig weitergeleitete Aufrufe (Klasse von BUG-14 und BUG-16)
- **Sweep:** `grep -rnE "auth\.getClaims\(" src | grep -v test` → 2 Treffer (`session.ts:24`, `nutzer.ts:10`)
- **Schritte:**
  1. `session.ts:24` ruft bei jedem Request im Proxy `getClaims()` auf (Matcher `proxy.ts:18`). Ist das Token abgelaufen, wird es von der Server-IP aus erneuert.
  2. Tokens laufen nach einer Stunde ab (`jwt_expiry = 3600`). Eine Anmeldewelle von bis zu 150 je 5 Minuten führt eine Stunde später zu mindestens 150 Refreshes je 5 Minuten.
  3. Der Standard „Rate limit for token refreshes“ liegt bei 150 je 5 Minuten (lokal `supabase/config.toml:210`). Wird er erreicht, meldet Supabase 429. auth-js verwirft dann vermutlich die Sitzung, und das Mitglied ist abgemeldet. Dass auth-js so reagiert, ist nicht verifiziert.
- **Lösung:** Die Grenze anheben, z. B. auf 450 je 5 Minuten, im Dev-Projekt plus eine `[user go-live]`-Aufgabe. Oder es als Entscheidung in `spec.md` festhalten.

#### BUG-24: Die höhere Grenze für Token-Verifikationen erleichtert das Raten von OTP-Codes auf dem direkten Weg (gefunden 2026-12-07, vierter Lauf)
- **Severity:** Medium (Sicherheit, abgeleitet; Entscheidung des Teams)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Plattform-Grenze je IP angehoben, ohne Ausgleich auf dem direkten Weg
- **Sweep:** none (Dashboard-Einstellung)
- **Schritte:**
  1. `POST /auth/v1/verify` mit E-Mail und 6-stelligem Code verlangt kein Captcha. Nur das Anfordern des Codes (`recover`, `otp`) ist durch Captcha geschützt.
  2. Lokal gelten `otp_length = 6` und `otp_expiry = 3600` (`config.toml:241,243`).
  3. Mit 150 statt 30 Versuchen je 5 Minuten sind pro IP und Lebensdauer eines Codes etwa 1800 statt 360 Versuche möglich. Ein verteilter Angriff wächst mit der Zahl der IPs. Über einen Recovery-Code wäre eine Kontoübernahme denkbar.
- **Nicht verifiziert:** ob Supabase Fehlversuche je Code zählt.
- **Lösung (eine davon):**
  - Supabase → Authentication → Sign In / Providers → Email → „Email OTP Length“ auf 8 bis 10 setzen.
  - Die Ablaufzeit verkürzen.
  - Das Restrisiko wie bei AC-21 in `spec.md` festhalten.

#### BUG-25: Token-Verifikation falsch zugeordnet: AC-12 statt AC-18 (gefunden 2026-12-07, vierter Lauf)
- **Severity:** Low (Doku, Kette AC → Task → Test)
- **Status:** Deferred
- **Class:** Falsche AC-Zuordnung
- **Sweep:** `grep -rn "token verifications" features docs | grep -c "AC-12"` → 3 Treffer (`design.md:230`, `tasks.md:68`, `tasks.md:69`)
- **Schritte:** Passwort-Reset ist AC-18. AC-12 ist die POST-Regel.

#### BUG-26: Veraltete Doku neben den geänderten Grenzwerten (gefunden 2026-12-07, vierter Lauf)
- **Severity:** Low (Doku)
- **Status:** Deferred
- **Class:** Veraltete Doku neben geänderten Grenzwerten
- **Sweep:** `grep -rn "Standardwerte lassen" features/PROJ-2-benutzerkonto-login` → 2 Treffer (`design.md:228`, `tasks.md:18`)
- **Schritte:**
  1. `design.md:228` sagt weiter „Standardwerte lassen“, direkt neben den angehobenen Grenzen (`:229-230`).
  2. `docs/go-live-uebergabe.md:45` begründet T29 nur mit Bestätigungslinks, Passwort-Resets fehlen.
  3. `tasks.md:60` sagt „T5 und T6 sind offen“, beide sind aber abgehakt.
  4. `supabase/config.toml:212,214` (lokaler Stack) steht noch auf 30.

## Weitere Hinweise (kein Bug)
- `design.md` nennt noch `/konto`, `/konto/export` und den Datendownload (AC-14 gestrichen). Der Kommentar in `konto.actions.ts:103` zum Profil-Trigger ist veraltet.
- Der Proxy prüft das Token lokal (`getClaims`). Nach `signOut({scope:'others'})` gelten andere Geräte bis zum Ablauf des Access-Tokens als eingeloggt. Das ist ein bewusster Trade-off laut PROJ-3 design.md.

## Zusammenfassung (Lauf 2026-11-17)
- **Acceptance Criteria:** 19 AC (AC-14 gestrichen) und 7 EC.
  - Fehlerhaft: AC-8 (High), AC-9, AC-10, AC-13, AC-18, EC-3, EC-6 (Medium) sowie Low-Abweichungen bei AC-3, AC-4 und AC-15.
  - Bestanden (Laufzeit bzw. Code): AC-1 bis AC-7, AC-11, AC-12, AC-16, AC-17, AC-19, EC-2, EC-4, EC-5 und EC-7. Davon sind die eingeloggten bzw. mailabhängigen Teile NICHT VERIFIZIERT (T22).
- **Bugs:** 13 insgesamt (0 Critical, 2 High, 7 Medium, 4 Low). Open: 2, Deferred: 11. Für die Medium-Bugs schlägt die QA Open vor, die Entscheidung liegt beim Team.
- **Sicherheit:** 8 von 13 Prüfungen verifiziert, 2 als Bug (Brute Force, Enumeration), 3 NICHT VERIFIZIERT (Autorisierung zwischen zwei Nutzern, Rate Limiting auf normalen Endpunkten, Security-Header → `/deploy`).
- **Production Ready:** **NEIN.** Es gibt 2 High-Bugs (BUG-1, BUG-2).
- **Empfehlung:**
  1. BUG-2 ist schnell geschlossen: Einstellung ablesen und T6 abhaken.
  2. BUG-1 braucht eine Entscheidung, wie die Sperre je Konto auch am direkten Supabase-Zugang greift (`/refine PROJ-2` oder `/build PROJ-2`).
  3. Danach `/qa PROJ-2` als Re-Verifikation.
  4. Unabhängig davon den Browser-Durchlauf T22 durch das Team machen lassen.

> „Production Ready“ bezieht sich nur auf gefundene Bugs. Die NICHT VERIFIZIERT-Punkte oben bleiben offen.
