# QA-Testergebnisse – PROJ-5 Dashboard

**Getestet:** 2026-12-07 (Re-Verifikation; voriger Lauf 2026-12-07 (frühere Läufe desselben Tages))
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI). Zwei unabhängige `qa-engineer`-Läufe (Akzeptanz; Sicherheit + Regression), zusammengeführt von der /qa-Session.
**Scope:** `re-verification` – `git diff --stat dded431..HEAD` (Usertesting-Runde 2026-12-07), Details im ersten Abschnitt

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
>
> **Rahmen:** Das Dashboard liegt hinter dem Login. Es gibt keine Testkonten, und Turnstile blockt den Agenten. Belegt ist deshalb alles über Code, Migrationen und Unit-Tests sowie über Proben als Besucher. Das Laufzeitverhalten eingeloggt ist **NICHT VERIFIZIERT** und eine Aufgabe fürs Team.
> AC-2, AC-3, AC-4, AC-5, AC-11, AC-13, AC-14 und EC-1 sind laut Spec gestrichen. Der Rückbau ist geprüft: `neuigkeiten.tsx`, `dashboard.demo.ts`, `einstiege.tsx` und `vorschau.tsx` gibt es nicht mehr. Test `dashboard-seite.test.tsx:19`.

## Re-Verifikation 2026-12-07, Bug-Batch vor dem Start (Stand `ba548b2`)

**Umfang:** `git diff --stat 1babffa..HEAD` (Commits `6fd26a0` bis `ba548b2`). Für PROJ-5 betroffen:
- `src/features/dashboard/einstiegs-kacheln.tsx`: `opacity-90` entfernt
- `src/features/chats/chats.data.ts`: `chatKennzahlen`
- neue bzw. erweiterte Tests: `dashboard.data.test.ts`, `einstiegs-kacheln.test.tsx`, `chats.data.test.ts`

Keine Migrationen. Geprüft sind die behobenen BUG-7 und BUG-8, ihre Klassen, AC-17 und AC-18.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf (Akzeptanz, Sicherheit, Regression), zusammengeführt von der /qa-Session. Die Gegenproben liefen gegen den alten Code aus `1babffa`, in einer Kopie im Scratchpad.

**Testsuite:** einmal vorab mit `npm test`: 86 Dateien, 525/525 grün. `npm run build`: EXIT 0.

**Browser:** vom Team im Browser bestätigt (2026-12-07, nach den Fixes).

### Behobene Bugs
- **BUG-7: Closed.**
  - Sweep `grep -rnE "const \{ (data|count) \} = " src --include='*.data.ts'` → 8 Treffer, vorher 9. Die Stelle für AC-18 ist weg. Die übrigen 8 speisen keine Kachelzahl und gehören zu BUG-2 (Deferred).
  - Verhalten: `chats.data.ts:255-257` wirft bei Fehler oder `count === null`. `dashboard.data.ts:25-31` fängt das ab und gibt `null` zurück. `dashboard-seite.tsx:68-70` rendert dann nichts.
  - Der Test fängt den Bug: `chats.data.test.ts` („wirft, wenn die Mitglieder nicht gezählt werden können“) ist mit `chats.data.ts` aus `1babffa` rot und auf HEAD grün.
  - Hinweis: Der neue `dashboard.data.test.ts` mockt `chatKennzahlen`. Er belegt nur, dass der Fehler abgefangen wird.
- **BUG-8: Closed.**
  - Sweep → 29 Treffer, `einstiegs-kacheln.tsx` ist nicht mehr dabei. Die übrigen sind `disabled:`-Zustände, shadcn-Komponenten, die nicht eingebunden sind, und Bilder.
  - Eine Textstelle derselben Klasse liegt in PROJ-7 (`chat-fenster.tsx:247`) und ist dort als BUG-27 erfasst.
  - Kontrast aller Kacheltexte, nach WCAG aus den Tokens in `globals.css:73-94` gerechnet:

    | Kachel | Kontrast | mit Hover |
    |---|---|---|
    | Rot | 5,01:1 | 6,91:1 |
    | Grau | 15,70:1 | 14,28:1 |
    | Weiß | 18,38:1 | 15,70:1 |
    | Icon-Kreise | ab 12,50:1 | |

    Der alte Stand lag bei 4,19:1.
  - Der Test fängt den Bug: `einstiegs-kacheln.test.tsx` („zeigt die Sätze mit voller Deckkraft …“) ist mit dem Stand `1babffa` rot und auf HEAD grün.

### Acceptance Criteria
- [x] **AC-17:**
  - Drei Kacheln, jeweils ganz verlinkt, mit Fokus-Ring und Hover (`einstiegs-kacheln.tsx:11-55`).
  - Kontrast siehe oben.
  - `npx vitest run` mit `dashboard.data.test.ts`, `einstiegs-kacheln.test.tsx`, `chats.data.test.ts` und `dashboard-seite.test.tsx`: 29/29 grün.
  - Im Browser vom Team bestätigt (2026-12-07, nach den Fixes).
- [x] **AC-18:**
  - Die Zahl steht in `Suspense` mit einem `aria-hidden`-Platzhalter.
  - Schlägt eine Zählung fehl (Mitglieder, Chats oder Beiträge), gibt es `null`. Die Kachel bleibt dann ohne Zahl und ohne Fehlermeldung.
  - Tests: `dashboard.data.test.ts:17-20` und `chats.data.test.ts`.
  - [ ] BUG-12 (Low): Die Beitragszahl wird bei `count === null` ohne Fehler zu 0.
- [x] **AC-8 (Regression):** Ohne Login antworten `/dashboard`, `/dashboard/mitglieder`, `/dashboard/chats` und `/dashboard/beitraege` mit 307, auch mit dem Header `RSC: 1`.
- Hinweis ohne Bug: Mitglieder- und Chatzahl teilen sich ein Promise (`dashboard.data.ts:21`). Scheitert nur die Mitgliederzählung, fehlt auch die Chatzahl. Das ist mit AC-18 vereinbar.

