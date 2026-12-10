# QA-Testergebnisse – PROJ-4 Mein Profil

**Getestet:** 2026-12-07 (Re-Verifikation; voriger Lauf 2026-12-07 (frühere Läufe desselben Tages))
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI): zwei unabhängige `qa-engineer`-Läufe (Akzeptanz; Sicherheit + Regression), zusammengeführt von der /qa-Session
**Scope:** `re-verification` – `git diff --stat dded431..HEAD` (Usertesting-Runde 2026-12-07), Details im ersten Abschnitt

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
>
> **Rahmen:** Es gibt keine Testkonten, und Turnstile blockt den Agenten. Das ganze Feature liegt hinter dem Login, deshalb ist es über Code, Migrationen (RLS, Constraints) und Unit-Tests belegt. Mit dem öffentlichen Schlüssel wurde als Besucher geprobt. Das Laufzeitverhalten im eingeloggten Zustand ist **NICHT VERIFIZIERT** und eine Aufgabe fürs Team.

## Re-Verifikation 2026-12-07, Bug-Batch vor dem Start (Stand `ba548b2`)

**Umfang:** `git diff 1babffa..HEAD -- src/features/profil src/lib/server-aktion.ts src/hooks/use-hydriert.ts src/app/error.tsx src/app/global-error.tsx`.

Geänderte Produktivdateien:
- `foto-feld.tsx`
- `profil-formular.tsx`
- `profil.actions.ts` (Paginierung)

Neu:
- `src/lib/server-aktion.ts`
- `src/hooks/use-hydriert.ts`
- `src/app/error.tsx`
- `src/app/global-error.tsx`

Keine Migrationen. Geprüft wurden die behobenen BUG-3 und BUG-4 samt ihren Klassen sowie BUG-9, den der Diff berührt. BUG-1 bleibt wie verabredet Deferred und wurde nicht geprüft.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf (Akzeptanz, Sicherheit, Regression), zusammengeführt von der /qa-Session. Die Gegenproben P1 bis P5 liefen in Kopien im Scratchpad, einmal mit dem Stand `1babffa` und einmal mit HEAD.

**Testsuite:** einmal vorab mit `npm test`: 86 Dateien, 525/525 grün. `npm run build`: EXIT 0.

**Browser:** vom Team im Browser bestätigt (2026-12-07, nach den Fixes).

### Behobene Bugs
- **BUG-3: Closed.**
  - Sweep: `find src/app -name error.tsx -o -name global-error.tsx` ergibt 2 Treffer (vorher 0). `grep -rn "useActionState(" src | grep -v .test.` ergibt 12 Treffer, alle über `abgesichert(...)` geschützt (vorher keiner).
  - Der Foto-Upload läuft über `sicherAufrufen` (`foto-feld.tsx:64`).
  - Der neue Test in `profil-formular.test.tsx` ist mit dem Stand `1babffa` rot (2 Tests, „Failed to fetch“) und auf HEAD grün.
  - Gegenprobe P2: Nach einem Netzwerkfehler bleiben die Eingaben stehen, der Knopf wird wieder aktiv, und der zweite Versuch kommt beim Server an.
  - Gegenprobe P3: `redirect()` nach dem Speichern wird nicht verschluckt. Der `NEXT_REDIRECT`-Digest wird weitergereicht (`server-aktion.ts:17-20`).
- **BUG-4: Closed.**
  - App-weiter Sweep über jedes `<form` in `src/**/*.tsx`: 9 Formulare mit `onSubmit`, alle mit `method="post"`. Formulare ohne `method` und ohne `action` gibt es keine mehr (vorher 2).
  - Der neue Test ist mit dem Stand `1babffa` rot (`expected null to be 'post'`) und auf HEAD grün.
  - Gegenprobe P4 (Server-HTML): Der einzige Submit-Knopf ist bis zur Hydration gesperrt, alle anderen haben `type=button`.
  - Ein natives POST ohne Ziel ist harmlos: `curl -X POST /profil/bearbeiten` mit Formulardaten antwortet mit 307 zum Login, ohne Daten in der URL.
  - Ohne JavaScript ist „Speichern“ gesperrt. Das ist keine Verschlechterung, denn das Formular war ohne JavaScript schon vorher nicht nutzbar (Radix-Felder ohne `name`).
- **BUG-9: Closed.** Sweep `grep -rn "\.list(" src | grep -v test` ergibt 3 Treffer, alle mit `limit` und `offset` in einer Schleife. Der Test „räumt auch ab der 101. Datei auf“ ist mit dem Stand `1babffa` rot (100 statt 250) und auf HEAD grün.

### Acceptance Criteria / Edge Cases
- [x] **EC-2:** `abgesichert(profilSpeichern)` steht in `profil-formular.tsx:40,110`. Beleg: Test „Netzfehler beim Speichern (BUG-3)“ und Gegenprobe P2. Die Eingaben bleiben, die Meldung erscheint, ein neuer Versuch ist möglich.
- [x] **EC-8 (teilweise):** Formular und bisheriges Foto bleiben erhalten (P1).
  - [ ] BUG-13 (Low): Es gibt kein „Erneut versuchen“. Die gewählte Datei wird verworfen.
  - [ ] BUG-14 (Low): Die Meldung wiederholt einen Satz.
- [x] **AC-12 und EC-9:** `ordnerAufraeumen` arbeitet seitenweise (`profil.actions.ts:51-62`).
- [x] **AC-3 und AC-4:** Auch über den neuen Wrapper sind die bestehenden Tests grün (42 Tests in 3 Dateien).

### Sicherheit
- [x] **PII in der URL:** BUG-4 ist geschlossen (Sweep 0, Gegenprobe P4, curl).
- [x] **Auth-Bypass:** `/profil` und `/profil/bearbeiten` antworten ohne Sitzung mit 307.
- [x] **Injection:** keine neue Eingabefläche. Die Zod-Prüfung auf dem Server ist unverändert (`profil.actions.ts:67-85`).
- [x] **Secrets:** Die neuen Client-Module lesen keine Umgebungsvariablen.
- Hinweis, kein Bug: `abgesichert` zeigt jede Ausnahme ohne `NEXT_`-Digest als „Keine Verbindung“ an, auch echte Serverfehler. Die Meldung ist dann irreführend, es fließt aber nichts ab. Die Klasse der Meldungstexte steht in PROJ-2 BUG-17.

### Regression
- [x] Suite 525/525 grün. Kein Feature steht auf „Deployed“.
- [x] `server-aktion.test.ts` ist grün. `/`, `/anmelden` und `/registrieren` antworten mit 200, eine unbekannte Route mit der deutschen 404-Seite.

### Nicht verifiziert
- Eingeloggte Laufzeit: Speichern, Foto-Upload und Verhalten offline im Browser. Grund: Es gibt kein Testkonto. Belegt ist das nur über Komponententests und `renderToString`. Das Team hat im Browser bestätigt, dass alles normal aussieht.
- Die echte Reihenfolge bei der Hydration und gedrosseltes Netz: kein Browser (`/e2e-tests`).
- Autorisierung zwischen zwei Nutzern und Rate Limiting: unverändert.

