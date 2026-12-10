# QA-Testergebnisse – PROJ-7 Chats & Gruppenchats

**Getestet:** 2026-12-07 (Re-Verifikation; voriger Lauf 2026-12-07 (frühere Läufe desselben Tages))
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI): drei unabhängige `qa-engineer`-Läufe (Akzeptanz AC-1–24/EC-1–10; Akzeptanz AC-25–38/EC-11–20; Sicherheit + Regression), zusammengeführt von der /qa-Session
**Scope:** `re-verification` – `git diff --stat dded431..HEAD` (Usertesting-Runde 2026-12-07), Details im ersten Abschnitt

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
>
> **Rahmen:**
> - Chats liegen hinter dem Login. Es gibt keine Testkonten, und Turnstile blockt den Agenten. Belegt ist alles über Code, RLS-Policies und SECURITY-DEFINER-Funktionen in `supabase/migrations/`, Unit-Tests und Proben als Besucher mit dem öffentlichen Schlüssel.
> - **Jede Prüfung mit zwei eingeloggten Konten und alle eingeloggten Laufzeit-Abläufe sind NICHT VERIFIZIERT. Das ist Aufgabe fürs Team.**
> - Der Brevo-Mailversand (T15, `[user go-live]`) ist im Test NICHT VERIFIZIERT. Die Meldungs-Mail wird nur mit Betreff im Server-Log protokolliert. Das ist kein Bug.
> - AC-6 ist laut Spec gestrichen und durch AC-16 ersetzt.

## Re-Verifikation 2026-12-07, Bug-Batch vor dem Start (Stand `ba548b2`)

**Umfang:** `git diff 1babffa..HEAD -- src/features/chats`. Darin liegen die Fixes für BUG-3, BUG-4, BUG-5, BUG-7 und BUG-26 sowie Commit `ba548b2`, der die Klasse von PROJ-2 BUG-9 in den Chats schließt. Keine Migrationen. BUG-2 bleibt wie verabredet Deferred und wurde nicht geprüft.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf mit Akzeptanz, Sicherheit und Regression, zusammengeführt von der /qa-Session.
- Gegenprobe: Die neuen Chat-Tests liefen auf einer Kopie des Stands `1babffa`. Dort sind **18 von 121 rot**, genau die neuen Bug-Tests. Ursache sind echte Assertions, keine Importfehler. Auf HEAD sind alle grün.
- Wegwerf-Proben gab es nur im Scratchpad.

**Testsuite:** einmal vorab mit `npm test`: 86 Dateien, 525/525 grün. `npm run build`: EXIT 0.

**Browser:** vom Team im Browser bestätigt (2026-12-07, nach den Fixes).

### Behobene Bugs
- **BUG-3: Closed.** In Gruppen führt „Person melden“ zur Teilnehmerliste (`chat-fenster.tsx:193`). Dort steht „Melden“ bei jeder Person außer einem selbst (`gruppen-mitglieder.tsx:68`, `chat-fenster.tsx:286-297`). Belegt durch die Tests `chat-fenster.test.tsx` und `gruppen-mitglieder.test.tsx`.
  - Serverseitig (`chats.sql:389-391`): Die eigene Person zu melden wird abgelehnt (42501). Wer meldet, muss „dabei“ sein, und der Hinweis muss bestätigt sein. Für anon ist die Funktion gesperrt.
  - BUG-17 bleibt Deferred: Die gemeldete Person braucht nur irgendeine Teilnahme, also auch „angefragt“. Über die Oberfläche ist das nicht erreichbar. Sweep: 1 Treffer (`chats.sql:390`).
- **BUG-4: Closed** für Mitglieder ohne bestehenden Chat.
  - Jedes Wort muss im Vor- oder Nachnamen vorkommen (`chats.data.ts:209-223`). 3 neue Tests.
  - Injection: 21 Payloads liefen durch dieselbe Bereinigung, u. a. `a,id.eq.x`, `x)or(id.not.is.null`, `%`, `\%a`, `*a*`, `a:b`, Vollbreiten-Klammern, NUL und Zero-Width-Space. Kein Steuerzeichen landete im Filterwert.
  - Ein Apostroph wird zu `_`, also einem Zeichen in ILIKE. Mehrere `.or()` verknüpft PostgREST mit UND.
  - Was noch fehlt, steht als BUG-28.
- **BUG-5: Closed.** Gruppe erstellen, Verwaltung und Melden nutzen jetzt `onSubmit` mit `preventDefault` und `method="post"`. Nach einem Fehler bleiben alle Eingaben stehen. Belegt durch die Tests `gruppe-erstellen-dialog.test.tsx`, `gruppen-verwaltung.test.tsx` und `melden-dialog.test.tsx`.
  - Sweep: 0 Treffer in den Chats. 1 Treffer liegt in PROJ-9 (`beitrag-formular.tsx:62`).
- **BUG-7: Closed.** Ein Sweep über alle `<form>` in `src` findet 0 Formulare mit `onSubmit`, aber ohne `method`. `nachricht-eingabe.tsx:32` hat `method="post"`, und Senden ist bis zur Hydration gesperrt (`:64`). Der Test prüft das am SSR-HTML.
- **BUG-26: Closed.** Sweep `bg-foreground|bg-black`: 19 statt 23 Treffer. In den Chats bleiben 2:
  - die aktive Reiter-Pille, die laut Guide erlaubt ist
  - der Medien-Hintergrund `gruppenbild-feld.tsx:114`

  Die Statusmeldung (`gruppen-uebersicht.tsx:94`, jetzt `bg-muted`) und „regionen“ (`gruppen-karte.tsx:18`) sind behoben.
- **PROJ-2-BUG-9-Klasse in den Chats (Commit `ba548b2`): geschlossen, soweit es um Abstürze geht.**
  - Jedes `await <action>` in einer Transition läuft über `sicherAufrufen`, `abgesichert` oder ein try/catch mit `weiterwerfen`.
  - Die Probe zeigt: Ein Netzwerkfehler in `ChatHinweis` und in den Löschdialogen ergibt eine Meldung statt der Fehlerseite. `NEXT_REDIRECT` wird weitergereicht.
  - Ohne `await` bleiben `chat-fenster.tsx:71,82,180,196` und `chat-liste.tsx:49`. Sie führen nicht zu einem Absturz, aber zu einer stillen Rejection. Das gehört zu den bestehenden BUG-9 und BUG-25 (Deferred).

### Acceptance Criteria
- [x] **AC-11:** Melden ist jetzt auch in Gruppen möglich. Stummschalten ist unverändert.
- [x] **AC-23:** `chatId` und `gemeldetId` werden weitergegeben, der Server prüft. Der Mailversand ist [!] NICHT VERIFIZIERT (T15, `/deploy`).
- [x] **AC-15 und AC-41:** ILIKE und `toLocaleLowerCase` laut Code und Tests.
  - [ ] BUG-28 (Low): Bestehende Chats werden mit vollem Namen nicht gefunden.
- [x] **AC-16, EC-9 und AC-22:** Nach einem Fehler bleiben alle Eingaben stehen (Tests).
- [x] **AC-3 und AC-9:** Gesendet wird erst nach der Hydration. Die Validierung ist unverändert.
- [x] **EC-1:** Die Hälfte „keine Daten in der URL“ ist erfüllt.
- [x] **AC-17:** vier unterscheidbare Kategorie-Flächen, keine davon schwarz.
- [x] **AC-26 und AC-32:** Bei Erfolg kommt die Weiterleitung, ein Fehler erscheint im Dialog. Die einzeln gelaufenen Dateien sind grün (8 Tests).
- [x] **EC-20:** Die Weiterleitung wird weitergereicht.
- [ ] **EC-19 (teilweise):** Ein Netzwerkfehler zeigt „Keine Verbindung – deine Eingaben sind noch da …“, obwohl es dort keine Eingaben gibt. Das gehört zur Klasse PROJ-2 BUG-17.

### Sicherheit
- [x] **Auth-Bypass:** Ohne Sitzung leiten die Chat- und Gruppenrouten mit 307 weiter. `mitgliederFinden` mit Injection-Payloads und `personMelden` antworten ohne Sitzung mit 200 `{}`, also ohne Daten. Eine unbekannte Action-ID ergibt 409.
- [x] **Injection in den PostgREST-Filter:** Code und Probe, siehe BUG-4.
- [x] **Secrets im Bundle:** nur Bibliothekscode, Guard-Text und `sb_publishable_`.
- [x] **Sensible Daten:** `mitgliederSuchen` gibt nur `id`, Name und Foto zurück.
- [x] **PII in der URL:** Alle 4 Formulare in PROJ-7 senden per POST.
- [!] NICHT VERIFIZIERT: Autorisierung mit zwei Konten. Es gibt kein Testkonto.
- [!] NICHT VERIFIZIERT: Rate Limiting auf `personMelden`. Es ist nicht implementiert, und jede Meldung löst eine Mail an die Moderation aus. Seit BUG-3 kann das jedes Gruppenmitglied über die Oberfläche auslösen. Laut Rahmen nicht geflutet.

### Regression
- [x] Suite 525/525 grün. Kein Feature steht auf „Deployed“.
- [x] PROJ-5: `chatKennzahlen` wirft, `kachelZahl` fängt das ab. PROJ-6: Dialog und Link sind abgesichert.
- [x] Ohne Sitzung: `/` 200, die geschützten Routen 307, `/gibtsnicht` 404.

### Nicht verifiziert
- Eingeloggte Laufzeit: Melden in Gruppen, Suche gegen echtes PostgREST, Formulare im Browser. Grund: kein Testkonto. Das Team hat im Browser bestätigt, dass alles normal aussieht.
- Ob BUG-17 mit zwei Konten ausnutzbar ist.
- Moderations-Mail (T15, `/deploy`).
- NFD-Eingabe (kombinierendes Trema), nur in der Probe gesehen.