### Sicherheit
- [x] **Auth-Bypass:** 307 als Besucher (siehe oben). Die Datenschicht `profile_fuer_mitglieder` ist für `anon` gesperrt (`…jahrgang_studienbeginn.sql:36-37`).
- [x] **Fehlertexte:** Die neue Exception (`chats.data.ts:256`) wird auf dem Server abgefangen (`dashboard.data.ts:30`) und erreicht den Client nicht.
- Nicht anwendbar: Injection, Brute Force, Zugangsdaten in der URL, Rate Limiting. Der Diff hat keinen neuen Endpunkt und kein Formular.

### Regression
- [x] Suite 525/525 grün. Kein Feature steht auf „Deployed“.
- [x] `/` → 200, `/anmelden` → 200, `/gibtsnicht` → 404 (neue `not-found.tsx`).
- [x] `chatKennzahlen` hat nur einen Aufrufer.

### Nicht verifiziert
- Eingeloggte Laufzeit mit echten Zahlen und provoziertem Zählfehler: Es gibt kein Testkonto. Das Team hat im Browser bestätigt, dass alles normal aussieht.
- Kontrast im Browser gemessen: Die Werte sind nur gerechnet.
- Darstellung bei bestimmten Breiten: Das Team hat keine Breite genannt.

### Zusammenfassung (2026-12-07, Bug-Batch)
- **Bugs:**
  - Closed: BUG-7, BUG-8.
  - Neu: BUG-12 (Low, Deferred).
  - Offen: 0 Critical, 0 High, 2 Medium (BUG-1, BUG-2), 6 Low.
  - Open: 0, Deferred: 8.
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs, und beide Fixes sind mit Tests belegt, die auf dem alten Code rot sind.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-12-07 (frühere Läufe desselben Tages).** Unverändert seit 2026-12-07 (frühere Läufe desselben Tages), in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Re-Verifikation 2026-12-07 (Usertesting-Runde)

**Umfang:** `git diff --stat dded431..HEAD`.

Produktionsdateien im Diff:
- `src/features/dashboard/dashboard-seite.tsx`
- `src/features/dashboard/dashboard.data.ts`
- `src/features/dashboard/dashboard.rules.ts`
- `src/features/dashboard/beitrags-vorschau.tsx`
- `src/features/dashboard/einstiegs-kacheln.tsx` (neu)
- `src/components/kachel.tsx` (die schwarze Variante ist entfernt)

Gelöscht wurden `chat-vorschau.tsx` und `kennzahlen.tsx`.

Neu sind AC-17, AC-18 und AC-19. AC-15 ist gestrichen, AC-10 ist durch AC-17 ersetzt, AC-16 ist neu gefasst. Keine Migrationen im Diff.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf mit Akzeptanz, Sicherheit und Regression, zusammengeführt von der /qa-Session. Die /qa-Session hat zwei Befunde selbst nachgeprüft:
- den Mitglieder-Fehlerpfad (`chats.data.ts:250-255`)
- die Klasse `opacity-90` (`einstiegs-kacheln.tsx:64`)

**Testsuite:** einmal vorab mit `npm test` gelaufen, 479/479 grün. `npm run build` mit EXIT 0.

**Eingeloggt und mobil:** Das Team hat die eingeloggten Seiten im Browser geprüft, am Desktop und bei 360 px. **Vom Team im Browser bestätigt (2026-12-07).** Die Tablet-Breite (768–860 px) war nicht Teil dieser Bestätigung.

### Acceptance Criteria (neu bzw. vom Diff berührt)

#### AC-17: Drei Einstiegs-Kacheln
- [x] Drei Kacheln: Mitglieder, Chats und Beiträge, jeweils mit Icon, Titel, Satz und Ziel. Beleg: `src/features/dashboard/einstiegs-kacheln.tsx:11-36`.
- [x] Die ganze Kachel ist ein Link mit `focus-visible:ring-2` und Hover-Zustand (`:48-55`). Ein Raster, ab `sm` dreispaltig (`:45`).
- [x] Reihenfolge Begrüßung → Kacheln → Profil-Hinweis. Beleg: `dashboard-seite.tsx:18-47`.
- [x] Zahlwörter in Einzahl und Mehrzahl: `dashboard.rules.ts:18-28`, Test `dashboard.rules.test.ts:23-36`.
- [x] „Aktiv“ heißt: eine Nachricht in den letzten 30 Tagen (`chats.data.ts:248,252`). Beiträge werden nur gezählt (`head: true`, `wissen.data.ts:128-133`).
- [x] Tests: `einstiegs-kacheln.test.tsx:11-52`, `dashboard-seite.test.tsx:35-43,56-68`.
- [x] Darstellung, Hover und Fokus am Desktop und bei 360 px: vom Team im Browser bestätigt (2026-12-07).
- [ ] BUG-8 (Medium): Der Satz auf der roten Chats-Kachel unterschreitet den Kontrast AA. Siehe unten.

#### AC-18: Zahl lädt oder fehlt
- [x] Die Kacheln sind sofort Links. Nur die Zahl steht in `Suspense`, mit einem `aria-hidden`-Platzhalter (`dashboard-seite.tsx:60-66`).
- [x] Ein Fehler bei der Beitragszahl lässt die Zahl wegfallen (`dashboard.data.ts:24-31`, `dashboard-seite.tsx:70`). Tests: `dashboard-seite.test.tsx:70-74`, `einstiegs-kacheln.test.tsx:31-36`.
- [ ] BUG-7 (Medium): Scheitert die Mitglieder-Zählung, steht „0 Mitglieder im Netzwerk“ statt nichts. Siehe unten.

#### AC-19: Keine Chat-Vorschau
- [x] `chat-vorschau.tsx` und der zugehörige Test sind gelöscht. `grep -rnE "chat-vorschau|ChatVorschau" src` ergibt 0 Treffer. Test: `dashboard-seite.test.tsx:50-54`.
- [x] Die Zahl der ungelesenen Chats steht weiter in der Seitenleiste (`dashboard-seitenleiste.tsx:44-48`, PROJ-7 AC-10).