### Zusammenfassung (2026-12-07, Bug-Batch)
- **Bugs:**
  - Closed: BUG-3, BUG-4 und BUG-9.
  - Neu: BUG-13 und BUG-14 (Low).
  - Offen: 0 Critical, 0 High, 1 Medium (BUG-1, bewusst Deferred), 9 Low.
  - Open: 0, Deferred: 10.
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs. Die Fixes sind mit Tests belegt, die auf dem alten Code rot waren.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-12-07 (frühere Läufe desselben Tages).** Unverändert seit 2026-12-07 (frühere Läufe desselben Tages), in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Re-Verifikation 2026-12-07 (Usertesting-Runde)

**Umfang:** `git diff --stat dded431..HEAD`, dazu `src/lib/bild.ts` seit dem letzten Bericht (`0d59534`).

Produktionsdateien im Diff:
- `src/features/profil/profil-formular.tsx`
- `interessen-feld.tsx`
- `profil-ansicht.tsx`
- `profil-karte.tsx`
- `profil.actions.ts`
- `profil.schema.ts` (nur der Meldungstext in Zeile 12)
- `src/components/formular-teile.tsx`
- `rueckmeldung.tsx`
- `src/lib/staedte.rules.ts`
- `src/app/profil/bearbeiten/page.tsx`

Neu sind AC-24 bis AC-36 und EC-10. Keine Migrationen im Diff.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf mit den Scopes Akzeptanz, Sicherheit und Regression, zusammengeführt von der /qa-Session. Die Gegenproben P1 bis P7 liefen als eine Testdatei außerhalb des Repos (7/7 grün).

**Testsuite:** einmal vorab per `npm test`, 479/479 grün. `npm run build` mit EXIT 0.

**Eingeloggt und mobil:** Das Team hat die eingeloggten Seiten im Browser geprüft, am Desktop und bei 360 px. **Vom Team im Browser bestätigt (2026-12-07).**

### Acceptance Criteria (neu bzw. vom Diff berührt)

#### AC-24: Geführter erster Einstieg
- [x] `bearbeiten/page.tsx:18` (`neu = !profil || !istVollstaendig(profil)`) zeigt „Schritt 1 von 2: Profil anlegen – danach geht's zur Übersicht“ (`:28-32`).
- [x] „Später ausfüllen“ (`profil-formular.tsx:351`): Bei Änderungen kommt erst eine Rückfrage, dann geht es zu `/dashboard` (`:135-143`). Belegt durch Test `profil-formular.test.tsx:177` und Gegenprobe P2: kein `push` vor der Bestätigung, `push("/dashboard")` nach „Verwerfen“.

#### AC-25: Bestätigung nach dem Anlegen
- [x] Ob das Profil neu ist, entscheidet das gespeicherte Profil, nicht ein Formularfeld (`profil.actions.ts:89-91`). `alsFormData` schickt kein `neu`.
- [x] Weiterleitung auf `/dashboard?hinweis=profil-angelegt`, sonst auf `/profil?hinweis=profil-gespeichert` (`:103`). Der Text steht in `rueckmeldung.tsx:15`.
- [x] Tests: `profil.actions.test.ts:92,107`, `rueckmeldung.test.tsx:49`.

#### AC-26 / AC-27: Abschnitt für freiwillige Angaben
- [x] `<section aria-labelledby>` mit der Überschrift „Damit dich die Richtigen finden · freiwillig“, `border-t`, ohne `bg-muted` (`profil-formular.tsx:267-272`). Darin Wohnort, Interessen und Kurzvorstellung, LinkedIn nicht (Test `:144`).
- [x] Die Nutzen-Sätze hängen per `aria-describedby` an den Feldern (Test `:144`, Gegenprobe P7). Es gibt keine Prozentanzeige: `grep -c "Prozent\|[0-9] *%\|Progress"` ergibt 0.
- [x] Optik: vom Team im Browser bestätigt (2026-12-07).

#### AC-28: „Wohnort“ statt „Stadt“
- [x] Formular: Label „Wohnort“, Beispiel „z. B. Mannheim“, Hinweis „Nur die Stadt, keine Adresse …“ (`profil-formular.tsx:39`), Schalter „Wohnort zeigen“ (`:293`).
- [x] Karte: `profil-karte.tsx:68`. Verzeichnisfilter: `mitglieder-verzeichnis.tsx:83`. Kartentexte: `mitglieder.rules.ts:84,92`.
- [x] `/datenschutz` per curl enthält „Wohnort (nur die Stadt)“.

#### AC-29: Interessen mit „Hinzufügen“
- [x] Ein Knopf „Hinzufügen“ (`interessen-feld.tsx:71`). Eine leere Eingabe wird ignoriert (`:28-29`). Gegenprobe P5: Leerzeichen erzeugen keinen Chip, beim 10. Schlagwort sind Knopf und Feld gesperrt. Test `:155`.
- Abweichung ohne Bug: Laut `design.md:186` soll der Knopf bei leerem Feld gesperrt sein. Er wird nur bei 10 Schlagworten gesperrt. Die AC ist trotzdem erfüllt.

#### AC-30, AC-31, AC-32: Statuszeile, Jahrgang, „Beruf und Unternehmen“
- [x] AC-30: Statuszeile mit `aria-live`, zugleich `aria-describedby` des Schalters (`profil-formular.tsx:189-201`). Tests `:115`, `:167`.
- [x] AC-31: `profil-formular.tsx:262`, Test `:44`.
- [x] AC-32: Label und Schalter „Beruf und Unternehmen“ (`:333-334`, `profil-karte.tsx:59`), `/datenschutz` per curl. `grep -rn "Firma" src` ergibt außerhalb der Tests 0 Treffer.

#### AC-33 / AC-34 / AC-36: Hinweise zu kleinen Orten
- [x] Der Hinweis `KLEINE_ORTE_RAT` (`staedte.rules.ts:181`) erscheint ohne Fehler, Speichern bleibt möglich (`profil-formular.tsx:121-123,287-291`). Tests `:125-140`.
- [x] Statuszeile „… und auf der Karte“ bzw. „…, nicht auf der Karte“ (`:293-296`). Der alte Satz zur Landkarte fehlt (Test `:115`). „freiwillig“ steht genau einmal da (Gegenprobe P7).
- [x] AC-36: Im eigenen Profil wird der Hinweis nur bei unbekanntem und freigegebenem Ort gezeigt (`profil-karte.tsx:86-88`, Gegenprobe P4). Andere sehen ihn nicht (Test `profil-ansicht.test.tsx:61`).
- [ ] BUG-12 (Low): Der Hinweis erscheint auch während des Tippens, sobald das Feld einmal verlassen wurde.