### Zusammenfassung (2026-12-07, Bug-Batch)
- **Bugs:**
  - Closed: BUG-3, BUG-4, BUG-5, BUG-7 und BUG-26.
  - Neu: BUG-27, BUG-28 und BUG-29, alle Low.
  - Offen: 0 Critical, 0 High, 3 Medium (BUG-1, BUG-2, BUG-6), 21 Low.
  - Open: 0, Deferred: 24.
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs. Die Fixes sind mit Tests belegt, die auf dem alten Code rot waren.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-12-07 (frühere Läufe desselben Tages).** Unverändert seit 2026-12-07 (frühere Läufe desselben Tages), in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Re-Verifikation 2026-12-07 (Usertesting-Runde)

**Umfang:** `git diff --stat dded431..HEAD`.

Produktionsdateien im Diff, die PROJ-7 betreffen:
- `src/features/chats/chat-liste.tsx`: kein Plus-Knopf mehr
- `src/features/mitglieder/mitglied-link.tsx`: Hover, Ring und Tooltip
- `mitglied-dialog.tsx` und `src/features/profil/profil-karte.tsx`: Wohnort als Link
- `src/components/dashboard-seitenleiste.tsx`
- gelöscht: `src/features/dashboard/chat-vorschau.tsx`

`src/lib/bild.ts` hat sich nur zwischen dem letzten Bericht und `dded431` geändert. Geprüft wurde das ebenfalls.

Neu sind AC-39, AC-40 und AC-41. Im Diff ist keine Migration und keine Datei unter `chats.actions` oder `chats.data` außer Tests.

**Verifikation:** ein unabhängiger `qa-engineer`-Lauf in der Reihenfolge Akzeptanz → Sicherheit → Regression, zusammengeführt von der /qa-Session.
- **Testsuite**, einmal vorab: `npm test` mit 479/479 grün; `npm run build` mit EXIT 0.
- **Einzeln gelaufen:**
  - `chat-liste.test.tsx` und `mitglied-link.test.tsx`: 12/12
  - `src/lib/bild.test.ts`: 8/8

**Eingeloggt und mobil:** Das Team hat die eingeloggten Seiten im Browser geprüft, am Desktop und bei 360 px: **vom Team im Browser bestätigt (2026-12-07).**

### Acceptance Criteria (neu bzw. vom Diff berührt)

#### AC-39: Kein Plus-Symbol, neuer Chat über die Suche
- [x] Plus-Symbol und „Neuer Chat“ sind entfernt (`chat-liste.tsx:72-75`). Der Platzhalter lautet „Name eingeben, um einen Chat zu starten …“ (`:87`). Test `chat-liste.test.tsx:62`.
- [x] Der zweite Weg „Nachricht schreiben“ im Verzeichnis ist vorhanden (`mitglied-dialog.tsx:54`). `grep -rn "Neuer Chat" src` findet nur die Negativ-Prüfung im Test.
- [x] Heuristik 7, gezählt ab der Übersicht:
  - Neuer Chat: „Chats“ → Namen tippen → Treffer, also 2 Klicks.
  - Neue Gruppe: „Gruppenchats“ → „Neue Gruppe erstellen“, also 2 Klicks (`gruppe-erstellen-dialog.tsx:37-40`).
- [x] Heuristik 6: Der Gruppen-Knopf hat sichtbaren Text. Das Suchfeld hat Platzhalter und sr-only-Label (`chat-liste.tsx:79-81`).
- [ ] BUG-25 (Low): Die Suche, jetzt der Haupteinstieg, hat keinen Lade- und keinen Fehlerzustand. Siehe unten.

#### AC-40: Profil-Links mit Hover
- [x] Unterstrich bei Hover und Fokus (`mitglied-link.tsx:51`).
- [x] Roter Ring am Bild (`:47`, `ring-primary`, `--primary: 354 100% 44%`).
- [x] Hand-Zeiger (`:77`).
- [x] Tooltip-Text „Profil von … ansehen“ (`:75`).
- [x] Abgedeckt sind die Stellen in `chat-fenster.tsx:149,154,202`, `gruppen-mitglieder.tsx:54` und `gruppen-verwaltung.tsx:98`. Test `mitglied-link.test.tsx:36`.
- [x] Darstellung mit der Maus: vom Team im Browser bestätigt (2026-12-07).
- [ ] BUG-24 (Low): Der Tooltip ist ein natives `title`-Attribut. Bei Tastaturfokus erscheint er nicht.

#### AC-41: Suche ohne Rücksicht auf Groß- und Kleinschreibung
- [x] In der Liste werden beide Seiten mit `toLocaleLowerCase("de-DE")` verglichen (`chat-liste.tsx:57-58`), Test `chat-liste.test.tsx:30` (lisa/Lisa/LISA).
- [x] Die Mitgliedersuche nutzt `ilike` (`chats.data.ts:216`), Test `chats.data.test.ts:132`.
- [!] NICHT VERIFIZIERT: Umlaute (ä/Ä) über `ilike`. Das hängt von der Locale der Datenbank ab, und die lokale Supabase war nicht erreichbar.

#### AC-1, AC-5, AC-10, AC-13, AC-15, AC-31, EC-15, EC-16
- [x] AC-13 und AC-1: Die linke Spalte zeigt Überschrift, Suchfeld und Liste (`chat-liste.tsx:73-133`), Test `chat-liste.test.tsx:18`.
- [x] AC-15 und AC-5: Ein Klick auf einen Treffer öffnet den Einzelchat (`chat-liste.tsx:62-68`), Test `:46`.
- [x] AC-10: Die Chat-Vorschau im Dashboard ist entfernt. Die Zahl der ungelesenen Chats steht weiter in der Seitenleiste (`dashboard-seitenleiste.tsx:44-48`, gespeist aus `src/app/dashboard/layout.tsx`). `grep -rn "chat-vorschau\|ChatVorschau" src` liefert 0 Treffer.
- [x] AC-31: Der Profil-Dialog zeigt weiter nur Felder aus `profile_fuer_mitglieder`. Ein Klick auf den Wohnort schließt den Dialog und führt nach `/dashboard/mitglieder?stadt=…` (`profil-karte.tsx:72-74`, `encodeURIComponent`).
- [x] EC-15: Ohne `id` steht nur ein `<span>`, und die neuen `group-hover`-Klassen greifen dort nicht (`mitglied-link.tsx:56`). Test `mitglied-link.test.tsx:58`.
- [x] EC-16: Test `mitglied-link.test.tsx:50`.

#### AC-27, AC-28, EC-14: Gruppenbild (`src/lib/bild.ts`)
- [x] `git diff 0d59534..dded431 -- src/lib/bild.ts` ändert nur `beitragsbildAufbereiten`. `gruppenbildAufbereiten` und die gemeinsamen Teile sind unverändert. `bild.test.ts` lief einzeln mit 8/8.

Alle übrigen AC/EC sind unverändert seit 2026-11-17 und wurden in diesem Lauf nicht erneut ausgeführt.

### Sicherheit (Diff)
- [x] **Auth-Bypass:** `curl -i` ohne Sitzung liefert 307 für:
  - `/dashboard/chats` und `/dashboard/chats/<uuid>`
  - `?mit=<uuid>`
  - `/dashboard/gruppenchats` und `/dashboard/gruppenchats/<uuid>`
  - `/dashboard/mitglieder`, `/dashboard/beitraege` und `/profil`

  Serverseitig zusätzlich: `mitgliederFinden` → `eingeloggt()` (`chats.actions.ts:374`) und `mitgliedProfilLaden` → `z.uuid()` plus Login (`mitglieder.actions.ts:9`).
- [x] **Injection und XSS:** React escaped `title`. Der Wohnort-Link ist relativ und mit `encodeURIComponent` kodiert, also ist keine `javascript:`-URL möglich. Der Suchbegriff wird weiter bereinigt (`chats.data.ts:210`).
- [x] **Secrets im Bundle:** Darin stehen nur Schutzprüfungen und `sb_publishable_`.
- [x] **PII in der URL:** Die Chat-Suche hat kein `<form>`, und der Suchbegriff landet nicht in der URL. BUG-7 (Nachrichteneingabe ohne `method="post"`) bleibt unverändert offen.
- [!] NICHT VERIFIZIERT: Autorisierung zwischen zwei Konten. Es gibt kein Testkonto. Der Diff ändert weder Migrationen noch Actions oder Data der Chats.
- [!] NICHT VERIFIZIERT: Rate Limiting für Mitgliedersuche und Profil-Laden. Nicht implementiert, optional.
- [!] NICHT VERIFIZIERT: Sensible Daten in API-Antworten. Kein Konto.
- [!] NICHT VERIFIZIERT: Security-Header. Kommen mit `/deploy`.

### Regression
- [x] Suite und Build sind grün. Kein Feature hat den Status „Deployed“.
- [x] `/`, `/anmelden`, `/registrieren`, `/datenschutz` und `/impressum` liefern 200. `/datenschutz` enthält weiter die Chat-Abschnitte.
- [x] Gemeinsamer Code mit PROJ-5 und PROJ-6 (`chatKennzahlen`, `MitgliedDialog`): Die Tests sind grün.

### Unit-Tests in diesem Lauf
Keine neuen. AC-39 bis AC-41 sind in `chat-liste.test.tsx` und `mitglied-link.test.tsx` abgedeckt.

