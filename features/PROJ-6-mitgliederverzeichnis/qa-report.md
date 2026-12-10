# QA-Testergebnisse – PROJ-6 Mitgliederverzeichnis mit Karte

**Getestet:** 2026-12-07 (Re-Verifikation; voriger Lauf 2026-12-07 (frühere Läufe desselben Tages))
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI). Zwei unabhängige `qa-engineer`-Läufe (Akzeptanz; Sicherheit + Regression), zusammengeführt von der /qa-Session.
**Scope:** `re-verification` – `git diff --stat dded431..HEAD` (Usertesting-Runde 2026-12-07), Details im ersten Abschnitt

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
>
> **Rahmen:** Das Verzeichnis liegt hinter dem Login. Es gibt keine Testkonten, und Turnstile blockt den Agenten. Belegt ist deshalb über Code, Migrationen und Unit-Tests sowie Proben als Besucher. Das eingeloggte Laufzeitverhalten ist **NICHT VERIFIZIERT** (Aufgabe fürs Team). AC-11 ist laut Spec gestrichen (2026-11-16). Die Karte lädt nichts von Dritten.

## Re-Verifikation 2026-12-07, Bug-Batch vor dem Start (Stand `ba548b2`)

**Umfang:** `git diff --stat 1babffa..HEAD -- src/features/mitglieder`. Geändert sind:
- `mitglieder-verzeichnis.tsx` (+11) und der zugehörige Test (+16)
- `mitglied-link.tsx` (+14)
- `mitglied-dialog.tsx` (+3, Helfer `sicherAufrufen` aus PROJ-2 BUG-9)

Unverändert sind Schema, Rules, `page.tsx`, `profil-karte.tsx` und `staedte.rules.ts`. Keine Migrationen.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf (Akzeptanz, Sicherheit, Regression), zusammengeführt von der /qa-Session. Die Gegenproben liefen in Wegwerf-Kopien im Scratchpad: HEAD und `1babffa` per `git archive`, 17/17 und 2/2 Proben grün.

**Testsuite:** einmal vorab mit `npm test`, 86 Dateien und 525/525 grün. `npm run build`: EXIT 0.

**Browser:** vom Team im Browser bestätigt (2026-12-07, nach den Fixes).

### Behobene Bugs
- **BUG-12: Closed.**
  - Ein Ort oder Jahrgang aus der Adresse, den kein Mitglied hat, bekommt eine eigene Option im Select (`mitglieder-verzeichnis.tsx:53-59`, gebunden an `:93`). Der Filter nutzt dieselbe Normalisierung (`mitglieder.rules.ts:40`).
  - Der Test fängt den Bug: `mitglieder-verzeichnis.test.tsx` ist gegen den Stand `1babffa` rot (2 failed, `expected '' to be 'Kleinkleckersdorf'` bzw. `'1999'`) und auf HEAD grün.
  - Proben:
    - `?stadt=Kleinkleckersdorf`: Das Select zeigt den Ort, Ergebnis „0 Mitglieder“. Der Filter ist damit sichtbar.
    - `?stadt=frankfurt` wird zu „Frankfurt am Main“.
    - `?stadt=mannheim` erzeugt keine doppelte Option.
    - `?jahrgang=1999` wird richtig einsortiert.
    - Ein unbekannter Ort zusammen mit einem Studiengang bleibt erhalten. „Alle“ entfernt ihn wieder.
  - Sweep aus dem Bericht: 3 Treffer, unverändert. Er sucht nach dem Fallback und nicht nach der fehlenden Anzeige.
    - `:47` und `:40` sind durch die neue Option abgedeckt.
    - `:41` (Region) ist BUG-8.
  - Neuer Sweep für die Klasse: `grep -rnE "<select[^>]*value=\{(filter\.|gewaehlte)" src/features` findet 3 Treffer, alle in `mitglieder-verzeichnis.tsx`.
    - `:85` ist ein Enum, sicher.
    - `:93` ist behoben.
    - `:104` siehe BUG-15.
  - Gruppenchats und Beiträge haben nur Enums mit `.catch`, dort tritt die Klasse nicht auf.

### Weiter offene Bugs derselben Klasse
- **BUG-8 (Low, Deferred):** `?region=Foo` ergibt „0 Mitglieder“ ohne Chip.
- **BUG-13 (Low, Deferred):** Sweep weiter 3 Treffer. Wer über den Wohnort-Link kommt, sieht jetzt den Ort im Select, aber der alte Suchbegriff filtert weiter mit.
- **BUG-11 (Low, Deferred):** Seit dem Fix sieht man den Fehler, vorher blieb er unsichtbar. `?stadt=kleindorf` zeigt jetzt zwei Optionen, „kleindorf“ und „Kleindorf“, und 0 Treffer.

### Acceptance Criteria
- [x] **AC-3:** Studiengang, Wohnort und Jahrgang aus der Adresse erscheinen jetzt auch ohne passendes Mitglied im Formular (Proben). „Filter zurücksetzen“ ist aktiv (`:60`).
  - [ ] BUG-8 bleibt offen.
  - [ ] BUG-15 (Low, neu): Ein Jahrgang mit führender Null filtert weiter unsichtbar.
- [x] **AC-4:** Ein unbekannter Ort führt zu „Niemand passt zu deiner Suche.“ und dem Knopf zum Zurücksetzen (Repo-Test zu BUG-12).
- [x] **AC-7 und EC-4 (Fehlerpfade im Diff):**
  - Schlägt „Nachricht schreiben“ fehl, erscheint eine Meldung, und der Dialog bleibt offen.
  - Schlägt `mitgliedProfilLaden` fehl, bleibt die Seite stehen und `toast.error` erscheint (`mitglied-link.tsx:64-72`). Das ist nur per Wegwerf-Probe belegt, im Repo gibt es dafür keinen Test.
  - Der Text der Meldung gehört zu PROJ-2 BUG-17.
