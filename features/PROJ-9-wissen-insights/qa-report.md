# QA-Testergebnisse – PROJ-9 Beiträge (früher Insights)

**Getestet:** 2026-12-07 (Re-Verifikation; voriger Lauf 2026-12-07 (frühere Läufe desselben Tages))
**App-URL:** Dev-Server dieses Repos auf http://localhost:3000 (`probe.kind: http`), einmal von der /qa-Session gestartet. Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`.
**Tester:** QA Engineer (KI). Ein unabhängiger `qa-engineer`-Lauf mit den Scopes Akzeptanz → Sicherheit → Regression, beschränkt auf den Diff, zusammengeführt von der /qa-Session. Die /qa-Session hat die Gegenprobe von BUG-24, zwei Abweichungen (BUG-27) und die Ursache von BUG-28 selbst nachgeprüft und den Production-Build gefahren.
**Scope:** `re-verification` – `git diff --stat dded431..HEAD` (Usertesting-Runde 2026-12-07), Details im ersten Abschnitt
**Scope des vierten Laufs:** Re-Verifikation des Fix-Commits `8834295` (BUG-24).
- Bezug: `git log -1 --format=%H -- features/PROJ-9-wissen-insights/qa-report.md` → `0a2740e`; `git diff --stat 0a2740e..HEAD` → 5 Dateien.
- Geänderte Produktionsdateien: `src/features/wissen/wissen.rules.ts` und `src/features/wissen/wissen.data.ts`. Dazu nur Zusätze in `wissen.rules.test.ts` und `wissen.data.test.ts` sowie eine Zeile in `design.md`.
- Keine Migration und keine geteilte Datei im Diff, deshalb lief eine Lane statt der vollen Auffächerung.
- Geprüft: BUG-24 in der Breite seiner Klasse (Sweep neu, Gegenproben aus dem Bericht, weitere präparierte Eingaben bis 1 Mio. Zeichen, ganzer Lesepfad inklusive SSR). Dazu ein differenzieller Vergleich alt (`0a2740e`) gegen neu für normale und zufällige Texte und alle AC/EC, deren Dateien den geänderten Code aufrufen (AC-1, 2, 3, 6, 8, 12, EC-2, 4, dazu die Dashboard-Kachel aus PROJ-5).
- Alles andere ist aus den früheren Berichten übernommen und als „unverändert, in diesem Lauf nicht erneut geprüft“ markiert.
- Geschlossene Bugs wurden laut Auftrag nur stichprobenartig nachgeprüft (Sweeps von BUG-1, 2, 13, 15, 17, 19).
- **Achtung, Vertrag geändert:** Während dieses Laufs wurde `spec.md` per `/refine` geändert (noch nicht committet): Der Bereich heißt jetzt „Beiträge“, neu sind AC-21 und AC-22 (Name überall, Adresse `/dashboard/beitraege`), INDEX steht auf **Planned**. Dieser Bericht prüft den Code-Stand `8834295` gegen die bisherigen AC-1 bis AC-20 und EC-1 bis EC-8. AC-21 und AC-22 sind nicht gebaut und nicht geprüft; nach `/build` braucht es ein `/qa` in voller Breite.