#### AC-35: Wohnort als Link ins gefilterte Verzeichnis
- [x] Link auf `/dashboard/mitglieder?stadt=${encodeURIComponent(…)}` (`profil-karte.tsx:72-81`). Er erscheint im eigenen Profil (`profil-ansicht.tsx:32,35`) und im Fenster anderer Mitglieder (`mitglied-dialog.tsx:48`, das Fenster schließt sich). In der Formular-Vorschau gibt es keinen Link (`profil-formular.tsx:360`).
- [x] Kodierung (Gegenprobe P3): „Halle (Saale)“ wird zu `Halle%20(Saale)`, `A&B#c?d=e` zu `A%26B%23c%3Fd%3De`, `<script>` wird kodiert. Kein Ausbruch aus dem Parameter.
- [x] Das Verzeichnis validiert `stadt` serverseitig mit Zod (trim, max. 60).
- [ ] PROJ-6 BUG-13 (Low): Nach einer Namenssuche im Verzeichnis bleibt der alte Suchbegriff beim Wohnort-Link aktiv. Erfasst in PROJ-6, dort liegt die Ursache.
- [ ] PROJ-6 BUG-12 (Medium): Ein nur für einen selbst sichtbarer Wohnort ist im eigenen Profil verlinkt. Wohnt dort sonst niemand sichtbar, filtert das Verzeichnis unsichtbar auf 0 Treffer. Erfasst in PROJ-6. Ob der Link bei verborgenem Wohnort überhaupt erscheinen soll, ist eine Frage für `/refine PROJ-4`.

#### EC-10: Profil nicht fertig ausgefüllt
- [x] Auf dem Dashboard steht „Profil vervollständigen“ (`dashboard-seite.tsx:33-46`). Beim nächsten Login mit leerem Profil geht es zu `PROFIL_ANLEGEN` (`konto.actions.ts:125-133,168`, unverändert).

#### Servervalidierung und `src/lib/bild.ts`
- [x] `git diff dded431..HEAD -- src/features/profil/profil.schema.ts` ändert nur den Meldungstext. Die Prüfregeln in `:33-62` sind unverändert.
- [x] `profilbildAufbereiten` (`bild.ts:15-21`) ist unverändert, ohne `withMetadata` (AC-14). Nur `beitragsbildAufbereiten` wurde geändert. `formatPruefen` bleibt erhalten.

Alle übrigen AC/EC sind unverändert seit 2026-11-17 und wurden in diesem Lauf nicht erneut ausgeführt.

### Sicherheit (Diff)
- [x] **Auth-Bypass:** Ohne Sitzung leiten `/profil/bearbeiten`, `/profil`, `/dashboard?hinweis=profil-angelegt` und `/dashboard/mitglieder?stadt=Mannheim` mit 307 weiter. Die Server Action `profilSpeichern` per POST an `/profil/bearbeiten` leitet ebenfalls mit 307 auf `/anmelden`.
- [x] **Server Action über öffentliche Pfade:** Die Antwort ist 200 `{}`, ohne Redirect. Ob die Action dabei ausgeführt wurde, lässt sich ohne Server-Log nicht sehen. Im Code ist sie abgesichert: `eingeloggt()` (`profil.actions.ts:37-39,59`) und Update nur auf `.eq('id', nutzer.id)` (`:94`).
- [x] **Injection:** Der Ort wird mit `encodeURIComponent` kodiert, React escaped die Ausgabe. `?hinweis=` zeigt nur bekannte Schlüssel.
- [x] **PII in der URL (AC-35):** `?stadt=` enthält nur einen Ortsnamen, keine Person und keine ID. Der LinkedIn-Link hat `rel="noopener noreferrer"`. Bei verborgenem Wohnort steht der eigene Ort in Verlauf und Server-Log, nicht bei Dritten. Gehört zur Klasse von PROJ-6 BUG-6.
- [x] **Secrets im Bundle:** nur die Schutzprüfung und `sb_publishable_`.
- [x] **Sensible Daten:** Das Fenster anderer Mitglieder liest nur aus `profile_fuer_mitglieder`. Der Hinweis aus AC-36 erscheint nur im eigenen Profil.
- [ ] **BUG-4 (Medium) bleibt offen:** Das Profilformular hat kein `method="post"` und trägt jetzt auch Wohnort und alle freiwilligen Felder.
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei Nutzern. Dafür braucht es zwei Sitzungen. Die Datenebene ist unverändert.
- [!] NICHT VERIFIZIERT: Payloads gegen die Action mit gültiger Sitzung. Es gibt kein Testkonto.
- [!] NICHT VERIFIZIERT: Rate Limiting beim Speichern. Nicht implementiert, optional.
- [!] NICHT VERIFIZIERT: Security-Header. Kommen mit `/deploy`.

### Regression
- [x] Suite und Build sind grün. Kein Feature steht auf „Deployed“.
- [x] `/`, `/anmelden`, `/registrieren`, `/passwort-vergessen`, `/datenschutz` und `/impressum` antworten mit 200. Die Auth-Formulare haben weiterhin `method="post"`. Die Änderung an `formular-teile.tsx` betrifft nur eine Klasse (Test `formular-teile.test.tsx:6-10`).
- [x] `/insights` → 308, `/wissen/x` → 308.

### Unit-Tests in diesem Lauf
Keine neuen im Repo. AC-24 bis AC-36 sind in `profil-formular.test.tsx`, `profil-ansicht.test.tsx`, `profil.actions.test.ts` und `rueckmeldung.test.tsx` abgedeckt. Die Gegenproben P1 bis P7 liegen nur im Scratchpad. Für BUG-12 gehört ein Test zum Fix in `/build`.

### Alte Bugs neu bewertet
- **BUG-2 (Jahrgang-Hinweis): Closed.** Sweep `grep -rn "voraussichtlich" src` ergibt 0 Treffer, vorher 1. Der neue Hinweis steht in `profil-formular.tsx:262`.
- **BUG-4: weiter Deferred** (Vorschlag der QA: Open). Sweep: 2 Treffer, unverändert (`profil-formular.tsx:210`, `chats/nachricht-eingabe.tsx:27`).
- **BUG-6: weiter Deferred.** Sweep: 1 Treffer (`profil-formular.tsx:38`). Der Kommentar in `:37` verweist auf einen Hinweis in der Einleitung, den es dort nicht gibt.
- **BUG-7: weiter Deferred.** `stadtVorschlaege` ist weiter nicht angeschlossen (`staedte.rules.ts:190`).
- **BUG-11: weiter Deferred.** Hinweis aus dem Lauf: Bei `fotoAktion=behalten` kommt der Pfad jetzt aus dem Lesen vor dem Update (`profil.actions.ts:95`). Das Zeitfenster bei zwei offenen Tabs wird dadurch etwas größer.

### Weitere Hinweise (kein Bug)
- Stadtteile wie „Mannheim-Neckarau“ erkennt die Liste nicht. Sie bekommen den Hinweis zu kleinen Orten. Das entspricht der AC, wirkt bei Großstädten aber irreführend. Verwandt mit PROJ-6 BUG-14.
- Der Seitentitel heißt beim ersten Anlegen „Profil bearbeiten – …“ (`bearbeiten/page.tsx:11`), die Überschrift aber „Profil anlegen“.