- [x] **PROJ-4 AC-35 (Einstieg über den Wohnort-Link):**
  - `encodeURIComponent` ist belegt: „Bad Dürkheim & Co?x=1“ wird zu `stadt=Bad%20D%C3%BCrkheim%20%26%20Co%3Fx%3D1`.
  - Das Profilschema begrenzt den Wohnort auf 60 Zeichen, passend zum Filter.
  - Ein nur für einen selbst sichtbarer Wohnort ist jetzt sichtbar gefiltert.
- Randfälle aus den Proben:
  - `?stadt=` mit 61 Zeichen oder als Array, `?jahrgang=12345` und `abcd` werden verworfen, die Liste bleibt ungefiltert.
  - `?stadt=Alle` erzeugt eine zweite Option „Alle“ mit 0 Treffern. Das ist kosmetisch, nur per Hand gebaut, kein Bug-Eintrag.

### Sicherheit
- [x] **XSS über Option-Text und -Wert:** Die Probe `stadt='"><img src=x onerror=alert(1)>'` erzeugt 0 `img`-Elemente. Das Markup ist maskiert. Zur Laufzeit landet die Payload doppelt kodiert in `weiter` und taucht 0-mal im HTML auf.
- [x] **Auth-Bypass:** Alle Payload-URLs leiten ohne Sitzung mit 307 zum Login, auch mit `RSC: 1`. Geprüft mit `stadt=Kleinkleckersdorf`, `jahrgang=0123`, `region=Foo`, der XSS-Payload, `stadt=a&stadt=b`, `stadt[]=x` und 5000 Zeichen.
- [x] **Sehr lange Werte:** 5000 Zeichen liefern 200 ohne Fehler. Serverseitig wird auf 60 Zeichen gekappt.
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei Nutzern und der RSC-Payload. Es gibt kein Testkonto, und Data-Layer und Migrationen sind nicht im Diff.
- [!] NICHT VERIFIZIERT: Rate Limiting. Nicht implementiert, optional.

### Regression
- [x] Suite 525/525 grün. Kein Feature hat den Status „Deployed“.
- [x] `/`, `/anmelden` und `/registrieren` liefern 200. Die geschützten Routen liefern 307.
- [x] `sicherAufrufen` wirft `NEXT_*`-Digests weiter (`server-aktion.ts:17-20`). `redirect()` bleibt damit intakt.

### Nicht verifiziert
- Eingeloggte Laufzeit (Verzeichnis, Select, Wohnort-Link, Dialog): Es gibt kein Testkonto. Das Team hat im Browser bestätigt, dass alles normal aussieht.
- Darstellung der zusätzlichen Option bei bestimmten Breiten und in anderen Browsern.

### Zusammenfassung (2026-12-07, Bug-Batch)
- **Bugs:**
  - Closed: BUG-12.
  - Neu: BUG-15 (Low, Deferred).
  - Offen: 0 Critical, 0 High, 4 Medium (BUG-1 bis BUG-4), 9 Low.
  - Open: 0, Deferred: 13.
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs. Der Fix ist mit einem Test belegt, der auf dem alten Code rot war.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-12-07 (frühere Läufe desselben Tages).** Unverändert seit 2026-12-07 (frühere Läufe desselben Tages), in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Re-Verifikation 2026-12-07 (Usertesting-Runde)

**Umfang:** `git diff --stat dded431..HEAD`.

Produktionsdateien im Diff:
- `src/features/mitglieder/deutschland-karte.tsx`
- `mitglied-link.tsx`
- `mitglied-dialog.tsx`
- `mitglieder-verzeichnis.tsx`
- `mitglieder.rules.ts`
- `src/lib/staedte.rules.ts`
- `src/components/profil-link.tsx`

Neu gefasst sind AC-15 (Gründe getrennt gezählt, Texte ohne „freigeben“) und EC-1 (leere Karte mit einer Meldung). Neu als Einstieg kommt der Wohnort-Link aus PROJ-4 AC-35 dazu. Keine Migrationen.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf mit Akzeptanz, Sicherheit und Regression, zusammengeführt von der /qa-Session. Die Gegenproben liefen als Wegwerf-Test im Scratchpad (6/6 grün), nichts davon im Repo.

**Testsuite:** einmal vorab per `npm test`, 479/479 grün. `npm run build`: EXIT 0.

**Eingeloggt und mobil:** Das Team hat die eingeloggten Seiten im Browser geprüft, am Desktop und bei 360 px. **Vom Team im Browser bestätigt (2026-12-07).**

### Acceptance Criteria (neu bzw. vom Diff berührt)

#### AC-15: Wer nicht auf der Karte ist, getrennt nach Grund
- [x] Ein nicht leerer, unbekannter Ort zählt als `unbekannt`, kein sichtbarer Ort als `ohneOrt`. Beleg: `mitglieder.rules.ts:62-67`.
- [x] `ohneKarteText` baut die Zeile in Einzahl und Mehrzahl (`:81-87`). Sie erscheint nur, wenn die Karte Punkte hat (`deutschland-karte.tsx:81`).
- [x] Gegenprobe mit 1× Mannheim, 1× Kleindorf und 2× ohne Ort ergibt „Nicht auf der Karte: 1 mit kleinerem Ort, 2 ohne Wohnort.“
- [x] „freigeb“ kommt in keinem Kartentext vor. Einziger Treffer ist ein sr-only-Satz im Dialog (`mitglied-dialog.tsx:31`). „ohne freigegebene Stadt“ kommt 0-mal vor.
- [x] Tests: `mitglieder.rules.test.ts:62-76`, `deutschland-karte.test.tsx`, `mitglieder-verzeichnis.test.tsx`, alle in der Suite grün.
- [x] Darstellung: vom Team im Browser bestätigt (2026-12-07).
- [ ] BUG-14 (Low): Für Großstädte im Ausland passt „kleinerer Ort“ nicht. Siehe unten.