> Legende:
> - `[x]` in diesem Lauf geprüft (mit Beleg)
> - `[ ] BUG` als fehlerhaft belegt
> - `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
> - „unverändert“ heißt: früheres Ergebnis übernommen, nicht neu abgehakt
>
> **Rahmen:**
> - Insights liegt hinter dem Login. Es gibt keine Testkonten, und Turnstile blockt den Agenten. Eingeloggtes Laufzeitverhalten ist **NICHT VERIFIZIERT**.
> - Belegt ist über Code, die Test-Suite, Messungen mit den echten Modulen (Skripte im Scratchpad der Session: `own/`, `lane/`; alt = `git show 0a2740e:…`, neu = HEAD; `wissen.data.ts` und SSR über eine eigene Vitest-Config mit gemocktem Supabase) und Proben als Besucher. Ein Teil der Lane-Skripte wurde vom System aus dem tmp-Ordner gelöscht, die Zahlen stammen aus diesem Lauf. `git status --short` zeigte danach keine Änderung durch die Prüfung.

## Siebte Re-Verifikation 2026-12-07: BUG-29 (Stand `18cefcf`)

**Umfang:** `git diff --stat 6aee7c7..HEAD`. Die einzige geänderte Produktionsdatei ist `src/features/wissen/wissen.actions.ts` (`bilderAufraeumen`). Dazu kommt ein neuer Test in `wissen.actions.test.ts`. Migrationen sind keine dabei.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf mit Akzeptanz, Sicherheit und Regression, zusammengeführt von der /qa-Session. Die Gegenproben liefen in Kopien im Scratchpad.

**Testsuite:** einmal vorab mit `npm test`: 86 Dateien, 526/526 grün. `npm run build` endet mit EXIT 0.

### BUG-29: Closed
- **Sweep:** `grep -rnE "new Set\(\([a-z]+ \?\? \[\]\)" src | grep -v '\.test\.'` findet 0 Treffer, vorher 1.
- **Fix:** Bei `error` oder `beitraege == null` protokolliert `bilderAufraeumen` den Fehler und bricht ab, bevor `remove` erreicht wird (`wissen.actions.ts:49-58`).
- **Test fängt den Bug:** Der neue Test ist auf dem alten Code (`6aee7c7`) rot: 1 failed, `remove` wird mit zwei genutzten Bildern aufgerufen. Auf HEAD ist er grün (16/16).
- **Alle drei Aufrufer:** Die Proben laufen auf HEAD 7/7 grün, auf dem alten Code sind 4 rot.
  - Speichern bei Lesefehler: Die Weiterleitung kommt, nichts wird gelöscht.
  - Löschen bei Lesefehler (Code 57014): Die Weiterleitung `?hinweis=beitrag-geloescht` kommt, nichts wird gelöscht.
  - Verwerfen bei Fehler oder `data:null`: Nichts wird gelöscht.
- **Wenn die Storage-Liste scheitert:**
  - Liste fällt ganz aus: Nichts wird gelöscht.
  - Seite 2 fällt aus: Nur 99 ungenutzte Dateien werden entfernt, das genutzte Bild bleibt.
  - Ein Listenfehler führt also nur zu weniger Löschungen, nie zum Verlust genutzter Bilder.
- **Protokoll:** Es geht nur auf die Server-Konsole und enthält weder Nutzer-ID, Inhalt noch Pfade. `grep -rn "aufraeumen\|protokolliere" .next/static` findet 0 Treffer.
- **App-weiter Sweep der Klasse:** `grep -rnE "\.remove\(|deleteUser\(|\.delete\(\)" src | grep -v '\.test\.'` findet 7 Stellen, keine davon ist betroffen:
  - `profil.actions.ts:51-62,156`
  - `konto.data.ts:26-37`
  - `chats.actions.ts:135`
  - Die Fehler werden dort jeweils geprüft, oder der Fehlerfall führt zu keiner Löschung.

### Acceptance Criteria / Edge Cases
- [x] **EC-7 (Unit-Ebene):** Ungenutzte Bilder werden gelöscht, genutzte bleiben (`wissen.actions.test.ts:92-97` und Probe). Bei einem Lesefehler wird nichts gelöscht. Übrig gebliebene Bilder räumt der nächste Lauf auf.
- [x] **AC-6 (Unit-Ebene):** Löschen und Bearbeiten melden auch bei einem Aufräumfehler Erfolg. Ohne Sitzung leitet `/dashboard/beitraege` mit 307 weiter.
- [ ] BUG-32 (Low): Die Beiträge werden ohne Paging gelesen. Bei mehr als 1000 Beiträgen eines Mitglieds kappt PostgREST still.

### Nicht verifiziert
- Laufzeit eingeloggt (EC-7, AC-6): Es gibt kein Testkonto.

### Zusammenfassung (2026-12-07, siebter Lauf)
- **Bugs:**
  - Closed: BUG-29.
  - Neu: BUG-32 (Low, Deferred).
  - Offen: 0 Critical, 0 High, 4 Medium, 19 Low.
  - Open: 0, Deferred: 23.
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs. Der Fix ist mit einem Test belegt, der auf dem alten Code rot war.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-12-07 (frühere Läufe desselben Tages).** Unverändert seit 2026-12-07 (frühere Läufe desselben Tages), in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Sechste Re-Verifikation 2026-12-07, Bug-Batch vor dem Start (Stand `ba548b2`)

**Umfang:** `git diff 1babffa..HEAD`. Im Diff liegen diese Dateien aus PROJ-9 und aus dem geteilten Code:
- `src/features/wissen/wissen.actions.ts`, nur `alleBilder` und `bilderAufraeumen` (Klasse von PROJ-2 BUG-8)
- `beitrag-formular.tsx`, `beitrag-editor.tsx`, `beitrag-ansicht.tsx`
- neu: `src/lib/server-aktion.ts`, `src/app/error.tsx`, `src/app/global-error.tsx`, `src/hooks/use-hydriert.ts`

Keine Migrationen. Geprüft wurden der behobene BUG-3, seine Klasse und alles, was der Diff in `wissen.actions.ts` berührt.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf (Akzeptanz, Sicherheit, Regression), zusammengeführt von der /qa-Session. Die /qa-Session hat BUG-29 im Code nachgeprüft. Die Proben liefen in einer Kopie im Scratchpad, die Wegwerf-Tests sind gelöscht.

**Testsuite:** einmal vorab mit `npm test`, 86 Dateien und 525/525 grün. `npm run build`: EXIT 0.

**Browser:** vom Team im Browser bestätigt (2026-12-07, nach den Fixes).

### Behobener Bug
- **BUG-3: Closed.**
  - Sweep: Alle 12 `useActionState`-Formulare laufen über `abgesichert(…)`. Dazu kommen `error.tsx` und `global-error.tsx`.
  - In PROJ-9 bleibt nur `void beitragsbilderVerwerfen()` (`beitrag-formular.tsx:57`) ohne Absicherung. Der Aufruf hängt an keiner Transition und bringt deshalb keine Seite zum Absturz.
  - **Veröffentlichen und Speichern:** `beitrag-formular.tsx:39`. Der Test „behält bei einem Netzfehler den Beitrag …“ (`beitrag-formular.test.tsx:141`) schlägt mit dem Stand `1babffa` fehl und läuft auf HEAD grün.
  - **Löschen und Bild-Upload:** Die Proben schlagen mit dem alten Code fehl und laufen auf HEAD grün. Im Repo gibt es dafür keinen Test, das ist eine Testlücke.
  - `redirect()` und `notFound()` gehen weiterhin durch (`NEXT_`-Präfix, `server-aktion.ts:18-20`).
  - Vor der Hydration rendert das SSR `action="javascript:throw …"`. Es gibt also kein natives GET.

### Acceptance Criteria / Edge Cases
- [x] **EC-5:** Bei einem Netzwerkfehler bleibt der Inhalt erhalten, ob beim Veröffentlichen, Speichern, Löschen oder Bild-Upload. Bei abgelaufener Sitzung ebenso: `curl` mit Action-Header ohne Cookie ergibt 307, wird die Weiterleitung verfolgt, 200 `{}`. Der Client fängt das ab, der Inhalt bleibt. Die Meldung ist allerdings falsch, siehe PROJ-2 BUG-17.
- [x] **EC-1:**
  - `unique (autor_id, client_id)` und Upsert mit `ignoreDuplicates` sind unverändert.
  - Neu durch den Fix: Ein zweiter Versuch nach einem Transportfehler behält dieselbe Client-ID.
- [x] **AC-4 bis AC-7:** Validierung, `revalidatePath` und `redirect` sowie `.eq('autor_id', nutzer.id)` sind unverändert. Der Diff dieser Datei betrifft nur `:33-56`.
- [x] **AC-8:** Ohne Login antworten alle vier Routen mit 307, `/insights` und `/wissen` mit 308. Die Session-Prüfung steht in den Actions (`:73`, `:135`, `:159`).
- [x] **AC-14 und EC-6 (Fehlerpfad Bild-Upload):** Die Meldung erscheint im Dialog, `onEingefuegt` wird nicht aufgerufen.
- [x] **EC-7 (teilweise):** Seitenweises Auflisten ab der 101. Datei. Der Test ist mit `1babffa` rot und auf HEAD grün.
  - [ ] BUG-29 (High): Ein fehlgeschlagener Lesezugriff löscht alle Bilder des Mitglieds.
- [ ] BUG-30 (Medium): Die Fehlermeldung beim Löschen liegt hinter dem offenen Dialog.

### Sicherheit
- [x] **Auth-Bypass:** Routen mit 307/308. Actions über öffentliche Seiten liefern 200 `{}` ohne Wirkung.
- [x] **Injection:** Die Validierung ist unverändert. `alleBilder` nimmt die `nutzerId` aus der Sitzung.
- [x] **Secrets:** `git diff 1babffa..HEAD -- src | grep -E "^\+.*(process\.env|NEXT_PUBLIC|service_role|sb_secret)"` ergibt 0.
- [x] **Zugangsdaten in der URL:** kein natives GET (SSR-Probe).
- [ ] BUG-29: Datenverlust bei einem Lesefehler.
- [!] NICHT VERIFIZIERT: Autorisierung mit zwei Konten. Es gibt kein Testkonto.
- [!] NICHT VERIFIZIERT: Rate Limiting (nicht implementiert) und Security-Header (`/deploy`).

### Regression
- [x] Suite 525/525 grün. `wissen.actions.test.ts` und `beitrag-formular.test.tsx` einzeln mit HEAD: 27/27. Kein Feature hat den Status „Deployed“.

### Nicht verifiziert
- Eingeloggte Laufzeit beim Veröffentlichen, Speichern, Löschen und Upload sowie das echte Speichern in der Datenbank: Es gibt kein Testkonto. Das Team hat im Browser bestätigt, dass alles normal aussieht.
- Echter Netzabbruch im Browser.
- Weiterleitung einer Action durch den Proxy im Production-Build: nur gegen den Dev-Server geprüft.

### Zusammenfassung (2026-12-07, sechster Lauf)
- **Bugs:**
  - Closed: BUG-3.
  - Neu: BUG-29 (High), BUG-30 (Medium), BUG-31 (Low).
  - Offen: 0 Critical, 1 High, 4 Medium, 18 Low.
  - Open: 1 (BUG-29), Deferred: 22.
- **Production Ready:** **NEIN.** BUG-29 (High, Datenverlust) ist offen. Der Fehler steckt schon vor `1babffa` im Code, liegt aber in der Funktion, die dieser Diff angefasst hat. Der Fix des Batches selbst (BUG-3) ist in Ordnung.
- **Empfehlung:** Mit `/build PROJ-9` BUG-29 beheben: beim Fehler der Abfrage nichts löschen. Danach `/qa PROJ-9`. BUG-30 ist klein und passt in denselben Lauf.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-12-07 (frühere Läufe desselben Tages).** Unverändert seit 2026-12-07 (frühere Läufe desselben Tages), in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Fünfte Re-Verifikation 2026-12-07 (Usertesting-Runde: „Beiträge“, `/dashboard/beitraege`)

**Umfang:** `git log -1 --format=%H -- features/PROJ-9-wissen-insights/qa-report.md` ergibt `dded431`. Geprüft wurde `git diff --stat dded431..HEAD`. Für PROJ-9 sind das:
- `next.config.ts` (Weiterleitungen)
- die vier Seiten, verschoben nach `src/app/dashboard/beitraege/**`
- gelöscht: `src/app/insights/page.tsx`
- `src/features/wissen/{wissen.actions, wissen.data, beitrag-ansicht, beitrags-liste, beitrag-formular}.ts(x)`
- `wissen.rules.ts` und `wissen.schema.ts`: nur Kopfkommentare
- `src/features/konto/konto.rules.ts`
- Wording in `startseite.content.ts`, `datenschutz.tsx` und `dashboard/beitrags-vorschau.tsx`

Neu sind AC-21 und AC-22. Damit ist die Lücke geschlossen, die der vierte Lauf offen gelassen hatte („AC-21 und AC-22 sind nicht gebaut und nicht geprüft“). Keine Migrationen im Diff.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf mit den Scopes Akzeptanz → Sicherheit → Regression. Die /qa-Session hat die Ergebnisse zusammengeführt.

**Testsuite:** einmal vorab mit `npm test`: 78 Dateien, 479/479 grün. `npm run build` endet mit EXIT 0. In der Routenliste stehen vier `/dashboard/beitraege*`-Routen und keine `/insights`-Route mehr.

**Eingeloggt und mobil:** Das Team hat die eingeloggten Seiten am Desktop und bei 360 px im Browser geprüft: **vom Team im Browser bestätigt (2026-12-07).**

### Acceptance Criteria (neu bzw. vom Diff berührt)

#### AC-21: Der Bereich heißt überall „Beiträge“
- [x] `grep -rni insights src` findet außerhalb der Tests nur einen Treffer: das englische Wort in einem Kommentar in `startseite.content.ts:2`.
- [x] „Beiträge“ steht an diesen Stellen:
  - Seitenleiste: `dashboard-seitenleiste.tsx:15`
  - Seitentitel: `dashboard/beitraege/page.tsx:23`
  - Browser-Tabs: `page.tsx:12`, `neu/page.tsx:9`, `[id]/page.tsx:7`, `[id]/bearbeiten/page.tsx:8`
  - Zurück-Link: `beitrag-ansicht.tsx:48`
  - Leer-Zustände: `beitrags-liste.tsx:80`, `beitrags-vorschau.tsx:23`
  - Dashboard-Kachel: `einstiegs-kacheln.tsx:30`
- [x] Öffentliche Seiten per curl: `/`, `/datenschutz`, `/impressum`, `/anmelden`, `/registrieren` und `/nutzungsbedingungen` enthalten 0× „Insights“. Auf `/` steht „03 Beiträge“, auf `/datenschutz` steht „6. Beiträge“.
- [x] Eingeloggte Seiten: vom Team im Browser bestätigt (2026-12-07).

#### AC-22: Adresse `/dashboard/beitraege`, alte Adressen leiten weiter
- [x] Geprüft mit `curl -D -`, jeweils 308:
  - `/insights` → `/dashboard/beitraege`
  - `/insights/neu` → `/dashboard/beitraege/neu`
  - `/insights/abc` → `/dashboard/beitraege/abc`
  - `/insights/abc/bearbeiten` → `/dashboard/beitraege/abc/bearbeiten`
  - `/insights?q=foo&thema=tipps`: Die Parameter bleiben erhalten.
  - `/wissen…` führt direkt dorthin, ohne Umweg.
  - `/INSIGHTS` und `/Insights/neu` werden ebenfalls weitergeleitet.
- [x] Die Seiten liegen unter `src/app/dashboard/` ohne eigenes Layout. Header, Seitenleiste, `main` und Footer kommen aus `src/app/dashboard/layout.tsx:17-21`.
- [x] „Beiträge“ ist auch auf Unterseiten markiert (`dashboard-seitenleiste.tsx:19-22`, Test `dashboard-seitenleiste.test.tsx:28-32`).
- [x] Randfall: `/insights/` mit Schrägstrich am Ende braucht zwei Sprünge, weil Next den Schrägstrich vorher abschneidet. Das Ziel stimmt.

#### Vom Umzug berührte AC (Links und Ziele)
- [x] AC-1, AC-2, EC-3: Der Filter nutzt `usePathname`. Test `wissen-ansichten.test.tsx:57` erwartet `/dashboard/beitraege?thema=tipps`. Der Leer-Zustand verlinkt `/dashboard/beitraege/neu` (`beitrags-liste.tsx:82`, Test `:64`).
- [x] AC-3, AC-13: Die Ansicht rendert `BeitragAnsicht`. Der Autor-Dialog läuft über `MitgliedDialog` (Test `wissen-ansichten.test.tsx:99-103`).
- [x] AC-4: Weiterleitung auf `/dashboard/beitraege/<id>?hinweis=beitrag-veroeffentlicht` (`wissen.actions.ts:110`). `revalidatePath` läuft für `/dashboard/beitraege` und `/dashboard` (`:117-118`). Test `wissen.actions.test.ts:157`.
- [x] AC-6: Speichern führt auf `/dashboard/beitraege/<id>?hinweis=beitrag-gespeichert` (`:95`). Löschen führt auf `/dashboard/beitraege?hinweis=beitrag-geloescht` (`:138`). Test `wissen.actions.test.ts:195-197` schließt `/insights` aus. Bearbeiten-Link `beitrag-ansicht.tsx:84`. „Abbrechen“: `beitrag-formular.tsx:52`, Test `:157,164`.
- [x] AC-7: Wer nicht Autor:in ist, wird weitergeleitet (`[id]/bearbeiten/page.tsx:17`). Die Action filtert mit `.eq('autor_id', nutzer.id)` (`wissen.actions.ts:89-90,128`). Dazu RLS `20261116190000_wissensbeitraege.sql:39-44`.
- [x] AC-8: Ohne Sitzung liefern `/dashboard/beitraege`, `/neu`, `/<uuid>` und `/<uuid>/bearbeiten` jeweils 307 mit der genauen `weiter`-Adresse. Der Body hat 41 Byte und keinen Inhalt. Eine zweite Prüfung gibt es im Layout und in jeder Seite. Als Besucher gegen das Testprojekt: `GET /rest/v1/wissensbeitraege` → 401, Count → 401, Storage-Liste `beitragsbilder` → `[]`.
- [x] AC-11: Logik unverändert, nur der Rahmen ist neu (`neu/page.tsx:17-26`).
- [x] EC-1: `unique (autor_id, client_id)` und `upsert … onConflict` sind unverändert.
- [x] Neue Lesefunktion `anzahlBeitraege` (für PROJ-5 AC-17): zählt mit `head: true`. Ein Lesefehler wird geworfen statt 0 (`wissen.data.ts:127-132`, Test `wissen.data.test.ts:106-118`).

AC-5, 9, 10, 12, 14 bis 20 und EC-2, 4 bis 8: Ihre Logikdateien liegen nicht im Diff. Sie sind unverändert seit dem vierten Lauf (2026-12-07, `dded431`) und wurden in diesem Lauf nicht erneut ausgeführt.

### Sicherheit (Diff)
- [x] Auth-Bypass: siehe AC-8. `POST /dashboard/beitraege/neu` mit `Next-Action` ohne Sitzung liefert 307. `POST /insights/neu` liefert 308.
- [x] Open Redirect und Header-Injection über die Weiterleitungen:
  - `/insights//evil.com` → `/insights/evil.com`
  - `/insights/%2F%2Fevil.com` → bleibt unter `/dashboard/beitraege/`
  - `/insights/..%2F..%2Fkonto` → bleibt unter `/dashboard/beitraege/`
  - `/wissen/%0d%0aSet-Cookie:x=1` → wird kodiert, kein `Set-Cookie`
- [x] XSS: `dangerouslySetInnerHTML` kommt 0× vor. Die EC-2-Logik ist nicht im Diff.
- [x] Secrets im Bundle: Gefunden werden nur Schutzprüfungen und `sb_publishable_`. `BREVO_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY` und `MODERATION_EMAIL` werden nur auf dem Server gelesen.
- [x] Zugangsdaten in der URL: Das Formular läuft über eine Server Action (POST). Die `weiter`-Parameter enthalten nur Pfade.
- [!] NICHT VERIFIZIERT: Autorisierung mit zwei Konten zur Laufzeit. Es gibt kein Testkonto.
- [!] NICHT VERIFIZIERT: XSS- und SQL-Payloads per POST. Es gibt kein Konto.
- [!] NICHT VERIFIZIERT: Rate Limiting auf den Beitrags-Actions. Nicht implementiert.
- [!] NICHT VERIFIZIERT: Security-Header. Kommen mit `/deploy`.

### Regression
- [x] Suite und Build sind grün. Kein Feature hat den Status „Deployed“.
- [x] PROJ-1 `/` liefert 200 mit „03 Beiträge“. PROJ-2: `/anmelden` und `/registrieren` liefern 200. PROJ-3/5: `/dashboard` liefert 307.
- [x] Alte Links im Code: `grep -rnE "[\"'\`]/(wissen|insights)" src` liefert ohne Tests 0 Treffer. Alle 10 internen Links zeigen auf `/dashboard/beitraege…`.

### Unit-Tests in diesem Lauf
Keine neuen. Pfade und Namen sind in `wissen.actions.test.ts`, `wissen-ansichten.test.tsx`, `beitrag-formular.test.tsx` und `dashboard-seitenleiste.test.tsx` abgedeckt, `anzahlBeitraege` in `wissen.data.test.ts:106-118`.

### Offene und Deferred-Bugs, Sweeps neu gelaufen
- **BUG-28 (Medium): weiter Deferred.** `btrim(` kommt 2× vor (`…wissensbeitraege.sql:7,10`). `slice(0, MAX_TEXT)` gilt nur für `text` (`wissen.data.ts:41`), `titel` wird nicht gekappt (`:88`). Betroffen sind jetzt `/dashboard/beitraege` und `/dashboard`.
- **BUG-23 (Medium): weiter Deferred.** Die Stelle hat sich verschoben: `src/app/dashboard/beitraege/page.tsx:34`. `alleBeitraege` hat weiterhin kein `.limit()`.
- **BUG-20 (Low): weiter Deferred.** Sweep 7 Treffer, unverändert. Die Bearbeiten-Seite liegt jetzt unter `src/app/dashboard/beitraege/[id]/bearbeiten/page.tsx:20`.
- **BUG-26 (Low): weiter Deferred.** `laenge * 4`, 1 Treffer (`wissen.rules.ts:226`).
- **BUG-27 (Low): weiter Deferred.** In `wissen.rules.ts` hat sich nur der Kopfkommentar geändert.
- **BUG-6 (Low): weiter Deferred.** `.eq('id', id)` ohne Formatprüfung, 4 Treffer.
- **Keine neuen Bugs.** Hinweise ohne Bug:
  - Der Kommentar in `next.config.ts:4` ist veraltet („‚Wissen & Insights‘ is now ‚Insights‘“).
  - `beitrag-ansicht.tsx:47` und das `main` im Layout haben beide `pb-24`. Das ergibt möglicherweise doppelten Abstand unten, im Browser nicht gemessen.
  - Der Layout-Guard springt auf `weiter=%2Fdashboard` statt auf die genaue Adresse. Das hat keine Folge, weil Proxy und Seiten vorher genau weiterleiten.

### Nicht verifiziert in diesem Lauf
- Autorisierung mit zwei Konten und Payloads per POST: kein Testkonto.
- Rate Limiting (nicht implementiert) und Security-Header (`/deploy`).
- Cross-Browser.
- BUG-27-Gegenprobe zur Laufzeit: Es war kein `tsx` installiert. Der Code ist unverändert.

### Zusammenfassung (2026-12-07, fünfter Lauf)
- **Acceptance Criteria im Diff:** AC-21 und AC-22 bestanden, ebenso die vom Umzug berührten AC-1, 2, 3, 4, 6, 7, 8, 11, 13 und EC-1, EC-3. Bestätigt sind sie im Code, per curl, über die Tests und vom Team im Browser.
- **Bugs:** keine neuen. Insgesamt 28, davon 0 Critical und 0 High offen. Open: 0. Alle offenen Medium- und Low-Bugs sind Deferred, vor allem BUG-23 und BUG-28 (Medium).
- **Sicherheit:** 5 Prüfungen im Diff verifiziert, 4 NICHT VERIFIZIERT.
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs, und AC-21 und AC-22 sind gebaut und geprüft.
- **Empfehlung:** Deploy möglich. BUG-28 und BUG-23 betreffen jetzt auch die Übersicht im Dashboard. Am besten gesammelt mit `/build PROJ-9 deferred` beheben.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-12-07, vierte Re-Verifikation in `dded431`; davor 2026-11-17, 2026-11-19, 2026-11-22.** Unverändert seit 2026-12-07, vierte Re-Verifikation in `dded431`; davor 2026-11-17, 2026-11-19, 2026-11-22, in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Acceptance Criteria

#### AC-1: Liste mit Titel, Kurztext, Autor:in, Thema, Datum
- [x] Die Liste ruft `kurztext(b.text)` je Beitrag auf (`beitrags-liste.tsx:120`), die Daten kommen aus `alleBeitraege` → `geprueft` (`wissen.data.ts:41,68`).
- [x] **BUG-24 behoben:** Der gepolsterte Text aus dem Bericht braucht in `kurztext` 0,7–2 ms statt 413–3 472 ms (siehe BUG-24).
- [x] Bei 200 000 realistischen Markdown-Texten ist `zerlege` gleich wie in `0a2740e` (0 Abweichungen). `kurztext` weicht bei 3,6 % ab, alle in einer Unterklasse von BUG-27.
- [ ] BUG-26 (Low): Die Kurzvorschau endet bei langen Link-Adressen früh und ohne „…“.
- [ ] BUG-27 (Low): Die Kurzvorschau weicht in Grenzfällen von der Ausgabe vor dem Fix ab.
- [ ] BUG-28 (Medium): Der Titel lässt sich mit Leerzeichen beliebig aufblähen und wird beim Lesen nicht gekappt.
- [!] NICHT VERIFIZIERT: Darstellung eingeloggt.
- BUG-23 (Medium) und BUG-25 (Low) bleiben Deferred. Die Fälle aus BUG-25 liefern in HEAD dasselbe wie in `0a2740e`.

#### AC-2: Filter nach Thema und Suche
- [x] `beitraegeFiltern` (`wissen.rules.ts:245-252`) ist unverändert. Es bekommt jetzt den getrimmten, gekürzten Text. Für Beiträge aus der App ist die Eingabe gleich (Lane `kappung.lane.test.ts`: App-Weg mit 10 000 Zeichen und Umlauten → gelesen 10 000, verloren 0).
- [x] SSR der Liste mit Suche „http“ bei 500 präparierten Beiträgen: 46–48 ms (Lane).

#### AC-3: Vollständiger Beitrag mit Autor:in und Datum
- [x] `beitrag-ansicht.tsx:78` → `FormatierterText` → `zerlege`. Die Gegenproben von BUG-19 und BUG-24 rendern per SSR (`renderToString`) in ≤ 10 ms (Lane).
- [!] NICHT VERIFIZIERT: eingeloggt.
- BUG-6 (Low, Deferred) unverändert.

#### AC-4: Beitrag veröffentlichen mit Bestätigung
- Unverändert seit 2026-11-17, nicht erneut geprüft (`wissen.actions.ts` nicht im Diff). BUG-7 (Low, Deferred) besteht weiter.

#### AC-5: Pflichtfelder serverseitig geprüft
- Unverändert seit 2026-11-17, nicht erneut geprüft (`wissen.schema.ts` nicht im Diff).

#### AC-6: Bearbeiten und Löschen mit Rückfrage
- [x] Markdown-Beiträge öffnen im Editor über `markdownAlsDokument(gefunden.text)` (`beitrag-formular.tsx:40`). Die Bearbeiten-Seite bekommt den getrimmten Text (`src/app/insights/[id]/bearbeiten/page.tsx:25`).
- [x] `markdownAlsDokument` alt gegen neu: 0 Abweichungen bei 200 000 realistischen Texten. Bei Zufallstexten nur U+2028/U+2029 (BUG-27, Unterklasse d).
- Sonst unverändert seit 2026-11-19. Zur Kappung beim Bearbeiten siehe BUG-20.

#### AC-7: Nur Autor:innen ändern und löschen
- Unverändert seit 2026-11-19, nicht erneut geprüft (RLS und Actions nicht im Diff).
- Hinweis: Die Column-Grants auf `titel` und `text` (`20261116190000_wissensbeitraege.sql:25-26`) sind der Angriffsweg von BUG-24 und BUG-28.

#### AC-8: Nur eingeloggt erreichbar
- [x] `curl` (Lane) ohne Sitzung auf `/insights`, `/insights/neu`, `/insights/<uuid>`, `/insights/<uuid>/bearbeiten`, `/insights?q=%3Cscript%3E`, `/insights/abc` und `/dashboard` → 307 nach `/anmelden?weiter=…`.
- [x] `/wissen` → 308 nach `/insights`. `POST /insights/neu` mit `Next-Action` ohne Sitzung → 307.

#### AC-9, AC-10, AC-11, AC-13
- Unverändert seit 2026-11-17 bzw. 2026-11-19, nicht erneut geprüft (nicht im Diff).

#### AC-12: Formatierung (Überschrift, fett, Listen, Link)
- [x] `zerlege` liefert bei 200 000 realistischen Texten dieselbe Ausgabe wie `0a2740e` (0 Abweichungen). Bei 600 000 Zufallstexten weichen 1,2 % ab, ausschließlich mit U+2028/U+2029 in einer Zeile (BUG-27, Unterklasse d).
- [x] SSR eines Mustertexts (Lane `ssr.lane.test.tsx`) ergibt `<h2>`, Link `https://dhbw.de/`, `<strong>`, `<ul>` und `<ol>`. Der Punkt nach `https://a.de` bleibt außerhalb des Links.
- [x] Test „erkennt Überschriften, Punkte und Nummern weiter wie vorher“ (`wissen.rules.test.ts`) besteht in der Suite.
- Sonst unverändert seit 2026-11-19. BUG-8, BUG-14 und BUG-21 (Low, Deferred) bleiben bestehen.
- [!] NICHT VERIFIZIERT: Formatierung beim Tippen (kein Browser).

#### AC-14 bis AC-20
- Unverändert seit 2026-11-19, nicht erneut geprüft. Editor, Bilder, `dokument-anzeige.tsx` und `wissen.dokument.rules.ts` sind nicht im Diff.

#### PROJ-5 AC-16: Dashboard-Kachel (Aufrufer des Diffs)
- [x] `neuesteBeitraege(3)` (`dashboard-seite.tsx:76`) läuft über `geprueft` (`wissen.data.ts:119-125`). `beitrags-vorschau.tsx` zeigt keinen Text, nur Titel, Thema, Autor:in und Datum. BUG-28 betrifft die Kachel über den Titel.

## Edge Cases

#### EC-2: Kein ausführbarer Code im Beitrag
- [x] `renderToString(FormatierterText)` gibt `<script>`, `<img onerror>` und `**<b>x</b>**` escaped als Text aus. `[x](javascript:alert(1))` bleibt Text (Lane).
- [x] Aus `[b](https://a.de/"><script>)` wird `href="https://a.de/%22%3E%3Cscript%3E"`.
- [x] 280 erzeugte hrefs mit `javascript:`, `JaVaScRiPt:`, `data:`, `vbscript:`, `file:`, führenden Leerzeichen, `\u0000`, `https:javascript:` und `HTTPS://`, kombiniert mit allen Zeilenmarken: 0 hrefs außerhalb von http(s) oder nicht normalisiert, in `zerlege` und `markdownAlsDokument`.

#### EC-4: Text zu lang
- [x] Die Speicherprüfung im App-Weg ist unverändert (`git diff --quiet 0a2740e HEAD -- src/features/wissen/wissen.schema.ts`).
- [x] Markdown-Beiträge werden beim Lesen auf 10 000 Zeichen gekürzt (`wissen.data.ts:41`). Gelesene Länge in allen Proben ≤ 10 000, auch bei 1 Mio. Zeichen Polster.
- [ ] Rest der Klasse: Der Titel hat dieselbe getrimmte DB-Grenze und wird nicht gekappt (BUG-28). Die Kappung zählt UTF-16-Einheiten statt Codepoints (neue Stelle von BUG-20).
- BUG-18 und BUG-20 (Low, Deferred) bleiben bestehen.

#### EC-1, EC-3, EC-5, EC-6, EC-7, EC-8
- Unverändert seit 2026-11-17 bzw. 2026-11-19, nicht erneut geprüft (nicht im Diff). BUG-3 und BUG-4 (Medium, Deferred) bleiben bestehen.

## Sicherheits-Audit

- [x] **ReDoS / CPU-Block (BUG-24-Klasse):** geschlossen, siehe BUG-24. Lesepfad linear bis 1 Mio. Zeichen.
- [ ] **Längen-Amplifikation über den Titel (BUG-28, Medium, neu):** kein CPU-Block, aber rund 2 MB HTML pro Aufruf von `/insights` und `/dashboard` für alle.
- [x] **Eingabe und XSS:** siehe EC-2.
- [x] **Authentifizierung:** siehe AC-8.
- [x] **Secrets im Client-Bundle:** 32 öffentliche Chunks von `/`, `/anmelden`, `/registrieren` und `/passwort-vergessen` (Lane, 7,4 MB) → 0 Treffer für `sb_secret_`/`service_role`, 0 JWTs, 0 `sb_publishable_`, 0 Projekt-ID.
- [!] **Datenschicht anon, zwei Konten gegeneinander:** NICHT VERIFIZIERT. Kein anon-Schlüssel in den öffentlichen Chunks, `.env.local` wird nicht gelesen. RLS und Migrationen sind nicht im Diff, das Ergebnis vom 2026-11-19 bleibt unverändert.
- [!] **Rate Limiting:** NICHT VERIFIZIERT, nicht implementiert (optional für MVP).
- [!] **Brute Force:** nicht anwendbar, PROJ-9 prüft keine Zugangsdaten (`tasks.md:25`: keine `[user]`-Aufgaben).
- [x] **Zugangsdaten in der URL:** keine Formulare im Diff (`git diff --stat 0a2740e..HEAD`).
- [!] **Security-Header:** NICHT VERIFIZIERT, Aufgabe von `/deploy`.

## Regression

- [x] **Test-Suite** (einmal vor der Lane, `npm test`): 80 Dateien, 461 Tests bestanden, EXIT 0. Das sind 9 Tests mehr als im letzten Lauf, alle neu aus `8834295`. Darin bestehen auch die Regressionstests der geschlossenen BUG-1, BUG-13, BUG-15 und BUG-19 (Stichprobe).
- [x] **Production-Build** (`npm run build`, /qa-Session, nach dem Stoppen des Dev-Servers): EXIT 0.
- [x] **Typprüfung und Lint** (Lane): `npx tsc --noEmit -p .` → Exit 0; `npx eslint` auf die 4 geänderten Code-Dateien → Exit 0.
- [x] **Neue Tests können scheitern** (Lane, gegen `0a2740e`):
  - `wissen.rules.test.ts`: 4 von 24 scheitern mit dem alten Code („viele Zeilenumbrüche“ 84 ms, „viele Wagenrückläufe“ 82 ms, „Adresse mit langem Satzzeichen-Lauf“ 135 ms, „bleibt auch bei 210 000 Zeichen schnell“ 3 484 ms).
  - Die Fälle „Überschrift/Listenpunkt/Nummer mit Leerzeichen“ und „erkennt … weiter wie vorher“ bestehen auch mit dem alten Code. Sie schützen nur vor Rückfällen.
  - `wissen.data.test.ts`: „schneidet aufgefüllten Text auf die Längengrenze“ scheitert mit dem alten `wissen.data.ts` (210 000 > 10 000).
  - **Lücke:** Ein Mutant ohne `.slice(0, MAX_TEXT)` besteht den Data-Test, weil die Testeingabe schon durch `trim()` auf 20 Zeichen schrumpft. Der Slice selbst ist ungetestet (siehe BUG-28, Hinweis für den Fix).
- [x] **Prüf-Definitionen nicht abgeschwächt:** Die einzige entfernte Testzeile ist die Grenze 200 ms → 50 ms (strenger). `package.json` und Configs sind nicht im Diff.
- [x] **Aufrufer des geänderten Codes** (`grep -rnE "zerlege|kurztext|markdownAlsDokument|FormatierterText|alleBeitraege|neuesteBeitraege|beitrag\(" src`): die drei Insights-Seiten, `beitrags-liste.tsx:120`, `beitrag-ansicht.tsx:78` → `formatierter-text.tsx:30`, `beitrag-formular.tsx:40` und aus PROJ-5 `dashboard-seite.tsx:76`. Alle Lesezugriffe auf `wissensbeitraege` laufen über `geprueft` (`wissen.data.ts:104,113,122`).
- [x] **Deployed-Features:** keine (INDEX-Tabelle ohne „Deployed“).
- [x] **Geschlossene Bugs, Stichprobe der Sweeps (Lane):** BUG-1 4 Grants und 3 Aufrufer von `dokumentBereinigen(`, unverändert; BUG-2 0 Treffer; BUG-13 8 Treffer; BUG-15 2 Treffer, geschützt; BUG-17 0 Treffer; BUG-19 `\.exec(rest)` 0 Treffer. Alle bleiben geschlossen.
- Migration-Round-Trip übersprungen: `supabase/` ist nicht im Diff (`git diff --stat 0a2740e..HEAD`), unverändert seit 2026-11-19.
- [!] **E2E-Suite:** Es gibt keine (`tests/` ohne Dateien).

## Unit-Tests aus diesem QA-Lauf
- Keine neuen Tests im Repo, weil der Auftrag Änderungen außer an `qa-report.md` und INDEX ausschloss.
- Für den nächsten Fix im Batch: ein Data-Test, dessen Eingabe nach `trim()` noch über 10 000 Zeichen liegt (z. B. `"x"×20 + "\n"×9980 + "y"×5000`), damit der Slice in `wissen.data.ts:41` abgedeckt ist; dazu ein Titel-Test für BUG-28.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] **Alles Eingeloggte zur Laufzeit:** Liste, Beitrag, Bearbeiten, Dashboard-Kachel und die REST-Angriffswege von BUG-24 und BUG-28. Grund: kein Testkonto, kein Login.
- [!] **Obergrenze des Polsters:** Das Body-Limit von PostgREST bzw. dem Supabase-Gateway ist von hier nicht prüfbar. Damit auch nicht, wie stark BUG-28 wirkt und was die Übertragung DB → Node bei gepolsterten Zeilen kostet (linear, vor dem Kappen).
- [!] **RSC-Payload bei BUG-28:** nur das SSR-HTML wurde gemessen.
- [!] **anon-REST gegen das Testprojekt:** kein Schlüssel ohne `.env.local` auffindbar.
- [!] **Browser:** Darstellung, 375/768/1440 px, Konsole, Tastatur, Formatierung beim Tippen.
- [!] **Weitere offene Punkte:** Rate Limiting (optional), Security-Header (`/deploy`).

## Gefundene Bugs

#### BUG-1: Beitragsinhalt am Server vorbei beschreibbar, präpariertes JSON legt `/insights` für alle lahm
- **Severity:** High
- **Status:** Closed (zweite Re-Verifikation 2026-11-19, Commit `8a146a3`)
- **Class:** Validierung nur in der Server Action, obwohl dieselbe Spalte per Column-Grant direkt beschreibbar ist und der Lesepfad der gespeicherten Struktur vertraut
- **Sweep (neu gelaufen):**
  - `grep -rnE "grant (insert|update)[^;]*to authenticated" supabase/migrations` → 4 Treffer, unverändert. Bewusst so gelassen (design.md, 2026-11-19: Abwehr über den Lesepfad).
  - `grep -rn "dokumentBereinigen(" src | grep -v test` → Definition plus 3 Aufrufer (`wissen.data.ts:42`, `wissen.actions.ts:43,51`), alle abgedeckt. Außerhalb von `src/features/wissen` liest niemand `wissensbeitraege`.
  - `grep -nE "bloecke\(p\.content|punkte\(b\.content" src/features/wissen/wissen.dokument.rules.ts` → 2 Treffer (`:155`, `:172`), beide jetzt beschränkt: `:155` steht hinter `tiefe >= MAX_TIEFE ? flach(…)`, `:172` erhöht die Tiefe. Ungeschützt: 0.
  - `grep -n "MAX_BILDER\|MAX_TEXT\|grenzen" src/features/wissen/wissen.data.ts` → 1 Treffer (`:42`, `{ grenzen: true }`).
- **Belege für den Abschluss:**
  1. **Keine Rekursion unterhalb von `MAX_TIEFE`:** Ab dort arbeitet `flach()` iterativ mit eigenem Stapel (`wissen.dokument.rules.ts:133-148`). `einzelBlock`, `inline` und `marken` steigen nicht ab (`:67-123`). Die Ausgabe hat höchstens Listentiefe 5, damit sind auch `alsText`, `bilderIn`, `bilderAnpassen` und die rekursive `BlockAnzeige` beschränkt.
  2. **Gegenprobe, frische Prozesse, echtes Modul (beide Lanes unabhängig):** `bulletList>listItem` mit 1 900 Ebenen (165 kB), 3 000 Ebenen (198 kB, Maximum unter 200 kB), 5 000 / 20 000 / 100 000 / 200 000 Ebenen (bis 13 MB), `orderedList`, gemischt mit Bild und Text je Ebene, listItem mit 8 000 Absätzen, sehr breite Dokumente, `paragraph` in `paragraph`, verschachtelte Marks und `attrs`, unbekannte Knoten mit `content`, `content` als Objekt, `__proto__`/`constructor`-Keys, auch als String gebaut und per `JSON.parse` gelesen. **Kein Wurf.** Laufzeit linear, bei 200 kB 0,3–3 ms, Maximum 23 ms bei 6,3 MB.
  3. **Kappen beim Lesen:** 190 000 Zeichen → 10 000; 1 500 Bilder → 10; 12 Bilder auf 12 Ebenen → 10; Reihenfolge bleibt erhalten. Speichern kappt nicht und meldet EC-4 weiter.
  4. **try/catch in `geprueft`** (`wissen.data.ts:40-48`) deckt alle drei Leser ab (`alleBeitraege`, `beitrag`, `neuesteBeitraege`, alle über `mitAutoren` → `roh.map(geprueft)`). Gegenprobe mit werfendem Getter: Beitrag leer, Nachbarn intakt, `console.error` aufgerufen.
- **Nicht mehr Teil dieses Bugs:** Ein Fall gleicher Folge („ein Mitglied legt Seiten für alle lahm“) über die Spalte `text` hat eine andere Ursache (Regex statt Struktur) und steht als BUG-19.

#### BUG-2: Eingerückte Listen und Bilder in Listen gehen beim Speichern still verloren
- **Severity:** High
- **Status:** Closed (Re-Verifikation 2026-11-19, Commit `746aec2`)
- **Class:** Server-Positivliste strenger als das Editor-Schema; im Editor erlaubte Inhalte werden ohne Meldung verworfen
- **Sweep:** `grep -n 'filter((k) => k.type === "paragraph")' src/features/wissen/wissen.dokument.rules.ts` → 0 Treffer; Klassen-Sweep über das echte Editor-Schema: alle 9 Knotentypen behandelt.
- **Ausnahme:** Ab 5 Ebenen wird flach gemacht, ohne Textverlust (design.md, Entscheidung 2026-11-19).

#### BUG-3: Netzwerkfehler beim Veröffentlichen löscht den getippten Beitrag
- **Severity:** Medium (gleiche app-weite Klasse wie PROJ-2 BUG-9 und PROJ-4 BUG-3)
- **Status:** Closed (2026-12-07, re-verifiziert: `abgesichert` beim Veröffentlichen/Speichern (Test rot→grün), Löschen und Bild-Upload (Proben))
- **Class:** Transportfehler von Server Actions nicht abgefangen, keine Fehlergrenze
- **Sweep:** `grep -rln "useActionState" src | grep -v test | wc -l` → 12 Dateien; `find src/app -name error.tsx` → 0
- **Schritte:** Beitrag schreiben, Netz trennen, „Veröffentlichen“. Erwartet (EC-5): Meldung, Text bleibt. Tatsächlich laut Code: Fehlergrenze greift, Editor-Inhalt ist weg.

#### BUG-4: Sehr hohe Bilder unter 5 MB scheitern mit „Da ist gerade etwas schiefgelaufen“
- **Severity:** Medium
- **Status:** Deferred (Entscheidung des Teams). `src/lib/bild.ts` nicht im Diff.
- **Class:** Die Ausgabe der Bildaufbereitung ist nicht durch das Storage-Limit begrenzt
- **Sweep:** `grep -n "resize(" src/lib/bild.ts` → 3 Treffer, nur `:66` ohne Höhenbegrenzung
- **Schritte:** JPEG 1600×9000 px, 4,46 MB hochladen; ohne Zuschnitt entsteht ein WebP von 7,91 MB über dem Bucket-Limit von 2 MB; allgemeine Fehlermeldung.

#### BUG-5: Signierte Bildadressen 1 h ohne Login abrufbar
- **Severity:** Low
- **Status:** Deferred. Unverändert seit 2026-11-17.
- **Class:** Signierte, zeitlich begrenzte URLs privater Buckets als Zugangskontrolle gegenüber Nicht-Mitgliedern
- **Sweep:** `grep -rn "createSignedUrl" src | grep -v test` → 2 Treffer (`src/lib/supabase/profilfoto.ts:11`)
- **Schritte:** `<img src>` eines Beitragsbilds in einem privaten Fenster ohne Login öffnen; lädt bis zu 1 h.

#### BUG-6: Ungültige Beitrags-ID führt zur Fehlerseite statt 404
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Dynamische Routen-Parameter ohne Formatprüfung vor der DB-Abfrage
- **Sweep:** `grep -rn "\.eq('id', id)" src/features | grep -v test` → 4 Treffer
- **Schritte:** Eingeloggt `/insights/abc` öffnen → 22P02 → Fehlerseite.

#### BUG-7: Bestätigung „Beitrag veröffentlicht.“ erscheint auf der Beitragsseite statt in der Liste
- **Severity:** Low (Spec-Drift)
- **Status:** Deferred. Unverändert.
- **Class:** Spec-Formulierung und gewählter Ablauf weichen ab, ohne `/refine`
- **Sweep:** none
- **Schritte:** Veröffentlichen führt nach `/insights/<id>?hinweis=beitrag-veroeffentlicht`; AC-4 sagt „in der Liste“.

#### BUG-8: `formatEinfuegen` ist toter Code mit Test und gibt AC-12 eine falsche Abdeckung
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Toter Code mit Test hält eine AC-Zuordnung am Leben
- **Sweep:** `grep -rn "formatEinfuegen" src | grep -v "\.test\."` → 1 Treffer (nur die Definition)

#### BUG-9: Doku-Stand weicht vom Code ab (T8, T16, T6, design.md, Spec)
- **Severity:** Low (Doku)
- **Status:** Deferred. Unverändert.
- **Class:** Feature-Doku nach `/refine` bzw. Umbenennung nicht nachgezogen
- **Sweep:** `grep -n "^- \[ \]" features/PROJ-9-wissen-insights/tasks.md` → 2 Treffer (T8, T16); `grep -n "src/app/wissen" features/PROJ-9-wissen-insights/tasks.md` → 1 Treffer

#### BUG-10: Fehler beim Löschen liegt hinter dem offenen Dialog
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Fehlermeldung außerhalb des aktiven Dialogs
- **Sweep:** none

#### BUG-11: Hochgeladene Bilder bleiben liegen, wenn man ohne „Abbrechen“ geht
- **Severity:** Low
- **Status:** Deferred. Unverändert.
- **Class:** Aufräumen hängt an einem UI-Pfad statt an einer Frist
- **Sweep:** none

#### BUG-12: Pflicht-Bildbeschreibung nur im Browser, eingefügte fremde Bilder verschwinden still
- **Severity:** Low
- **Status:** Deferred. Vom Diff berührt, Sweep neu gelaufen, unverändert.
- **Class:** Pflichtfeld nur clientseitig erzwungen; der Editor nimmt Inhalte an, die der Server verwirft
- **Sweep:** `grep -n 'alt || "Bild"' src/features/wissen/wissen.dokument.rules.ts` → 1 Treffer (`:119`, nur verschoben)

#### BUG-13: Startnummer nummerierter Listen geht beim Speichern verloren
- **Severity:** Medium
- **Status:** Closed (zweite Re-Verifikation 2026-11-19, Commit `8a146a3`)
- **Class:** Server-Positivliste strenger als das Editor-Schema; ein Knoten-Attribut mit sichtbarer Wirkung wird verworfen
- **Sweep:** `grep -nE "start" src/features/wissen/wissen.dokument.rules.ts src/features/wissen/dokument-anzeige.tsx` → 8 Treffer (vorher 0); das Attribut wird behandelt und als `<ol start>` ausgegeben.
- **Beleg:** siehe AC-12 (Rundreise mit echtem Editor-Schema, Injektionsproben, Rot-Probe des Tests).
- **Rest derselben Klasse:** BUG-21 (Low).

#### BUG-14: Mail-, Telefon- und relative Links verschwinden still
- **Severity:** Low
- **Status:** Deferred. Vom Diff berührt, Sweep neu gelaufen, unverändert.
- **Class:** wie BUG-13
- **Sweep:** `grep -n "isAllowedUri\|validate" src/features/wissen/beitrag-editor.tsx | wc -l` → 0; Server erlaubt nur http(s) (`wissen.dokument.rules.ts:56`).

#### BUG-15: „Bild einfügen“ ersetzt ein markiertes Bild
- **Severity:** Medium
- **Status:** Closed (zweite Re-Verifikation 2026-11-19, Commit `8a146a3`)
- **Class:** Einfügen auf eine Knoten-Auswahl ersetzt den Knoten statt an der Cursorstelle einzufügen
- **Sweep:** `grep -n "insertContent(" src/features/wissen/beitrag-editor.tsx` → 2 Treffer: `:77` im Nicht-Bild-Zweig von `bildEinfuegen`, `:137` Link-Einfügen nur bei leerer Auswahl. Ungeschützt: 0.
- **Beleg:** siehe AC-14 (jsdom-Gegenproben, Rot-Probe des Tests).
- **Am Rande, kein Bug:** Eine Textauswahl über ein Bild hinweg („Alles markieren“) ersetzt beim Einfügen auch das Bild. Das ist übliches Editorverhalten; EC-7 räumt die Datei auf.

#### BUG-16: Bildgröße in Editor und veröffentlichtem Beitrag nicht deckungsgleich
- **Severity:** Low
- **Status:** Deferred. Vom Diff berührt, Sweep neu gelaufen, unverändert.
- **Class:** Zwei getrennte Größenregeln für dasselbe Bild
- **Sweep:** `grep -n "max-h-\[" src/features/wissen/beitrag-editor.tsx src/features/wissen/dokument-anzeige.tsx` → weiter 2 verschiedene Bildregeln (`beitrag-editor.tsx:39` `max-h-[420px] w-auto`, `dokument-anzeige.tsx:50` `max-h-[560px] w-full`), der dritte Treffer gehört zum Dialog.

#### BUG-17: Markierung des ausgewählten Bildes im Editor unsichtbar
- **Severity:** Low
- **Status:** Closed (zweite Re-Verifikation 2026-11-19, Commit `8a146a3`; im Code und im ausgelieferten CSS, im Browser nicht gesehen)
- **Class:** shadcn-HSL-Tripel-Variable direkt als Farbwert verwendet, ohne `hsl()`
- **Sweep:** `grep -rnE "var\(--(foreground|background|border|ring|primary|muted|accent|card|popover|secondary|destructive|input)[a-z-]*\)" src | grep -v "hsl(var("` → 0 Treffer.

#### BUG-18: DB-Größengrenze für Beiträge ohne Meldung in der App
- **Severity:** Low
- **Status:** Deferred. Vom Diff berührt, Sweep neu gelaufen, unverändert.
- **Class:** DB-Grenze ohne gleichlautende Prüfung im App-Schema
- **Sweep:** `grep -n "octet_length" supabase/migrations/*.sql` → 1 Treffer; `grep -rn "200000\|200_000" src` → 0 Treffer

#### BUG-19: Präparierter Markdown-Text blockiert den Server rund 9 s pro Aufruf
- **Severity:** High
- **Status:** Closed (dritte Re-Verifikation 2026-11-22, Commit `615858d`), für den gemeldeten Weg. Der Rest der Klasse ist BUG-24.
- **Class:** Superlineare Regex in einer Schleife über frei setzbaren Text auf dem Lesepfad (ReDoS)
- **Sweep (neu gelaufen):** `grep -rn "\.exec(rest)" src | grep -v "\.test\."` → 0 Treffer (vorher 3). `LINK`, `ADRESSE` und `FETT` sind entfernt. `inline()` liest jetzt in einem Durchlauf mit vorberechneten Nächster-Zeichen-Tabellen (`wissen.rules.ts:36-113`).
- **Belege für den Abschluss:**
  1. Gegenprobe aus dem Bericht, echtes Modul: `zerlege` 1,4 ms (alt 8 894 ms), `kurztext` 0,8 ms, `markdownAlsDokument` 0,9 ms. SSR von `FormatierterText` 4,7–11,5 ms (alt 8 697 ms).
  2. Weitere präparierte Eingaben bis 10 000 Zeichen (`own/redos.mts`, 23 Fälle) laufen in `zerlege` in ≤ 3,3 ms. Davon ausgenommen sind Satzzeichen-Läufe in einer Adresse: 67–93 ms, die gab es schon vor dem Fix (BUG-24).
     - Geprüfte Fälle: `[`, `]`, `[a](`, `[a](http://x`, `**a`, `*`, `h`, `http:`, lange Link-Beschriftung, Fett mit Link, Ziffern, Überschrift mit Leerraum, `\r`, Mischungen.
  3. Die Ausgabe für normale Texte ist unverändert (siehe AC-12).
  4. Die Rot-Probe der neuen Zeitmess-Tests gegen den alten Code scheitert wie erwartet (siehe Regression).

#### BUG-20: Lese-Kappung schneidet das Ende eines gültig gespeicherten Beitrags ab
- **Severity:** Low (seltener Pfad: Beitrag beginnt mit Leerzeichen und liegt nahe 10 000 Zeichen; beim erneuten Speichern über „Bearbeiten“ wird der Verlust dauerhaft)
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation)
- **Class:** Lese-Kappung zählt anders als die Speicherprüfung
- **Sweep:** `grep -n "budget.zeichen\|\.trim()" src/features/wissen/wissen.dokument.rules.ts src/features/wissen/wissen.schema.ts` → 7–8 Treffer; zur Klasse gehören das Budget (`wissen.dokument.rules.ts:87-90`) gegenüber der getrimmten Prüfung (`wissen.dokument.rules.ts:207`, `wissen.schema.ts:22`).
- **Schritte (Gegenprobe zweier Lanes unabhängig):**
  1. Dokument aus Absatz `"     "` (5 Leerzeichen) und Absatz `"x"×9995 + "ENDE!"`.
  2. Speichern: `beitragEingabe` meldet Erfolg (getrimmt genau 10 000 Zeichen).
  3. Lesen: Text-Länge 9 995, „ENDE!“ fehlt.
  4. Die Bearbeiten-Seite lädt das gekappte Dokument (`src/app/insights/[id]/bearbeiten/page.tsx:25`), Speichern schreibt es so zurück.
- **Gleiche Stelle:** `slice` schneidet mitten in einem Surrogatpaar (9 999 × „a“ + „😀😀“ → einsames `\ud83d`, angezeigt als „�“); betrifft nur Beiträge über 10 000 Zeichen.
- **Neue Stelle (2026-12-07, aus `8834295`):** Die Kappung der Markdown-Beiträge (`wissen.data.ts:41`, `trim().slice(0, MAX_TEXT)`) zählt UTF-16-Einheiten, die DB zählt Codepoints (`char_length`). Nur bei direkt geschriebenen Beiträgen (Lane `kappung.lane.test.ts`):
  - `"a"×9999 + "😀"` (DB-gültig) → gelesen mit einsamem `\ud83d` am Ende.
  - `"😀"×6000` (DB-gültig) → gelesen 5 000 Emoji, 1 000 gehen verloren.
  - Über „Bearbeiten“ und Speichern wird der Verlust dauerhaft. Der App-Weg verliert nichts (zod zählt ebenfalls UTF-16).
  - Sweep dazu: `grep -rn "slice(0, MAX_TEXT)" src/features/wissen` → Treffer in `wissen.data.ts:41`.

#### BUG-21: Startnummer 0, über 10 000 und Buchstaben-Listen werden still verworfen
- **Severity:** Low
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation)
- **Class:** Server-Positivliste strenger als das Editor-Schema (wie BUG-2, BUG-13), hier bei Attributwerten
- **Sweep:** `grep -n "start > 1 && start <= MAX_START\|type: null" src/features/wissen/wissen.dokument.rules.ts` → 1 Treffer (`:164`). Ein Klassen-Sweep über alle Editor-Attribute ist per grep nicht ausdrückbar.
- **Schritte:** „0. Schritt“ tippen → Editor `{start:0}`, gespeichert ohne Attribut, der Beitrag zeigt „1.“. Ebenso `10001. `, eingefügtes `<ol start="-5">`, und `<ol type="a" start="4">` (Editor Buchstaben, Beitrag Zahlen).

#### BUG-22: Lese-Kappung begrenzt nur Text und Bilder, nicht die Struktur
- **Severity:** Low (kein Absturz, Rendern unter 65 ms; nur über Direktschreiben)
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation)
- **Class:** Kappung auf Inhaltsmenge statt auf Ausgabeumfang
- **Sweep:** `grep -n "budget" src/features/wissen/wissen.dokument.rules.ts` → Budget nur in `inline` (Text) und `einzelBlock` (Bilder); Struktur, Marks und hrefs sind nicht erfasst (genauere Suche: none).
- **Schritte:** PATCH `inhalt` = Liste mit rund 9 000 leeren `listItem` (< 200 kB) → `/insights/<id>` zeigt rund 9 000 leere Aufzählungspunkte; bereinigt 479 kB JSON (2,4-fach). Ähnlich: 9 472 leere Überschriften, 8 648 Zeilenumbrüche, ein href mit 190 013 Zeichen, 10 000 doppelte Marks.

#### BUG-23: `/insights` schickt das volle `inhalt` aller Beiträge an den Browser
- **Severity:** Medium (Payload wächst mit Zahl und Größe der Beiträge, mit BUG-22 rund 479 kB je präpariertem Beitrag für jedes Mitglied bei jedem Aufruf)
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation; das Team kann ihn auf Open stellen)
- **Class:** Server liefert ungenutzte Volldaten aller Zeilen an eine Client-Komponente
- **Sweep:** `grep -rn "alleBeitraege()\|neuesteBeitraege(" src --include='*.tsx' | grep -v test` → 2 Treffer; betroffen nur `src/app/insights/page.tsx:37` → `BeitragsListe` (`"use client"`, `beitrags-liste.tsx:1`), die `inhalt` nicht nutzt (`grep -c inhalt src/features/wissen/beitrags-liste.tsx` → 0). `alleBeitraege` hat kein `.limit()` (`wissen.data.ts:102`). Die Dashboard-Kachel ist Server-Komponente und nicht betroffen.
- **Schritte:** Mehrere Beiträge (präpariert oder lang) anlegen, `/insights` öffnen, RSC-Payload enthält alle Dokumente. Zur Laufzeit nicht gemessen (kein Konto).

#### BUG-24: Ein gepolsterter Markdown-Text blockiert `/insights` für alle, rund 3,4 s pro Aufruf
- **Severity:** High (gleiche Folge und gleiche Klasse wie BUG-19, andere Stelle)
- **Status:** Closed (vierte Re-Verifikation 2026-12-07, Commit `8834295`), was die Blockade der CPU angeht. Der Rest der verstärkenden Längenklasse steht als BUG-28 (Titel) und bei BUG-20 (Zählweise der Kappung).
- **Class:** Quadratische Regex über frei setzbaren Text auf dem Lesepfad (ReDoS ohne Schleife). Verstärkt wird sie durch eine Längengrenze, die nur getrimmt zählt.
- **Sweep (neu gelaufen):**
  - `grep -nE '\^\\s\*|\]\+\$/|\(\.\+\)\$/' src/features/wissen/wissen.rules.ts` → **0 Treffer** (vorher 5).
  - Regex-Literale mit Quantor auf dem ganzen Lesepfad (`wissen.rules.ts`, `wissen.data.ts`, `wissen.dokument.rules.ts`, `formatierter-text.tsx`, `dokument-anzeige.tsx`, `beitrags-liste.tsx`, `beitrag-ansicht.tsx`, `dashboard/beitrags-vorschau.tsx`, 3 Seiten unter `src/app/insights`): übrig `wissen.rules.ts:188` `/\r\n?/g`, `:221` Zeilen-Split, `:230` `/\*\*/g`, `:231` `/\s+/g`, alle linear. Dazu `:285` in `formatEinfuegen`, toter Code (BUG-8).
  - `grep -rnE '/[^/]+/[gsuyi]*m' src` → 0 Treffer (kein `m`-Flag mehr).
  - Neue Schleifen im Diff (`git diff 0a2740e..HEAD -- src | grep -E '^\+.*\b(while|for)\b'` → 5): `:94` rückwärts über Satzzeichen, amortisiert linear, weil der Leser danach hinter die Adresse springt; `:127`, `:138`, `:158`, `:221` linear.
  - `grep -n "btrim(text)" supabase/migrations/*.sql` → 2 Treffer, unverändert und bewusst so gelassen (design.md, 2026-12-02: „die App schützt sich beim Lesen selbst“). Der zweite Treffer gehört zu PROJ-7.
- **Belege für den Abschluss:**
  1. **Gegenprobe aus dem Bericht**, echtes Modul. Text `"x"×20 + "\n"×9980 + " "×N`:

     | N | Länge | `kurztext` alt (`0a2740e`) | `kurztext` neu | `zerlege` neu |
     |---|---|---|---|---|
     | 20 000 | 30 000 | 413 ms | 2,0 ms | 1,2 ms |
     | 100 000 | 110 000 | 1 745 ms | 1,1 ms | 2,0 ms |
     | 200 000 | 210 000 | 3 472 ms | 0,7 ms | 1,3 ms |
     | 1 000 000 | 1 010 000 | – | 1,5 ms | – |

     Unabhängig von der /qa-Session nachgemessen (`own/probe.mts`, `kurztext` + `zerlege` zusammen): 3,4 ms / 2,1 ms / 4,3 ms für N = 20 000 / 200 000 / 1 000 000.
  2. **Fälle bis 10 000 Zeichen aus dem Bericht** (`kurztext` / `zerlege`, alt in Klammern): `"\n"×9999+"x"` 0,7 / 1,4 ms (105–136 ms); `"\r"×10000` 0,6 / 0,7 ms; `"http://a"+"!"×9990+"a"` 0,6 / 0,9 ms (67–112 ms); `"#"|"-"|"1." + " "×9998 + "\n"` 0,0 ms (rund 55 ms); Gegenprobe BUG-19 0,6–1,0 ms.
  3. **Weitere präparierte Eingaben bis 10 000 Zeichen:** 26 283 Proben aus Paaren und Tripeln von 43 Tokens (Klammern, `http://`, `**`, Zeilenmarken, alle Leerraumarten inklusive `\t`, `\r\n`, U+00A0, U+2028, U+3000, BOM, Satzzeichen) über `kurztext`, `zerlege` und `markdownAlsDokument`: wiederholt 0,7–3,7 ms. Hill-Climbing mit rund 55 000 Mutationen: schlimmster Fall 13,8 ms, linear.
  4. **Skalierung bis 1 Mio. Zeichen** (96 Familien, Leerraum innen und außen): überall linear, Faktor 10 je Zehnfaches. Die Regeln sind damit auch ohne die Kappung beim Lesen linear.
  5. **Ganzer Lesepfad** (`geprueft()` → `kurztext` / `zerlege` / SSR / `beitrag()`): Gegenprobe 210 000 und 1 010 000 Zeichen sowie 300 000 Leerzeichen außen mit acht Leerraumarten innen → gelesen 20 Zeichen, alles ≤ 1 ms. Schlimmster gepolsterter Fall (`"](http://"` wiederholt) 9 920 Zeichen gelesen, SSR 9,7 ms. Grundlage: `wissen.data.ts:41` `trim()` entfernt jeden Leerraum, die DB-`btrim` nur `' '`.
  6. **Viele Beiträge:** 12 / 100 / 500 präparierte Zeilen → `alleBeitraege` 1,1 / 6,4 / 35,5 ms, SSR der Liste 46–102 ms (die Liste rendert 12). Rechnet man `kurztext` über alle 500, sind es 1,7 s, aber nur im Browser der Lesenden beim Ausklappen und linear (rund 3,4 ms je Beitrag im ungünstigsten Fall).
  7. Die Rot-Probe der neuen Tests gegen den alten Code scheitert wie erwartet (siehe Regression).

#### BUG-25: Kurzvorschau weicht in zwei Grenzfällen von der alten Ausgabe ab
- **Severity:** Low (nur bei kaputten oder ungewöhnlich zusammengeschriebenen Links; die neue Vorschau stimmt mit der vollen Ansicht überein)
- **Status:** Deferred. Unverändert: Beide Fälle liefern in HEAD dasselbe wie in `0a2740e`.
- **Class:** Die Kurzvorschau liest Links seit `615858d` wie die volle Ansicht, abweichend von der Aussage in `design.md` („Ergebnis für normale Texte unverändert“)
- **Sweep:** none. Nachweis über den Klassen-Vergleich (2026-11-22).
- **Schritte:**
  - `kurztext("[a](http://[)")`: vor `615858d` `a`, jetzt `[a](http://[)`.
  - `kurztext("http://[k](http://a)")`: vor `615858d` `http://k`, jetzt `http://[k](http://a)`.

#### BUG-26: Kurzvorschau bricht bei langen Link-Adressen früh ab, ohne „…“ (neu)
- **Severity:** Low (Vorschau wirkt vollständig, obwohl der Beitrag weitergeht; vor allem ältere Markdown-Beiträge mit langen Adressen, bei Editor-Beiträgen stehen keine Adressen im Text)
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation)
- **Class:** Die Kurzvorschau kappt vor der Bereinigung und zählt dabei Rohzeichen (mit Link-Zielen) statt angezeigter Zeichen.
- **Sweep:** `grep -n "laenge \* 4" src/features/wissen/wissen.rules.ts` → 1 Treffer (`:226`).
- **Schritte** (Lane `abweichung.mts`):
  - `"## Meine Linksammlung\n"` + sechs Zeilen `- [Link n](<Adresse mit 140 Zeichen>)` + `"\nUnd dann noch ein Satz…"`. Vor dem Fix: „Meine Linksammlung Link 1 … Link 6 Und dann noch ein Satz, der …“. Jetzt: „Meine Linksammlung Link 1 Link 2 Link 3 Link 4 Link 5“, ohne „…“.
  - `"Kurzer Einstieg: [hier](<Adresse mit 760 Zeichen>)\nDanach folgt …"` → jetzt nur „Kurzer Einstieg: hier“.

#### BUG-27: Zeilenarten weichen in Grenzfällen von der Ausgabe vor dem Fix ab (neu)
- **Severity:** Low (Grenzfälle; bei a, b und c mit `\r` passt die Vorschau jetzt besser zur vollen Ansicht)
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation)
- **Class:** Die zeichenweise Zeilenprüfung bildet die alten Muster nicht genau ab, entgegen dem Kommentar `wissen.rules.ts:133` („the same shapes as the earlier patterns“) und dem Testnamen „weiter wie vorher“.
- **Sweep:** none (nicht per grep ausdrückbar). Differenzial der Lane: 600 000 Zufallstexte → `kurztext` 6,6 %, `zerlege` und `markdownAlsDokument` 1,2 % (nur U+2028/2029); 200 000 realistische Texte → `zerlege` und `markdownAlsDokument` 0, `kurztext` 3,6 %, alle in Unterklasse (a).
- **Unterklassen mit Minimalbeispiel** (alt = `0a2740e`):
  - (a) Zeilenzeichen allein auf einer Zeile: `kurztext("#\nTitel")` alt „Titel“, neu „# Titel“ (von der /qa-Session nachgeprüft). Ebenso `"-\nPunkt eins"` und `"1.\nzwei"`.
  - (b) Marke am Anfang einer Link-Beschriftung: `kurztext("[1. Schritt](http://x.de) Text")` alt „Schritt Text“, neu „1. Schritt Text“ (von der /qa-Session nachgeprüft).
  - (c) `\r` oder U+2028 in einer Link-Beschriftung: `kurztext("[a\rb](http://x.de)")` alt „a b“, neu „[a b](http://x.de)“.
  - (d) U+2028/U+2029 innerhalb einer Zeile: `zerlege("- Ein Punkt zweite Zeile")` und `zerlege("## Titel Rest")` alt Absatz, neu Liste bzw. Überschrift. Wirkt auch auf `markdownAlsDokument`, also beim Bearbeiten.
- Getrennt von BUG-25.

#### BUG-28: Titel lässt sich mit Leerzeichen beliebig aufblähen, das Lesen kappt nur den Text (neu)
- **Severity:** Medium (kein CPU-Block, aber Bandbreite und Payload für alle Mitglieder bei jedem Aufruf von `/insights` und `/dashboard`; nur über Direktschreiben)
- **Status:** Deferred (neuer, nicht blockierender Befund einer Re-Verifikation; das Team kann ihn auf Open stellen, er ist der Rest der Klasse, die mit BUG-24 ganz behoben werden sollte)
- **Class:** Rest der verstärkenden Klasse von BUG-24: Die DB-Längengrenze zählt nur getrimmt, und die Kappung beim Lesen deckt nicht alle so begrenzten Spalten ab.
- **Sweep:**
  - `grep -n "btrim(" supabase/migrations/20261116190000_wissensbeitraege.sql` → 2 Treffer: `:7` titel, `:10` text.
  - `grep -n "slice(0, MAX_TEXT)" src/features/wissen/wissen.data.ts` → 1 Treffer (`:41`, nur `text`). `titel` geht ungekappt durch `geprueft` und `mitAutoren` (`:88`).
- **Messung** (Lane `titel.lane.test.tsx`): Titel `" "×1 000 000 + "Mein Titel" + " "×1 000 000` (btrim 10 Zeichen, DB-gültig) → gelesen 2 000 010 Zeichen; SSR-HTML von `BeitragsListe` 2 004 253 und von `BeitragsVorschau` 2 001 064 Zeichen, 17 ms. Zusätzlich im RSC-Payload, weil `BeitragsListe` eine Client-Komponente ist (`beitrags-liste.tsx:1`), nicht gemessen.
- **Schritte:**
  1. Als Mitglied mit vollständigem Profil `PATCH /rest/v1/wissensbeitraege?id=eq.<eigene>` mit `{titel: " "×N + "Titel" + " "×N}` senden (Grant `…wissensbeitraege.sql:26`).
  2. Ein beliebiges Mitglied öffnet `/insights` oder `/dashboard`.
  3. Erwartet: normale Seitengröße. Tatsächlich laut Messung: rund 2 MB HTML je solchem Beitrag.
  - Zur Laufzeit nicht ausgeführt (kein Konto). Die Obergrenze N ist das Body-Limit des Gateways, nicht verifiziert.
- **Hinweis für den Fix:** `titel` beim Lesen ebenso trimmen und kürzen; dazu ein Data-Test, dessen Eingabe nach `trim()` noch zu lang ist (der Slice für `text` ist bisher ungetestet).

#### BUG-29: Ein fehlgeschlagener Lesezugriff beim Aufräumen löscht alle Bilder des Mitglieds (gefunden 2026-12-07, Bug-Batch)
- **Severity:** High (Datenverlust: Bilder längst gespeicherter Beiträge verschwinden, die Speicher-Action meldet trotzdem Erfolg)
- **Status:** Closed (2026-12-07, re-verifiziert: Abbruch ohne Löschen bei Lesefehler, Sweep 0, Test rot→grün, alle drei Aufrufer geprüft)
- **Class:** Aufräumen leitet „noch genutzt“ aus einer Abfrage ab, deren Fehler nicht geprüft wird
- **Sweep:** `grep -rnE "new Set\(\([a-z]+ \?\? \[\]\)" src | grep -v '\.test\.'` → 1 Treffer (`src/features/wissen/wissen.actions.ts:54`). `profil.actions.ts:51` ist nicht betroffen, weil dort `behalten` übergeben wird.
- **Schritte:**
  1. Ein Mitglied speichert oder löscht einen Beitrag. Danach ruft die Action `bilderAufraeumen` auf (`:123`, `:142`, `:193`).
  2. Die Abfrage `select('inhalt')` schlägt fehl, z. B. wegen eines Timeouts. Ihr `error` wird verworfen (`:49-51`), `beitraege` ist dann `null`.
  3. `genutzt` ist leer (`:54`), also löscht `remove` jede Datei im Ordner des Mitglieds (`:55-56`).
  4. Erwartet: Ohne gesicherte Liste der genutzten Bilder wird nichts gelöscht.
- **Beleg:** Wegwerf-Probe auf Basis von `wissen.actions.test.ts`: Das Update klappt, die zweite Antwort liefert `{data:null, error:{message:"timeout"}}`. Danach wird `remove(["u-1/genutzt-in-b2.webp","u-1/genutzt-in-b3.webp"])` aufgerufen. Die /qa-Session hat den Code nachgeprüft. Die Stelle bestand schon im Stand `1babffa` (`:37-45`).

#### BUG-30: Fehlermeldung beim Löschen liegt hinter dem offenen Dialog (gefunden 2026-12-07, Bug-Batch)
- **Severity:** Medium (Barrierefreiheit: `role="alert"` wird nicht vorgelesen; Heuristik 1)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Fehlermeldung einer Dialog-Aktion außerhalb des modalen Dialogs
- **Sweep:** Dateien mit `AlertDialogContent` und `art="fehler"` → 6 Kandidaten.
  - Richtig gelöst: `chat-loeschen-dialog.tsx:51` und `gruppe-loeschen-dialog.tsx:48`.
  - Betroffen: `beitrag-ansicht.tsx:82`, vermutlich auch `konto-einstellungen.tsx:28` (PROJ-2, nicht geprüft).
- **Schritte:**
  1. Einen eigenen Beitrag löschen, während die Verbindung abbricht oder der Server einen Fehler meldet.
  2. Der Dialog bleibt offen. Die Meldung steht im Footer der Seite (`:82`), in einem `aria-hidden`-Teilbaum hinter dem Overlay.
- **Beleg:** Wegwerf-Probe: `alertdialog` offen = true, Meldung im Dialog = false, Vorfahr mit `aria-hidden` = true.

#### BUG-31: Löschen nach verlorener Antwort meldet „Diesen Beitrag kannst nur du löschen“ (gefunden 2026-12-07, Bug-Batch)
- **Severity:** Low
- **Status:** Deferred
- **Class:** Wiederholung einer schon ausgeführten Aktion bekommt einen falschen Fehlertext
- **Sweep:** none
- **Schritte:** Beim Löschen geht nur die Antwort verloren, der Beitrag ist aber gelöscht. Wer es noch einmal versucht, bekommt „Diesen Beitrag kannst nur du löschen …“ (`wissen.actions.ts:141`).

#### BUG-32: Aufräumen liest die Beiträge ohne Paging (gefunden 2026-12-07, siebter Lauf)
- **Severity:** Low (unrealistisch: erst ab mehr als 1000 Beiträgen eines Mitglieds)
- **Status:** Deferred
- **Class:** Aufräumen auf Basis eines still gekappten Lesens (Klasse von BUG-29)
- **Sweep:** `grep -rn "select('inhalt')" src | grep -v test` → 1 Treffer (`wissen.actions.ts:51`)
- **Schritte:**
  1. Ein Mitglied hat mehr als 1000 Beiträge.
  2. PostgREST liefert ohne `.range` höchstens `max_rows` Zeilen (`supabase/config.toml:22` = 1000, gehostet ebenfalls 1000), und das ohne Fehler.
  3. Bilder in den nicht gelesenen Beiträgen gelten als ungenutzt und werden gelöscht.

## Zusammenfassung (Lauf 2026-12-07, vierte Re-Verifikation in `dded431`; davor 2026-11-17, 2026-11-19, 2026-11-22)
- **Acceptance Criteria:** 20 AC und 8 EC.
  - In diesem Lauf geprüft (Aufrufer des geänderten Codes): AC-1, 2, 3, 6, 8, 12, EC-2, 4 und PROJ-5 AC-16. Im Code, in den Tests und in den Messungen bestanden. Neue Befunde dort sind Low/Medium (BUG-26, 27, 28). Darstellung und Eingeloggtes sind nicht verifiziert.
  - Übernommen und unverändert: alle übrigen AC und EC.
- **Re-Verifikation:**
  - **BUG-24 geschlossen.** Der Sweep findet 0 Treffer (vorher 5), die Gegenprobe dauert 0,7–2 ms statt bis zu 3,5 s, der ganze Lesepfad ist bis 1 Mio. Zeichen linear.
  - Normale Markdown-Beiträge sehen gleich aus wie vorher: `zerlege` und `markdownAlsDokument` 0 Abweichungen bei 200 000 realistischen Texten. Die Kurzvorschau weicht nur in Grenzfällen ab (BUG-26, BUG-27).
- **Neue Befunde:** BUG-26 (Low), BUG-27 (Low), BUG-28 (Medium), alle Deferred; eine neue Stelle von BUG-20.
- **Bugs:** 28 insgesamt (0 Critical, 4 High, 8 Medium, 16 Low).
  - Closed: 7 (BUG-1, 2, 13, 15, 17, 19, 24).
  - Open: 0.
  - Deferred: 21.
- **Sicherheit:** 10 Prüfungen.
  - 5 verifiziert ohne Befund (ReDoS, XSS, Authentifizierung, Secrets, Zugangsdaten in der URL).
  - 1 neuer Medium-Befund (BUG-28).
  - 4 NICHT VERIFIZIERT: Datenschicht und zwei Konten (kein Konto, kein Schlüssel), Rate Limiting, Security-Header, Brute Force (nicht anwendbar).
- **Production Ready:** Für den Code-Stand `8834295` gegen AC-1 bis AC-20: **JA**, kein Critical- oder High-Bug offen. Offen bleibt alles Eingeloggte zur Laufzeit und die Darstellung im Browser (siehe „In diesem Lauf nicht verifiziert“).
  - Der INDEX-Status bleibt trotzdem **Planned**, wie ihn das parallele `/refine` gesetzt hat: Der neue Vertrag (AC-21, AC-22) ist noch nicht gebaut.
- **Empfehlung:**
  - BUG-28 ist der Rest der Klasse, die das Team mit BUG-24 ganz beheben wollte. Wer ihn jetzt mitnehmen will: auf Open stellen und `/build PROJ-9` laufen lassen.
  - Sonst `/build PROJ-9 deferred` später für den Batch.
  - Dieselbe `btrim`-Grenze bei PROJ-7 (`20261116150000_chats.sql:24` Gruppenname, `:52` Nachrichten) separat prüfen.

> „Production Ready“ bezieht sich nur auf gefundene Bugs. Die NICHT VERIFIZIERT-Punkte oben bleiben offen.