### Nicht verifiziert in diesem Lauf
- Autorisierung zwischen zwei Nutzern und Payloads mit Sitzung: kein Testkonto.
- Ob die Server Action über öffentliche Pfade ausgeführt wird: kein Server-Log. Die Absicherung im Code ist belegt.
- PROJ-6 BUG-13 und BUG-12 der PROJ-4 hier: aus Code und Gegenprobe abgeleitet, im Browser nicht durchgeklickt.
- Cross-Browser.
- Rate Limiting ist nicht implementiert. Security-Header kommen mit `/deploy`.

### Zusammenfassung (2026-12-07)
- **Acceptance Criteria im Diff:** AC-24 bis AC-36 und EC-10 bestanden, im Code, per Test und Gegenprobe sowie vom Team im Browser bestätigt. Einschränkungen:
  - AC-33 (BUG-12, Low)
  - AC-35 über PROJ-6 BUG-12 und BUG-13
- **Bugs:** 12 insgesamt.
  - Closed: 1 (BUG-2).
  - Neu: 1 (BUG-12, Low).
  - Offen: 0 Critical, 0 High, 3 Medium, 8 Low.
  - Open: 0, Deferred: 11.
- **Sicherheit:** 6 Prüfungen im Diff verifiziert. BUG-4 bleibt offen. 4 Prüfungen NICHT VERIFIZIERT.
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs.
- **Empfehlung:** Deploy möglich. Vorher klären, ob ein verborgener Wohnort im eigenen Profil verlinkt sein soll (`/refine PROJ-4`). BUG-4 (`method="post"`) am besten jetzt auf Open setzen, weil das Formular mehr personenbezogene Felder trägt.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-11-17.** Unverändert seit 2026-11-17, in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Acceptance Criteria

#### AC-1: Nach der ersten Anmeldung geht es zum Profil anlegen
- [x] `src/features/konto/konto.actions.ts:125-133,168,226-228`, `konto.rules.ts:8`. Test `konto.actions.test.ts:167-186` grün.
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit.

#### AC-2: Pflichtfelder markiert, freiwillige Felder ohne *
- [x] `src/features/profil/profil-formular.tsx:205,206,210,240`. Test `profil-formular.test.tsx:37`.

#### AC-3: Fehlende Pflichtangaben verhindern das Speichern
- [x] Server prüft mit Zod und schreibt nichts (`profil.actions.ts:59-77`, `profil.schema.ts:33-62`). Tests `profil.actions.test.ts:82`, `profil-formular.test.tsx:48`.

#### AC-4: Bestätigung „Profil gespeichert."
- [x] `profil.actions.ts:98` leitet weiter auf `/profil?hinweis=profil-gespeichert`, der Toast kommt aus `src/components/rueckmeldung.tsx:14`.
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit, Toast client-seitig.

#### AC-5: Abbrechen mit Rückfrage bei ungespeicherten Änderungen
- [x] `profil-formular.tsx:130-134,322-333`. Test `profil-formular.test.tsx:85`.

#### AC-6: Standort freiwillig, nur Stadt
- [x] Zod verbietet Ziffern (`profil.schema.ts:47`). Ein leeres Feld entfernt die Stadt (`:18,25`). Test `profil.schema.test.ts:43`.
- [ ] BUG-5 (Low): Die Datenbank erlaubt Ziffern in der Stadt. Mit dem eigenen Token lässt sich die Zod-Prüfung per direktem PATCH umgehen.

#### AC-7: Nicht freigegebene Felder für andere unsichtbar
- [x] Die Sicht `profile_fuer_mitglieder` gibt Stadt, Beruf und LinkedIn nur bei Freigabe aus (`case when`), mit `security_barrier` (`supabase/migrations/20261117200000_jahrgang_studienbeginn.sql:13-33`). Die Tabelle liest nur die eigene Zeile (`20261113150000_profiles.sql:17-20`).
- [x] Alle fremden Lesezugriffe im Code laufen über die Sicht (`mitglieder.data.ts:26,35`, `chats.data.ts:55,214,250`, `chats.actions.ts:343`, `wissen.data.ts:54`). Sweep `grep -rn "from('profiles')" src` → 4 Treffer, alle auf die eigene Zeile.
- [x] Als Besucher: Die Sicht liefert 42501, `profiles` liefert `[]`.
- [ ] BUG-1 (Medium): Profilfotos sind trotzdem bucketweit lesbar, auch Entwürfe und Fotos unvollständiger Profile.
- [!] NICHT VERIFIZIERT: Inhalt der Sicht aus Sicht eines eingeloggten Mitglieds.

#### AC-8: Nur die Besitzerin oder der Besitzer ändert das Profil
- [x] `profil.actions.ts:89` (`.eq('id', nutzer.id)`). RLS in `profiles.sql:24-28`, Spaltenrechte in `20261116120000_profil_felder.sql:46-50`. Fremde Foto-Pfade werden abgelehnt (`profil.actions.ts:43-45,81-83`; DB `profil_felder.sql:42`; Test `profil.actions.test.ts:140`).
- [x] Besucher-Proben: POST, PATCH und DELETE auf `profiles` liefern 401/42501. Die Server Action ohne Sitzung (`profilSpeichern` per `Next-Action`) liefert 307 zum Login.
- [!] NICHT VERIFIZIERT: Ein eingeloggtes Mitglied versucht, eine fremde Zeile zu ändern (kein Testkonto).

#### AC-9: Vorschau „so sehen dich andere"
- [x] `profil-ansicht.tsx:29-36`. Test `profil-ansicht.test.tsx:34`.

#### AC-10: Eingaben werden sicher dargestellt (kein XSS)
- [x] `grep -rn "dangerouslySetInnerHTML\|innerHTML\|eval(" src` → 0 Treffer. React escapt (`renderToString`-Probe).
- [x] LinkedIn nur `https://(www.)linkedin.com/…` (Zod `profil.schema.ts:57`, DB `profil_felder.sql:40`). Lokal geprüft, abgelehnt werden `javascript:`, gemischte Schreibweise, `linkedin.com.evil.com`, `linkedin.com@evil.com` und Zeilenumbruch. React 19 blockt `javascript:`-hrefs auch in der Vorschau. Test `profil-ansicht.test.tsx:42`.
- [!] NICHT VERIFIZIERT: gespeicherte Payloads zur Laufzeit (nur eingeloggt).

#### AC-11: Profilfoto (JPG, PNG, WebP, bis 5 MB), überall rund
- [x] Server prüft Typ und Größe (`profil.schema.ts:67-83`) und erkennt das Format am Inhalt (`src/lib/bild.ts:34-43`). Bucket-Grenze 1 MB, nur WebP für direkte Uploads (`profil_felder.sql:81-82`). Upload nur in den eigenen Ordner (`:90-104`). Als Besucher ergibt ein Upload 403 (RLS). Tests `profil.actions.test.ts:162,169`.
- [x] Avatar-Komponenten werden genutzt in Header, Chats, Verzeichnis und Insights (`site-header.tsx:10`, `mitglieder-liste.tsx:29`, `beitrags-liste.tsx:124`).
- [!] NICHT VERIFIZIERT: runde Darstellung im Browser.