#### EC-1: Leere Karte
- [x] `leereKarteText` (`mitglieder.rules.ts:90-94`) liefert die drei Texte der Spec wörtlich. `KLEINE_ORTE` steht in `staedte.rules.ts:179`.
- [x] Die leere Karte wird durch genau diese eine Meldung ersetzt (`deutschland-karte.tsx:31-34`). Die Zeile aus AC-15 entfällt dann.
- [x] Gegenprobe `?stadt=Kleindorf` mit nur unbekanntem Ort: Es erscheint nur „Kleine Orte kennt die Karte noch nicht.“
- [x] Zusätzlicher Fall: Ein Ort, der nur aus Leerzeichen besteht, zählt als `ohneOrt` (Gegenprobe).

#### AC-3, AC-5, AC-6, AC-12: Filter, Zählung, Dialog
- [x] AC-3: Das Feld heißt „Wohnort“ (`mitglieder-verzeichnis.tsx:83`), die Filterlogik ist unverändert.
- [x] AC-5 und AC-12: Zählung pro Ballungsraum. Unbekannte und verborgene Orte zählen nicht. Beleg: `mitglieder.rules.test.ts` „nachStadtZaehlen“ und die Gegenprobe.
- [x] AC-6: Der Dialog gibt nur Felder aus der Sicht weiter (`mitglied-dialog.tsx:34-49`). Ein Klick auf den Wohnort schließt den Dialog (`:48` → `profil-karte.tsx:74`).

#### Filter per URL (Einstieg über den Wohnort-Link aus PROJ-4 AC-35)
- [x] Kodierung: Die Adresse wird mit `encodeURIComponent` gebaut (`profil-karte.tsx:73`). Ein `&` im Wohnort schleust keinen weiteren Parameter ein.
- [x] Schema: `mitglieder.schema.ts:7` trimmt und kürzt auf 60 Zeichen. Ein Array oder 61 Zeichen ergeben „“ (Gegenprobe). Aliase greifen, z. B. „frankfurt“ → Frankfurt am Main.
- [ ] BUG-12 (Medium): Ein unbekannter `stadt`-Wert filtert unsichtbar.
- [ ] BUG-13 (Low): Ein alter Suchbegriff bleibt nach dem Wohnort-Link stehen.

#### AC-10: Zugang nur eingeloggt
- [x] `curl -i /dashboard/mitglieder`, auch mit `?stadt=…` und `?q=…`, liefert 307 auf `/anmelden?weiter=…`. Die zweite Prüfung steht in `src/app/dashboard/layout.tsx:11`.

Alle übrigen AC/EC sind unverändert seit 2026-11-17 und wurden in diesem Lauf nicht erneut ausgeführt.

### Sicherheit (Diff)
- [x] **Auth-Bypass:** 307 auch mit `RSC: 1`, `Next-Router-Prefetch: 1` und drei Varianten von `x-middleware-subrequest`. `/Dashboard/Mitglieder` liefert 404.
- [x] **XSS über URL-Parameter:** Die Payloads `<script>alert(1)</script>` und `"><svg onload=alert(1)>` in `?stadt=` landen maskiert im Feld `weiter` der Login-Seite. `grep` im HTML findet 0 Treffer.
- [x] **XSS im Code:** `dangerouslySetInnerHTML` kommt in `mitglieder`, `profil` und `staedte` 0-mal vor. Alle Werte werden als React-Text gerendert.
- [x] **Secrets im Bundle:** Es stehen nur Schutzprüfungen und `sb_publishable_` darin.
- [ ] **PII in der URL (BUG-6):** Die Klasse hat eine neue Stelle: `profil-karte.tsx:73` schreibt den Wohnort in die Adresse. Im eigenen Profil gilt das auch für einen nur für einen selbst sichtbaren Wohnort. Er landet im Verlauf, in Server-Logs und bei abgelaufener Sitzung in `weiter=`. Es bleibt bei Low/Deferred, ein Ortsname allein bezeichnet keine Person. Siehe BUG-6.
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei Nutzern und die Sicht zur Laufzeit. Grund: kein Testkonto, lokale Supabase nicht erreichbar. Der Diff enthält keine Migration.
- [!] NICHT VERIFIZIERT: Sensible Felder im RSC-Payload. Braucht Login. `mitglieder.data.ts` ist nicht im Diff.
- [!] NICHT VERIFIZIERT: Rate Limiting. Nicht implementiert, optional.
- [!] NICHT VERIFIZIERT: Security-Header. Kommen mit `/deploy`.

### Regression
- [x] Suite grün, Build grün. Kein Feature hat den Status „Deployed“.
- [x] `/`, `/anmelden` und `/registrieren` liefern 200. `/profil`, `/dashboard` und `/dashboard/beitraege` liefern 307. `/insights` liefert 308.
- [x] Gemeinsamer Code mit PROJ-4 und PROJ-3 (`ProfilKarte`, `staedte.rules.ts`, `profil-link.tsx`): Die Tests sind grün.

### Unit-Tests in diesem Lauf
Keine neuen im Repo. Die neue Logik ist in `mitglieder.rules.test.ts:62-76` vollständig abgedeckt. Die Wegwerf-Gegenproben liegen nur im Scratchpad.

### Alte Bugs neu bewertet
- **BUG-7: Closed.** Sweep `grep -n "ohne freigegebene Stadt" src/features/mitglieder/deutschland-karte.tsx` ergibt 0. Ein unbekannter Ort wird jetzt eigens gezählt und benannt. Die verbleibende Stelle derselben Klasse ist BUG-14.
- **BUG-6: weiter Deferred.** Sweep `.set("q"` ergibt 3 Treffer, unverändert. Neue Stelle: `profil-karte.tsx:73`.
- **BUG-8: weiter Deferred.** Gegenprobe `region=Foo` ergibt „0 Mitglieder“ ohne Chip. Die `stadt`-Variante steht als BUG-12.
- **BUG-11: weiter Deferred.**
  - Gegenprobe: Der Filter „Kleindorf“ findet „kleindorf“ nicht.
  - Das alte Beispiel „weinheim“ greift nicht mehr, weil Weinheim jetzt bekannt ist.
  - Über den Wohnort-Link (PROJ-4 AC-35) ist der Fehler jetzt per Klick erreichbar.