#### AC-15 (gestrichen)
- [x] Im Code ist alles zurückgebaut (Sweep oben).
- [ ] BUG-9 (Low): Spec und Design verweisen noch auf die entfernte Vorschau.

#### AC-16: Neueste Beiträge
- [x] Links auf `/dashboard/beitraege`, `/dashboard/beitraege/${id}` und `/dashboard/beitraege/neu`. Belege: `beitrags-vorschau.tsx:17,23,29`, Test `beitrags-vorschau.test.tsx:20-34`.
- [x] Ohne Login antworten alle Ziele mit 307 und dem richtigen `weiter=`. Die alten Adressen leiten mit 308 weiter (curl).

#### AC-1, AC-6, AC-7, AC-9, AC-12, EC-2, EC-3
- [x] AC-1: Begrüßung, `dashboard-seite.tsx:18-22`, Test `:19-27`.
- [x] AC-6: Profil-Hinweis nach den Kacheln, `dashboard-seite.tsx:33-47`. BUG-5 bleibt.
- [x] AC-7: Skeleton und Fehlergrenze für die Beitrags-Vorschau, `dashboard-seite.tsx:51-55`. BUG-1 bleibt.
- [x] AC-9: Das Logo führt auf `/dashboard` (`kopfzeile.tsx:59`).
- [x] AC-12: keine Demo-Daten und kein Demo-Badge, Test `dashboard-seite.test.tsx:67`.
- [x] EC-2: `dashboard.rules.ts:5-8`, Test `dashboard.rules.test.ts:9-12`.
- [x] EC-3: „999+“, `dashboard.rules.ts:11-13,25-28`, Test `:34-36`.
- [!] NICHT VERIFIZIERT, Tablet-Breite. Aus den Klassen gerechnet besteht folgender Verdacht:
  - Bei etwa 768–856 px ist jede Kachel nur rund 112 px breit. Der Titel „MITGLIEDER“ in 24 px könnte überstehen.
  - Der Untertitel (AC-1, `md:whitespace-nowrap`) könnte bei 768–840 px über die Spalte ragen.
  - Gemessen ist beides nicht. Bitte bei Tablet-Breite ansehen.

#### Design-Regel „keine schwarzen Flächen“
- [x] Die schwarze Variante ist aus `kachel.tsx` entfernt (`:6,11-15`).
- [x] Die Einstiegs-Kacheln sind grau, rot und weiß (`einstiegs-kacheln.tsx:18,26,34`), Test `einstiegs-kacheln.test.tsx:47-52`.
- [x] `bg-foreground` steht im Dashboard nur am kleinen Pfeil-Punkt.
- [ ] BUG-10 (Low): Zwischen den Abschnitten liegen gleiche Flächen übereinander, siehe unten.

AC-8 ist erneut per curl bestätigt (siehe Sicherheit). Alle übrigen AC/EC sind unverändert seit 2026-11-17 und wurden in diesem Lauf nicht erneut ausgeführt.

### Sicherheit (Diff)
- [x] **Auth-Umgehung, AC-8.** `curl -i /dashboard` ohne Sitzung ergibt 307 auf `/anmelden?weiter=%2Fdashboard`. Dasselbe Ergebnis bei diesen Varianten: `?x=1`, `/dashboard/..%2f`, `RSC: 1`, `x-middleware-subrequest`, `Next-Router-Prefetch: 1` und gefälschtes `alg:none`-Cookie. Alle Kachel- und Vorschau-Ziele liefern ebenfalls 307.
- [x] **Datenebene als Besucher.** Getestet mit dem öffentlichen Schlüssel aus dem Client-Bundle gegen das Testprojekt:
  - Count auf `wissensbeitraege` → 401
  - `profile_fuer_mitglieder` → 401
  - `rpc/meine_chats` → 401
  - `profiles` → 0 Zeilen
- [x] **Injection/XSS.** Das Dashboard hat keine Formulare und keine Server Actions. `dangerouslySetInnerHTML` kommt 0-mal vor. Titel und Namen werden als Text gerendert.
- [x] **Sensible Daten.** Kacheln und Vorschau sind Server-Komponenten. Die Zählung lädt keine Inhalte.
- [x] **Secrets im Bundle.** Im Bundle stehen nur Schutzprüfungen und die drei `NEXT_PUBLIC_*`-Werte.
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei Mitgliedern. Es gibt kein Testkonto.
- [!] NICHT VERIFIZIERT: Rate Limiting. Nicht implementiert: 30-mal `/dashboard` ergibt 30-mal 307 ohne Drosselung.
- [!] NICHT VERIFIZIERT: Brute Force. Gehört zu PROJ-2.
- [!] NICHT VERIFIZIERT: Security-Header. Werden bei `/deploy` geprüft.

### Regression
- [x] Testsuite grün, Build grün. Kein Feature steht auf „Deployed“.
- [x] Geteilte `kachel.tsx` auf der Startseite (PROJ-1): Das SSR-HTML von `/` zeigt `bg-muted`, `bg-primary` und `bg-background`, keine schwarze Kachel. `ton="schwarz"` wird nirgends mehr aufgerufen.
- [x] `/`, `/anmelden`, `/registrieren`, `/passwort-vergessen`, `/datenschutz`, `/impressum` und `/kontakt` antworten mit 200.

### Unit-Tests in diesem Lauf
Keine neuen. `zahlzeile` und die Kacheln sind schon abgedeckt (`dashboard.rules.test.ts`, `einstiegs-kacheln.test.tsx`). Für BUG-7 fehlt ein Test des Mitglieder-Fehlerfalls. Der gehört zum Fix in `/build`.