#### AC-12: Fotoentwurf ändert das Profil erst beim Speichern
- [x] `profil.actions.ts:79-92,105-148`, `profil-formular.tsx:115-128`. Tests `profil.actions.test.ts:113-145`, `profil-formular.test.tsx:144,158,179`.
- [ ] BUG-1: Entwürfe sind für andere Mitglieder über die Storage-API lesbar.

#### AC-13: Fotos nur für eingeloggte Mitglieder
- [x] Bucket privat (`profil_felder.sql:81-82`). Besucher-Proben: Public-URL gibt 400 „Bucket not found", Auflisten gibt `[]`, Signieren gibt 400.
- [x] Signierte Adressen gelten 1 h (`src/lib/supabase/profilfoto.ts:11`). In dieser Zeit funktionieren sie auch weitergegeben, laut Design so gewollt.

#### AC-14: Metadaten (EXIF, GPS) werden entfernt
- [x] `src/lib/bild.ts:15-21` (sharp ohne `withMetadata`). Test `bild.test.ts:25` prüft ein Bild mit EXIF und GPS.
- [ ] BUG-10 (Low): Ein direkter Upload mit eigenem Token in den eigenen Ordner umgeht sharp.

#### AC-15: Datenschutz-Hinweise an Foto und Kurzvorstellung
- [x] Foto-Hinweis vollständig (`foto-feld.tsx:82`).
- [ ] BUG-6 (Low): Am Feld Kurzvorstellung fehlt der Hinweis, wer das Feld sieht.

#### AC-16: Konto löschen entfernt Profil und Foto
- [x] `src/features/konto/konto.data.ts:17-31`, Cascade über `profiles.sql:5`.
- [ ] BUG-9 (Low): Ab 100 Dateien bleibt der Rest liegen, weil `list()` nicht paginiert. Gleiche Klasse wie PROJ-2 BUG-8.
- [!] NICHT VERIFIZIERT: Laufzeit.

#### AC-17: Foto vergrößern
- [x] `src/components/profil-foto-gross.tsx:19,22-41` (Radix-Dialog, Esc), Schließen-Knopf beschriftet (`ui/dialog.tsx:49`).
- [!] NICHT VERIFIZIERT: Klick und Esc im Browser.

#### AC-18: Live-Vorschau im Formular
- [x] `profil-formular.tsx:305,313-320`. Test `profil-formular.test.tsx:188`.

#### AC-19: Foto zuschneiden
- [x] `foto-feld.tsx:108-147`, nur die Koordinaten gehen an den Server (`:56-61`, `profil.schema.ts:71-74`). Der Zuschnitt passiert serverseitig (`bild.ts:45-56`). Test `bild.test.ts:36`.
- [!] NICHT VERIFIZIERT: Ziehen und Zoomen im Browser.

#### AC-20: Stadtvorschläge ab zwei Buchstaben, freie Eingabe möglich
- [x] Freie Eingabe ist möglich.
- [ ] BUG-7 (Low): Die Datalist zeigt alle 136 Städte (`profil-formular.tsx:251-257`). Die getestete Regel `stadtVorschlaege` (`src/lib/staedte.rules.ts:185-191`) wird nirgends verwendet.

#### AC-21: Hinweis „erscheint auf der Karte" am Stadt-Schalter, Standard aus
- [x] `profil-formular.tsx:259`, die Sicht gibt `stadt` nur bei Freigabe aus (`jahrgang_studienbeginn.sql:25`), Standard `false` (`profil_felder.sql:17`). Test `profil-formular.test.tsx:111`.

#### AC-22: Jahrgang = Jahr des Studienbeginns, 1990 bis nächstes Jahr
- [x] Label „Jahrgang (Studienbeginn)", Beispiel „z. B. 2024", Pflichtfeld (`profil-formular.tsx:240-244`).
- [x] Serverprüfung 1990 bis nächstes Jahr (`profil.schema.ts:28-44`). Test `profil.schema.test.ts:36`: 2027 angenommen, 2028 abgelehnt.
- [x] Anzeige „Jahrgang …" in Profil, Dialog, Verzeichnis und Filter (`profil-karte.tsx:40`, `mitglied-dialog.tsx:39`, `mitglieder-liste.tsx:43`, `mitglieder-verzeichnis.tsx:94`).
- [x] `grep -rni abschluss src` → 0 Treffer. Testprojekt: `select=abschlussjahr` ergibt 42703, `select=anfangsjahr` ergibt 200.
- [ ] BUG-2 (Medium): Der Feldhinweis „Noch im Studium? Dann dein voraussichtliches Jahr." stammt noch vom Abschlussjahr.
- [ ] BUG-5 (Low): Die Datenbank erlaubt `anfangsjahr` bis 2100. Design.md verspricht, dass die DB die Grenze selbst prüft.

#### AC-23: Bestehende Werte werden umgerechnet (Abschlussjahr − 3)
- [x] `jahrgang_studienbeginn.sql:4-5`. Im Testprojekt eingespielt (`select=anfangsjahr` ergibt 200). Das Formular lädt den Wert, er ist also korrigierbar (`profil-formular.tsx:44`).
- [ ] BUG-8 (Low): Für Abschlussjahre 1990–1992 widerspricht die Umrechnung der Untergrenze 1990.

## Edge Cases

#### EC-1: Doppeltes Profil ausgeschlossen
- [x] Garantie: `profiles.id` ist PK (`profiles.sql:5`), es gibt kein Insert-Recht (`:30-31`), Speichern ist ein reines Update (`profil.actions.ts:88-89`).

#### EC-2: Netzwerkfehler beim Speichern, Eingaben bleiben erhalten
- [x] Fehler, die der Server zurückgibt, werden gemeldet und die Eingaben bleiben erhalten (`profil.actions.ts:93-95`, Test `profil.actions.test.ts:105`).
- [ ] BUG-3 (Medium): Ein echter Transportfehler wird nicht abgefangen. Gegenprobe im Scratchpad (`mockRejectedValue(new TypeError("Failed to fetch"))`): Die Fehlergrenze greift, das Formular ist weg.

#### EC-3: Kurzvorstellung mit Zähler, höchstens 500 Zeichen
- [x] `profil-formular.tsx:273-276`, `profil.schema.ts:49`, DB `profil_felder.sql:38`. Test `profil-formular.test.tsx:71`.

#### EC-4: Zwei Tabs speichern, der letzte Stand gewinnt
- [x] Garantie laut design.md: einfaches Update (`profil.actions.ts:89`).
- [ ] BUG-11 (Low): Mit Foto kann über zwei Tabs ein Verweis auf eine gelöschte Datei entstehen.

#### EC-5: Ohne Foto erscheinen Initialen
- [x] `profil-foto-gross.tsx:19`, `profil.rules.ts:57-60`. Test `profil-ansicht.test.tsx:48`. Zusätzlicher QA-Test für die Initialen im Header: `src/lib/supabase/profilfoto.test.ts`.