### Nicht verifiziert in diesem Lauf
- Autorisierung zwischen zwei Nutzern, Sicht und RSC-Payload zur Laufzeit: kein Testkonto, lokale Supabase nicht erreichbar.
- Berechnete Styles für Hover und Ring: Das Team hat die Optik am Desktop und bei 360 px bestätigt.
- Cross-Browser.
- Rate Limiting (nicht implementiert) und Security-Header (`/deploy`).

### Zusammenfassung (2026-12-07)
- **Acceptance Criteria im Diff:** AC-15, EC-1, AC-3, AC-5, AC-6, AC-10 und AC-12 bestanden. Teilweise fehlerhaft ist der Einstieg per URL-Filter (BUG-12, BUG-13).
- **Bugs:** 14 insgesamt.
  - 1 Closed (BUG-7).
  - 3 neu: BUG-12 (Medium), BUG-13 und BUG-14 (Low).
  - Offen sind damit 0 Critical, 0 High, 5 Medium und 8 Low.
  - Open: 0, Deferred: 13.
- **Sicherheit:** 4 Prüfungen im Diff verifiziert. 1 Low-Befund in einer bekannten Klasse (BUG-6). 4 NICHT VERIFIZIERT.
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs.
- **Empfehlung:** Deploy möglich. BUG-12 trifft genau den neuen Wohnort-Link, also am besten mit der PROJ-4-Frage klären, ob ein verborgener Wohnort im eigenen Profil verlinkt sein soll. Dann gesammelt mit `/build PROJ-6 deferred` beheben.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-11-17.** Unverändert seit 2026-11-17, in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Acceptance Criteria

#### AC-1: Liste mit Foto bzw. Initialen, Name, Studiengang, Jahrgang, Stadt
- [x] `src/features/mitglieder/mitglieder-liste.tsx:27-50`, Initialen als Fallback in `src/components/profil-avatar.tsx:21-27`. Test `mitglieder-liste.test.tsx:28`.
- [!] NICHT VERIFIZIERT: Darstellung eingeloggt.

#### AC-2: Suche nach Namen oder Begriff
- [x] Suche nach „Vorname Nachname“ funktioniert (`mitglieder.rules.ts:44`).
- [ ] BUG-1 (Medium): Beruf, Interessen und Kurzvorstellung sind nicht durchsuchbar, und „Nachname Vorname“ findet niemanden.

#### AC-3: Filter Studiengang, Stadt, Jahrgang sofort; Liste und Karte gemeinsam; zurücksetzen
- [x] Liste und Karte rechnen aus denselben gefilterten Daten (`mitglieder-verzeichnis.tsx:44-46`). „Filter zurücksetzen“ setzt alles zurück (`:38-41`). Tests `mitglieder-verzeichnis.test.tsx:39,47`, `mitglieder.rules.test.ts:37`.
- [ ] BUG-2 (Medium): Die Filter wirken nicht sofort. Jeder Wechsel ist ein Server-Roundtrip, der alle Profile neu lädt.

#### AC-4: Leerer Treffer mit Hinweis und „Filter zurücksetzen“
- [x] `mitglieder-verzeichnis.tsx:130-139`. Test `mitglieder-verzeichnis.test.tsx:66`.

#### AC-5: Karte mit Ballungsräumen (Städte im Umkreis von 25 km zusammen), ohne Personen
- [x] Eigene SVG-Karte ohne fremden Dienst (`deutschland-karte.tsx:36-39`). Je Region ein Kreis mit Zahl und Name des Zentrums, keine Personen. Der Raum Mannheim mit Heidelberg, Ludwigshafen und Worms ist korrekt.
- [ ] BUG-3 (Medium): Die Zuordnung „erstes Zentrum der Liste im Umkreis“ trennt 47 Städtepaare, die höchstens 25 km auseinanderliegen.

#### AC-6: Klick öffnet das Profil mit nur freigegebenen Feldern
- [x] `mitglieder-liste.tsx:24,61`, `mitglied-dialog.tsx:34-48`. Die Daten kommen nur aus der Sicht `profile_fuer_mitglieder`, die nicht freigegebene Felder leert (`supabase/migrations/20261117200000_jahrgang_studienbeginn.sql:24-27`). Test `mitglieder-liste.test.tsx:44`.
- [!] NICHT VERIFIZIERT: Laufzeit eingeloggt.

#### AC-7: „Nachricht schreiben“ öffnet den Einzelchat
- [x] `mitglied-dialog.tsx:22` ruft `einzelchatOeffnen` auf (`src/features/chats/chats.actions.ts:84-95`), dieses die RPC `einzelchat_oeffnen`. Gegen doppelte Einzelchats schützt `einzel_schluessel text unique` mit `on conflict do nothing` (`20261116150000_chats.sql:10,233-235`).
- [ ] BUG-4 (Medium): Wer selbst ein unvollständiges Profil hat, bekommt nur „Das geht hier leider nicht.“
- [!] NICHT VERIFIZIERT: Laufzeit eingeloggt.

#### AC-8: Nicht freigegebene Felder nie sichtbar, auch nicht über Filter
- [x] anon: Die Sicht liefert 401/42501, `profiles` liefert `[]`. Gefälschte JWTs gegen die Sicht liefern 401 PGRST301.
- [x] Code: Die Sicht leert Stadt, Beruf und LinkedIn ohne Freigabe, zeigt nur vollständige Profile und hat `security_barrier`. Der Server liest nur die Sicht (`mitglieder.data.ts:11,26,35`), `foto_pfad` wird entfernt (`:15`), die E-Mail nie gelesen. Test `mitglieder.data.test.ts:27-45`.
- [x] Stadtfilter, Auswahlliste und Karte lesen nur die bereits geleerte `stadt` (`mitglieder.rules.ts:47,60,87`).
- [ ] BUG-5 (Low): Das ganze Verzeichnis mit allen freigegebenen Feldern geht vorab an jeden eingeloggten Client.
- [!] NICHT VERIFIZIERT: RSC-Payload eines eingeloggten Mitglieds, zwei Konten gegeneinander.

