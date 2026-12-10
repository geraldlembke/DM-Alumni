# QA-Testergebnisse – PROJ-1 Öffentliche Startseite

**Getestet:** 2026-12-07 (Re-Verifikation; voriger Lauf 2026-11-17)
**App-URL:** http://localhost:3000 (`probe.kind: http`, laufender Dev-Server); Backend: Supabase-Testprojekt `xqaspevwojyqahjkuxty`
**Tester:** QA Engineer (KI): zwei unabhängige `qa-engineer`-Läufe (Akzeptanz; Sicherheit + Regression), zusammengeführt von der /qa-Session
**Scope:** `re-verification` – `git diff --stat dded431..HEAD` (Usertesting-Runde 2026-12-07), Details im ersten Abschnitt

> Legende: `[x]` in diesem Lauf geprüft (mit Beleg) · `[ ] BUG` als fehlerhaft belegt · `[!] NICHT VERIFIZIERT` in diesem Lauf nicht prüfbar (mit Grund)
>
> **Rahmen:** Die Seiten sind öffentlich und wurden ausgeloggt per curl vollständig geprüft (Server-HTML und RSC-Payload). Darstellung, Viewport, Fokus und Video im Browser sind ohne Browser **NICHT VERIFIZIERT**. AC-3, AC-10, AC-13, AC-15 und AC-16 sind laut Spec entfallen.

## Nachprüfung 2026-12-07 (Usertesting-Runde: optische Änderung)

**Umfang:** Für PROJ-1 sind im Diff `git diff --stat dded431..HEAD` nur diese Dateien geändert:
- `src/features/startseite/startseite.content.ts`
- `src/components/kachel.tsx` (Variante `schwarz` entfernt)
- `src/features/rechtliches/datenschutz.tsx`
- `docs/design-system.md` (keine schwarzen Flächen)
- `next.config.ts` (Weiterleitungen)
- zwei Tests

Geprüft ist nur diese Änderung. Gefragt war: keine großen schwarzen Flächen, Kachel 03 „Beiträge“ in Weiß, kein „Insights“ mehr auf den öffentlichen Seiten.

**Verifikation:**
- Ein unabhängiger `qa-engineer`-Lauf hat Akzeptanz geprüft, für den Diff auch Sicherheit, dazu eine kurze Regression.
- Testsuite einmal vorab: 479/479 grün.
- Einzeln: `npx vitest run src/features/startseite/was-dich-erwartet.test.tsx src/features/rechtliches/rechtliches.test.tsx src/app/page.test.tsx src/features/startseite/hero.test.tsx` → 4 Dateien, 21 Tests grün.

**Darstellung:** Das Team hat die Seiten im Browser geprüft, am Desktop und bei 360 px: **vom Team im Browser bestätigt (2026-12-07)**.

### Geprüft
- [x] **Kachel 03 „Beiträge“ weiß (AC-2):**
  - Das SSR-HTML von `curl http://localhost:3000/` zeigt `01 Mitglieder` mit `bg-muted`, `02 Chats` mit `bg-primary` und `03 Beiträge` mit `border border-border bg-background text-foreground`. Grau, rot, weiß – keine Fläche doppelt.
  - Code: `startseite.content.ts:17`, `kachel.tsx:6-16`.
  - Test: `was-dich-erwartet.test.tsx` („03Beiträge“, keine `.bg-foreground`).
