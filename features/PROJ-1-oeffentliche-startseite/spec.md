# PROJ-1: Öffentliche Startseite

## Dependencies
- Keine. Der Registrieren-Button und „Anmelden" führen zu PROJ-2 (bis dahin zu einer Platzhalterseite).
- Die zweite, eingeloggte Startseite mit Einblicken (z. B. Alumni-Stories) ist das Dashboard, PROJ-5.
- Gestaltung nach `docs/design-system.md` (Vorschlag D „Editorial × Fokus", Referenz: `docs/design-proposals/vorschlag-d-editorial.html`).

## User Stories
- Als Besucher möchte ich sofort verstehen, was das Alumni-Netzwerk bringt, damit ich entscheide, ob ich mitmache.
- Als aktueller Studi (MMK/MPG) möchte ich sehen, was mir das Netzwerk für Kontakte, Praktika und Berufseinstieg bringt.
- Als Alumni möchte ich schnell sehen, welchen Nutzen das Portal für Austausch, Kooperationen und Karriere hat.
- Als Besucher möchte ich sehen, wie der Einstieg funktioniert, damit ich weiß, was mich nach der Registrierung erwartet.
- Als Besucher möchte ich mich mit einem Klick registrieren oder anmelden können.
- Als Besucher möchte ich Antworten auf typische Fragen und einen Kontakt-Link finden.
- Als Mitglied möchte ich, dass Fremde auf der öffentlichen Startseite keine Einblicke ins Netzwerk bekommen, sondern nur erfahren, was es gibt und wie man beitritt.

## Out of Scope
- Einblicke ins Netzwerk auf der öffentlichen Startseite: keine Mitgliederzahlen, Namen, Nachrichten, Jobs oder Alumni-Stories – auch nicht als Demo. Das gehört auf die eingeloggte Startseite (Dashboard, PROJ-5)
- Mitgliedersuche und Karte auf der Startseite (gibt es erst im eingeloggten Bereich, PROJ-6)
- Ein E-Mail-Formular auf der Startseite – Registrierung passiert auf der eigenen Seite (PROJ-2)
- Registrierung und Login selbst (PROJ-2)
- Navigation für eingeloggte Mitglieder (PROJ-3)
- Dunkelmodus – die Seite ist immer hell
- Eigener Studiengang-Bereich oder Studiengang-Kacheln
- Mehrsprachigkeit (laut PRD nur Deutsch)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Besucher öffnet die Startseite, wenn die Seite lädt, dann sieht er ohne Scrollen die große Überschrift „digital.connect", die Zeile „DHBW Mannheim · Digitale Medien · MMK · MPG", einen kurzen Erklärtext, einen Button zur Registrierung und einen Link „Anmelden"
- [ ] **AC-2** — Angenommen ein Besucher scrollt, wenn er den Bereich „Was dich erwartet" erreicht, dann sieht er drei nummerierte Kacheln nur mit Titel: 01 Mitglieder, 02 Chats, 03 Insights – ohne Beschreibungstexte _(neu gefasst 2026-11-13: Jobbörse gestrichen)_
- ~~**AC-3**~~ — entfällt: kein eigener Studiengang-Bereich mehr (siehe Decision Log, 2026-11-11)
- [ ] **AC-4** — Angenommen ein Besucher scrollt zum FAQ, wenn er eine Frage anklickt, dann klappt die Antwort auf, und ein erneuter Klick klappt sie wieder zu
- [ ] **AC-5** — Angenommen ein Besucher ist auf einer beliebigen Stelle der Seite, wenn er auf das Logo oben links klickt, dann gelangt er zur Startseite
- [ ] **AC-6** — Angenommen ein Besucher ist am Seitenende, wenn er den Footer sieht, dann enthält dieser Links zu FAQ, Kontakt, Impressum und Datenschutz
- [ ] **AC-7** — Angenommen ein Besucher klickt einen Registrieren-Button oder „Anmelden", wenn der Klick erfolgt, dann gelangt er mit einem Klick zur jeweiligen Seite
- [ ] **AC-8** — Angenommen die Seite wird auf einem Smartphone (ab 360 px Breite) geöffnet, wenn sie angezeigt wird, dann gibt es keinen horizontalen Scroll und alle Inhalte sind lesbar und bedienbar
- [ ] **AC-9** — Angenommen ein Nutzer bedient die Seite nur mit der Tastatur, wenn er mit Tab navigiert, dann hat jedes interaktive Element einen sichtbaren Fokus, und die Reihenfolge folgt der visuellen Reihenfolge
- ~~**AC-10**~~ — entfällt: kein Dunkelmodus, ersetzt durch AC-19 (siehe Decision Log, 2026-11-11)
- [ ] **AC-11** — Angenommen die Seite wird von Screenreadern gelesen, wenn Überschriften, Bilder und Buttons ausgelesen werden, dann sind Überschriften hierarchisch, Bilder haben Alt-Texte und Buttons verständliche Beschriftungen
- [ ] **AC-12** — Angenommen die Startseite zeigt Beispielinhalte (Zahlen, Jobs, Zitate, Chat-Vorschau), wenn sie erfundene Daten enthält, dann sind diese sichtbar als „Demo" gekennzeichnet
- ~~**AC-13**~~ — entfällt: keine Studiengang-Kacheln auf der Startseite (siehe Decision Log, 2026-11-13)
- [ ] **AC-14** — Angenommen ein Besucher erreicht den Bereich „So geht's", wenn er ihn liest, dann sieht er drei nummerierte Schritte: E-Mail eingeben und Passwort erstellen, auf den Bestätigungslink in der Mail klicken, loslegen; ein großer Pfeil nach rechts führt zur Registrierung _(neu gefasst 2026-11-13)_
- ~~**AC-15**~~ — entfällt: keine Jobs auf der öffentlichen Startseite (siehe Decision Log, 2026-11-11)
- ~~**AC-16**~~ — entfällt: Alumni-Stories gehören auf die eingeloggte Startseite, PROJ-5 (siehe Decision Log, 2026-11-11)
- [ ] **AC-17** — Angenommen ein Besucher erreicht das Seitenende vor dem Footer, wenn er den Abschnitt „Dabei sein" sieht, dann gibt es dort nur eine rote Kachel mit der Überschrift und einem Button zur Registrierung _(neu gefasst 2026-11-13)_
- [ ] **AC-18** — Angenommen ein Besucher sieht den Hero, wenn die Seite lädt, dann läuft dort ein Schwarz-Weiß-Video ohne Ton in Schleife, mit Beschreibung für Screenreader und einem sichtbaren Knopf zum Anhalten; bei „Bewegung reduzieren“ startet es nicht von selbst; es gibt keine Karten mit Chats, Jobs oder anderen Einblicken darüber _(neu gefasst 2026-11-16)_
- [ ] **AC-19** — Angenommen die Systemeinstellung ist Dunkelmodus, wenn die Seite lädt, dann erscheint sie trotzdem im hellen Design, und jeder Text erreicht gegenüber seinem Hintergrund mindestens 4,5:1 Kontrast

- [ ] **AC-20** — Angenommen ein nicht angemeldeter Besucher öffnet die Startseite, wenn er sie vollständig liest, dann findet er keine Mitgliederzahlen, Namen von Mitgliedern, Nachrichten, Jobs oder Alumni-Stories – nur, was das Netzwerk bietet und wie man beitritt
- [ ] **AC-21** — Angenommen jemand öffnet Impressum, Datenschutz oder Kontakt (Footer), wenn die Seite lädt, dann sieht er vollständig gegliederte Beispielseiten mit Platzhaltern statt echter Angaben; oben steht deutlich „Beispieltext – vor dem Livegang durch echte Angaben ersetzen und rechtlich prüfen lassen"; alle Platzhalter (Name, Anschrift, E-Mail, Hosting) stehen an einer Stelle im Code und lassen sich dort austauschen _(neu 2026-11-17)_
- [ ] **AC-22** — Angenommen jemand liest die Beispiel-Datenschutzerklärung, wenn er sie durchgeht, dann findet er: Verantwortlicher, welche Daten wofür und auf welcher Rechtsgrundlage (Konto, Schutz vor Missbrauch, Profil, Chats inkl. Hinweis auf fehlende Ende-zu-Ende-Verschlüsselung, Gruppenbilder, Insights, Meldungen), Empfänger und Drittland-Hinweis, Speicherdauer, Cookies, Rechte und Beschwerde bei der Aufsichtsbehörde – aus `docs/privacy.md` abgeleitet _(neu 2026-11-17)_
- [ ] **AC-23** — Angenommen jemand öffnet „Kontakt", wenn er ein Anliegen hat, dann findet er eine E-Mail-Adresse als Link und kurz, wofür sie da ist (Fragen, Probleme mit dem Konto, Inhalte melden, Datenschutz-Anfragen); es gibt kein Kontaktformular _(neu 2026-11-17)_
## Edge Cases
- **EC-1** — Angenommen JavaScript ist deaktiviert, wenn die Seite geöffnet wird, dann bleiben alle Texte lesbar und die Links funktionieren (das FAQ darf offen dargestellt sein)
- **EC-2** — Angenommen die Seite wird auf sehr breiten Bildschirmen (über 1920 px) geöffnet, wenn sie angezeigt wird, dann bleibt der Inhalt auf eine lesbare Breite begrenzt und zentriert
- **EC-3** — Angenommen ein Bild lädt nicht, wenn die Seite angezeigt wird, dann bleibt das Layout stabil und der Alt-Text ist sichtbar
- **EC-4** — Angenommen ein eingeloggtes Mitglied öffnet die Startseite, wenn die Seite lädt, dann sieht es sie wie ein Besucher, ergänzt um einen Link zum Dashboard statt „Registrieren"/„Anmelden" (sobald PROJ-2 existiert)
- **EC-5** — Angenommen ein Besucher hat ein sehr schmales Display (360 px), wenn die großen Headlines angezeigt werden, dann brechen sie um, ohne dass Wörter abgeschnitten werden oder die Seite seitlich scrollt

## Technical Requirements
- Performance: schnelle Ladezeit, statisch erzeugbar
- Barrierefreiheit: BFSG/WCAG, semantisches HTML
- Browser: aktuelle Versionen von Chrome, Firefox, Safari, Edge
- Datenschutz: Die Seite verarbeitet keine personenbezogenen Daten und setzt keine Tracking-Cookies. Es ist keine Einwilligungsabfrage nötig. Schriften werden selbst gehostet (keine Verbindung zu Google beim Seitenaufruf).

## Open Questions
- [ ] Endgültiger Text für Impressum, Datenschutz und Kontakt-Adresse (rechtlich zu klären) – Beispielseiten mit Platzhaltern stehen seit 2026-11-17 (AC-21 bis AC-23), echte Angaben und rechtliche Prüfung vor dem Livegang
- [ ] Bildmaterial: Einverständnis der Personen im Hero-Video und Bildrechte schriftlich festhalten, bevor die Seite live geht. Das Video ersetzt den Foto-Platzhalter im Hero (2026-11-16); weitere Platzhalter bleiben bis zu echten Fotos
- [x] Ab wann werden die Demo-Zahlen und Demo-Jobs durch echte Inhalte ersetzt? → Gar nicht auf dieser Seite: Einblicke gibt es nur eingeloggt (PROJ-5) (2026-11-11)
- [x] „So geht's": Wie läuft die Registrierung? → E-Mail eingeben, Passwort erstellen, Bestätigungslink per Mail klicken, loslegen (2026-11-13). Weicht von PRD und PROJ-2 (Anmeldung ohne Passwort per Link) ab – PROJ-2 muss per `/refine PROJ-2` nachgezogen werden
- [x] Wie stellen wir sicher, dass nur Alumni und aktive Studis beitreten? → Keine Freischaltung nötig: Den Link zur Website bekommen nur Studis und Alumni. Registrierung per E-Mail, Passwort und Bestätigungslink (2026-11-13)
- [x] Logo: noch keines vorhanden – bis dahin ein neutraler Platzhalter „Logo" → ersetzt durch den Schriftzug „digital.connect" in Oswald, schwarz, Punkt in DHBW-Rot (2026-11-16)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Statische Inhalte, keine Live-Daten | Seite bleibt schnell, braucht weder Login noch Datenbank | 2026-11-04 |
| Aufbau: Hero, Nutzen, Studiengänge, FAQ, Footer | Beantwortet auf einen Blick, was das Netzwerk bringt (Usability-Heuristiken 1, 8, 10) | 2026-11-04 |
| Zwei Hauptbuttons „Registrieren" und „Anmelden" | Wichtige Aktionen in maximal 2 Klicks (Heuristik 7) | 2026-11-04 |
| Öffentlicher Header und Footer gehören zu diesem Feature, PROJ-3 übernimmt sie später | Erste sichtbare Seite ohne Abhängigkeit zur App-Shell | 2026-11-04 |
| Corporate Design Vorschlag D „Editorial × Fokus" ersetzt das bisherige Design (Look und Aufbau) | Vom Team aus vier Vorschlägen gewählt: Referenzen (Editorial-Headlines, Kacheln) kombiniert mit Vorschlag B, nur DHBW-Rot als Buntfarbe | 2026-11-11 |
| Neuer Aufbau: Hero mit Bild, Zahlen-Kacheln, „Was dich erwartet", „So geht's", Jobs, Alumni-Stories, FAQ, „Dabei sein", Footer – ersetzt „Hero, Nutzen, Studiengänge, FAQ, Footer" | Folgt der Beispielseite von Vorschlag D; zeigt konkreter, was drinnen passiert | 2026-11-11 |
| Studiengang-Bereich entfällt (AC-3 gestrichen) | Vom Team so entschieden; MMK und MPG tauchen in Text, Tags und Zitat auf | 2026-11-11 |
| FAQ bleibt als ausklappbarer Bereich (AC-4) | Usability-Heuristik 10 | 2026-11-11 |
| Keine Mitgliedersuche auf der Startseite | Ohne echte Daten wäre ein Suchfeld irreführend; die Suche kommt mit PROJ-6 | 2026-11-11 |
| Kein Dunkelmodus (AC-10 gestrichen, AC-19 neu) | Briefing verlangt weißen Hintergrund; ein Design statt zwei | 2026-11-11 |
| Demo-Inhalte (Zahlen, Jobs, Zitat, Chat-Vorschau) erlaubt, immer als „Demo" gekennzeichnet | Seite wirkt lebendig, PRD erlaubt Demo-Daten mit Kennzeichnung (ersetzt „Kein Demo-Inhalt" aus design.md) | 2026-11-11 |
| Kein E-Mail-Formular auf der Startseite, „Dabei sein" verlinkt zur Registrierung | Anmeldung und Datenverarbeitung bleiben vollständig in PROJ-2 | 2026-11-11 |
| Header bleibt wie in `docs/app-shell.md` (Logo, Anmelden, Registrieren), keine zusätzlichen Menülinks | Header gehört strukturell zu PROJ-3; Änderungen am Rahmen laufen über `/refine PROJ-3` | 2026-11-11 |
| Öffentliche Startseite zeigt keine Einblicke ins Netzwerk (AC-20 neu); Zahlen-, Jobs- und Story-Bereich entfallen bzw. werden ersetzt (AC-15, AC-16 gestrichen) | Nur Alumni und aktive Studis sollen Inhalte sehen; Fremde erfahren nur, was es gibt | 2026-11-11 |
| Zwei Startseiten: öffentlich (PROJ-1) und eingeloggt mit Einblicken wie Alumni-Stories (Dashboard, PROJ-5) | Vom Team gewünscht; das Dashboard ist laut INDEX bereits die Übersicht nach dem Login | 2026-11-11 |
| Name der Plattform in der Überschrift: „digital.connect"; Meta-Zeile „Digitale Medien" statt „Medien & Kommunikation" | Vom Team so festgelegt; der Studiengang heißt Digitale Medien, MMK und MPG sind seine Schwerpunkte | 2026-11-11 |
| Kacheln unter dem Hero zeigen echte Eckdaten des Studiengangs (B.A., 6 Semester, 210 ECTS, dual, MMK/MPG) mit Quelle DHBW Mannheim | Kein Demo-Inhalt mehr nötig; Infos sind öffentlich und erklären, für wen das Netzwerk ist | 2026-11-11 |
| Button „Umschauen" und schwebende Chat-/Job-Karten im Hero entfallen | Kein Einblick ins Netzwerk; Foto bleibt | 2026-11-11 |
| Hero zeigt das Video „digital.connect" statt des S/W-Foto-Platzhalters, an derselben Stelle (AC-18 neu gefasst) | Vom Team geliefert; ohne Tonspur, 1280×720, 30 statt 60 Bilder pro Sekunde, 1 Mbit/s, rund 9 MB: das ist die volle Schärfe für die größte Anzeige im Hero (rund 600 px breit, doppelt auf Retina-Bildschirmen), mehr wäre nicht sichtbar. Startet direkt beim Laden | 2026-11-16 |
| Meta-Zeile „DHBW Mannheim · Digitale Medien · MMK · MPG“ über der Überschrift entfällt, samt Trennlinie | Vom Team so entschieden; der Hero beginnt direkt mit „digital.connect“ | 2026-11-17 |
| Logo vorerst neutraler Platzhalter statt Bildmarke im DHBW-Stil | Es gibt noch kein Logo | 2026-11-11 |
| Studiengang-Kacheln entfernt (AC-13 gestrichen) | Vom Team so entschieden; die Seite bleibt knapp | 2026-11-13 |
| „Was dich erwartet" nur mit Titeln, ohne Beschreibungen und ohne Fußzeile (AC-2 neu gefasst) | Weniger Text, klarere Kacheln (Usability-Heuristik 8) | 2026-11-13 |
| „Dabei sein" ohne Zusatztexte, nur Überschrift, Registrieren und FAQ-Link (AC-17 neu gefasst) | Weniger Text | 2026-11-13 |
| Anmeldeweg auf der Startseite: E-Mail + Passwort, dann Bestätigungslink per Mail (AC-14 neu gefasst, FAQ angepasst) | Vom Team so festgelegt; ersetzt „ohne Passwort, nur Link" – PRD und PROJ-2 sind noch nachzuziehen | 2026-11-13 |
| FAQ „Was kostet das Netzwerk?" heißt jetzt „Ist die Plattform kostenlos?" – „Ja, sie ist vollständig kostenlos." | Vom Team so formuliert | 2026-11-13 |
| FAQ-Kachel unter „Dabei sein" entfernt, nur die rote Kachel bleibt (AC-17 neu gefasst) | Vom Team so entschieden; das FAQ steht direkt darüber und im Footer | 2026-11-13 |
| Kachel „Jobbörse" entfällt, „Was dich erwartet" hat drei Kacheln (AC-2 neu gefasst) | Die Jobbörse ist aus dem ganzen Produkt gestrichen (PROJ-8) | 2026-11-13 |
| Schriftzug „digital.connect" (Oswald, schwarz, roter Punkt) statt Logo-Platzhalter, gilt für den ganzen Header (PROJ-3) | Vom Team gewünscht | 2026-11-16 |
| Impressum, Datenschutz und Kontakt als gekennzeichnete Beispielseiten; echte Angaben werden vor dem Livegang an einer Stelle ausgetauscht; Kontakt nur per E-Mail-Link, kein Formular (AC-21 bis AC-23) | Vom Team gewünscht; ein Formular würde zusätzliche Daten und Mailversand brauchen | 2026-11-17 |