#### AC-9: Bei vielen Mitgliedern seitenweise laden
- [x] Angezeigt wird seitenweise in 20er-Schritten mit „Weitere anzeigen (n übrig)“ (`mitglieder-liste.tsx:12-15,56-59`). Test `mitglieder-liste.test.tsx:37`.
- [ ] BUG-5 (Low): Geladen werden immer alle Profile, ohne `range`/`limit` (`mitglieder.data.ts:26`). Die Spec sagt „geladen“, design.md hat das bewusst in „angezeigt“ umgedeutet.

#### AC-10: Nur eingeloggt erreichbar
- [x] `curl /dashboard/mitglieder` liefert 307 auf `/anmelden?weiter=%2Fdashboard%2Fmitglieder`, mit Filtern in `weiter`. Ebenso mit `RSC: 1` und gefälschten Cookies. 25 Aufrufe in Folge: alle 307. Code: `src/proxy.ts:7-14`, `src/app/dashboard/layout.tsx:11`, `mitglieder.data.ts:23-24`.

#### AC-12: Mitglieder ohne bekannte Stadt nur in der Liste
- [x] `mitglieder.rules.ts:60-64` (`ohneKarte`), die Liste ist davon unabhängig. Tests `mitglieder.rules.test.ts:56`, `deutschland-karte.test.tsx:31`.
- [ ] BUG-7 (Low): Der Hinweistext passt nicht für eine freigegebene, aber unbekannte Stadt.

#### AC-13: Klick auf einen Kreis filtert die Liste, mit Chip und „×“
- [x] `deutschland-karte.tsx:51`, `mitglieder-verzeichnis.tsx:109-123`, `mitglieder.rules.ts:41,48`. Tests `mitglieder-verzeichnis.test.tsx:53`, `deutschland-karte.test.tsx:20`.

#### AC-14: Kreise für Screenreader beschriftet
- [x] `<button>` mit `aria-label` „Mannheim und Umgebung, 12 Mitglieder“ und `aria-pressed`, das SVG ist `aria-hidden` (`deutschland-karte.tsx:37,46-51`). Test `deutschland-karte.test.tsx:11`.
- [!] NICHT VERIFIZIERT: Ausgabe mit einem echten Screenreader, Tab-Reihenfolge.

## Edge Cases

#### EC-1: Niemand mit Stadt, Hinweis statt Karte
- [x] `deutschland-karte.tsx:31-34`. Test `deutschland-karte.test.tsx:36`.

#### EC-2: Kreisgröße wächst gedämpft, kleine Kreise oben
- [x] `kreisGroesse` mit 18–44 px über die Wurzel der Anzahl, große Kreise zuerst gezeichnet (`mitglieder.rules.ts:73,77-80`). Test `mitglieder.rules.test.ts:76`.
- [!] NICHT VERIFIZIERT: Überdeckung im Rendering. Benachbarte Zentren liegen bei 460 px Kartenbreite nur etwa 18 px auseinander (siehe BUG-3).

#### EC-3: Kein „Nachricht schreiben“ beim eigenen Profil
- [x] Client: `mitglied-dialog.tsx:50`. Server: `einzelchat_oeffnen` lehnt `p_mit = v_ich` ab (`chats.sql:226-228`). Test `mitglieder-liste.test.tsx:53`.

#### EC-4: Karte lädt nicht, Liste bleibt
- [x] Ein Renderfehler der Karte wird von `BereichFehlergrenze` aufgefangen, die Liste bleibt (`mitglieder-verzeichnis.tsx:146-153`). Scheitern die Foto-Signaturen, erscheinen Initialen (`profilfoto.ts:26-28`).
- [ ] „Erneut versuchen“ erholt sich nie. Siehe PROJ-5 BUG-1, gleiche Komponente.
- [ ] Scheitert die gemeinsame Abfrage, fällt die ganze Seite aus. Siehe PROJ-3 BUG-3 (kein `error.tsx`).

#### Weitere Edge Cases
- [ ] BUG-8 (Low): Ein unbekannter `region`-Wert in der URL filtert unsichtbar auf 0 Treffer.
- [ ] BUG-9 (Low): Das Suchfeld synchronisiert sich nach „Zurück“ im Browser nicht mit der URL.
- [ ] BUG-10 (Low): Mobil steht die Liste vor der Karte, design.md sagt „Karte oben“.
- [ ] BUG-11 (Low): Freitext-Städte erscheinen je nach Schreibweise mehrfach in der Auswahlliste.

## Sicherheits-Audit

- [x] Authentifizierung: siehe AC-10. Die Server Action `mitgliedProfilLaden` gibt ohne Sitzung `{}` bzw. 307 zurück und prüft die UUID (`mitglieder.actions.ts:9`).
- [x] Autorisierung für anon: Sicht, `profiles` und `rpc/profil_vollstaendig` sind gesperrt (siehe AC-8).
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei Mitgliedern. Braucht zwei Testkonten. Garantie: Spalten-CASE in der Sicht plus RLS „read own row“.
- [x] Eingabe und Injection: Filter aus der URL gehen durch Zod (`mitglieder.schema.ts:4-14`) und wirken nur im Browser. Kein Filterwert erreicht eine Datenbankabfrage. Die einzige `.or()`-Suche mit Nutzereingabe (PROJ-7, `chats.data.ts:210-216`) lässt nur Buchstaben, Ziffern, Leerzeichen und Bindestrich durch, mit `node` gegengeprüft.
- [x] XSS: Kein `dangerouslySetInnerHTML`. LinkedIn-`href` ist per DB-Constraint auf `https://(www.)linkedin.com/` beschränkt.
- [x] Karte nur auf Stadtebene: aggregierte Punkte je Ballungsraum, keine Koordinaten pro Person, kein Geocoding (`mitglieder.rules.ts:59-77`, `staedte.rules.ts:217-220`).
- [ ] BUG-6 (Low): Der Suchbegriff (meist ein Personenname) landet als `?q=` in der URL.
- [!] Rate Limiting: NICHT VERIFIZIERT, nicht implementiert (optional für MVP).
- [!] Brute Force: nicht anwendbar, PROJ-6 prüft keine Zugangsdaten.
- [x] Keine Secrets im Client-Bundle. `profile_fuer_mitglieder` kommt im Bundle nicht vor, die Seite ist dynamisch.
- [x] Zugangsdaten in der URL: PROJ-6 hat keine `<form>`.
- [!] Security-Header: NICHT VERIFIZIERT, Aufgabe von `/deploy`. Der Profilfoto-Bucket ist bucketweit lesbar, siehe PROJ-4 BUG-1.