#### EC-6: Falscher Dateityp oder zu groß
- [x] `foto-feld.tsx:42-45`, `profil.schema.ts:15,80-83`, `bild.ts:34-43`. Tests `profil-formular.test.tsx:137`, `profil.actions.test.ts:162`, `bild.test.ts:49`.

#### EC-7: Konto löschen entfernt auch Fotos
- [x] `konto.data.ts:20-28`, siehe AC-16 und BUG-9.

#### EC-8: Upload scheitert, das Foto bleibt
- [x] Fehler, die der Server zurückgibt, werden behandelt (`foto-feld.tsx:64-68`, Test `profil-formular.test.tsx:171`).
- [ ] BUG-3: Bei einem Netzwerkausfall verschwindet das Formular ohne Meldung (Gegenprobe). Es gibt kein „Erneut versuchen" als Aktion.

#### EC-9: Verworfene Entwürfe werden aufgeräumt
- [x] Speichern löscht alles außer dem aktuellen Foto (`profil.actions.ts:50-54,91-92`). Test `profil.actions.test.ts:123-138`.
- [ ] BUG-1 und BUG-9: Wer die Seite einfach verlässt, lässt Entwürfe bis zum nächsten Speichern liegen. In dieser Zeit sind sie für andere Mitglieder lesbar.

## Sicherheits-Audit

- [x] Authentifizierung: `/profil` und `/profil/bearbeiten` liefern ohne Sitzung 307. Server Actions ohne Sitzung leiten zum Login (`profil.actions.ts:36-39`).
- [x] Autorisierung, Datenschicht: RLS nur auf die eigene Zeile, Spalten-Grants, Sicht mit `security_barrier`. Alle anon-Schreibproben (Tabelle, Bucket) werden abgelehnt.
- [ ] BUG-1 (Medium): Die Storage-Lese-Policy gilt bucketweit.
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei eingeloggten Nutzern. Aufgabe fürs Team.
- [x] Eingabevalidierung und XSS: Zod in der Server Action, React-Escaping, LinkedIn-Regex in Zod und DB (siehe AC-10). SQL läuft nur parametrisiert über PostgREST.
- [ ] BUG-5 (Low): Die DB-Prüfregeln sind weicher als das Zod-Schema. Mit dem eigenen Token gehen per direktem PATCH durch: Stadt mit Ziffern, `anfangsjahr` bis 2100, Namen nur aus Leerzeichen, doppelte Interessen.
- [!] Rate Limiting (`profilSpeichern`, `fotoEntwurfHochladen`): NICHT VERIFIZIERT, nicht implementiert (optional für MVP). Hinweis: Jeder Entwurf legt eine neue Datei an, sharp dekodiert bis zu 5 MB, und nichts drosselt das.
- [!] Brute Force und Enumeration: NICHT VERIFIZIERT. PROJ-4 prüft keine Zugangsdaten (siehe PROJ-2).
- [ ] BUG-4 (Medium): Das Profilformular hat kein `method="post"`. Vor der Hydration würden personenbezogene Daten in die URL geraten.
- [x] Keine Secrets im Client-Bundle: Im Bundle stehen nur `sb_publishable_…` und der Turnstile-Site-Key. Im Code werden nur `NEXT_PUBLIC_SUPABASE_URL`, `…_ANON_KEY` und `…_TURNSTILE_SITE_KEY` verwendet.
- [x] Sensible Daten in Antworten (Besucher): `profiles` liefert `[]`, die Sicht und `rpc/profil_vollstaendig` liefern 42501. `anonymous_users:false` (keine anonymen Konten mit Rolle `authenticated`).
- [!] Security-Header: NICHT VERIFIZIERT, fehlen lokal app-weit, Aufgabe von `/deploy`.

## Regression

- [x] Test-Suite (einmal vor dem Fan-out): 76 Dateien, 416 Tests bestanden, EXIT 0. Build EXIT 0.
- [x] Keine Features mit Status „Deployed". Mitbenutzte Teile wurden ausgeloggt geprüft:
  - öffentliche Seiten liefern 200
  - geschützte Bereiche liefern 307, `/wissen` liefert 308
  - Shell auf `/` vorhanden
  - Umbenennung `abschlussjahr` → `anfangsjahr` ist in `profil_vollstaendig()` nachgezogen
- [!] NICHT VERIFIZIERT: eingeloggte Abläufe von PROJ-5, 6, 7 und 9 mit Profildaten.

## Unit-Tests aus diesem QA-Lauf
- `src/lib/supabase/profilfoto.test.ts` (neu, siehe PROJ-3-Bericht) deckt die Initialen und das Signieren der Profilfotos ab. Rot-Probe gemacht.
- Darüber hinaus keine neuen Tests. Die Profil-Logik (`profil.schema`, `profil.rules`, `bild`, `staedte.rules`, Actions) ist schon abgedeckt. BUG-7 zeigt, dass ein Test toten Code abdeckt; neue Tests würden daran nichts ändern.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] Laufzeit aller eingeloggten Abläufe: AC-1, AC-4, AC-5, AC-9, AC-11, AC-12, AC-16 bis AC-19, AC-21, Anzeige zu AC-22, EC-1 bis EC-9. Ebenso AC-8 mit fremder Zeile und fremdem Foto-Ordner sowie die Direkt-PATCH-Proben zu BUG-5. **Aufgabe fürs Team** (keine Testkonten, Turnstile).
- [!] Browserdarstellung: rundes Foto, Datalist-Verhalten, Zuschneiden, Dialog mit Esc und Fokus, Responsive bei 375/768/1440 px, Cross-Browser.
- [!] EC-2/EC-8 im echten Browser offline: nur per Komponenten-Gegenprobe (jsdom) belegt.
- [!] Ob im Testprojekt Profile mit Jahrgang über 2027 liegen (BUG-8): mit anon nicht lesbar.
- [!] Rate Limiting (optional) und Security-Header (`/deploy`).

## Gefundene Bugs

#### BUG-1: Profilfotos bucketweit lesbar, auch Entwürfe und Fotos unvollständiger Profile
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Storage-Lese-Policy für den ganzen Bucket statt nur für veröffentlichte Dateien
- **Sweep:** `grep -n -A3 "on storage.objects for select" supabase/migrations/*.sql | grep -E "using \(bucket_id = '[a-z]+'\);"` → 3 Treffer (profilfotos, beitragsbilder, gruppenbilder). Relevant ist hier `profilfotos` (`profil_felder.sql:85-88`).
- **Schritte (nur eingeloggt, zwei Konten):**
  1. A wählt ein Foto (Entwurf) und schließt den Tab.
  2. B ruft mit eigenem Token `POST /storage/v1/object/list/profilfotos {"prefix":"<A-id>"}` auf, danach `…/object/sign/profilfotos/<A-id>/<datei>`.
  3. Erwartet: B sieht nur veröffentlichte Fotos vollständiger Profile.
  4. Tatsächlich laut Policy: B listet und signiert alles, auch Entwürfe. Außerdem lassen sich so die Konto-IDs aller Mitglieder mit Foto auflisten. Das umgeht den Grundsatz, fremde Profile nur über die Sicht zu lesen.