### Alte Bugs neu bewertet
- **BUG-11 (Icon-Knöpfe ohne sichtbare Beschriftung): weiter Deferred, kleiner geworden.** Der Sweep `grep -n 'size="icon"' src/features/chats/*.tsx | grep -v test` liefert 2 statt 3 Treffer: `chat-fenster.tsx:164` und `nachricht-eingabe.tsx:59`. „Neuer Chat“ ist entfallen.
- **BUG-4 (Suche mit vollem Namen): weiter Deferred.** Der Sweep liefert 1 Treffer (`chats.data.ts:216`). Seit AC-39 wiegt der Bug schwerer, weil die Suche jetzt der Haupteinstieg ist. Die QA schlägt Open vor.
- **BUG-8: weiter Deferred.** `chat-fenster.tsx` ist unverändert.
- Die übrigen Bugs berührt der Diff nicht.

### Nebenbefunde (kein eigener Bug in PROJ-7)
- Schwarze Flächen entgegen `docs/design-system.md` („auch nicht für Meldungen“): `gruppen-uebersicht.tsx:94` (Statusmeldung `rounded-lg bg-foreground`) und `gruppen-karte.tsx:16` (Kategorie „regionen“). Gefunden in den Läufen zu PROJ-1 und PROJ-5. Erfasst als BUG-26.
- `design.md` (2026-12-07) nennt `MitgliedLink` „geteilt mit Verzeichnis und Beiträgen“. Tatsächlich nutzen ihn nur die Chats.
- Wer im Chat den Profil-Dialog öffnet und auf den Wohnort klickt, verlässt den Chat. Ein nicht gesendeter Text geht dabei vermutlich verloren. Das ist nicht geprüft.

### Nicht verifiziert in diesem Lauf
- Autorisierung zwischen zwei Konten und sensible Daten in Antworten: kein Testkonto.
- AC-41 mit Umlauten: hängt von der Datenbank-Locale ab.
- Tooltip bei Tastaturfokus im Browser: BUG-24 ist aus dem Code abgeleitet.
- Cross-Browser.
- Rate Limiting ist nicht implementiert. Security-Header kommen mit `/deploy`.

### Zusammenfassung (2026-12-07)
- **Acceptance Criteria im Diff:** AC-39, AC-40 (Maus), AC-41, AC-1, AC-5, AC-10, AC-13, AC-15, AC-27, AC-28, AC-31, EC-14, EC-15 und EC-16 bestanden. Teilweise fehlerhaft: AC-40 per Tastatur (BUG-24).
- **Bugs:** 26 insgesamt.
  - Neu sind 3 Low: BUG-24, BUG-25 und BUG-26.
  - Offen sind damit 0 Critical, 0 High, 7 Medium und 19 Low.
  - Open: 0, Deferred: 26.
- **Sicherheit:** 4 Prüfungen im Diff verifiziert, 4 NICHT VERIFIZIERT.
- **Production Ready:** **JA.** Es gibt keine Critical- oder High-Bugs.
- **Empfehlung:** Deploy möglich. BUG-4 (Suche mit vollem Namen) und BUG-25 (Suche ohne Ladezustand) betreffen jetzt den Haupteinstieg zum neuen Chat. Beide am besten gemeinsam beheben (`/build PROJ-7 deferred`).

---

> **Ab hier: Ergebnisse des Laufs vom 2026-11-17.** Unverändert seit 2026-11-17, in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Acceptance Criteria

#### AC-1: Chatliste mit Name, letzter Nachricht, Zeit, ungelesen
- [x] `meine_chats()` (`supabase/migrations/20261117210000_chat_hinweis.sql:74-119`), Anzeige in `src/features/chats/chat-liste.tsx:129-139`. Test `chat-liste.test.tsx:18`.

#### AC-2: Verlauf chronologisch, Absender und Zeit
- [x] `chats.data.ts:126-155`, `chats.rules.ts:33-35`, `chat-fenster.tsx:200-219`. Tests `chats.data.test.ts:66`, `chat-fenster.test.tsx:66`.
- [ ] BUG-8 (Low): Wer eine Gruppe nur verlassen hat, erscheint als „Ehemaliges Mitglied“.

#### AC-3: Enter sendet, Nachricht erscheint sofort
- [x] `nachricht-eingabe.tsx:52-56`, vorläufige Anzeige `chat-fenster.tsx:84-96`. Test `chat-fenster.test.tsx:82`.

#### AC-4: Echtzeit
- [x] Es wird nur `postgres_changes` INSERT auf `nachrichten` abonniert (`use-echtzeit.ts:31-37`). In der Publication steht nur `nachrichten` (`20261116150000_chats.sql:474`). Die Zeilenregel (`20261117180000_chat_loeschen.sql:17-22`, `ist_dabei` mit Hinweis-Prüfung) gilt damit auch für Realtime. Broadcast und Presence werden nicht ausgewertet. Test `use-echtzeit.test.ts:34`.
- [!] NICHT VERIFIZIERT: Zustellung unter 2 s, Realtime-Zustellung an Nicht-Teilnehmer (zweites Konto nötig).

#### AC-5: Einzelchat aus Verzeichnis oder Suche, kein Duplikat
- [x] `einzelchat_oeffnen` mit eindeutigem `einzel_schluessel` und `on conflict do nothing` (`chats.sql:10,218-240`). Test `chats.actions.test.ts:207`.

#### AC-7: Gruppe verlassen
- [x] `gruppe_verlassen` (`chats.sql:332-342`) löscht die Teilnahme, danach Weiterleitung (`chats.actions.ts:304-307`).
- [ ] BUG-9 (Low): Fehler beim Verlassen oder Stummschalten werden nicht angezeigt.

#### AC-8: Nur Teilnehmende lesen den Chat
- [x] Besucher: `chats`, `chat_teilnahmen`, `nachrichten`, `meldungen` und `gruppen_uebersicht` liefern 401/42501. Alle 24 Chat-RPCs liefern 401. Alle Seiten liefern 307. Die Server Action `nachrichtSenden` ohne Sitzung liefert 307.
- [x] Code: Policies `chats.sql:112-122`, `chat_loeschen.sql:17-22`. `ist_dabei` verlangt `status='dabei'`, `auth.uid()` und den Hinweis (`chat_hinweis.sql:45-52`). Auf die Tabellen gibt es keine Schreibrechte, nur `grant select`. Die Seite liefert Nicht-Teilnehmern `notFound()`.
- [ ] BUG-2 (Medium): Andere Teilnehmer können per REST Lesestand, Stumm-Status und Löschzeitpunkt lesen.
- [!] NICHT VERIFIZIERT: zwei eingeloggte Konten gegeneinander.

#### AC-9: Nachrichtenlänge 1–2000, keine leeren Nachrichten
- [x] Client (`nachricht-eingabe.tsx:17-21`) und Server per Zod (`chats.schema.ts:24`, `chats.actions.ts:60-61`). Tests `chats.schema.test.ts:6`, `chat-fenster.test.tsx:96`, `chats.actions.test.ts:184`.
- [ ] BUG-10 (Low): Die DB-Prüfung mit `btrim()` lässt Nachrichten nur aus Zeilenumbrüchen oder Tabs durch.

#### AC-10: Ungelesen-Zahl, stumme Chats ausgenommen
- [x] `anzahl_ungelesen()` (`chat_hinweis.sql:121-131`), Anzeige in Seitenleiste und Dashboard. Test `chats.rules.test.ts:26`.

#### AC-11: Stummschalten und Person melden
- [x] Stummschalten gibt es in allen Chats (`chat-fenster.tsx:170`).
- [ ] BUG-3 (Medium): „Person melden“ gibt es nur im Einzelchat.

#### AC-12: Gelöschtes Konto erscheint als „Ehemaliges Mitglied“
- [x] `deleteUser` → Kaskade → `nachrichten.absender_id on delete set null` (`chats.sql:51`) → `chats.rules.ts:15-17`. Test `chats.rules.test.ts:15`.

#### AC-13: Zwei Spalten (Liste und Chat)
- [x] `chats-rahmen.tsx:12-16`, `chat-liste.tsx:72-148`, `chat-fenster.tsx:128-256`. Test `chat-liste.test.tsx:18`.
- [ ] BUG-11 (Low): „Neuer Chat“, „Senden“ und „Zurück“ sind Icon-Knöpfe ohne sichtbare Beschriftung (Heuristik 6).
- [!] NICHT VERIFIZIERT: Darstellung.

#### AC-14: Mobil entweder Liste oder Chat, mit Zurück
- [x] `chats-rahmen.tsx:10-16`, `chat-fenster.tsx:133`.
- [!] NICHT VERIFIZIERT: Darstellung bei 375 px.

#### AC-15: Suche nach Chats und Mitgliedern
- [x] Bestehende Unterhaltungen werden gefunden (`chat-liste.tsx:60`). Gegen `.or()`-Injection werden Sonderzeichen entfernt (`chats.data.ts:210`, mit `node` gegengeprüft).
- [ ] BUG-4 (Medium): Die Suche nach vollem Namen („Lisa Müller“) findet niemanden.

#### AC-16: Gruppe erstellen
- [x] Pflichtfelder, Längen und Kategorien (`chats.schema.ts:29-34`, `gruppe-erstellen-dialog.tsx:47-108`). Wer erstellt, wird Verwalter (`chats.sql:256`). Tests `gruppen-uebersicht.test.tsx:57`, `chats.actions.test.ts:218`.
- [ ] BUG-5 (Medium): Nach einem Fehler vom Server sind alle Formularfelder leer.

#### AC-17: Gruppenübersicht mit Reitern, Kategorien und Karten
- [x] `gruppen-uebersicht.tsx:39-124`, `gruppen-karte.tsx:35-75`, `chats.rules.ts:78-82`. Tests `gruppen-uebersicht.test.tsx:24`, `chats.rules.test.ts:71`.