## Regression

- [x] Test-Suite (einmal vor dem Fan-out): 76 Dateien, 416 Tests bestanden, EXIT 0. Darin sind 7 Testdateien zu PROJ-6 und `staedte.rules.test.ts`. Gegenprobe einzeln: `mitglieder-verzeichnis.test.tsx` 5/5 grün.
- [x] Es gibt keine Features mit Status „Deployed“. Öffentliche Seiten liefern 200, geschützte 307. Der Seitenleisten-Eintrag und `/netzwerk` führen auf `/dashboard/mitglieder`. Die Umbenennung `abschlussjahr` → `anfangsjahr` ist bei allen Lesern der Sicht nachgezogen.
- [!] NICHT VERIFIZIERT: eingeloggte Abläufe von PROJ-4, 5, 7 und 9.

## Unit-Tests aus diesem QA-Lauf
- Keine neuen Tests im Repo. Die Regeln (`mitglieder.rules`, `staedte.rules`, Schema, Daten) sind schon abgedeckt. Für BUG-3 lief eine Analyse im Scratchpad (`probe/paare.ts`, `probe/analyse.ts`), die die 47 getrennten Städtepaare zählt. Der passende Regressionstest gehört zum Fix in `/build`.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] Eingeloggte Laufzeit von AC-1 bis AC-7, AC-9, AC-12 bis AC-14 und EC-1 bis EC-4: **Aufgabe fürs Team**.
- [!] RSC-Payload eines eingeloggten Mitglieds und Autorisierung zwischen zwei Konten.
- [!] Server-Roundtrip und Neuladen der Avatare beim Filtern (BUG-2): aus dem Code belegt, braucht DevTools mit Login.
- [!] Kreis-Überdeckung bei 375, 768 und 1440 px, Tastatur und Screenreader: kein Browser.
- [!] Rate Limiting (optional), Security-Header (`/deploy`).

## Gefundene Bugs

#### BUG-1: Suche nur über den Namen
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Suchumfang schmaler als der Vertrag
- **Sweep:** `grep -n "includes(begriff)" src/features/mitglieder/mitglieder.rules.ts` → 1 Treffer (Zeile 44)
- **Schritte:**
  1. Ein Mitglied hat den Beruf „UX Designerin“ freigegeben.
  2. Im Verzeichnis nach „Designerin“ suchen.
  3. Erwartet: AC-2 („Namen oder Begriff“, die User Story nennt den Beruf).
  4. Tatsächlich: „Niemand passt zu deiner Suche.“ Auch „Nachname Vorname“ findet niemanden.

#### BUG-2: Filter lösen einen Server-Roundtrip mit komplettem Neuladen aus
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Client-Filterzustand über die URL an eine dynamische Server-Seite gekoppelt, die den kompletten Datensatz neu lädt
- **Sweep:** `grep -rn "router.replace" src/features | grep -v test` → 5 Treffer in 3 Dateien:
  - `mitglieder-verzeichnis.tsx:35,40`
  - `chats/gruppen-uebersicht.tsx:33`
  - `wissen/beitrags-liste.tsx:40,95`
- **Schritte:**
  1. Eingeloggt einen Studiengang wählen.
  2. Erwartet (AC-3 und design.md: „einmal geladen und im Browser gefiltert“): Der Filter wirkt sofort.
  3. Tatsächlich laut Code: `router.replace` führt dazu, dass die Seite `alleMitglieder()` neu ausführt und alle Fotos neu signiert. Die Avatare laden neu, und das `<select>` springt bis zur Antwort auf den alten Wert zurück, weil es keinen Pending-Zustand gibt.

#### BUG-3: Ballungsräume trennen nahe Städte
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Greedy First-Match-Clustering statt nächstgelegener bzw. transitiver Zuordnung
- **Sweep:** Skript im Scratchpad (`probe/paare.ts` auf einer Kopie von `src/lib/staedte.rules.ts:194-205`) → 47 Städtepaare mit ≤ 25 km Abstand landen in verschiedenen Kreisen; 10 Städte hängen nicht am nächsten Zentrum
- **Schritte:**
  1. Mitglieder in Oberhausen und in Mülheim an der Ruhr (5,2 km Abstand) eintragen.
  2. Erwartet (AC-5): ein gemeinsamer Ballungsraum.
  3. Tatsächlich: zwei Kreise, „Essen“ und „Düsseldorf“. Mülheim liegt 9,6 km von Essen entfernt, wird aber Düsseldorf (23,5 km) zugeordnet. Weitere Beispiele: Solingen und Remscheid (7,5 km), Duisburg und Moers (9,7 km).
  4. Die engsten Zentrenpaare liegen auf der Karte nur 17,6 bis 18,6 px auseinander, Kreise bis 44 px überdecken sich also.