#### BUG-2: Feldhinweis zum Jahrgang stammt noch vom Abschlussjahr
- **Severity:** Medium (führt zu falsch gespeicherten Jahrgängen)
- **Status:** Closed (2026-12-07, re-verifiziert: Sweep `voraussichtlich` → 0, neuer Hinweis `profil-formular.tsx:262`)
- **Class:** Texte aus der alten Feldbedeutung nach der Umdeutung nicht nachgezogen
- **Sweep:** `grep -rn "voraussichtlich" src` → 1 Treffer (`src/features/profil/profil-formular.tsx:243`)
- **Schritte:**
  1. `/profil/bearbeiten` öffnen.
  2. Unter „Jahrgang (Studienbeginn)" steht „Noch im Studium? Dann dein voraussichtliches Jahr."
  3. Wer noch studiert, trägt deshalb das voraussichtliche Abschlussjahr ein. Weil es bis zum nächsten Jahr gültig ist, wird es angenommen und als falscher Jahrgang gespeichert (AC-22).

#### BUG-3: Netzwerkfehler beim Speichern oder Foto-Upload lässt das Formular verschwinden
- **Severity:** Medium
- **Status:** Closed (2026-12-07, re-verifiziert: `abgesichert`/`sicherAufrufen` für Speichern und Foto, Test rot→grün)
- **Class:** Server-Action-Aufrufe im Client ohne Behandlung von Transportfehlern (kein try/catch, keine Fehlergrenze). Gleiche Klasse wie PROJ-2 BUG-9.
- **Sweep:** `find src/app -name error.tsx -o -name global-error.tsx | wc -l` → 0; `grep -rln useActionState src | grep -v .test.` → 12 Client-Komponenten; dazu `foto-feld.tsx:62-70` (`startTransition` ohne try/catch)
- **Schritte:**
  1. `/profil/bearbeiten` öffnen, Felder ändern.
  2. Netzwerk auf offline stellen.
  3. Speichern oder ein Foto übernehmen.
  4. Erwartet (EC-2, EC-8): Meldung, die Eingaben bleiben erhalten.
  5. Tatsächlich (Gegenprobe in jsdom): Die Fehlergrenze greift, das Formular und die Eingaben sind weg. In der App führt das ohne `error.tsx` zur Standard-Fehlerseite von Next.

#### BUG-4: Profilformular ohne `method="post"`, vor der Hydration landen PII in der URL
- **Severity:** Medium
- **Status:** Closed (2026-12-07, re-verifiziert: `method="post"` und Absenden bis zur Hydration gesperrt; app-weit 0 Formulare ohne method/action)
- **Class:** Formular mit `onSubmit`, aber ohne `method="post"` als Rückfallebene
- **Sweep:** Formulare mit `onSubmit` ohne `method`/`action` → 2 Treffer: `src/features/profil/profil-formular.tsx:191` und `src/features/chats/nachricht-eingabe.tsx:27` (PROJ-7)
- **Schritte:**
  1. `/profil/bearbeiten` bei langsamem Netz öffnen und absenden, bevor JavaScript geladen ist.
  2. Erwartet: POST oder ein gesperrter Button.
  3. Tatsächlich: natives GET auf `/profil/bearbeiten?vorname=…&stadt=…&linkedin=…`. Nach der Hydration verhindert react-hook-form das, die PROJ-2-Formulare lösen es mit `method="post"` und gesperrtem Button.