### Alte Bugs neu bewertet
- **BUG-3: Closed durch AC-19.** Die Vorschau gibt es nicht mehr. Die verbleibende Instanz derselben Klasse steht jetzt als BUG-11 (Low).
- **BUG-4: Closed (gegenstandslos).** `chat-vorschau.tsx` gibt es nicht mehr.
- **BUG-6: weiter Deferred.** Die Definition „aktiv“ steht jetzt im Vertrag (`spec.md:40`). `design.md:9-40` beschreibt aber weiter `kennzahlen.tsx`, `neuigkeiten.tsx` und `dashboard.demo.ts` (Sweep: 12 Treffer). Neu dazu kommt `design.md:114`, siehe BUG-9.
- **BUG-1, BUG-2, BUG-5: weiter Deferred.**
  - BUG-1: `bereich-fehlergrenze.tsx` ist unverändert. Sweep: jetzt 2 Aufrufer.
  - BUG-2: Sweep `grep -rnE "const \{ (data|count) \} = " src --include='*.data.ts'` → 9 Treffer. Eine dieser Stellen verletzt jetzt AC-18, das steht separat als BUG-7.
  - BUG-5: Sweep 1 Treffer, `dashboard-seite.tsx:41`.

### Nicht verifiziert in diesem Lauf
- Tablet-Breite 768–860 px (Kacheltitel, Untertitel): kein Viewport, und nicht Teil der Bestätigung des Teams.
- Kontrast im Browser gemessen: Die 4,14:1 aus BUG-8 sind gerechnet.
- Autorisierung zwischen zwei Mitgliedern: zwei Konten nötig.
- Cross-Browser.
- Rate Limiting (nicht implementiert) und Security-Header (`/deploy`).

### Zusammenfassung (2026-12-07)
- **Acceptance Criteria im Diff:**
  - Bestanden: AC-17, AC-19, AC-16, AC-1, AC-6, AC-7, AC-8, AC-9, AC-12, EC-2 und EC-3. Die Darstellung hat das Team am Desktop und bei 360 px bestätigt.
  - Teilweise fehlerhaft: AC-17 (Kontrast, BUG-8) und AC-18 (Mitgliederzahl, BUG-7).
- **Bugs:** 11 insgesamt.
  - 2 Closed: BUG-3 und BUG-4. BUG-6 ist teilweise erledigt und bleibt offen.
  - 5 neu: BUG-7 und BUG-8 (Medium), BUG-9, BUG-10 und BUG-11 (Low).
  - Offen sind damit 0 Critical, 0 High, 4 Medium (BUG-1, 2, 7, 8) und 5 Low.
  - Open: 0, Deferred: 9.
- **Sicherheit:** 5 Prüfungen im Diff verifiziert, 4 NICHT VERIFIZIERT: zwei Nutzer, Rate Limiting, Brute Force (→ PROJ-2), Header (→ `/deploy`).
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs.
- **Empfehlung:** Deploy möglich. BUG-8 (Kontrast, WCAG AA, BFSG) und BUG-7 sind kleine Änderungen. Sie lohnen sich vor dem Livegang: entweder als Open mit `/build PROJ-5` oder gesammelt mit `/build PROJ-5 deferred`. Die Tablet-Breite bitte einmal ansehen.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-11-17.** Unverändert seit 2026-11-17, in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Acceptance Criteria

#### AC-1: Begrüßung mit Vornamen und Untertitel
- [x] `src/features/dashboard/dashboard-seite.tsx:20-24`, `dashboard.rules.ts:8-11`. Test `dashboard-seite.test.tsx:13`.
- [!] NICHT VERIFIZIERT: „eine Zeile ab Tablet-Breite“. **Verdacht aus einer Rechnung**, nicht beobachtet: `whitespace-nowrap` ab md (`src/components/seitenmuster.tsx:29`). Bei 768 px bleiben neben der Seitenleiste etwa 466 px, der Satz braucht etwa 565 px. Zwischen etwa 768 und 870 px (iPad hochkant) dürfte er über die Spalte ragen. Bitte im Browser prüfen.

#### AC-6: Hinweis „Profil vervollständigen“
- [x] `dashboard-seite.tsx:26-40`, Vollständigkeitsregel `src/features/profil/profil.rules.ts:25-27`. Test `dashboard-seite.test.tsx:23`.
- [ ] BUG-5 (Low): Der Button führt auf `/profil` statt auf `/profil/bearbeiten`.
- [!] NICHT VERIFIZIERT: Laufzeit eingeloggt.

#### AC-7: Lade- und Fehlerzustand je Abschnitt
- [x] Skeletons je Abschnitt (`dashboard-seite.tsx:43-61`, `LadeZustand` mit `role="status"`). Test `dashboard-seite.test.tsx:29`. Fehler in `meineChats` und `neuesteBeitraege` landen in der Fehlergrenze.
- [ ] BUG-1 (Medium): „Erneut versuchen“ erholt sich nie, auch nicht, wenn die Daten inzwischen wieder laden.
- [ ] BUG-2 (Medium): Lesefehler werden verschluckt und als „0“ bzw. „Ehemaliges Mitglied“ angezeigt.

#### AC-8: Nur eingeloggt erreichbar
- [x] `curl /dashboard` liefert 307 auf `/anmelden?weiter=%2Fdashboard`. Dasselbe mit `?x=1`, Header `RSC: 1`, `x-middleware-subrequest`, ungültigem Cookie, gefälschtem `alg:none`-JWT und `/dashboard/..%2f`. Zweite Prüfung in `src/app/dashboard/layout.tsx:11`. Die Sitzung wird mit `getClaims()` geprüft (`src/lib/supabase/nutzer.ts:10`).

#### AC-9: Nach Login bzw. Bestätigung und über das Logo aufs Dashboard
- [x] `src/features/konto/konto.rules.ts:5`, `konto.actions.ts:148,223-229`, `src/components/kopfzeile.tsx:60`. Tests `konto.actions.test.ts:129,178,192`, `site-header.test.tsx:30`. Ausnahme: Wer ein leeres Profil hat, landet auf `/profil/bearbeiten` (PROJ-4 AC-1).
- [!] NICHT VERIFIZIERT: Laufzeit eingeloggt.