#### AC-18: Suche und Filter in der Gruppenübersicht
- [x] `gruppenFiltern` (`chats.rules.ts:65-73`), Zustand in der Adresse, „Filter zurücksetzen“. Tests `chats.rules.test.ts:59`, `gruppen-uebersicht.test.tsx:36,43`.

#### AC-19: Offener Gruppe beitreten
- [x] `gruppe_beitreten` setzt „dabei“ (`chats.sql:277-279`). Test `chats.actions.test.ts:234`.

#### AC-20: Private Gruppe, Anfrage, Annahme nur durch Verwalter
- [x] `anfrage_beantworten` prüft `ist_verwalter` und ändert nur `status='angefragt'` (`chats.sql:286-301`). Angefragte sind nicht „dabei“ und sehen weder Chat noch Nachrichten. Tests `chats.actions.test.ts:241`, `gruppen-uebersicht.test.tsx:49`.
- [!] NICHT VERIFIZIERT: zwei Konten.

#### AC-21: Außenstehende sehen nur Name, Kategorie, Beschreibung, Mitgliederzahl
- [x] Die Sicht `gruppen_uebersicht` (`chat_hinweis.sql:54-72`) enthält keine Teilnehmerliste. `chat_teilnahmen` zeigt Außenstehenden nur die eigene Zeile.
- [ ] BUG-12 (Low): Die Sicht gibt zusätzlich `letzte_nachricht_am` privater Gruppen heraus.

#### AC-22: Verwalter verwalten
- [x] `zum_verwalter_machen`, `gruppe_bearbeiten`, `gruppenbild_setzen` und `gruppe_loeschen` prüfen `ist_verwalter` (`chats.sql:304-329`, `20261117120000_gruppen_erweiterung.sql:85,108`). Man kann sich nicht selbst befördern.
- [ ] Siehe BUG-5 (Formular „Gruppe bearbeiten“ wird nach einem Fehler zurückgesetzt).

#### AC-23: Person melden, Mail an die Moderation
- [x] `person_melden` speichert (`chats.sql:382-398`) und bestätigt mit „Danke, wir schauen uns das an.“. `meldungen` hat weder Policy noch Grant (anon 401), die gemeldete Person erfährt nichts. Versand über die Brevo-JSON-API mit festem Betreff, der Grund steht nur als `textContent`, es gibt keine Mail-Injection. `MODERATION_EMAIL` und `BREVO_API_KEY` stehen nicht im Bundle. Tests `chats.actions.test.ts:249,264`.
- [ ] BUG-17 (Low): Die RPC nimmt auch angefragte Personen an.
- [!] NICHT VERIFIZIERT, go-live: Mailzustellung über Brevo (T15). Im Test wird nur protokolliert.

#### AC-24: Keine Löschfristen, leere Chats verschwinden
- [x] Trigger `teilnahme_aufraeumen` (`chats.sql:172-201`), greift auch bei Kontolöschung.
- [ ] BUG-1 (Medium): Bei gleichzeitigen Austritten fehlt die Garantie (siehe EC-8).

#### AC-25: Mitgliederliste der Gruppe nur für Teilnehmende
- [x] Policy `chats.sql:116-122`. Verwalter stehen oben (`chats.data.ts:139-141`), `gruppen-mitglieder.tsx:52-56`. Test `gruppen-mitglieder.test.tsx:26`. anon: 401.
- [!] NICHT VERIFIZIERT: zwei Konten.

#### AC-26: Gruppe löschen (nur Verwalter, mit Rückfrage)
- [x] Rückfrage in `gruppe-loeschen-dialog.tsx:42-49`. Server: `gruppe_loeschen` prüft `ist_verwalter` (`gruppen_erweiterung.sql:108-110`). Kaskade auf Nachrichten und Teilnahmen. Das Bild wird gelöscht (`chats.actions.ts:210-211`). Tests `chats.actions.test.ts:141,148`, `gruppe-loeschen-dialog.test.tsx:10,21`.
- [ ] BUG-20 (Low): Mit der ID eines Einzelchats oder einer unbekannten ID meldet die App „Gruppe gelöscht“, obwohl nichts gelöscht wurde.

#### AC-27: Gruppenbild (optional, 16:9, nur Verwalter)
- [x] Anzeige in `gruppen-karte.tsx:36-42`, `chat-liste.tsx:119-121`, `chat-fenster.tsx:140-142`. Ausschnitt 16:9. Server prüft `fotoDatei` und das Format am Inhalt (`src/lib/bild.ts:39-46`). Der Pfad ist an Gruppe und Rolle gebunden (`gruppen_erweiterung.sql:88,146-154`). Tests `chats.actions.test.ts:91,119,126`, `gruppenbild-feld.test.tsx:26,36`.
- [ ] BUG-19 (Low): Ein Direkt-Upload in den Storage umgeht die Bildaufbereitung.

#### AC-28: Gruppenbilder nur für Eingeloggte, ohne Metadaten
- [x] anon: Upload liefert 403, Public-URL „Bucket not found“, Liste `[]`. Die SELECT-Policy gilt nur `to authenticated`. Die Metadaten-Pipeline wurde mit einem JPEG mit EXIF- und XMP-GPS nachgestellt: Ergebnis `webp 960 540 exif false xmp false icc false`. Test `bild.test.ts:75-81`.
- [x] Signierte Adressen gelten 1 h und funktionieren in dieser Zeit ohne Login. Das ist eine bewusste Design-Entscheidung, die Profilfotos arbeiten genauso.
- [!] Hinweis: Der Bucket ist für Eingeloggte bucketweit lesbar, siehe PROJ-4 BUG-1 (gleiche Klasse).

#### AC-29: Rechte-Hinweis am Bildfeld
- [x] `gruppenbild-feld.tsx:24-25,85-87`, mit `aria-describedby`. Test `gruppenbild-feld.test.tsx:10`.

#### AC-30: Altes Bild wird beim Ersetzen, Entfernen und Löschen gelöscht
- [x] Ersetzen, Entfernen, Gruppe löschen und letzter Austritt (`chats.actions.ts:169-174,195-197,210-211,299-303`). Tests `chats.actions.test.ts:91,119,141,166`.
- [ ] BUG-6 (Medium, bekannter Rest): Wird eine Gruppe durch Kontolöschungen leer, bleibt das Bild liegen.

#### AC-31: Profil per Klick auf den Namen
- [x] `MitgliedLink` ist ein echter `<button>` und lädt erst beim Klick über `profile_fuer_mitglieder` (`mitglied-link.tsx:60-72`, `mitglieder.actions.ts:8-12`). Eingesetzt im Chat-Kopf, bei Gruppen-Absendern, in der Mitgliederliste und bei Anfragen. Test `mitglied-link.test.tsx:25,36`.
- [ ] Siehe BUG-8 (Absender, der die Gruppe verlassen hat, ist nicht anklickbar).

#### AC-32: Einzelchat löschen (nur für mich)
- [x] Nur im Einzelchat, mit Rückfrage (`chat-loeschen-dialog.tsx:45-47`). `chat_loeschen` gilt nur für Einzelchats und Teilnehmende (`chat_loeschen.sql:50`). Tests `chat-loeschen-dialog.test.tsx:10,20`, `chats.actions.test.ts:279,285`.
- [ ] BUG-21 (Low): Ist das Konto des Partners gelöscht, ist der Wortlaut der Rückfrage falsch.

#### AC-33: Gelöschter Verlauf bleibt verborgen, bis eine neue Nachricht kommt
- [x] Zeilenregel mit `mein_loeschzeitpunkt` (`chat_loeschen.sql:17-22`), gilt für Seite, „Ältere laden“, Realtime und REST. Rückkehr in die Liste: `chat_hinweis.sql:116`.
- [ ] BUG-16 (Low): Über eine bekannte `client_id` lässt sich eine eigene, verborgene Nachricht wieder abrufen.

#### AC-34: Haben beide gelöscht, wird der Chat entfernt
- [x] `chat_loeschen.sql:53,58-63` (Zeilensperre `for update`).

#### AC-35: Datenschutz-Hinweis vor dem ersten Chat
- [x] Beide Layouts zeigen ohne Bestätigung nur `<ChatHinweis/>` (`src/app/dashboard/chats/layout.tsx:8`, `gruppenchats/layout.tsx:6`). Der Text enthält „nicht Ende-zu-Ende verschlüsselt“, die Liste sensibler Daten, den Link `/datenschutz` (200) und „Verstanden, weiter“. Test `chat-hinweis.test.tsx:16`.

#### AC-36: Bestätigung wird einmalig gespeichert
- [x] `chat_hinweis_bestaetigen()` mit `coalesce` (`chat_hinweis.sql:17-27`). Auf die Spalte gibt es keinen Column-Grant, anon-PATCH liefert 401. Tests `chat-hinweis.test.tsx:24`, `chats.actions.test.ts:300`.

#### AC-37: Hinweis serverseitig erzwungen
- [x] `angemeldet()` wirft `chat_hinweis_fehlt` (`chat_hinweis.sql:31-43`). Davon abhängig sind jede Chat-RPC, `ist_dabei`, die Sicht, `meine_chats` und `anzahl_ungelesen`.
- [ ] BUG-15 (Low): `ist_verwalter` und `ist_verwalter_ordner` prüfen den Hinweis nicht.

#### AC-38: Kurzhinweis über dem Eingabefeld
- [x] `chat-hinweis.tsx:12` mit dem Wortlaut der Spec, `nachricht-eingabe.tsx:34-37,48` mit `aria-describedby`.

## Edge Cases

#### EC-1: Senden scheitert, „erneut versuchen“
- [x] `chat-fenster.tsx:100-103,232-237`, gleiche Client-ID beim neuen Versuch. Test `chat-fenster.test.tsx:103`.
- [ ] BUG-7 (Medium): Das Eingabeformular hat kein `method="post"`. Siehe auch die app-weite Klasse „Transportfehler“ (PROJ-4 BUG-3).