#### BUG-5: Datenbank-Prüfregeln weicher als das Zod-Schema
- **Severity:** Low (betrifft nur die eigene Zeile, eine freigegebene Stadt sehen aber andere)
- **Status:** Deferred
- **Class:** DB-Constraints weiter als die serverseitige Validierung, entgegen design.md („Die Grenzen prüft die Datenbank zusätzlich selbst")
- **Sweep:** none (manueller Abgleich, 4 Abweichungen):
  - Stadt ohne Ziffernverbot (`profil_felder.sql:37`)
  - `anfangsjahr between 1990 and 2100` (`jahrgang_studienbeginn.sql:7-8`)
  - Namen nur aus Leerzeichen zulässig
  - doppelte Interessen zulässig
- **Schritte (nur eingeloggt):** `PATCH /rest/v1/profiles?id=eq.<eigene-id>` mit eigenem JWT und `{"stadt":"Hauptstr. 5, 68159 Mannheim","anfangsjahr":2099}`. Laut Constraints wird das angenommen.

#### BUG-6: Datenschutz-Hinweis an der Kurzvorstellung unvollständig
- **Severity:** Low
- **Status:** Deferred
- **Class:** Datenschutz-Hinweis am Feld unvollständig gegenüber der AC
- **Sweep:** `grep -n "HINWEIS_KURZ\s*=" src/features/profil/profil-formular.tsx` → 1 Treffer
- **Schritte:** Formular öffnen. Unter „Kurzvorstellung" steht nur „Bitte keine sensiblen Angaben …". Dass nur eingeloggte Mitglieder das Feld sehen (AC-15), fehlt.

#### BUG-7: Stadtvorschläge ohne Zwei-Buchstaben-Schwelle, die getestete Regel ist nicht angeschlossen
- **Severity:** Low
- **Status:** Deferred
- **Class:** Getestete Regel-Funktion nicht an die Oberfläche angeschlossen (der Test deckt toten Code)
- **Sweep:** Exportierte Funktionen in `src/**/*.rules.ts`, die außerhalb ihrer Datei nur in Tests vorkommen → 3 Treffer: `staedte.rules.ts stadtVorschlaege`, `chats.rules.ts anzahlUngelesen`, `wissen.rules.ts formatEinfuegen`. Die letzten beiden werden in PROJ-7 und PROJ-9 bewertet.
- **Schritte:** `grep -rn stadtVorschlaege src | grep -v test` liefert nur die Definition. Die Datalist hängt alle 136 Städte an, wann Vorschläge erscheinen, entscheidet der Browser.

#### BUG-8: Umrechnung Abschlussjahr − 3 widerspricht für 1990–1992 der Untergrenze 1990
- **Severity:** Low (im Testprojekt durchgelaufen, produktiv gibt es noch keine Daten)
- **Status:** Deferred
- **Class:** Datenmigration ohne Prüfung gegen die geltenden Prüfregeln
- **Sweep:** `grep -n "^update " supabase/migrations/*.sql` (Treffer manuell gegen die Constraints lesen)
- **Schritte:**
  1. Ein Profil mit Abschlussjahr 1990–1992 wird zu 1987–1989 und verletzt AC-22. Je nach Reihenfolge der Constraints bricht die Migration ab.
  2. Umgekehrt ergibt ein altes Abschlussjahr über 2030 einen Jahrgang über 2027. Die DB nimmt das an, das Formular lehnt es beim nächsten Speichern ab.

#### BUG-9: Storage-`list()` ohne Paginierung beim Aufräumen und Löschen
- **Severity:** Low (hier: Entwürfe; das Medium für Beitragsbilder steht in PROJ-2 BUG-8)
- **Status:** Closed (2026-12-07, re-verifiziert: Storage seitenweise, Test rot→grün)
- **Class:** Storage-`list` ohne Paginierung
- **Sweep:** `grep -rn "\.list(" src | grep -v test` → 3 Treffer (`profil.actions.ts:51`, `konto.data.ts:22`, `wissen.actions.ts:39`)
- **Schritte:** Mehr als 100 liegengebliebene Entwürfe im eigenen Ordner, dann speichern oder das Konto löschen. Nur die ersten 100 werden gelöscht.

#### BUG-10: Direkter Upload umgeht die Metadaten-Entfernung
- **Severity:** Low (nur eigene Daten, bewusste Umgehung)
- **Status:** Deferred
- **Class:** Direkte Storage- bzw. REST-Schreibzugriffe umgehen die Server-Verarbeitung
- **Sweep:** none
- **Schritte:** Mit eigenem Token eine WebP-Datei mit EXIF in den eigenen Ordner laden und `foto_pfad` per PATCH darauf setzen. Die DB prüft nur den Ordner (`profil_felder.sql:42`).

#### BUG-11: Foto-Verweis auf gelöschte Datei bei zwei Tabs
- **Severity:** Low
- **Status:** Deferred
- **Class:** Referenz auf eine Speicherdatei wird ohne Existenzprüfung übernommen
- **Sweep:** `grep -n "foto_pfad: neuerPfad" src/features/profil/profil.actions.ts` → 1 Treffer
- **Schritte:**
  1. Tab A lädt einen Entwurf hoch.
  2. Tab B speichert, `ordnerAufraeumen` löscht den Entwurf.
  3. Tab A speichert. `foto_pfad` zeigt jetzt auf eine gelöschte Datei, das Foto ist stillschweigend weg und es erscheinen Initialen.

#### BUG-12: Hinweis zu kleinen Orten erscheint auch beim Tippen (gefunden 2026-12-07)
- **Severity:** Low (AC-33; `design.md:212` sagt „während des Tippens nicht“)
- **Status:** Deferred
- **Class:** Die Anzeige-Bedingung hängt an `touchedFields`, und das bleibt nach dem ersten Verlassen des Felds dauerhaft wahr
- **Sweep:** `grep -rn "touchedFields" src | grep -v .test.` → 1 Treffer (`profil-formular.tsx:122`, `ortFertig = touched || !dirty`)
- **Schritte (Gegenprobe P1):**
  1. „Hintertupfingen“ eingeben und das Feld verlassen.
  2. Das Feld wieder fokussieren und tippen, z. B. „Hintertu“.
  3. Erwartet: kein Hinweis, solange getippt wird.
  4. Tatsächlich: Der Hinweis steht beim Tippen da und flackert, bis ein bekannter Ort erkannt wird.

#### BUG-13: Kein „Erneut versuchen“ nach gescheitertem Foto-Upload (gefunden 2026-12-07, Bug-Batch)
- **Severity:** Low (EC-8: Formular und altes Foto bleiben, man muss aber neu wählen und neu zuschneiden)
- **Status:** Deferred
- **Class:** Fehlerzustand ohne Wiederholungsaktion, Eingabe wird beim Fehler verworfen
- **Sweep:** `grep -n "setQuelle(null)" src/features/profil/foto-feld.tsx` → 3 Treffer, relevant ist `:70` (läuft auch im Fehlerzweig)
- **Schritte:**
  1. Ein Foto wählen und offline auf „Übernehmen“ klicken.
  2. Erwartet laut EC-8: eine Meldung mit „Erneut versuchen“.
  3. Tatsächlich, belegt mit Gegenprobe P1: nur eine Textmeldung. Der Zuschnitt-Dialog ist zu, die Datei ist verworfen.

#### BUG-14: Doppelter Satz in der Foto-Fehlermeldung (gefunden 2026-12-07, Bug-Batch)
- **Severity:** Low
- **Status:** Deferred
- **Class:** Eine Komponente hängt einen festen Zusatz an Meldungen, die schon eine Handlungsaufforderung haben
- **Sweep:** `grep -rnE "\}\s*Bitte (versuch|prüf)" src --include='*.tsx' | grep -v .test.` → 1 Treffer (`foto-feld.tsx:106`)
- **Schritte:**
  1. Den Foto-Upload offline auslösen.
  2. Es erscheint „Keine Verbindung – deine Eingaben sind noch da. Bitte versuch es noch einmal. Bitte versuch es erneut.“
  3. Die Server-Meldung `TECHNISCH` (`profil.actions.ts:26`) bekommt denselben Zusatz.

## Weitere Hinweise (kein Bug)
- Nach dem erfolgreichen Update ruft `profilSpeichern` noch `eigenesProfil` auf (`profil.actions.ts:91`). Wirft das, meldet die App „schiefgelaufen", obwohl gespeichert wurde.

## Zusammenfassung (Lauf 2026-11-17)
- **Acceptance Criteria:** 23 AC und 9 EC.
  - Mit Medium-Bug: AC-7/AC-12/EC-9 (Foto-Policy), AC-22 (Hinweistext), EC-2/EC-8 (Transportfehler).
  - Mit Low-Bug: AC-6, AC-14, AC-15, AC-16, AC-20, AC-23, EC-4.
  - Im Code und in den Tests bestanden: alle übrigen.
  - Das eingeloggte Laufzeitverhalten ist durchgehend NICHT VERIFIZIERT.
- **Bugs:** 11 insgesamt (0 Critical, 0 High, 4 Medium, 7 Low). Open: 0, Deferred: 11. Für die Medium-Bugs schlägt die QA Open vor, die Entscheidung liegt beim Team.
- **Sicherheit:** 6 von 10 Prüfungen verifiziert, 2 als Bug (BUG-1, BUG-4), 4 NICHT VERIFIZIERT (Autorisierung zwischen zwei Nutzern, Rate Limiting, Brute Force (gehört zu PROJ-2), Security-Header (gehört zu `/deploy`)).
- **Production Ready:** JA. Keine Critical- oder High-Bugs. Wichtige Einschränkung: Das Feature liegt komplett hinter dem Login, also ist **kein eingeloggter Ablauf zur Laufzeit geprüft**, nur Code, Tests, RLS und Besucher-Proben.
- **Empfehlung:** Vor dem Deploy das Profil einmal im Browser durchklicken: anlegen, Foto, Jahrgang, Sichtbarkeits-Schalter, Vorschau. BUG-1 und BUG-2 sind schnell behoben, am besten mit `/build PROJ-4 deferred`.

> „Production Ready: JA" heißt nur, dass keine Critical- oder High-Bugs gefunden wurden. Die NICHT VERIFIZIERT-Punkte bleiben offen.