#### BUG-4: Unvollständiges eigenes Profil führt bei „Nachricht schreiben“ zu einer unklaren Fehlermeldung
- **Severity:** Medium (Heuristik 9)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Fehlerfälle unter einem generischen Fehlercode zusammengefasst
- **Sweep:** `grep -n "not public.profil_vollstaendig(v_ich) or" supabase/migrations/*.sql` → 1 Treffer (`20261116150000_chats.sql:226`)
- **Schritte:**
  1. Mit einem Konto ohne Namen oder Studiengang das Verzeichnis öffnen. Das Layout prüft nur den Login.
  2. Ein fremdes Profil öffnen und „Nachricht schreiben“ wählen.
  3. Erwartet: „Leg zuerst dein Profil an …“. Die Meldung `PROFIL_FEHLT` gibt es bereits (`chats.actions.ts:24`), die Schwesterfunktionen werfen `profil_unvollstaendig`.
  4. Tatsächlich: „Das geht hier leider nicht.“ Der Code liegt in PROJ-7, der Weg dorthin führt über PROJ-6.

#### BUG-5: Verzeichnis lädt vorab alle Profile mit allen freigegebenen Feldern
- **Severity:** Low (kein Leck nicht freigegebener Daten)
- **Status:** Deferred
- **Class:** Listenansicht liefert vorab volle Profildaten statt nur der Listenfelder (Datensparsamkeit, AC-9 „seitenweise geladen“)
- **Sweep:** `grep -rn "kurzvorstellung, interessen, linkedin" src | grep -v test` → 3 Treffer, relevant: `mitglieder.data.ts:11`, `wissen.data.ts:55` (PROJ-9)
- **Schritte:**
  1. Als Mitglied `/dashboard/mitglieder` laden.
  2. Der Flight-Payload enthält alle vollständigen Profile mit Kurzvorstellung, Interessen, Beruf, LinkedIn und signierten Foto-URLs, auch wenn nur 20 angezeigt werden.
  3. Da die Registrierung offen ist und es keine Domain-Beschränkung gibt, kann jedes bestätigte Konto das Verzeichnis mit einem Request abziehen.
  4. PROJ-7 AC-31 lädt Profile dagegen bewusst erst beim Klick.

#### BUG-6: Personenname als Suchbegriff in der URL
- **Severity:** Low (laut design.md:10 gewollt; `security.md` verbietet PII in URLs)
- **Status:** Deferred (Team-Entscheidung: hinnehmen oder `q` nur im Zustand halten)
- **Class:** Such- bzw. Filterzustand mit personenbezogenem Begriff im Query-String
- **Sweep:** `grep -rnE '\.set\("q"' src | grep -v test` → 3 Treffer. Nur `mitglieder-verzeichnis.tsx:29` sucht nach Personen.
- **Schritte:**
  1. Im Verzeichnis „Müller“ eingeben und Enter drücken.
  2. Die Adresse lautet `/dashboard/mitglieder?q=M%C3%BCller` und landet so in Verlauf und Server-Logs.
  3. Läuft die Sitzung ab, steht der Name zusätzlich in `weiter=`.

#### BUG-7: Kartenhinweis falsch bei freigegebener, aber unbekannter Stadt
- **Severity:** Low
- **Status:** Closed (2026-12-07, re-verifiziert: Sweep „ohne freigegebene Stadt“ → 0, unbekannte Orte werden eigens gezählt; Rest der Klasse als BUG-14)
- **Class:** Hinweistext deckt nicht alle Fälle ab
- **Sweep:** `grep -n "ohne freigegebene Stadt" src/features/mitglieder/deutschland-karte.tsx` → 1 Treffer (Zeile 83)
- **Schritte:** Ein Mitglied gibt die Stadt „Kleinkleckersdorf“ frei. Der Hinweis lautet „… ohne freigegebene Stadt nicht auf der Karte“, obwohl die Stadt freigegeben ist.

#### BUG-8: Unbekannter Region-Wert in der URL filtert unsichtbar
- **Severity:** Low
- **Status:** Deferred
- **Class:** Filterwert ohne Anzeige
- **Sweep:** none
- **Schritte:** `/dashboard/mitglieder?region=Foo` ergibt 0 Treffer (`mitglieder.rules.ts:41`), aber keinen Chip (`mitglieder-verzeichnis.tsx:48`). Nur „Filter zurücksetzen“ hilft.

#### BUG-9: Suchfeld nach Browser-„Zurück“ nicht mit der URL synchron
- **Severity:** Low
- **Status:** Deferred
- **Class:** URL-State nicht synchronisiert
- **Sweep:** `grep -rn "useState(filter\." src/features` → 1 Treffer (`mitglieder-verzeichnis.tsx:23`)
- **Schritte:**
  1. Suchen.
  2. Im Browser zurückgehen.
  3. Die Liste filtert weiter mit dem alten Text.

#### BUG-10: Mobil steht die Karte unter der Liste
- **Severity:** Low (Abweichung vom Design, Rendering nicht geprüft)
- **Status:** Deferred
- **Class:** Reihenfolge im DOM entspricht nicht dem Design
- **Sweep:** none
- **Schritte:** `order` greift erst ab `lg` (`mitglieder-verzeichnis.tsx:126,145`). Mobil steht die Karte unter einer langen Liste, design.md sagt „Karte oben“.

#### BUG-11: Freitext-Städte mehrfach in der Auswahlliste
- **Severity:** Low
- **Status:** Deferred
- **Class:** Freitext wird nicht normalisiert
- **Sweep:** none
- **Schritte:** „weinheim“ und „Weinheim“ erscheinen getrennt, und der Filter vergleicht exakt (`mitglieder.rules.ts:47,87`).

