# PROJ-3: App-Shell & Navigation

## Dependencies
- Requires: PROJ-2 (Benutzerkonto & Login) — für den Anmeldestatus
- Übernimmt Header und Footer aus PROJ-1

## User Stories
- Als Mitglied möchte ich in einer Navigation sehen, wo ich bin und wohin ich kann, damit ich mich nicht verlaufe.
- ~~Als Mitglied am Smartphone möchte ich die Navigation in einem Menü öffnen können.~~ _(ersetzt 2026-12-07: mobil ist die Reiterleiste des Dashboard-Bereichs die Navigation, AC-15)_
- Als Mitglied möchte ich von jeder Seite mit einem Klick zur Startseite bzw. zum Dashboard zurück.
- Als Besucher möchte ich Anmelden und Registrieren immer im Kopf sehen.
- Als Mitglied möchte ich im Dashboard-Bereich links eine feste Leiste mit Übersicht, Mitgliedern, Chats, Gruppenchats und Beiträgen haben, damit ich zwischen diesen Unterseiten wechseln kann, ohne den Bereich zu verlassen. _(neu gefasst 2026-12-07)_
- Als Mitglied möchte ich genau eine Navigation sehen statt zwei, damit ich nicht überlegen muss, welche ich nehme.

## Out of Scope
- Inhalte der einzelnen Bereiche (PROJ-4 bis PROJ-9)
- Benachrichtigungen im Header
- Rollenabhängige Navigation
- Eigene Kopfzeile im Dashboard-Bereich mit übergreifender Suche und Benachrichtigungs-Glocke (aus dem Wireframe; kommt erst, wenn Suche und Benachrichtigungen als eigenes Feature wirklich funktionieren, 2026-11-13)
- Profil und Einstellungen in der Seitenleiste (Profil erreicht man über den Profilkreis oben; „Einstellungen" gibt es nicht, 2026-11-13)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Besucher ist ausgeloggt, wenn eine Seite angezeigt wird, dann zeigt der Header Logo, „Anmelden" und „Registrieren"
- [ ] **AC-2** — Angenommen ein Mitglied ist eingeloggt, wenn eine Seite angezeigt wird, dann zeigt der Header nur das Logo und rechts einen Profilkreis, der ohne Zwischenmenü direkt zu „Mein Profil" führt; eine Hauptnavigation gibt es im Header nicht mehr _(neu gefasst 2026-12-07)_
- [ ] **AC-3** — Angenommen ein Mitglied ist auf einer Seite, wenn die Navigation angezeigt wird, dann ist der aktuelle Bereich sichtbar markiert und per Screenreader als aktuelle Seite gekennzeichnet
- [ ] **AC-4** — Angenommen ein Nutzer klickt auf das Logo, wenn er ausgeloggt ist, dann kommt er zur Startseite, wenn er eingeloggt ist, zum Dashboard
- [ ] **AC-5** — ~~Angenommen die Bildschirmbreite ist unter `md`, wenn die Seite angezeigt wird, dann ist die Navigation hinter einem beschrifteten „Menü"-Button, der eine Schublade öffnet und per Tastatur schließbar ist~~ _(ersetzt 2026-12-07 durch AC-18: ohne Hauptnavigation im Header entfällt die Menü-Schublade)_
- [ ] **AC-6** — Angenommen ein Besucher ist ausgeloggt, wenn er eine geschützte Seite aufruft, dann wird er zum Login geleitet
- [ ] **AC-7** — Angenommen ein Mitglied ist auf „Mein Profil", wenn es „Abmelden" klickt, dann kommt es zur Startseite und sieht eine Bestätigung _(neu gefasst 2026-11-13)_
- [ ] **AC-8** — Angenommen eine beliebige Seite wird angezeigt, wenn der Nutzer nach unten schaut, dann enthält der Footer Kontakt, Impressum und Datenschutz und das Copyright „© digital.connect“ _(neu gefasst 2026-11-16: FAQ steht nur auf der Startseite)_
- [ ] **AC-9** — Angenommen ein Feature lädt Daten, wenn es lädt, leer ist oder fehlschlägt, dann nutzt es das gemeinsame Seitenmuster (Skeleton, Leer-Hinweis, Fehlermeldung mit „Erneut versuchen")
- [ ] **AC-10** — Angenommen ein Nutzer bedient nur die Tastatur, wenn er die Seite lädt, dann gibt es einen „Zum Inhalt springen"-Link und alle Navigationselemente haben sichtbaren Fokus
- [ ] **AC-11** — Angenommen ein Mitglied ist im Dashboard-Bereich, wenn eine seiner Seiten angezeigt wird, dann steht links eine beschriftete Seitenleiste mit genau diesen Einträgen in dieser Reihenfolge: Übersicht, Mitglieder, Chats, Gruppenchats, Beiträge; sie ist die einzige Navigation zwischen den Bereichen _(neu gefasst 2026-12-07)_
- [ ] **AC-12** — Angenommen ein Mitglied klickt in der Seitenleiste auf eine Unterseite, wenn sie sich öffnet, dann bleibt die Seitenleiste stehen und nur der Inhaltsbereich rechts daneben wechselt
- [ ] **AC-13** — Angenommen ein Mitglied ist auf einer Unterseite des Dashboard-Bereichs, wenn die Navigation angezeigt wird, dann ist diese Unterseite in der Seitenleiste markiert (auch für Screenreader); auf Unterseiten einer Unterseite (z. B. ein einzelner Chat oder Beitrag) bleibt ihr Eintrag markiert _(neu gefasst 2026-12-07)_
- [ ] **AC-14** — Angenommen ein Mitglied klickt in der Seitenleiste auf „Übersicht" oder oben auf das Logo, wenn der Bereich sich öffnet, dann sieht es die Übersicht _(neu gefasst 2026-12-07)_
- [ ] **AC-15** — Angenommen die Bildschirmbreite ist unter `md`, wenn eine Seite des Dashboard-Bereichs angezeigt wird, dann wird die Seitenleiste zu einer beschrifteten, waagerecht wischbaren Reiterleiste über dem Inhalt, per Tastatur bedienbar
- [ ] **AC-16** — Angenommen ein Mitglied ist bei den Beiträgen (Liste, einzelner Beitrag, Schreiben, Bearbeiten), wenn die Seite angezeigt wird, dann liegt sie im Dashboard-Bereich mit Seitenleiste und „Beiträge" ist markiert
- [ ] **AC-17** — Angenommen ein Mitglied ist auf „Mein Profil", wenn der Header angezeigt wird, dann ist der Profilkreis sichtbar als aktuelle Seite markiert (auch für Screenreader), weil dort keine Seitenleiste steht
- [ ] **AC-18** — Angenommen die Bildschirmbreite ist unter `md` und ein Mitglied ist eingeloggt, wenn eine Seite angezeigt wird, dann zeigt der Header Logo und Profilkreis ohne „Menü"-Button; im Dashboard-Bereich ist die Reiterleiste aus AC-15 die Navigation

## Edge Cases
- **EC-1** — Angenommen der Anmeldestatus ist beim Laden noch unklar, wenn der Header gerendert wird, dann springt er nicht zwischen ausgeloggt und eingeloggt, sondern zeigt kurz einen neutralen Platzhalter
- **EC-2** — Angenommen der Profilname ist sehr lang, wenn er im Header steht, dann wird er gekürzt, ohne das Layout zu brechen
- **EC-3** — Angenommen die Sitzung läuft in einem zweiten Tab ab, wenn der Nutzer dort navigiert, dann wird er zum Login geleitet
- **EC-4** — Angenommen ein Mitglied ist außerhalb des Dashboard-Bereichs (Mein Profil, Kontakt, Impressum, Datenschutz, Nutzungsbedingungen), wenn die Seite angezeigt wird, dann gibt es dort keine Seitenleiste; zurück geht es mit einem Klick über das Logo _(neu gefasst 2026-12-07)_
- **EC-5** — Angenommen ein Mitglied ruft eine alte Adresse einer Unterseite auf (z. B. aus einem Lesezeichen), wenn die Seite lädt, dann landet es auf derselben Unterseite im Dashboard-Bereich statt auf einer Fehlerseite; das gilt auch für `/insights/…` und `/wissen/…`, die zur gleichen Seite unter `/dashboard/beitraege/…` führen _(erweitert 2026-12-07)_

## Open Questions
- [x] Reihenfolge und Beschriftung der Navigationspunkte final bestätigen → Dashboard · Mein Profil · Insights; Jobbörse nicht in der Navigation, erreichbar über das Dashboard (2026-11-13)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Obere Navigation statt Seitenleiste | Wenige Hauptbereiche, mobil einfacher | 2026-11-04 |
| Networking (Verzeichnis, Chats) erreichbar über das Dashboard | Sie sind Unterseiten des Dashboards (Vorgabe) | 2026-11-04 |
| Hauptnavigation: Dashboard · Mein Profil · Insights, ohne Jobbörse (AC-2 neu gefasst) | Vom Team so entschieden; Jobbörse, Mitglieder und Chats erreicht man über das Dashboard | 2026-11-13 |
| Profilmenü enthält „Mein Konto" (Daten, Löschen) und „Abmelden" | Konto-Seite aus PROJ-2 braucht einen festen Platz in der Shell | 2026-11-13 |
| ~~Hauptnavigation Dashboard · Mein Profil · Insights, Profilmenü mit „Mein Konto" und „Abmelden"~~ – ersetzt am 2026-11-13 | – | 2026-11-13 |
| Hauptnavigation nur Dashboard · Insights; „Mein Profil" ist der Profilkreis rechts, ein Klick führt direkt dorthin, ohne Menü (AC-2 neu gefasst) | Vom Team gewünscht: intuitiver, ein Ziel statt einer Auswahl; übliches Muster (Avatar oben rechts = eigenes Profil) | 2026-11-13 |
| Abmelden, Daten herunterladen und Konto löschen sitzen auf „Mein Profil"; die bisherige Konto-Seite wird zu „Mein Profil" (AC-7 neu gefasst) | Ein Ort für alles rund ums eigene Konto | 2026-11-13 |
| Startseite nach dem Login und Logo-Ziel: Dashboard (vom Team bestätigt) | UX-Empfehlung: Dashboard ist der Knotenpunkt (Mitglieder, Chats, Jobbörse nur dort), persönlich, gewohntes Muster; Login-Ziel wechselt mit PROJ-5 | 2026-11-13 |
| Dashboard-Bereich bekommt eine eigene linke Seitenleiste (Übersicht, Chats, Gruppenchats, Mitgliederverzeichnis); die obere Hauptnavigation bleibt (AC-11 bis AC-15) | Vom Team nach Wireframe gewünscht: Networking hat vier Unterseiten, zwischen denen man oft wechselt | 2026-11-13 |
| Keine Profil- oder Einstellungs-Einträge in der Seitenleiste | Profil ist schon der Profilkreis oben; Konto-Funktionen bleiben auf „Mein Profil" | 2026-11-13 |
| Kopfzeile mit Suche und Glocke vorerst weglassen | Vom Team entschieden: erst, wenn beides wirklich funktioniert, keine Attrappen | 2026-11-13 |
| Mobil wird die Seitenleiste zur waagerechten Reiterleiste über dem Inhalt (AC-15) | Eine zweite Schublade neben dem „Menü" wäre verwirrend; Reiter sind auf einen Blick sichtbar | 2026-11-13 |
| Logo ist der Schriftzug „digital.connect" in Oswald, schwarz, Punkt in DHBW-Rot | Vom Team gewünscht; ersetzt den Platzhalter | 2026-11-16 |
| Footer ohne FAQ, Copyright „© 2026 digital.connect“ (AC-8); Hauptnavigation „Dashboard · Insights“ | Vom Team gewünscht | 2026-11-16 |
| Hauptnavigation im Header entfällt; die Seitenleiste des Dashboard-Bereichs ist die einzige Navigation (AC-2, AC-11, AC-13, AC-14 neu gefasst) | User-Testing: zwei Navigationen mit doppeltem „Dashboard" haben verwirrt; eine Navigation hält die Informationsarchitektur schlank | 2026-12-07 |
| Beiträge (vorher Insights) ziehen in den Dashboard-Bereich, Seitenleiste: Übersicht · Mitglieder · Chats · Gruppenchats · Beiträge (AC-11, AC-16) | User-Testing: alle Hauptbereiche an einem Ort; „Mitglieder" statt „Mitgliederverzeichnis" (Heuristik 2: klare Bezeichnungen) | 2026-12-07 |
| Chats und Gruppenchats bleiben zwei Einträge | Vom Team entschieden; PROJ-7 bleibt unverändert | 2026-12-07 |
| Mobil keine Menü-Schublade mehr, nur Logo und Profilkreis (AC-5 ersetzt, AC-18) | Ohne Hauptnavigation hätte die Schublade nur noch „Mein Profil" enthalten, das der Profilkreis schon ist | 2026-12-07 |
| Profilkreis auf „Mein Profil" als aktuelle Seite markiert (AC-17) | Heuristik 1: Man sieht auch dort, wo man ist | 2026-12-07 |