#### AC-10: Kennzahlen „Aktive Chats“, „Gruppenchats“, „Mitglieder im Netzwerk“
- [x] Labels und Raster in `kennzahlen.tsx:7-11,27`. Test `kennzahlen.test.tsx:5`.
- [x] Quellen: RPC `meine_chats` (`supabase/migrations/20261117210000_chat_hinweis.sql:74-119`, nur `status='dabei'`) und die Sicht `profile_fuer_mitglieder` (nur vollständige Profile) in `chats.data.ts:246-255`. Test `chats.data.test.ts:137-150`.
- [x] Für anon gesperrt: RPC und Sicht liefern 401 bzw. 42501.
- [ ] BUG-6 (Low): Die Definition „aktiv = letzte Nachricht in 30 Tagen“ steht nur im Code (`dashboard.data.ts:18`). Die Open Question in `spec.md:47` ist noch offen. „Aktive Chats“ zählt Gruppen mit und überschneidet sich daher mit „Gruppenchats“.
- [!] NICHT VERIFIZIERT: Zahlen gegen echte Daten, mobile Anordnung.

#### AC-12: Demo-Daten gekennzeichnet
- [x] Die Kennzahlen sind echt (`demo: false`, `dashboard.data.ts:19-21`). Das Badge bleibt für den Fall `demo: true` erhalten (`kennzahlen.tsx:21`). Tests `kennzahlen.test.tsx:12`, `dashboard-seite.test.tsx:36`. Auf dem Dashboard gibt es keine Demo-Daten mehr.

#### AC-15: Ungelesene Chats (höchstens 3) mit Bild, Link und Leer-Hinweis
- [x] `src/features/dashboard/chat-vorschau.tsx` deckt alles ab:
  - nur ungelesene, nicht stumme Chats (`:22-24`)
  - höchstens 3 Einträge (`:40`)
  - Links zum Chat bzw. zur Gruppe (`:70`)
  - „Alle Chats“ (`:51-55`)
  - „alles gelesen“ (`:28`)
  - Leer-Hinweis mit Link ins Verzeichnis (`:58-62`)

  Eigene Nachrichten setzen `zuletzt_gelesen_am` (`chats.sql:160-162`). Tests `chat-vorschau.test.tsx:21-55`.
- [x] Vorschauen zeigen nur eigene Chats: `meine_chats` und `anzahl_ungelesen` filtern auf `auth.uid()` und `status='dabei'` (`chat_hinweis.sql:74-131`). Für `public` und `anon` ist das Recht entzogen.
- [ ] BUG-4 (Low): Gruppen zeigen in der Vorschau immer das Icon statt des Gruppenbilds.
- [ ] BUG-3 (Medium): Wer den Chat-Hinweis noch nicht bestätigt hat, sieht „Noch keine Chats“, obwohl jemand geschrieben hat.
- [ ] Siehe PROJ-7: Andere Teilnehmer können per REST Lesestand, Stumm-Status und Löschzeitpunkt lesen. Die Ursache liegt in der Tabelle `chat_teilnahmen`, der Bug ist in PROJ-7 erfasst.
- [!] NICHT VERIFIZIERT: Laufzeit eingeloggt.

#### AC-16: Drei neueste Beiträge
- [x] `beitrags-vorschau.tsx` zeigt Thema, Titel, Autor:in, Datum, Link, „Alle Beiträge“ und Leer-Hinweis (`:17-44`). `neuesteBeitraege(3)` (`wissen.data.ts:99-105`). Alle Ziele liefern ohne Login 307. Für anon gesperrt (401). Test `beitrags-vorschau.test.tsx:20,31`.
- [!] NICHT VERIFIZIERT: Laufzeit eingeloggt.

## Edge Cases

#### EC-2: Ohne Vornamen „Willkommen zurück!“
- [x] `dashboard.rules.ts:8-11`. Tests `dashboard.rules.test.ts:9`, `dashboard-seite.test.tsx:23`.

#### EC-3: Große Zahlen, das Layout bricht nicht
- [x] Ab 1000 steht „999+“ (`dashboard.rules.ts:14-16`). Tests `dashboard.rules.test.ts:16`, `kennzahlen.test.tsx:17`.
- [!] NICHT VERIFIZIERT: Rendering. **Verdacht aus einer Rechnung:** Bei 768 bis 850 px bleiben je Kachel etwa 45 px für Zahl und Wort. Ohne `min-w-0` (`kennzahlen.tsx:29-36`) dürften „999+“ und „Mitglieder“ überstehen.

#### Weitere Edge Cases (aus dem Code)
- [x] Sehr langer Vorname: `.display { overflow-wrap: anywhere }` (`globals.css:131`).
- [x] HTML im Namen oder Titel wird nur als Text gerendert, kein `dangerouslySetInnerHTML`.
- [x] Nur stumme Chats ungelesen → „Du hast keine ungelesenen Nachrichten.“ (`chat-vorschau.tsx:23,28,57-63`).
- [x] Gegenüber hat das Konto gelöscht → „Ehemaliges Mitglied“ (`chats.rules.ts:15-17`).
- [x] Ein selbst gelöschter Chat zählt erst nach einer neuen Nachricht wieder (`chat_hinweis.sql:109`).

## Sicherheits-Audit