#### BUG-12: Unbekannter `stadt`-Wert filtert unsichtbar (gefunden 2026-12-07)
- **Severity:** Medium (Heuristik 1; seit dem Wohnort-Link aus PROJ-4 AC-35 per normalem Klick erreichbar)
- **Status:** Closed (2026-12-07, re-verifiziert: Ort/Jahrgang aus der Adresse als eigene Option sichtbar; Test rot→grün; Rest der Klasse BUG-8, BUG-15)
- **Class:** Filterwert aus der URL ohne Anzeige im Formular (dieselbe Klasse wie BUG-8)
- **Sweep:** `grep -nE "\?\? filter\.(stadt|region)" src/features/mitglieder/*.ts*` → 3 Treffer (`mitglieder-verzeichnis.tsx:47`, `mitglieder.rules.ts:40`, `:41`)
- **Schritte:**
  1. Im eigenen Profil einen Wohnort setzen, den sonst niemand sichtbar hat, und „Wohnort zeigen“ ausschalten.
  2. Auf `/profil` auf den Wohnort klicken. Der Link ist immer aktiv: `profil-ansicht.tsx:32`, `profil-karte.tsx:70`.
  3. Erwartet: Der Filter ist zu sehen, oder es gibt einen klaren Hinweis.
  4. Tatsächlich: Das Wohnort-Feld zeigt „Alle“, die Liste „0 Mitglieder“ und „Niemand passt zu deiner Suche.“, ohne Chip. Gegenprobe: `?stadt=Kleinkleckersdorf`.
  5. Ausweg: „Filter zurücksetzen“.

#### BUG-13: Alter Suchbegriff bleibt nach dem Wohnort-Link stehen (gefunden 2026-12-07)
- **Severity:** Low
- **Status:** Deferred
- **Class:** URL-State nicht mit dem Komponenten-State synchronisiert (dieselbe Klasse wie BUG-9)
- **Sweep:** `grep -rn "useState(filter\." src/features` → 3 Treffer (`mitglieder-verzeichnis.tsx:23`, `gruppen-uebersicht.tsx:23`, `beitrags-liste.tsx:30`)
- **Schritte:**
  1. Im Verzeichnis „Müller“ suchen.
  2. Ein Profil öffnen und auf den Wohnort klicken.
  3. Erwartet (PROJ-4 AC-35): Die Liste ist nur auf den Ort gefiltert.
  4. Tatsächlich: Die URL hat kein `q` mehr, die Liste filtert aber weiter auch nach „Müller“. Gegenprobe: Rerender von `q=V1` auf `stadt=Berlin` ergibt `input=V1`, „0 Mitglieder“.

#### BUG-14: „Kleinerer Ort“ stimmt nicht für Großstädte im Ausland oder fehlende Städte (gefunden 2026-12-07)
- **Severity:** Low (der Code folgt der Spec wörtlich, die Lücke liegt im Vertrag; `/refine` klären)
- **Status:** Deferred
- **Class:** Ein Hinweistext deckt nicht alle Fälle ab (dieselbe Klasse wie BUG-7)
- **Sweep:** `grep -rn "kleinerem Ort\|KLEINE_ORTE" src --include='*.ts' --include='*.tsx' | grep -v "\.test\."` → 10 Zeilen
- **Schritte:**
  1. Ein Mitglied gibt sichtbar „Wien“ als Wohnort an. Die Liste kennt 135 Städte, Wien, Zürich, London und Sindelfingen fehlen.
  2. Unter der Karte steht „1 mit kleinerem Ort“.
  3. Im eigenen Profil steht zusätzlich „gib die nächste größere Stadt an“.

#### BUG-15: Jahrgang mit führender Null filtert unsichtbar (gefunden 2026-12-07, Bug-Batch)
- **Severity:** Low (nur über eine von Hand gebaute URL erreichbar, der Profil-Link setzt nie `jahrgang`)
- **Status:** Deferred
- **Class:** Filterwert aus der URL ohne Anzeige im Formular (Klasse von BUG-12 und BUG-8). Hier werden Wert und Option unterschiedlich normalisiert.
- **Sweep:** `grep -rnE "<select[^>]*value=\{(filter\.|gewaehlte)" src/features` → 3 Treffer, betroffen ist `mitglieder-verzeichnis.tsx:104`
- **Schritte:**
  1. `/dashboard/mitglieder?jahrgang=0123` (oder `0000`) aufrufen. Das Schema lässt den Wert durch (`mitglieder.schema.ts:10-13`, `/^\d{4}$/`).
  2. Die neue Option bekommt den Wert `"123"` (`mitglieder-verzeichnis.tsx:56-57`). Das Select bindet aber `"0123"` (`:104`) und zeigt deshalb „Alle“.
  3. Der Filter vergleicht `String(m.anfangsjahr) === "0123"` (`mitglieder.rules.ts:46`) und findet „0 Mitglieder“.

## Zusammenfassung (Lauf 2026-11-17)
- **Acceptance Criteria:** 13 aktive AC (AC-11 gestrichen) und 4 EC.
  - Mit Medium-Bug: AC-2, AC-3, AC-5, AC-7.
  - Mit Low-Bug: AC-8, AC-9, AC-12.
  - Im Code und in den Tests bestanden: AC-1, AC-4, AC-6, AC-10, AC-13, AC-14, EC-1 bis EC-3.
  - Zur Laufzeit per HTTP geprüft: nur AC-10. Die eingeloggte Laufzeit ist NICHT VERIFIZIERT.
- **Bugs:** 11 insgesamt (0 Critical, 0 High, 4 Medium, 7 Low). Open: 0, Deferred: 11. Für die Medium-Bugs schlägt die QA Open vor, die Entscheidung liegt beim Team. Dazu kommen Verweise auf PROJ-3 BUG-3, PROJ-4 BUG-1 und PROJ-5 BUG-1.
- **Sicherheit:** 7 von 10 Prüfungen verifiziert. NICHT VERIFIZIERT sind die Autorisierung zwischen zwei Mitgliedern, Rate Limiting und die Security-Header (`/deploy`). Brute Force ist nicht anwendbar.
- **Production Ready:** JA. Keine Critical- oder High-Bugs. Zur Laufzeit wurde nur der Zugriffsschutz geprüft.
- **Empfehlung:** Vor dem Deploy das Verzeichnis eingeloggt durchklicken: Suche, Filter, Karte und „Nachricht schreiben“. BUG-1 bis BUG-4 am besten gesammelt mit `/build PROJ-6 deferred`.

> „Production Ready: JA“ heißt nur, dass keine Critical- oder High-Bugs gefunden wurden. Die NICHT VERIFIZIERT-Punkte bleiben offen.