- [x] **Keine schwarze Kachel:** `bg-black` und `bg-neutral-9xx` kommen in `/` 0-mal vor. `bg-foreground` steht nur am Registrieren-Button (`button.tsx:16`) und an den kleinen Pfeil-Punkten (`pfeil-punkt.tsx:11`). Laut Guide sind das erlaubte Akzente. Auf `/impressum`, `/datenschutz` und `/kontakt` stehen nur Pfeil-Punkte. Ausnahme: der Video-Rahmen, siehe BUG-6.
- [x] **Kein „Insights“ öffentlich:** `grep -o Insights` im SSR-HTML von `/`, `/impressum`, `/datenschutz` und `/kontakt` ergibt 0 Treffer. `grep -rn Insights src` ergibt ebenfalls 0. Es gibt kein `href="/insights|/wissen"` mehr.
- [x] **Datenschutz (AC-22):** `/datenschutz` enthält „6. Beiträge“, „Beiträge sehen alle eingeloggten Mitglieder …“, „Beruf und Unternehmen“ und „Wohnort (nur die Stadt)“. Beleg: `datenschutz.tsx:42-43,67-69`, Test `rechtliches.test.tsx`.
- [x] **Kontrast der weißen Kachel (AC-19):** `text-foreground` (#141516) auf #FFFFFF.
- [x] **Sicherheit (nur die geänderten Weiterleitungen):** Die Ziele sind feste interne Pfade. `/insights`, `/insights/abc`, `/wissen` und `/wissen/abc` liefern 308. `/insights//evil.com` ist kein Open Redirect. `/dashboard/beitraege` liefert ausgeloggt 307 zum Login.
- [x] **Regression:** `/`, `/impressum`, `/datenschutz` und `/kontakt` liefern 200. Der entfernte `KachelTon` `"schwarz"` wird nirgends mehr verwendet. Kein Feature steht auf „Deployed“.

### Bugs aus dieser Nachprüfung
- **BUG-1 (Low, Deferred): erweitert.** Die Spec spricht in AC-2 (`spec.md:30`, „03 Insights“) und AC-22 (`spec.md:51`) weiter von „Insights“. Gebaut ist „Beiträge“, nach der protokollierten Umbenennung in PROJ-9. Es ist dieselbe Klasse wie die bisherigen Abweichungen bei AC-1 und AC-6. Sweep: `grep -n "Insights" features/PROJ-1-oeffentliche-startseite/spec.md` → 2 Treffer. Lösung: `/refine PROJ-1`.
- **BUG-6 (Low, Deferred): unverändert, wiegt nach dem neuen Guide etwas schwerer.** Hinter dem Hero-Video liegt eine schwarze Fläche (`hero-video.tsx:29`, `bg-foreground`). Das widerspricht `docs/design-system.md:13` („Schwarz … nie für Flächen“). Normalerweise verdeckt das Poster die Fläche (`/videos/digital-connect-poster.jpg` liefert 200). Sichtbar wird sie nur, wenn Video und Poster beide nicht laden. Weitere Medienrahmen mit `bg-foreground`: `foto-feld.tsx:113`, `gruppenbild-feld.tsx:114`, `beitrag-editor.tsx:412`.
- **Keine neuen Bugs.** Die echten schwarzen Flächen in den Gruppenchats stehen in PROJ-7 als BUG-26. Ein Hinweis ohne Bug: Der Kommentar in `next.config.ts:4` ist veraltet.

### Nicht verifiziert in dieser Nachprüfung
- Darstellung, wenn Video und Poster ausfallen (BUG-6): Dafür braucht es einen Browser mit blockiertem Video.
- Cross-Browser.
- Alle übrigen AC und EC sind unverändert seit 2026-11-17 und wurden nicht erneut geprüft.

### Zusammenfassung (2026-12-07)
- **Änderung:** bestanden. Keine schwarze Kachel, Kachel 03 „Beiträge“ ist weiß, kein „Insights“ mehr. Belegt per SSR, Test und Bestätigung des Teams.
- **Bugs:** keine neuen. BUG-1 hat zwei neue Stellen bekommen. Weiterhin 9 Bugs: 0 Critical, 0 High, 2 Medium, 7 Low. Open: 0, Deferred: 9.
- **Production Ready:** **JA.** Der Status bleibt **Approved**.

---

> **Ab hier: Ergebnisse des Laufs vom 2026-11-17.** Unverändert seit 2026-11-17, in diesem Lauf nicht erneut ausgeführt, außer wo der Abschnitt oben einen Punkt neu bewertet. Ein `[x]` unten ist ein Beleg aus jenem Lauf.

## Acceptance Criteria

#### AC-1: Hero mit Überschrift, Meta-Zeile, Erklärtext und zwei Buttons
- [x] h1 „digital.connect", Erklärtext, „Profil anlegen" → `/registrieren`, „Anmelden" → `/anmelden` (curl `/`; `src/features/startseite/hero.tsx`).
- [ ] BUG-1 (Low, Spec-Drift): Die Zeile „DHBW Mannheim · Digitale Medien · MMK · MPG" fehlt. Laut Decision Log vom 2026-11-17 ist sie bewusst entfernt, der AC-Text wurde aber nicht nachgezogen.
- [!] NICHT VERIFIZIERT: „ohne Scrollen" (kein Viewport).

#### AC-2: „Was dich erwartet" mit drei Titeln
- [x] h2 und `<ol>` „01 Mitglieder · 02 Chats · 03 Insights" (curl; `was-dich-erwartet.tsx:12-20`, `startseite.content.ts:12-19`). Test `was-dich-erwartet.test.tsx:11`.

#### AC-4: FAQ klappt auf und zu
- [x] Test `faq.test.tsx:5` grün; Accordion `type="single" collapsible` (`faq.tsx:14`).
- [ ] BUG-3 (Medium): Ohne JavaScript sind die Antworten nicht lesbar (siehe EC-1).
- [!] NICHT VERIFIZIERT: echter Klick im Browser.

#### AC-5: Logo führt zur Startseite
- [x] `<a aria-label="digital.connect – zur Startseite" href="/">` auf `/` und `/impressum` (curl; `kopfzeile.tsx:31`).

#### AC-6: Footer mit FAQ, Kontakt, Impressum, Datenschutz
- [x] Kontakt, Impressum und Datenschutz vorhanden (curl; `site-footer.tsx:3-7`).
- [ ] BUG-1 (Low, Spec-Drift): Der FAQ-Link fehlt. Grund ist PROJ-3 AC-8 bzw. `docs/app-shell.md:31` („FAQ nur auf der Startseite"), PROJ-1 AC-6 verlangt ihn aber weiter. `site-footer.test.tsx:14` prüft „kein FAQ", `faq.test.tsx:22` prüft noch den Anker für den Footer-Link.

#### AC-7: Alle Registrieren- und Anmelden-Aufrufe führen zum Ziel
- [x] Vier Registrieren-Links → `/registrieren`, „Anmelden" → `/anmelden`, beide Ziele liefern 200 (curl). Test `page.test.tsx:47`.

#### AC-8: Mobil ab 360 px ohne seitliches Scrollen
- [x] Absicherung im Code: `grid-cols-[minmax(0,1fr)]` (`hero.tsx:18`, `faq.tsx:12`), `.display { overflow-wrap: anywhere }` (`globals.css:131`).
- [!] NICHT VERIFIZIERT: kein Viewport. Verdacht, bitte bei 360 px prüfen: Die Kacheltitel in `was-dich-erwartet.tsx:12,17` (`grid-cols-3`, `uppercase`, keine Umbruchregel) haben dort nur etwa 66 px Innenbreite. „MITGLIEDER" dürfte überstehen.

#### AC-9: Tastaturbedienung mit sichtbarem Fokus
- [x] Code: Skip-Link, Logo, Buttons (`button.tsx:9`) und Footer-Links mit `focus-visible:ring-2`. Die DOM-Reihenfolge entspricht der Lesereihenfolge.
- [ ] BUG-9 (Low): Die FAQ-Trigger (`accordion.tsx:31`) haben keinen eigenen roten Fokusring, nur den Browser-Standard. Der Video-Knopf hat nur 1,5 px (`hero-video.tsx:47`).
- [!] NICHT VERIFIZIERT: Fokus und Tab-Reihenfolge im Browser.

#### AC-11: Semantik für Screenreader
- [x] Genau eine h1, darunter h2 und h3, `<html lang="de">`. Das Video hat ein `aria-label`, alle Links und Buttons haben Text (curl-Elementliste). Test `page.test.tsx:20,32`.
- [!] NICHT VERIFIZIERT: Ausgabe mit einem echten Screenreader.

#### AC-12: Demo-Inhalte sind als Demo gekennzeichnet
- [x] Die Seite enthält keine erfundenen Inhalte, die Bedingung tritt also nicht ein. Der Text enthält keine Zahlen, Namen, Jobs oder Zitate (curl-Text-Extrakt). Test `page.test.tsx:39`.

#### AC-14: „So geht's" in drei Schritten
- [x] `<ol>` mit drei Schritten und dem Link „Jetzt registrieren" → `/registrieren` (curl; `so-gehts.tsx:11-33`). Test `so-gehts.test.tsx:5,18`.

#### AC-17: Rote Kachel „Dabei sein"
- [x] `dabei-sein.tsx:11-19`, curl. Test `dabei-sein.test.tsx:11`.

#### AC-18: Hero-Video stumm, in Schleife, startet bei „Bewegung reduzieren" nicht von selbst, lässt sich anhalten
- [x] `/videos/digital-connect.mp4` liefert 206 video/mp4, das Poster 200. Es gibt nur eine Spur, kein Audio-Handler. `muted loop`, `aria-label` und ein Knopf zum Anhalten sind vorhanden. Video und Poster enthalten keine GPS- oder Autor-Metadaten.
- [ ] BUG-2 (Medium): `autoPlay` steht ohne Bedingung im Server-HTML. Erst ein `useEffect` nach der Hydration hält das Video an. Ohne JS lässt es sich nicht anhalten, und das Label kann vertauscht sein.
- [!] NICHT VERIFIZIERT: ob das Video schwarz-weiß ist, das Verhalten bei „Bewegung reduzieren" im Browser, die Einwilligung der gezeigten Personen (offene Frage der Spec, vor dem Livegang klären).

#### AC-19: Immer hell, Kontraste ausreichend
- [x] `color-scheme: light`, nur ein Token-Satz (`globals.css:71-72`), kein `prefers-color-scheme` und keine `.dark`-Klasse (grep 0). Aus den Tokens berechnete Kontraste liegen alle ≥ 4,5:1, z. B. Weiß auf Primär-Rot 5,01 und muted auf muted 5,10.
- [!] NICHT VERIFIZIERT: echtes Rendering bei System-Dunkelmodus.

#### AC-20: Keine Mitgliederdaten auf der öffentlichen Seite
- [x] Weder HTML noch RSC-Payload von `/` enthalten E-Mails, UUIDs, Storage-URLs oder Namen (curl, grep 0). Das Client-Bundle der Startseite lädt keinen Supabase-Client.
- [x] anon-Proben: `profiles` liefert `[]`. Alle übrigen Tabellen und Sichten sowie die RPCs liefern 42501. Bucket-Listen sind leer, Public-URLs liefern 400. Es gibt keine Kennzahl-RPC, die für anon offen ist.

#### AC-21: Beispielseiten Impressum, Datenschutz, Kontakt mit Hinweis, Platzhalter an einer Stelle
- [x] Alle drei liefern 200 und haben eine Gliederung (h1/h2). Der Hinweis „Beispieltext – vor dem Livegang … ersetzen" steht als `role="note"` unter der h1 (`rechtliche-seite.tsx:27-31`). Die Angaben liegen in `rechtliches.content.ts`.
- [ ] BUG-4 (Low): Ein Platzhalter steht außerhalb der zentralen Datei. `kontakt@example.org` ist nicht als Platzhalter markiert.

#### AC-22: Datenschutz-Beispieltext deckt alle Verarbeitungen ab
- [x] Die Abschnitte 1–9 sind vorhanden und decken ab: Verantwortlicher, Konto (lit. b), Missbrauchsschutz mit Zählern und Turnstile (lit. f), Profil, Chats („nicht Ende-zu-Ende verschlüsselt"), Gruppenbilder, Insights, Meldungen inkl. Brevo, Empfänger mit Drittland-Hinweis bei Cloudflare, Speicherdauer, Cookies, Rechte nach Art. 15–21 und Beschwerde bei der LfDI BW. Test `rechtliches.test.tsx:31`.
- [ ] BUG-5 (Low): Fünf inhaltliche Abweichungen zu Code bzw. `docs/privacy.md`.

#### AC-23: Kontaktseite ohne Formular
- [x] `mailto:`-Link mit Zweck. 0× `<form>` und 0× `<input>` (curl; `kontakt.tsx:17-24`). Test `rechtliches.test.tsx:52`.

## Edge Cases

#### EC-1: Seite funktioniert ohne JavaScript
- [x] Links und Texte funktionieren ohne JS (Server-HTML).
- [ ] BUG-3 (Medium): Die FAQ-Antworten stehen nicht im Server-HTML, nur im Script-Payload. Das Video lässt sich ohne JS nicht anhalten (BUG-2).

#### EC-2: Sehr breite Bildschirme
- [x] `mx-auto max-w-[1240px]` an jedem Abschnitt (`kopfzeile.tsx:25`, `hero.tsx:9`, `faq.tsx:11`, `site-footer.tsx:12` u. a.).
- [!] NICHT VERIFIZIERT: Rendering über 1920 px.

#### EC-3: Medien laden nicht
- [x] Fester Rahmen `aspectRatio: 16/9` (`hero-video.tsx:29`), das Layout bleibt stabil.
- [ ] BUG-6 (Low): Ohne Video erscheint nur eine schwarze Fläche, kein sichtbarer Ersatztext.

#### EC-4: Eingeloggte Mitglieder auf der Startseite
- [x] Die Kopfzeile wechselt serverseitig auf die eingeloggte Variante (`site-header.tsx:8-11`). Test `site-header.test.tsx`. Gefälschte Cookies (alg none, HS256) zeigen weiter die ausgeloggte Kopfzeile.
- [ ] BUG-7 (Low): Im Seiteninhalt stehen für Eingeloggte weiter drei Registrieren-Aufrufe.
- [!] NICHT VERIFIZIERT: eingeloggte Laufzeit (keine Testkonten).

#### EC-5: Lange Überschriften auf kleinen Bildschirmen
- [x] `.display { overflow-wrap: anywhere }` (`globals.css:131`).
- [!] NICHT VERIFIZIERT: kein Viewport.

#### Zusätzlich: Keine Cookies, kein Tracking, keine Fremd-Hosts
- [x] `/`, `/kontakt`, `/impressum`, `/datenschutz` und `/nutzungsbedingungen` setzen kein `Set-Cookie` (curl -D). HTML und CSS laden keine Fremd-Hosts, die Schriften kommen aus `/_next/static/media`. Externer Link nur zur Aufsichtsbehörde, mit `rel="noopener noreferrer"`.

## Sicherheits-Audit

- [x] Authentifizierung: Die verlinkten geschützten Bereiche liefern 307 zum Login, auch für Pfadvarianten (`src/proxy.ts:6-15`).
- [x] Autorisierung und Datenschicht für Besucher: alle Lese- und Schreibproben mit anon abgelehnt, darunter 16 schreibende RPCs, POST/PATCH auf `profiles` und Uploads in alle drei Buckets (403).
- [x] Reflexion und XSS: `<script>alert(1)</script>` als Query auf allen öffentlichen Seiten wird nicht gespiegelt. `dangerouslySetInnerHTML` kommt nicht vor. Alle `target="_blank"` haben `rel="noopener noreferrer"` (Sweep: 4 Treffer).
- [x] Zugangsdaten in der URL: Die PROJ-1-Seiten haben kein Formular. Die Zielseiten nutzen `method="post"`.
- [x] Keine Secrets im Client-Bundle: Nur Publishable Key und Turnstile-Site-Key sind enthalten. Die Git-Historie enthält nur Platzhalter aus `.env.local.example`.
- [!] Rate Limiting: NICHT VERIFIZIERT, nicht implementiert (optional für MVP). 30× `/kontakt` liefen ungedrosselt.
- [!] Brute Force und Enumeration: NICHT VERIFIZIERT, gehört zu PROJ-2.
- [!] Security-Header: NICHT VERIFIZIERT. Lokal fehlen alle, dazu kommt `X-Powered-By: Next.js`. Aufgabe von `/deploy`.

## Regression

- [x] Test-Suite (einmal vor dem Fan-out): 76 Dateien, 416 Tests bestanden, EXIT 0. Die danach neu angelegte QA-Datei `src/lib/supabase/profilfoto.test.ts` lief einzeln: 6/6 grün.
- [x] Keine Features mit Status „Deployed". Die gemeinsam genutzte Shell und die Zielseiten von PROJ-2 sind ausgeloggt geprüft und alle 200. Header, Footer und POST-Formulare sind vorhanden.

## Unit-Tests aus diesem QA-Lauf
- Keine neuen. Die Startseite ist reine Darstellung, die Abschnitte haben schon Komponententests (`src/features/startseite/*.test.tsx`, `rechtliches.test.tsx`, `page.test.tsx`).

## E2E-Tests
- Status: **nicht gelaufen** (`/e2e-tests` für kritische Abläufe)

## In diesem Lauf nicht verifiziert

- [!] Darstellung bei 360 / 768 / 1440 px und über 1920 px, Kachel-Verdacht bei 360 px (AC-8, EC-2, EC-5), „ohne Scrollen" (AC-1): kein Viewport.
- [!] Fokus und Tab-Reihenfolge (AC-9), Screenreader (AC-11), Klick im FAQ (AC-4): kein Browser.
- [!] Video: Schwarz-Weiß, Verhalten bei „Bewegung reduzieren", **Einwilligung der gezeigten Personen** (vor dem Livegang schriftlich festhalten).
- [!] Dunkelmodus des Systems (AC-19): nur Tokens und Kontraste berechnet.
- [!] Eingeloggte Ansicht (EC-4): Aufgabe fürs Team.
- [!] Echte Netzwerkverbindungen beim Seitenaufruf: nur statisch belegt.
- [!] Security-Header und `X-Powered-By`: `/deploy`.

## Gefundene Bugs

#### BUG-1: Spec-Drift bei AC-1 (Meta-Zeile) und AC-6 (FAQ-Link im Footer)
- **Severity:** Low (das Verhalten folgt protokollierten Entscheidungen, nur der AC-Text ist veraltet)
- **Status:** Deferred
- **Class:** AC-Text nach einer protokollierten Entscheidung nicht nachgezogen, ein Test sichert die Abweichung ab
- **Sweep:** none (zwei Treffer in dieser Spec: AC-1 und AC-6; dazu der veraltete Test `faq.test.tsx:22`)
- **Schritte:**
  1. `curl -s localhost:3000/ | grep -c 'DHBW Mannheim · '` → 0.
  2. `curl -s localhost:3000/ | grep -o 'href="/#faq"\|href="#faq"'` → 0 Treffer.
  3. Lösung: `/refine PROJ-1`, AC-1 und AC-6 an die Entscheidungen (2026-11-17, PROJ-3 AC-8) anpassen.

#### BUG-2: Hero-Video startet ohne Bedingung per Autoplay, Anhalten erst nach der Hydration
- **Severity:** Medium (Barrierefreiheit, WCAG 2.2.2 und 2.3.3, BFSG)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Medien-Zustand wird nur von JS-Ereignissen nach der Hydration gesteuert, während das HTML Autoplay ohne Bedingung startet
- **Sweep:** `grep -rn "autoPlay" src --include='*.tsx' | grep -v test` → 1 Treffer (`hero-video.tsx:34`)
- **Schritte:**
  1. `curl -s localhost:3000/ | grep -o '<video[^>]*>\|Video abspielen'` zeigt `autoPlay=""` und das Label „Video abspielen".
  2. Erwartet (AC-18): Bei „Bewegung reduzieren" startet das Video nicht von selbst und lässt sich immer anhalten.
  3. Tatsächlich: Der Browser startet das Video, und erst `useEffect` (`hero-video.tsx:14-19`) hält es an. Ohne JS lässt es sich nie anhalten.
  4. Startet die Wiedergabe vor der Hydration, verpasst React das `play`-Ereignis und das Label ist vertauscht. Das ist aus dem Code abgeleitet, im Browser nicht bestätigt.

#### BUG-3: FAQ-Antworten ohne JavaScript nicht lesbar
- **Severity:** Medium (EC-1 nicht erfüllt)
- **Status:** Deferred (Vorschlag der QA: Open; das Team entscheidet)
- **Class:** Zugeklappter Inhalt wird serverseitig nicht ausgeliefert
- **Sweep:** `grep -rln "AccordionContent" src --include='*.tsx' | grep -v "\.test\.\|components/ui/"` → 1 Treffer (`faq.tsx`)
- **Schritte:**
  1. `curl -s localhost:3000/ | sed 's/<script[^<]*<\/script>//g' | grep -c 'vollständig kostenlos'` → 0.
  2. Erwartet: Die Antworten sind ohne JS lesbar, z. B. mit `<details>` oder `forceMount`.
  3. Tatsächlich: Sie stehen nur im RSC-Payload.

#### BUG-4: Platzhalter außerhalb der zentralen Datei, Platzhalter-E-Mail nicht markiert
- **Severity:** Low
- **Status:** Deferred
- **Class:** Platzhalter nicht zentral bzw. nicht als Platzhalter gekennzeichnet
- **Sweep:** `grep -rn "<Platzhalter>\[" src` → 1 Treffer (`src/features/rechtliches/datenschutz.tsx:63`); `grep -rn "ANBIETER.email}" src/features/rechtliches/*.tsx | grep -v "<Platzhalter>" | wc -l` → 5
- **Schritte:**
  1. `datenschutz.tsx:63` enthält „[Frist, z. B. 6 Monate nach Bearbeitung]" direkt im Seitentext. Beim Austausch in `rechtliches.content.ts` wird er übersehen.
  2. `curl -s localhost:3000/kontakt | grep -o 'mailto:[^"]*'` liefert `kontakt@example.org` als echten Link ohne `<mark>`, obwohl der Hinweis sagt „Markierte Stellen sind Platzhalter".

#### BUG-5: Datenschutz-Beispieltext weicht von Verarbeitung und `docs/privacy.md` ab
- **Severity:** Low (Beispieltext, wird vor dem Livegang rechtlich geprüft)
- **Status:** Deferred
- **Class:** Datenschutztext weicht von der tatsächlichen Verarbeitung ab
- **Sweep:** none (inhaltlicher Abgleich)
- **Abweichungen:**
  1. Turnstile steht nur bei „Anmelden und Registrieren", wird aber auch bei Passwort vergessen und erneut senden genutzt.
  2. Supabase steht nur mit „Server in Frankfurt", `privacy.md:39` nennt es ein US-Unternehmen. Der Drittland-Hinweis fehlt.
  3. Gruppenbilder werden laut Text gelöscht, „wenn … die Gruppe gelöscht wird". Der bekannte Rest (Gruppe leert sich durch Kontolöschungen, das Bild bleibt) widerspricht dem.
  4. „Mit allen schließen wir Verträge zur Auftragsverarbeitung" ist als Tatsache formuliert, laut `privacy.md:39-42` ist noch kein AVV unterschrieben.
  5. „Anmeldezeitpunkte" (`privacy.md:22`) fehlen im Abschnitt „Dein Konto".

#### BUG-6: Ohne Video nur schwarze Fläche
- **Severity:** Low
- **Status:** Deferred
- **Class:** Medien-Fallback ohne sichtbaren Ersatztext
- **Sweep:** `grep -rn "<video" src --include='*.tsx'` → 1 Treffer
- **Schritte:**
  1. Das Video blockieren.
  2. Erwartet (EC-3): ein sichtbarer Ersatz.
  3. Tatsächlich laut `hero-video.tsx:29-43`: eine schwarze Fläche, die Beschreibung steht nur im `aria-label`.

#### BUG-7: Eingeloggte sehen auf der Startseite Registrieren-Aufrufe
- **Severity:** Low (der Proxy leitet sie aufs Dashboard, es sind keine toten Links)
- **Status:** Deferred
- **Class:** Aufrufe hängen nicht vom Login-Zustand ab
- **Sweep:** `grep -rn 'href="/registrieren"' src/features/startseite/*.tsx | grep -v test | wc -l` → 3
- **Schritte:** Eingeloggt `/` öffnen. „Profil anlegen", „Jetzt registrieren" und „Registrieren" sind weiter zu sehen (`hero.tsx:22`, `so-gehts.tsx:12`, `dabei-sein.tsx:14`).

#### BUG-8: Video mit 8,6 MB und `preload="auto"`
- **Severity:** Low (Ladezeit auf dem Handy)
- **Status:** Deferred
- **Class:** Medien-Vorladen ohne Rücksicht auf Gerät und Präferenz
- **Sweep:** `grep -rn 'preload="auto"' src` → 1 Treffer (`hero-video.tsx:38`)
- **Schritte:** Jeder Besuch lädt die ganze Datei, auch bei reduzierter Bewegung, wenn das Video angehalten bleibt.

#### BUG-9: FAQ-Trigger ohne roten Fokusring des Designs
- **Severity:** Low
- **Status:** Deferred
- **Class:** Interaktives Element ohne den einheitlichen Fokus-Stil
- **Sweep:** `grep -n "focus-visible" src/components/ui/accordion.tsx` → 0 Treffer
- **Schritte:** Mit Tab auf eine FAQ-Frage gehen. Es erscheint nur der Browser-Standard statt des 2-px-Rings aus design.md. Im Browser nicht bestätigt.

## Weitere Hinweise (kein Bug in PROJ-1)
- Die 404-Seite ist englisch und ohne Shell, siehe PROJ-3 BUG-1.
- `/nutzungsbedingungen` ist weiter eine leere Platzhalterseite, obwohl die Registrierung (PROJ-2) die Zustimmung dazu verlangt. Vor dem Livegang füllen.
- `design.md`, `docs/privacy.md:65` und der Kommentar in `so-gehts.tsx:5` sind veraltet (Meta-Zeile, Jobbörsen-Kachel, „Platzhalterseiten").
- `interessen_gueltig(text[])` lässt sich als anon ausführen. Das ist ein reiner Validator ohne Datenzugriff, also kein Leck.
- `/` ist dynamisch (ƒ), weil die Kopfzeile Cookies liest. Die Spec nennt „statisch erzeugbar".

## Zusammenfassung (Lauf 2026-11-17)
- **Acceptance Criteria:** 18 aktive AC (5 entfallen) und 5 EC.
  - Mit Medium-Bug: AC-18, EC-1 (bzw. AC-4).
  - Mit Low-Bug: AC-1, AC-6, AC-9, AC-21, AC-22, EC-3, EC-4.
  - Bestanden per HTTP bzw. Code: alle übrigen.
  - Nur im Browser prüfbar und NICHT VERIFIZIERT: AC-8, EC-2, EC-5.
- **Bugs:** 9 insgesamt (0 Critical, 0 High, 2 Medium, 7 Low). Open: 0, Deferred: 9. Für die Medium-Bugs schlägt die QA Open vor, die Entscheidung liegt beim Team.
- **Sicherheit:** 5 von 8 Prüfungen verifiziert, 3 NICHT VERIFIZIERT: Rate Limiting (optional), Brute Force (PROJ-2), Security-Header (`/deploy`).
- **Production Ready:** JA. Keine Critical- oder High-Bugs, die öffentlichen Seiten wurden zur Laufzeit per HTTP geprüft.
- **Empfehlung:** Deploy möglich. Vor dem Livegang:
  1. Echte Rechtstexte einsetzen.
  2. Die Einwilligung für das Hero-Video festhalten.
  3. Die Nutzungsbedingungen füllen.
  4. Die Seite einmal mobil bei 360 px ansehen.
  5. BUG-2 und BUG-3 mit `/build PROJ-1 deferred` beheben.

> „Production Ready: JA" heißt nur, dass keine Critical- oder High-Bugs gefunden wurden. Die NICHT VERIFIZIERT-Punkte bleiben offen.