#### EC-2: Doppelklick sendet nicht doppelt
- [x] `client_id` ist je Absender eindeutig (`chats.sql:56`, `on conflict` in `:376`). Die Eingabe leert sich nach dem Senden.
- [ ] BUG-13 (Low): Der zweite Klick zeigt fälschlich „Schreib erst etwas …“. Die `client_id` wird pro Absenden neu erzeugt, anders als in design.md beschrieben.

#### EC-3: Gleichzeitige Nachrichten in fester Reihenfolge
- [x] Garantie: Ein BEFORE-Trigger sperrt die Chat-Zeile und setzt `clock_timestamp()` (`chat_loeschen.sql:26-38`). Sortiert wird nach `erstellt_am`, dann `id`. Test `chats.rules.test.ts:38`.

#### EC-4: Zwei öffnen gleichzeitig denselben Einzelchat
- [x] Garantie: `einzel_schluessel text unique` mit `on conflict do nothing` (`chats.sql:10,231-234`).

#### EC-5: Leerer Chat
- [x] „Schreib die erste Nachricht.“ (`chat-fenster.tsx:189-190`). Test `chat-fenster.test.tsx:77`.

#### EC-6: Verbindung weg und wieder da
- [x] `router.refresh()` nach erneutem SUBSCRIBED (`use-echtzeit.ts:38-46`). Test `use-echtzeit.test.ts:46`.
- [ ] BUG-14 (Low): Wurden mehr als 50 Nachrichten verpasst, bleibt eine Lücke im Verlauf.

#### EC-7: HTML und Skript in Nachrichten
- [x] React escapt (`chat-fenster.tsx:215,228`). In Chats, Mitgliedern und Komponenten gibt es 0× `dangerouslySetInnerHTML`. Die Mail wird als `textContent` gebaut. Tests `chat-fenster.test.tsx:66`, `chats.schema.test.ts:12`.

#### EC-8: Letzter Verwalter verlässt die Gruppe
- [x] Nacheinander funktioniert es: Nachfolge nach `beigetreten_am`, eine leere Gruppe wird gelöscht (`chats.sql:172-201`).
- [ ] BUG-1 (Medium): Ohne Sperre gibt es einen Wettlauf, wenn mehrere gleichzeitig austreten.

#### EC-9: Gruppenname schon vergeben
- [x] Eindeutiger Index `lower(btrim(name))` (`chats.sql:33`), 23505 führt zur Meldung am Feld. Test `chats.actions.test.ts:228`.
- [ ] Siehe BUG-5 (Formular wird geleert).

#### EC-10: Doppelter Beitritt
- [x] Primärschlüssel `(chat_id, profil_id)` mit `on conflict do nothing` (`chats.sql:43,279`).

#### EC-11: Abgelehnte Anfrage, erneut anfragen möglich
- [x] Die Anfrage-Zeile wird gelöscht (`chats.sql:298`), der Status geht zurück auf „keiner“.

#### EC-12: Gruppe gelöscht, während man drin ist
- [x] Beim Laden „Diese Gruppe gibt es nicht mehr“ (`gruppenchats/[id]/page.tsx:21-33`), beim Senden `weg: true` (`chats.actions.ts:69-73`). Test `chats.actions.test.ts:160`.
- [ ] BUG-22 (Low): Im Einzelchat erscheint der Gruppen-Wortlaut.

#### EC-13: Zwei Verwalter löschen gleichzeitig
- [x] `gruppe_loeschen` endet still, wenn die Gruppe fehlt. Das zweite DELETE wartet auf die Zeilensperre (`gruppen_erweiterung.sql:105-107`). Test `chats.actions.test.ts:148`.

#### EC-14: Bild-Upload scheitert, altes Bild bleibt
- [x] Typ und Größe werden in Client und Server geprüft, dazu das Format am Inhalt. Das alte Bild wird erst nach Erfolg angefasst (`chats.actions.ts:164-174`). Tests `chats.actions.test.ts:103,111`, `gruppenbild-feld.test.tsx:17`.
- [ ] BUG-18 (Low): Ohne Netz bleibt die neue Vorschau ohne Meldung stehen. Das gehört zur Klasse „Transitions ohne Fehlerpfad“.

#### EC-15: Absender mit gelöschtem Konto ist nicht anklickbar
- [x] `chat-fenster.tsx:205`, `mitglied-link.tsx:46`. Test `mitglied-link.test.tsx:49`.

#### EC-16: Eigenes Profil ohne „Nachricht schreiben“
- [x] `mitglied-dialog.tsx:50`. Test `mitglied-link.test.tsx:41`.

#### EC-17: Gelöschten Chat neu öffnen
- [x] Gleicher Chat über `einzel_schluessel`, die alten Nachrichten bleiben verborgen (`chats.sql:229-234`, `chat_loeschen.sql:17-22`).

#### EC-18: Nachricht genau beim Löschen
- [x] Garantie: Senden und `chat_loeschen` nehmen dieselbe Zeilensperre und vergeben den Zeitpunkt danach (`chat_loeschen.sql:26-38,53-54`).

#### EC-19: Bestätigen des Hinweises scheitert
- [x] DB-Fehler ergibt „Das hat nicht geklappt …“, der Hinweis bleibt stehen (`chats.actions.ts:275-278`, `chat-hinweis.tsx:26,50`). Test `chat-hinweis.test.tsx:40`.
- [ ] Ohne Netz erscheint die Fehlerseite statt der Meldung. Das gehört zur Klasse „Transportfehler“ (PROJ-4 BUG-3) und zu BUG-18.

#### EC-20: Nach dem Bestätigen öffnet sich der gewünschte Chat
- [x] `?mit=` wird weitergereicht (`chats.actions.ts:89`, `chat-hinweis.tsx:18,28`). Tests `chats.actions.test.ts:312`, `chat-hinweis.test.tsx:32`.
- [ ] BUG-9 (Low): Ein Fehler von `einzelchatOeffnen(mit)` wird verschluckt.
- [ ] BUG-23 (Low): Ein präparierter `?mit=`-Link legt einen Einzelchat mit einem beliebigen Mitglied an.

## Sicherheits-Audit

- [x] Authentifizierung: Alle Seiten und die Server Action liefern ohne Sitzung 307. Alle Tabellen, Sichten und 24 RPCs liefern für anon 401. Trigger-Funktionen sind nicht aufrufbar.
- [x] Autorisierung im Code: RLS auf `chats`, `nachrichten` und `chat_teilnahmen`. Alle Verwalter-RPCs prüfen `ist_verwalter`. Auf die Tabellen gibt es keine Schreibrechte. Alle SECURITY-DEFINER-Funktionen haben `search_path = ''` (siehe PROJ-5).
- [ ] BUG-2 (Medium): `chat_teilnahmen` gibt persönliche Zustandsspalten anderer Teilnehmer frei.
- [ ] BUG-12 und BUG-15 (Low): weitere Lücken in Sicht bzw. Hinweis-Sperre.
- [!] NICHT VERIFIZIERT: alles mit zwei eingeloggten Konten (fremden Chat lesen, als Angefragte:r Nachrichten lesen, als Nicht-Verwalter:in Bild hochladen oder Gruppe löschen). Aufgabe fürs Team.
- [x] Realtime: Nur `postgres_changes` mit RLS. Öffentliche Topics ohne Broadcast-Auswertung, fremde Broadcasts haben keine Wirkung.
- [x] Eingabe und XSS: Zod für Nachrichten und Gruppen, React-Escaping, `.or()`-Suche bereinigt, keine Mail-Injection.
- [ ] BUG-18 (Low): 9 Server Actions prüfen ihre IDs nicht mit Zod (Verstoß gegen `security.md`, nicht ausnutzbar).
- [!] Rate Limiting: NICHT VERIFIZIERT, nicht implementiert (optional für MVP; design.md „keine eigene Sendebremse“). Hinweis: Jede Meldung löst eine Mail aus, ein Mitglied könnte das Moderationspostfach fluten.
- [!] Brute Force: nicht anwendbar, PROJ-7 prüft keine Zugangsdaten. T15 ist `[user go-live]` ohne Credential-Pfad.
- [x] Zugangsdaten in der URL: Die Dialoge nutzen `action={…}` (POST über React).
- [ ] BUG-7 (Medium): Die Nachrichteneingabe hat kein `method="post"`.
- [x] Keine Secrets im Client-Bundle: nur der Publishable Key, Git-Historie sauber.
- [!] Security-Header: NICHT VERIFIZIERT, Aufgabe von `/deploy`.

## Regression

- [x] Test-Suite (einmal vor dem Fan-out): 76 Dateien, 416 Tests bestanden, EXIT 0. Es gibt kein `.skip`, `.only` oder `.todo`, und `vitest.config.mts` ist seit dem Setup unverändert. Build EXIT 0.
- [x] Es gibt keine Features mit Status „Deployed“. Öffentliche Seiten liefern 200, geschützte Seiten 307. Die Umbenennung in PROJ-4 ist in den Chat-Funktionen nachgezogen.
- [!] NICHT VERIFIZIERT: eingeloggte Abläufe von PROJ-4, 5, 6 und 9 mit Chat-Bezug.