- [x] Authentifizierung: ohne Login 307. Umgehungsversuche siehe AC-8. Pfade, die der Proxy-Matcher auslässt, fängt das Layout ab.
- [x] Autorisierung für anon: `meine_chats`, `anzahl_ungelesen`, `profile_fuer_mitglieder`, `gruppen_uebersicht` und `wissensbeitraege` liefern 401/42501. `profiles` liefert `[]`.
- [x] SECURITY DEFINER: Alle 38 Funktionen haben `set search_path = ''` (awk-Sweep über die Migrationen). Die Funktionen, die nach Person auswählen, sind an `auth.uid()` gebunden. Alle erreichbaren RPCs liefern für anon 401. Nur `interessen_gueltig` ist offen, eine reine Prüffunktion.
- [ ] Autorisierung zwischen Mitgliedern: `chat_teilnahmen` gibt persönliche Zustandsspalten anderer Teilnehmer frei. Erfasst als Medium in PROJ-7.
- [!] NICHT VERIFIZIERT: Laufzeit mit fremdem JWT. Aufgabe fürs Team.
- [x] Eingabe und XSS: Das Dashboard hat keine Formulare und keine Server Actions. Die Vorschau-Daten bleiben in Server-Komponenten, an den Client gehen nur Text, `href` und signierte URLs.
- [ ] Der Parameter `?hinweis=` (Komponente aus PROJ-3) lässt die Seite mit `constructor` abstürzen. Erfasst als Low in PROJ-3 (BUG-7).
- [!] Rate Limiting: NICHT VERIFIZIERT, nicht implementiert (optional für MVP). 30× `/dashboard` und 20× `rpc/anzahl_ungelesen` liefen ohne Drosselung.
- [!] Brute Force: NICHT VERIFIZIERT. PROJ-5 prüft keine Zugangsdaten.
- [x] Keine Secrets im Client-Bundle: nur der Publishable Key und der Turnstile-Site-Key. Server-Variablen haben kein `NEXT_PUBLIC_`.
- [x] Zugangsdaten in der URL: PROJ-5 hat kein Formular.
- [!] Security-Header: NICHT VERIFIZIERT, Aufgabe von `/deploy`.

## Regression

- [x] Test-Suite (einmal vor dem Fan-out): 76 Dateien, 416 Tests bestanden, EXIT 0. Build EXIT 0. Die danach angelegte Datei `src/lib/supabase/profilfoto.test.ts` lief einzeln zusammen mit `chat-vorschau.test.tsx`: 11/11 grün.
- [x] Es gibt keine Features mit Status „Deployed“. Smoke-Test: Die öffentlichen Seiten liefern 200, die geschützten 307 mit dem richtigen `weiter=`.
- [!] NICHT VERIFIZIERT: eingeloggte Abläufe von PROJ-3, 4, 6, 7 und 9.

## Unit-Tests aus diesem QA-Lauf
- Keine neuen Tests im Repo. Für BUG-1 lief eine Wegwerf-Gegenprobe im Scratchpad (`probe-grenze/grenze.test.tsx`, schlägt fehl und belegt damit den Bug). Der bestehende Test `bereich-fehlergrenze.test.tsx:36` ist grün, obwohl der Bug besteht, weil er `kaputt=false` vor dem Klick setzt. Das sollte `/build` beim Fix korrigieren.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] Laufzeit eingeloggt für AC-1, AC-6, AC-7, AC-9, AC-10, AC-12, AC-15, AC-16, EC-2 und EC-3. **Aufgabe fürs Team.**
- [!] **Layout bei 768 / 820 / 834 px:** Zu AC-1 (Untertitel) und EC-3 (Kacheln) gibt es Verdachte aus einer Rechnung. Bitte im Browser prüfen. Bestätigt sich der Verdacht, ist es ein Medium-Bug.
- [!] Echtes Skeleton-Streaming und die Fehlergrenze mit echter RSC-Payload: kein Browser.
- [!] Zahlen gegen echte Daten: für anon gesperrt.
- [!] Security-Header: `/deploy`.

## Gefundene Bugs

#### BUG-1: „Erneut versuchen“ in der Bereichs-Fehlergrenze erholt sich nie
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Retry der Error-Boundary ohne Reset, wenn die neue Server-Payload eintrifft
- **Sweep:** `grep -rn "<BereichFehlergrenze" src` → 4 Verwendungen (3 im Dashboard, 1 in `mitglieder-verzeichnis.tsx:146`, PROJ-6)
- **Ursache:** `src/features/dashboard/bereich-fehlergrenze.tsx:19-22` setzt `fehler:false` und ruft `router.refresh()`. Das alte Kind wirft sofort erneut, und bei der neuen, fehlerfreien Payload gibt es keinen Reset. Next empfiehlt `startTransition(() => { router.refresh(); reset() })`.
- **Schritte:**
  1. Eingeloggt eine Abfrage einmal fehlschlagen lassen.
  2. Auf „Erneut versuchen“ klicken.
  3. Erwartet: Der Abschnitt lädt neu.
  4. Tatsächlich: Der Fehler bleibt bis zum kompletten Neuladen der Seite. Gegenprobe in jsdom: Kind wirft, Klick, `rerender` mit fehlerfreiem Kind → „Geladen“ erscheint nicht.

#### BUG-2: Lesefehler werden verschluckt und als 0 oder leer angezeigt
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Supabase-Lesefehler werden in Datenmodulen verworfen und als Null- oder Leerwert angezeigt
- **Sweep:** `grep -rnE "const \{ (data|count) \} = " src --include='*.data.ts'` → 9 Treffer. Relevant hier:
  - `chats.data.ts:250` (Kennzahl)
  - `chats.data.ts:241` (Ungelesen-Zähler in der Seitenleiste)
  - `wissen.data.ts:52` (Autor-Lookup)
- **Schritte:**
  1. Die Zählabfrage schlägt fehl.
  2. Erwartet (AC-7): Fehlerzustand mit „Erneut versuchen“.
  3. Tatsächlich: „0 Mitglieder im Netzwerk“, das Seitenleisten-Badge zeigt 0. Scheitert der Autor-Lookup, steht unter allen Beiträgen „Ehemaliges Mitglied“.