## Unit-Tests aus diesem QA-Lauf
- Keine neuen Tests im Repo. Die Regeln (`chats.rules`, `chats.schema`, Actions, Komponenten) sind schon breit abgedeckt. Die gefundenen Bugs liegen vor allem in SQL (Sperren, Grants), in UI-Abläufen und in fehlenden Pfaden. Die passenden Tests gehören zu den Fixes in `/build`.

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] **Eingeloggte Laufzeit** aller AC und EC, insbesondere zwei Konten gegeneinander (AC-8, AC-20, AC-21, AC-25, AC-26, AC-33), Realtime unter 2 s (AC-4) und das Repro zu BUG-15. **Aufgabe fürs Team.**
- [!] **Mailzustellung** an die Moderation (AC-23): go-live, T15 Brevo. Im Test wird nur protokolliert.
- [!] Darstellung, Responsive bei 375/768/1440 px, Tastaturfokus, Dialoge und Bildausschnitt: kein Browser.
- [!] Echte Wettläufe (EC-3, EC-4, EC-8, EC-10, EC-13, EC-18): nicht provoziert. Die Garantien sind im Code belegt bzw. fehlen (EC-8).
- [!] Rate Limiting (optional), Security-Header (`/deploy`).

## Gefundene Bugs

#### BUG-1: Wettlauf beim Verlassen: Gruppe ohne Verwalter oder leere Gruppe bleibt bestehen
- **Severity:** Medium
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Prüfen, dann handeln in Trigger bzw. Funktion ohne Sperre auf der Elternzeile
- **Sweep:** `grep -nE "if not exists \(select|and not exists \(select" supabase/migrations/*.sql` → 5 Treffer. Betroffen sind 2: `chats.sql:183`, `:186` (`teilnahme_aufraeumen`). Zum Vergleich: `chat_loeschen.sql:53` sperrt korrekt.
- **Schritte:**
  1. Eine Gruppe hat genau zwei Verwalter und mindestens ein Mitglied.
  2. Beide Verwalter rufen gleichzeitig `rpc/gruppe_verlassen` auf.
  3. Erwartet (EC-8, design.md „sorgt die Datenbank dafür“): Ein Mitglied rückt als Verwalter nach.
  4. Tatsächlich laut Code: Unter READ COMMITTED sieht jeder Trigger den anderen noch, und die Gruppe bleibt ohne Verwalter. Treten die letzten beiden gleichzeitig aus, oder werden beide Konten eines Einzelchats gleichzeitig gelöscht, bleibt der Chat mit 0 Teilnehmern samt Nachrichten stehen. Das verletzt AC-24.

#### BUG-2: `chat_teilnahmen` gibt Lesestand, Stumm-Status und Löschzeitpunkt anderer Teilnehmer frei
- **Severity:** Medium (Datensparsamkeit; heimliche Lesebestätigung und Aktivitätsprofil; ein Belästiger erfährt, dass er stummgeschaltet wurde)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Tabellenweiter SELECT-Grant plus Teilnehmer-Policy gibt persönliche Zustandsspalten anderer Mitglieder frei (statt Spalten-Grant oder Sicht)
- **Sweep:** `grep -n "grant select on public\." supabase/migrations/*.sql` → 2 Treffer. Betroffen ist `chats.sql:109`. `wissensbeitraege.sql:24` ist geprüft und unkritisch.
- **Schritte (nur eingeloggt):**
  1. Mitglied X ruft mit eigenem JWT `GET /rest/v1/chat_teilnahmen?chat_id=eq.<gemeinsamer Chat>&select=profil_id,zuletzt_gelesen_am,stumm,geloescht_am` auf.
  2. Laut Policy (`chats.sql:116-122`) und Grant kommt auch die Zeile von Y zurück.
  3. Die App braucht diese Spalten fremder Zeilen nicht (`chats.data.ts:120,197`).

#### BUG-3: „Person melden“ nur im Einzelchat
- **Severity:** Medium
- **Status:** Closed (2026-12-07, re-verifiziert: Melden in Gruppen über die Teilnehmerliste; Test rot→grün)
- **Class:** Schutzfunktion aus der Spec im Design enger gefasst als im Vertrag
- **Sweep:** none (eine Stelle, `chat-fenster.tsx:173`: `chat.art === "einzel" && …`)
- **Schritte:**
  1. Einen Gruppenchat öffnen und das Menü ⋯ aufklappen.
  2. Es gibt keinen Eintrag „… melden“.
  3. AC-11 schränkt Melden nicht auf Einzelchats ein, und `person_melden` nimmt jeden Chat an.

#### BUG-4: Mitgliedersuche mit vollem Namen findet niemanden
- **Severity:** Medium
- **Status:** Closed (2026-12-07, re-verifiziert: wortweise Suche, Injection-Proben sauber; Test rot→grün; Rest BUG-28)
- **Class:** Namenssuche je Spalte statt über den ganzen Namen. Gleiche Klasse wie PROJ-6 BUG-1.
- **Sweep:** `grep -rn 'vorname.ilike' src --include='*.ts' --include='*.tsx' | grep -v test` → 1 Treffer (`chats.data.ts:216`)
- **Schritte:**
  1. In `/dashboard/chats` „Vorname Nachname“ eines Mitglieds ohne bestehenden Chat eingeben.
  2. Ergebnis: „Niemand gefunden. Prüf die Schreibweise.“
  3. „D'Angelo“ wird ebenfalls nicht gefunden, weil der Apostroph entfernt wird.
  4. Der Test `chats.data.test.ts:128` deckt nur ein Wort ab.

#### BUG-5: Formulare werden nach einem Fehler vom Server geleert
- **Severity:** Medium
- **Status:** Closed (2026-12-07, re-verifiziert: Eingaben bleiben nach Fehler; Tests rot→grün)
- **Class:** Unkontrolliertes Formular mit `action={}` (React 19 setzt nach jeder Action zurück), das nach einem Fehler nicht wiederhergestellt wird
- **Sweep:** `grep -rn "<form" src/features --include='*.tsx' | grep -v '\.test\.' | grep "action={" | grep -v 'method="POST"'` → 4 Treffer, davon 3 betroffen:
  - `gruppe-erstellen-dialog.tsx`
  - `gruppen-verwaltung.tsx:134`
  - `melden-dialog.tsx:43`
- **Schritte:**
  1. Eine Gruppe mit einem schon vergebenen Namen erstellen (EC-9).
  2. Der Fehler erscheint am Feld, aber Name, Beschreibung, Kategorie und Sichtbarkeit sind leer.
  3. Gleiches gilt für einen zu kurzen Namen (im Client fehlt `minLength`) und für einen Meldegrund unter 10 Zeichen.

#### BUG-6: Gruppenbild bleibt liegen, wenn die Gruppe durch Kontolöschungen leer wird (bekannter Rest)
- **Severity:** Medium (Speicherbegrenzung, Art. 5 Abs. 1 lit. e DSGVO; durch die bucketweite Lese-Policy weiter für alle Mitglieder lesbar)
- **Status:** Deferred (vom Team als bekannter Rest dokumentiert)
- **Class:** Storage-Aufräumen bei Kontolöschung deckt nicht alle Buckets ab
- **Sweep:** `grep -n "for (const bucket of" src/features/konto/konto.data.ts` → 1 Treffer, ohne `gruppenbilder`
- **Schritte:**
  1. Das letzte Mitglied einer Gruppe löscht sein Konto.
  2. Der Trigger löscht die Gruppe (`chats.sql:183-184`).
  3. `kontoLoeschen` räumt nur `profilfotos` und `beitragsbilder` auf, die Datei in `gruppenbilder/<gruppe>/` bleibt liegen.
- **Hinweis:** `kontoLoeschen` hat schon den Admin-Client (`konto.data.ts:18`). Das Aufräumen ginge genau dort.

#### BUG-7: Nachrichteneingabe ohne `method="post"`
- **Severity:** Medium (vor der Hydration landet der Nachrichtentext in der URL)
- **Status:** Closed (2026-12-07, re-verifiziert: `method="post"`, Senden bis zur Hydration gesperrt; Test rot→grün)
- **Class:** Formular mit `onSubmit` ohne `method="post"` als Rückfallebene. Gleiche Klasse wie PROJ-4 BUG-4.
- **Sweep:** Formulare mit `onSubmit` ohne `method`/`action` → 2 Treffer (`profil-formular.tsx:191`, `nachricht-eingabe.tsx:27`)
- **Schritte:** Absenden, bevor JavaScript geladen ist. Ergebnis: natives GET mit dem Nachrichtentext in der Adresse.

#### BUG-8: Absender, die die Gruppe verlassen haben, heißen „Ehemaliges Mitglied“
- **Severity:** Low
- **Status:** Deferred
- **Class:** Absendername aus der Teilnehmerliste statt aus der Profil-Sicht. Der Platzhalter für gelöschte Konten wird zweckentfremdet.
- **Sweep:** `grep -n "namen.has\|namen.get" src/features/chats/*.tsx` → 2 Treffer (`chat-fenster.tsx:205,206`)
- **Schritte:**
  1. B schreibt in eine Gruppe und verlässt sie.
  2. A sieht Bs Nachricht unter „Ehemaliges Mitglied“, ohne Link.
  3. Laut `docs/data-model.md` bedeutet das eine Kontolöschung, und AC-31 verlangt anklickbare Namen.

#### BUG-9: Rückgaben von Server Actions werden verworfen
- **Severity:** Low
- **Status:** Deferred
- **Class:** Rückgabe einer Server Action wird nicht ausgewertet
- **Sweep:** `grep -n "void gruppeVerlassen\|void stummschalten" src/features/chats/chat-fenster.tsx` → 2 Treffer; `grep -n "await einzelchatOeffnen(mit)" src/features/chats/chat-hinweis.tsx` → 1 Treffer
- **Schritte:**
  1. Gruppe verlassen oder stummschalten schlägt fehl: keine Meldung (`chat-fenster.tsx:170,176`).
  2. Nach dem Bestätigen des Hinweises scheitert `einzelchatOeffnen(mit)`: Man landet ohne Meldung in der Chatliste (`chat-hinweis.tsx:28`).

#### BUG-10: DB-Prüfung lässt Nachrichten nur aus Leerraum zu
- **Severity:** Low
- **Status:** Deferred
- **Class:** Prüfung in der Datenbank mit `btrim()`, das nur Leerzeichen entfernt, keine Zeilenumbrüche oder Tabs
- **Sweep:** `grep -n "char_length(btrim" supabase/migrations/*.sql` → 5 Treffer (Nachricht, Gruppenname, Meldegrund, zwei Felder der Wissensbeiträge)
- **Schritte:**
  1. Als Mitglied `POST /rest/v1/rpc/nachricht_senden` mit `p_text` = `"\n\t\n"` aufrufen.
  2. Die Nachricht wird gespeichert und erscheint als leere Blase.
  3. Nicht ausgeführt (kein Konto).

#### BUG-11: Icon-Knöpfe ohne sichtbare Beschriftung
- **Severity:** Low
- **Status:** Deferred
- **Class:** Icon-Knopf ohne sichtbare Beschriftung (Heuristik 6)
- **Sweep:** `grep -n 'size="icon"' src/features/chats/*.tsx | grep -v test` → 3 Treffer, dazu der Zurück-Link in `chat-fenster.tsx:129`
- **Schritte:** „Neuer Chat“, „Senden“ und „Zurück“ haben nur `sr-only`-Text.

#### BUG-12: `gruppen_uebersicht` verrät die letzte Aktivität privater Gruppen
- **Severity:** Low
- **Status:** Deferred
- **Class:** Sicht gibt mehr Spalten heraus als der Vertrag erlaubt
- **Sweep:** `grep -n "letzte_nachricht_am,$" supabase/migrations/*.sql` → 3 Fassungen der Sicht. Gültig ist `chat_hinweis.sql:63`.
- **Schritte:** Per REST `gruppen_uebersicht?select=name,letzte_nachricht_am` aufrufen. Die App liest die Spalte nicht, AC-21 erlaubt sie nicht.

#### BUG-13: Doppelklick auf Senden zeigt eine falsche Fehlermeldung
- **Severity:** Low
- **Status:** Deferred
- **Class:** Schutz gegen Doppelklick über Client-Zustand statt über eine stabile Client-ID
- **Sweep:** `grep -n "crypto.randomUUID()" src/features/chats/*.tsx` → 1 Treffer (`chat-fenster.tsx:255`)
- **Schritte:** Schnell zweimal senden. Nach erfolgreichem Senden steht „Schreib erst etwas, bevor du sendest.“ (`nachricht-eingabe.tsx:19`).

#### BUG-14: Lücke im Verlauf nach Wiederverbindung
- **Severity:** Low
- **Status:** Deferred
- **Class:** Nachladen nach Wiederverbindung nur bis zur Seitengröße
- **Sweep:** `grep -n "nachWiederverbinden" src/features/chats/*.tsx | grep -v test` → 1 Treffer (die Chatliste fehlt)
- **Schritte:**
  1. Mehr als 50 Nachrichten verpassen.
  2. `router.refresh()` lädt nur die neuesten 50.
  3. „Ältere laden“ schließt die Lücke nicht, weil `weitere` aus den Props per `useState` übernommen wird (`chat-fenster.tsx:51`).
- **Verwandt:** Beim Blättern wird mit `id < vorId` gesucht, aber nach `erstellt_am` sortiert (`chats.data.ts:130-133`). An der Seitengrenze kann dadurch eine Nachricht fehlen.

#### BUG-15: Hinweis-Sperre fehlt in `ist_verwalter` und `ist_verwalter_ordner`
- **Severity:** Low
- **Status:** Deferred
- **Class:** Hinweis-Pflicht nicht in allen SECURITY-DEFINER-Prüfern, die eine Zeilen- oder Storage-Regel tragen
- **Sweep:** `grep -n "ist_verwalter(chat_id)\|ist_verwalter_ordner((storage" supabase/migrations/*.sql` → 3 Treffer (`chats.sql:121`, `gruppen_erweiterung.sql:149,154`)
- **Schritte (Team, eingeloggt):**
  1. Ein Verwalter mit leerem `chat_hinweis_bestaetigt_am` (Bestandskonto) ruft `GET /rest/v1/chat_teilnahmen?select=*&chat_id=eq.<gruppe>` auf.
  2. Erwartet: `[]`.
  3. Laut Code: alle Teilnahmen und Anfragen. Zusätzlich kann er direkt im Storage hochladen und löschen.
  4. Ohne Bestätigung ist außerdem die eigene Teilnahme per REST lesbar, und `gruppe_verlassen` ist gesperrt.

#### BUG-16: Verborgene eigene Nachricht über eine bekannte `client_id` wieder abrufbar
- **Severity:** Low (nur eigene Nachrichten)
- **Status:** Deferred
- **Class:** Rückgabe einer SECURITY-DEFINER-Funktion umgeht die Zeilenregel
- **Sweep:** `grep -n "return query select \* from public.nachrichten" supabase/migrations/*.sql` → 1 Treffer (`chats.sql:377`)
- **Schritte:** Nach dem Löschen des Chats `nachricht_senden` mit einer alten `client_id` aufrufen. Die alte eigene Nachricht kommt zurück, ohne RLS-Prüfung.

#### BUG-17: `person_melden` nimmt auch angefragte Personen an
- **Severity:** Low
- **Status:** Deferred
- **Class:** RPC prüft schwächer als im Design beschrieben
- **Sweep:** `grep -n "from public.chat_teilnahmen where chat_id = p_chat and profil_id = p_gemeldet" supabase/migrations/*.sql` → 1 Treffer
- **Schritte:** Eine Person mit Status `angefragt` lässt sich melden (`chats.sql:389-390`). Laut design.md sollten nur Personen mit Status „dabei“ meldbar sein.

#### BUG-18: Server Actions ohne Zod-Prüfung, Transitions ohne Fehlerpfad
- **Severity:** Low (nicht ausnutzbar: Die DB castet uuid und `.eq` kodiert. Verstoß gegen `security.md` Input Validation; Nutzer sehen bei Fehlern die Technikmeldung oder die Fehlerseite.)
- **Status:** Deferred
- **Class:** Server-Action-Argumente ohne Schema an der Grenze; async Transitions ohne try/catch
- **Sweep:**
  - `awk '/^export async function/{if(n!="")print n" "(ok?"ok":"OHNE");n=$4;ok=0}/safeParse/{ok=1}END{print n" "(ok?"ok":"OHNE")}' src/features/chats/chats.actions.ts | grep OHNE` → 9 echte Treffer
  - `grep -n "starten(async" src/features/chats/*.tsx src/features/mitglieder/*.tsx` → 11 Treffer ohne try/catch
- **Schritte:**
  1. `mitgliederFinden` mit einem Nicht-String aufrufen. Ergebnis: 500.
  2. Ohne Netz ein Gruppenbild ersetzen. Die neue Vorschau bleibt ohne Meldung stehen (`gruppen-verwaltung.tsx:52-53`).

#### BUG-19: Direkt-Upload in `gruppenbilder` umgeht die Bildaufbereitung
- **Severity:** Low
- **Status:** Deferred
- **Class:** Bildaufbereitung nur in der App, der Bucket akzeptiert Direkt-Uploads. Gleiche Klasse wie PROJ-4 BUG-10.
- **Sweep:** `grep -c "on storage.objects for insert" supabase/migrations/*.sql | grep -v ":0"` → 3 Buckets
- **Schritte:**
  1. Ein Verwalter lädt mit eigener Sitzung eine beliebige Datei bis 1 MB als `image/webp` nach `gruppenbilder/<gruppe>/<uuid>.webp` hoch.
  2. Er setzt sie per `rpc/gruppenbild_setzen` als Gruppenbild.
  3. Das Bild hat kein 960×540-Format, und EXIF bleibt erhalten.

#### BUG-20: Falsche Erfolgsmeldung beim Löschen einer Nicht-Gruppe
- **Severity:** Low
- **Status:** Deferred
- **Class:** Still endende Funktion wird als Erfolg gemeldet
- **Sweep:** `grep -n "return;$" supabase/migrations/20261117120000_gruppen_erweiterung.sql` → 1 Treffer
- **Schritte:** `gruppeLoeschen('<einzelchat-id>')` aufrufen. Die Weiterleitung kommt mit `?hinweis=gruppe-geloescht`, obwohl nichts gelöscht wurde.

#### BUG-21: Rückfrage beim Chat-Löschen falsch, wenn das Konto des Partners gelöscht ist
- **Severity:** Low
- **Status:** Deferred
- **Class:** Rückfrage-Text ohne Fall für einen gelöschten Partner
- **Sweep:** `grep -n "behält ihn" src/features/chats/*.tsx` → 1 Treffer
- **Schritte:**
  1. Einen Chat mit einem gelöschten Konto löschen.
  2. Die Rückfrage sagt „Ehemaliges Mitglied behält ihn.“
  3. Tatsächlich wird der Chat ganz gelöscht (`chat_loeschen.sql:58-63`).
- **Verwandt:** Im Einzelchat mit einem gelöschten Konto bleibt das Eingabefeld aktiv, man schreibt ins Leere.

#### BUG-22: Gruppen-Wortlaut im Einzelchat
- **Severity:** Low
- **Status:** Deferred
- **Class:** Die Meldung „Chat ist weg“ unterscheidet nicht zwischen Einzelchat und Gruppe
- **Sweep:** `grep -n "GRUPPE_WEG" src/features/chats/chats.actions.ts` → 2 Treffer
- **Schritte:**
  1. A öffnet einen gelöschten Einzelchat neu.
  2. B löscht ihn, bevor A schreibt.
  3. A sieht „Diese Gruppe gibt es nicht mehr.“ mit dem Link „Zur Gruppenübersicht“.