#### BUG-3: Unbestätigter Chat-Hinweis zeigt „Noch keine Chats“, obwohl jemand geschrieben hat
- **Severity:** Medium
- **Status:** Closed (2026-12-07, re-verifiziert: Chat-Vorschau mit AC-19 entfernt; Rest der Klasse als BUG-11)
- **Class:** Ein gesperrter Bereich wird als „leer“ dargestellt statt als „bitte erst bestätigen“
- **Sweep:** `grep -rn "chatHinweisBestaetigt" src/features/dashboard` → 0 Treffer (keine Behandlung). Die Lesepfade filtern mit `chat_hinweis_ok()` (`chat_hinweis.sql:110,128`).
- **Schritte:**
  1. Konto B hat ein vollständiges Profil, aber den Chat-Hinweis nicht bestätigt.
  2. A schreibt B an. `einzelchat_oeffnen` (`chats.sql:218-240`) prüft beim Gegenüber nur, ob das Profil vollständig ist.
  3. B öffnet `/dashboard`.
  4. Erwartet: ein Hinweis, dass eine Nachricht wartet bzw. dass B den Chat-Hinweis bestätigen soll.
  5. Tatsächlich: Kennzahlen 0/0, „Noch keine Chats. Finde Leute …“, Badge 0.

#### BUG-4: Gruppenbild fehlt in der Chat-Vorschau
- **Severity:** Low
- **Status:** Closed (2026-12-07, re-verifiziert: Chat-Vorschau mit AC-19 entfernt)
- **Class:** Der Gruppen-Avatar ignoriert das vorhandene Gruppenbild
- **Sweep:** `grep -rn 'art === "gruppe" ? (' src --include='*.tsx' | grep -v test` → 3 Treffer, nur `chat-vorschau.tsx:73` ist fehlerhaft
- **Schritte:** Eine Gruppe mit Bild hat eine ungelesene Nachricht. Die Vorschau zeigt das Icon, obwohl `fotoAdresse` gesetzt ist (`chats.data.ts:97`). AC-15 verlangt „mit Bild“.

#### BUG-5: „Profil vervollständigen“ führt zur Ansicht statt zum Formular
- **Severity:** Low (ein Klick mehr, Heuristik 7)
- **Status:** Deferred
- **Class:** Aufruf zum Handeln führt nicht direkt zum Ziel
- **Sweep:** `grep -n 'href="/profil"' src/features/dashboard/dashboard-seite.tsx` → 1 Treffer
- **Schritte:** Mit unvollständigem Profil auf „Profil vervollständigen“ klicken. Man landet auf `/profil` statt auf `/profil/bearbeiten`.

#### BUG-6: Definition „Aktive Chats“ nicht im Vertrag, design.md veraltet
- **Severity:** Low (Doku)
- **Status:** Deferred
- **Class:** Feature-Doku nicht auf den gebauten Stand nachgezogen
- **Sweep:** `grep -c -E "neuigkeiten|dashboard\.demo|demo: true|Neuigkeiten" features/PROJ-5-dashboard/design.md` → 12 Treffer. `chat-vorschau` und `beitrags-vorschau` kommen 0× vor.
- **Schritte:**
  1. `spec.md:47` (Open Question „aktiv“) klären.
  2. Die Definition „30 Tage, Gruppen eingeschlossen“ in die Spec übernehmen.
  3. `design.md` auf die echten Datenquellen nachziehen. Am besten per `/refine PROJ-5`.

#### BUG-7: Fehlgeschlagene Mitglieder-Zählung zeigt „0 Mitglieder im Netzwerk“ (gefunden 2026-12-07)
- **Severity:** Medium (verstößt gegen AC-18; dieselbe Klasse wie BUG-2)
- **Status:** Closed (2026-12-07, re-verifiziert: `chatKennzahlen` wirft bei Fehler, Kachel ohne Zahl; Test rot→grün)
- **Class:** Supabase-Lesefehler werden verworfen (`const { count } = …` ohne `error`) und als 0 angezeigt
- **Sweep:** `grep -rnE "const \{ (data|count) \} = " src --include='*.data.ts'` → 9 Treffer (siehe BUG-2). Für AC-18 relevant: `src/features/chats/chats.data.ts:250`
- **Schritte:**
  1. Die Zählabfrage auf `profile_fuer_mitglieder` schlägt fehl, z. B. durch einen Netzwerk- oder RLS-Fehler.
  2. Erwartet (AC-18): Die Mitglieder-Kachel zeigt keine Zahl.
  3. Tatsächlich: `chats.data.ts:250` verwirft den Fehler, `:254` macht daraus `count ?? 0`. Das `try/catch` in `dashboard.data.ts:25` greift nie. Die Kachel zeigt „0 Mitglieder im Netzwerk“.
- **Hinweis:** `dashboard-seite.test.tsx:70-74` deckt nur den Fehlerfall der Beitragszahl ab. Schlägt `meine_chats` fehl, verschwinden über den gemeinsamen `cache` beide Zahlen. Das ist erlaubt, koppelt sie aber unnötig.