#### BUG-23: Präparierter `?mit=`-Link legt einen Einzelchat an
- **Severity:** Low
- **Status:** Deferred
- **Class:** Seiteneffekt aus einem URL-Parameter nach einer Bestätigung
- **Sweep:** `grep -n "searchParams.get(\"mit\")\|mit=" src/features/chats/chat-hinweis.tsx` → betroffene Stelle `chat-hinweis.tsx:18-28`
- **Schritte:**
  1. Jemand ohne bestätigten Hinweis folgt dem Link `/dashboard/chats?mit=<profil-id von X>` und klickt „Verstanden, weiter“.
  2. `einzelchat_oeffnen` legt sofort beide Teilnahmen an.
  3. X sieht einen leeren Chat in seiner Liste.

#### BUG-24: Tooltip am Profil-Link erscheint nicht bei Tastaturfokus (gefunden 2026-12-07)
- **Severity:** Low (AC-40 „per Tastatur“; Unterstrich und Ring erscheinen auch beim Fokus)
- **Status:** Deferred
- **Class:** Tooltip über das native `title`-Attribut statt über die installierte shadcn-Komponente `src/components/ui/tooltip.tsx`. `title` erscheint nicht bei Fokus und nicht bei Touch.
- **Sweep:** `` grep -rn 'title={`' src --include='*.tsx' | grep -v test `` → 2 Treffer (`mitglied-link.tsx:75`, `profil-karte.tsx:75`)
- **Schritte:**
  1. Einen Chat öffnen.
  2. Mit Tab auf den Namen in der Kopfzeile springen.
  3. Erwartet: Tooltip „Profil von … ansehen“.
  4. Tatsächlich laut Code: Der Name wird unterstrichen, ein Tooltip erscheint nicht.

#### BUG-25: Mitgliedersuche in „Chats“ ohne Lade- und Fehlerzustand (gefunden 2026-12-07)
- **Severity:** Low (Code von vorher, seit AC-39 aber der einzige Einstieg zum neuen Chat innerhalb von „Chats“; PRD: Lade-, Leer-, Erfolgs- und Fehlerzustand; Heuristik 1)
- **Status:** Deferred
- **Class:** Verzögerte Suche (`setTimeout`) ohne Lade- und Fehlerzustand
- **Sweep:** `grep -rn "setTimeout(async" src --include='*.tsx' | grep -v test` → 1 Treffer (`chat-liste.tsx:47`)
- **Schritte:**
  1. Neues Konto ohne Chats öffnen und in „Chats“ einen vorhandenen Namen tippen.
  2. Bis die Antwort da ist, steht nach 250 ms Wartezeit plus Server-Roundtrip schon „Niemand gefunden. Prüf die Schreibweise.“ (`chat-liste.tsx:136-138`).
  3. Bei 1 Zeichen läuft gar keine Mitgliedersuche, trotzdem steht dieselbe Meldung da.
  4. Wirft `mitgliederFinden`, gibt es eine unbehandelte Promise-Rejection ohne Fehlermeldung (`:47-49`).

#### BUG-26: Schwarze Flächen in den Gruppenchats (gefunden 2026-12-07 in den Läufen zu PROJ-1 und PROJ-5)
- **Severity:** Low (Design-Guide `docs/design-system.md:11,32`: Schwarz nie für Flächen, „auch nicht für Hervorhebungen oder Meldungen“)
- **Status:** Closed (2026-12-07, re-verifiziert: Statusmeldung grau, Regionen weiß mit Linie; Test rot→grün)
- **Class:** `bg-foreground` als Fläche statt als kleiner Akzent
- **Sweep:** `grep -rnE "bg-foreground|bg-black" src --include='*.tsx' --include='*.ts' | grep -v '\.test\.'` → 23 Treffer. Davon sind 2 echte Flächen in PROJ-7:
  - `src/features/chats/gruppen-uebersicht.tsx:94`: Statusmeldung `rounded-lg bg-foreground p-4`
  - `gruppen-karte.tsx:16`: Kategorie „regionen“, `h-28`

  Medien-Hintergründe wie `gruppenbild-feld.tsx:114` sind vermutlich unkritisch.
- **Schritte:** Eingeloggt `/dashboard/gruppenchats` öffnen. Eine Gruppe der Kategorie „Regionen“ zeigt eine schwarze Fläche, ebenso die Statusmeldung. Im Browser nicht gesehen.

#### BUG-27: „Wird gesendet …“ unter dem Kontrast AA (gefunden 2026-12-07, Bug-Batch, im Lauf zu PROJ-5)
- **Severity:** Low (der Text steht nur kurz da; der Nachrichtentext selbst hat 5,97:1)
- **Status:** Deferred
- **Class:** Text mit reduzierter Deckkraft auf farbiger Fläche ohne Kontrastprüfung (dieselbe Klasse wie PROJ-5 BUG-8)
- **Sweep:** `grep -rnE "opacity-(50|60|70|75|80|90)|text-primary-foreground/[0-9]+|text-white/[0-9]+" src --include='*.tsx' | grep -v '\.test\.'` → 29 Treffer. Davon ist genau 1 Text außerhalb der erlaubten Ausnahmen: `chat-fenster.tsx:247`.
- **Schritte:**
  1. Eine Nachricht senden.
  2. Solange sie gesendet wird, liegt die Blase mit `bg-accent opacity-70` auf dem Hintergrund. Der 11-px-Text `text-muted-foreground` (`:250`) kommt so nur auf etwa 2,7:1 (gerechnet). Ohne `opacity` wären es 4,93:1.
- **Hinweis:** Die Stelle gab es schon im Stand `1babffa`. Der vorige Lauf hatte sie fälschlich zu den Ausnahmen gezählt.

#### BUG-28: Bestehende Chats werden mit vollem Namen oder Apostroph nicht gefunden (gefunden 2026-12-07, Bug-Batch)
- **Severity:** Low (Workaround: nur einen Namensteil tippen)
- **Status:** Deferred
- **Class:** Zwei Suchwege mit verschiedenen Regeln. Der Client vergleicht den ganzen String mit `includes`, der Server sucht wortweise.
- **Sweep:** `grep -rn "includes(begriff)" src/features --include='*.ts' --include='*.tsx' | grep -v '\.test\.'` → 4 Treffer, in PROJ-7 betroffen: `chat-liste.tsx:59`
- **Schritte:**
  1. Es gibt einen Chat mit „Lisa Müller“.
  2. Suche nach „Müller Lisa“, „Lisa  Müller“ (doppeltes Leerzeichen) oder „D'Angelo“, obwohl „D’Angelo“ gespeichert ist.
  3. Die Client-Liste findet nichts. Der Server findet Lisa, sortiert sie aber als „schon bekannt“ aus (`chat-liste.tsx:136-137`).
  4. Ergebnis: „Niemand gefunden. Prüf die Schreibweise.“

#### BUG-29: `design.md` beschreibt Melden weiter als nur im Einzelchat möglich (gefunden 2026-12-07, Bug-Batch)
- **Severity:** Low (Doku)
- **Status:** Deferred
- **Class:** Ein Fix weitet den Umfang aus, die Design-Doku wird nicht nachgezogen
- **Sweep:** `grep -n "nur Einzelchat),\|Teilnehmer eines Einzelchats" features/PROJ-7-chats-gruppenchats/design.md` → 2 Treffer (`:20`, `:158`)

## Zusammenfassung (Lauf 2026-11-17)
- **Acceptance Criteria:** 37 aktive AC (AC-6 gestrichen) und 20 EC.
  - Mit Medium-Bug: AC-8 (BUG-2), AC-11, AC-15, AC-16, AC-24/EC-8, AC-30, EC-1 (BUG-7).
  - Mit Low-Bug: AC-2, AC-7, AC-9, AC-13, AC-21, AC-23, AC-26, AC-27, AC-32, AC-33, AC-37, EC-2, EC-6, EC-12, EC-14, EC-20.
  - Im Code, in den Policies und in den Tests bestanden: alle übrigen.
  - Zur Laufzeit wurde nur der Zugriff als Besucher geprüft. Alles Eingeloggte ist NICHT VERIFIZIERT.
- **Bugs:** 23 insgesamt (0 Critical, 0 High, 7 Medium, 16 Low). Open: 0, Deferred: 23. Bei den Medium-Bugs schlägt die QA Open vor, die Entscheidung liegt beim Team.
- **Sicherheit:** 7 von 11 Prüfungen verifiziert. Bugs: BUG-2, BUG-7 (Medium), BUG-12, BUG-15, BUG-18 (Low). NICHT VERIFIZIERT: zwei Konten gegeneinander, Rate Limiting, Security-Header. Brute Force ist nicht anwendbar.
- **Production Ready:** JA. Es gibt keine Critical- oder High-Bugs. Wichtige Einschränkung: Kein eingeloggter Chat-Ablauf wurde zur Laufzeit geprüft, und schon gar nicht zwei Konten gegeneinander. Die Absicherung ist nur über RLS und Funktionen im Code belegt.
- **Empfehlung:** Vor dem Deploy mit zwei Testkonten im Browser prüfen:
  1. Fremden Chat aufrufen.
  2. Private Gruppe anfragen und annehmen.
  3. Gruppenbild, Gruppe löschen und Chat löschen.
  4. Den Chat-Hinweis.
  5. Die Echtzeit-Zustellung.

  BUG-1 bis BUG-7 am besten gesammelt mit `/build PROJ-7 deferred` beheben. Die Mail an die Moderation wird bei `/deploy` verifiziert (T15).

> „Production Ready: JA“ heißt nur, dass keine Critical- oder High-Bugs gefunden wurden. Die NICHT VERIFIZIERT-Punkte bleiben offen.