#### BUG-8: Satz auf der roten Chats-Kachel unter dem Kontrast AA (gefunden 2026-12-07)
- **Severity:** Medium (WCAG 1.4.3, BFSG, Design-Guide `docs/design-system.md:34`)
- **Status:** Closed (2026-12-07, re-verifiziert: volle Deckkraft, rote Kachel 5,01:1; Test rot→grün)
- **Class:** Text mit reduzierter Deckkraft auf farbiger Fläche ohne Kontrastprüfung
- **Sweep:** `grep -rnE "opacity-(50|60|70|75|80|90)|text-primary-foreground/[0-9]+|text-white/[0-9]+" src --include='*.tsx' | grep -v '\.test\.'` → 1 relevanter Treffer (`einstiegs-kacheln.tsx:64`). Die übrigen Treffer sind `disabled:`-Zustände und shadcn-Interna.
- **Schritte:**
  1. `/dashboard` öffnen.
  2. Den Satz „Schreib Mitgliedern direkt oder in Gruppen.“ (`text-sm opacity-90`) auf `bg-primary` (#E2001A) messen.
  3. Erwartet: mindestens 4,5:1 für 14-px-Text.
  4. Tatsächlich, nach der WCAG-Formel gerechnet: etwa 4,1:1. Weiß mit voller Deckkraft auf Rot hätte 4,94:1.

#### BUG-9: Spec und Design nennen die entfernte Chat-Vorschau noch (gefunden 2026-12-07)
- **Severity:** Low (Doku)
- **Status:** Deferred
- **Class:** Ein entfernter Abschnitt wird in Vertrag und Design noch genannt
- **Sweep:** `grep -rn "ungelesenen Chats" features/*/spec.md features/*/design.md docs | grep -v "AC-19\|gestrichen"` → 4 Treffer. Davon ist 1 legitim: PROJ-7 `spec.md:40`, das Badge in der Seitenleiste.
- **Stellen:**
  - `features/PROJ-5-dashboard/spec.md:39`: AC-16 sagt „unter den ungelesenen Chats“.
  - `features/PROJ-5-dashboard/design.md:114`.
  - `features/PROJ-9-wissen-insights/design.md:35`.
  - `spec.md:75`: Der Eintrag im Decision Log ist überholt und nicht als überholt vermerkt.

#### BUG-10: Gleiche Flächen zwischen Abschnitten übereinander (gefunden 2026-12-07)
- **Severity:** Low (Auslegungsfrage der Design-Regel `docs/design-system.md:32`, nicht im Browser gesehen)
- **Status:** Deferred
- **Class:** Die Flächen-Regel greift nur innerhalb einer Kachelreihe, nicht zwischen Abschnitten
- **Sweep:** none
- **Stellen:**
  - Mobil, bei vollständigem Profil: Die weiße Beiträge-Kachel steht direkt über der weißen Beitrags-Vorschau (`beitrags-vorschau.tsx:10`).
  - Ab `sm`: Der graue Profil-Hinweis (`dashboard-seite.tsx:35`) steht direkt unter der grauen Mitglieder-Kachel.
- Das Team entscheidet, ob „nebeneinander“ auch „untereinander“ meint.

#### BUG-11: Ohne bestätigten Chat-Hinweis zeigt die Chats-Kachel „0 aktive Chats“ (Rest von BUG-3, 2026-12-07)
- **Severity:** Low (die Kachel führt zu den Chats, dort erscheint der Hinweis)
- **Status:** Deferred
- **Class:** Ein gesperrter Bereich wird als leer angezeigt
- **Sweep:** `grep -rn "chatHinweisBestaetigt" src/features/dashboard` → 0 Treffer
- **Schritte:**
  1. Ein Mitglied hat den Chat-Hinweis (PROJ-7) noch nicht bestätigt, jemand hat ihm geschrieben.
  2. `meine_chats` filtert dann alles weg (`supabase/migrations/20261117210000_chat_hinweis.sql:110`).
  3. Die Kachel zeigt „0 aktive Chats“.

#### BUG-12: Beitragszahl wird bei `count === null` zu 0 (gefunden 2026-12-07, Bug-Batch)
- **Severity:** Low (theoretisch: supabase-js liefert bei `head: true, count: 'exact'` ohne Fehler eine Zahl)
- **Status:** Deferred
- **Class:** Zählabfrage ohne Zahl wird als 0 angezeigt (Gegenstück zum BUG-7-Fix in `chats.data.ts:256`)
- **Sweep:** `grep -rnE "count \?\? 0" src --include='*.ts' | grep -v '\.test\.'` → 1 Treffer (`src/features/wissen/wissen.data.ts:132`)
- **Schritte:** Supabase so mocken, dass es `{ count: null, error: null }` liefert. Die Kachel zeigt dann „0 Beiträge im Netzwerk“. Erwartet wäre nach AC-18 keine Zahl.

## Weitere Hinweise (kein Bug)
- Das Dashboard ruft `meine_chats` je Aufruf zweimal auf (Kennzahlen und Vorschau, jeweils mit eigener Signier-Runde), es gibt kein `React.cache`. `neuesteBeitraege` lädt den vollen Text, obwohl nur der Titel gebraucht wird.
- Schlägt `profilUebersicht()` fehl (`src/app/dashboard/page.tsx:9`), fällt die ganze Seite aus. Das gehört zur app-weiten fehlenden `error.tsx`, siehe PROJ-3 BUG-3.

## Zusammenfassung (Lauf 2026-11-17)
- **Acceptance Criteria:** 7 aktive AC (8 gestrichen) und 2 aktive EC.
  - Mit Medium-Bug: AC-7, AC-15.
  - Mit Low-Bug: AC-6, AC-10.
  - Bestanden im Code und in den Tests: AC-1, AC-8, AC-9, AC-12, AC-16, EC-2, EC-3.
  - Per HTTP zur Laufzeit geprüft: nur AC-8. Die eingeloggte Laufzeit ist NICHT VERIFIZIERT.
- **Bugs:** 6 insgesamt (0 Critical, 0 High, 3 Medium, 3 Low). Open: 0, Deferred: 6. Bei den Medium-Bugs schlägt die QA Open vor, die Entscheidung liegt beim Team.
- **Sicherheit:** 6 von 9 Prüfungen verifiziert. 3 sind NICHT VERIFIZIERT: Rate Limiting, Brute Force (gehört zu PROJ-2) und Security-Header (gehört zu `/deploy`). Die Befunde zwischen Mitgliedern sind in PROJ-7 und PROJ-3 erfasst.
- **Production Ready:** JA. Es gibt keine Critical- oder High-Bugs. Zur Laufzeit wurde nur der Zugriffsschutz geprüft.
- **Empfehlung:** Vor dem Deploy das Dashboard eingeloggt bei 375, 768 und 1440 px durchsehen. Die beiden Layout-Verdachte gehören dazu. BUG-1 bis BUG-3 mit `/build PROJ-5 deferred` beheben.

> „Production Ready: JA“ heißt nur, dass keine Critical- oder High-Bugs gefunden wurden. Die NICHT VERIFIZIERT-Punkte bleiben offen.
