# PROJ-6: Mitgliederverzeichnis mit Karte

## Dependencies
- Requires: PROJ-4 (Mein Profil) — Profile, Sichtbarkeit, Stadt mit Vorschlägen (PROJ-4 AC-20)
- Requires: PROJ-3 (Dashboard-Bereich) — Seite `/dashboard/mitglieder` in der Seitenleiste
- Kontaktieren führt zu PROJ-7 (Einzelchat öffnen)

## User Stories
- Als Mitglied möchte ich andere Mitglieder suchen und filtern (Studiengang, Jahrgang, Beruf, Ort), damit ich passende Kontakte finde.
- Als Mitglied möchte ich auf einer Deutschlandkarte sehen, in welchen Städten wie viele Mitglieder sind, und per Klick sehen, wer dort ist.
- Als Mitglied möchte ich ein Profil ansehen und direkt eine Nachricht schreiben.

## Out of Scope
- Chat selbst (PROJ-7)
- Genaue Standorte, nur grobe Stadtebene
- Kontaktanfragen/Freundschaften
- Eine echte, zoombare Karte (Google Maps, OpenStreetMap o. Ä.), Profilfotos als Markierungen, Länder außer Deutschland auf der Karte (vom Team entschieden, 2026-11-16)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied öffnet das Mitgliederverzeichnis, wenn Profile existieren, dann sieht es links eine scrollbare Liste mit je Profilbild (sonst Initialen), Vor- und Nachname, Studiengang, Jahrgang und Stadt (wenn freigegeben) _(neu gefasst 2026-11-16 nach Wireframe)_
- [ ] **AC-2** — Angenommen ein Mitglied tippt in die Suche, wenn es einen Namen oder Begriff eingibt, dann filtert die Liste passend
- [ ] **AC-3** — Angenommen ein Mitglied wählt Filter (Studiengang: Alle/MMK/MPG, Stadt, Jahrgang), wenn es sie setzt, dann zeigen Liste und Karte sofort nur Treffer; „Filter zurücksetzen" stellt alles wieder her _(neu gefasst 2026-11-16)_
- [ ] **AC-4** — Angenommen es gibt keine Treffer, wenn gesucht oder gefiltert wird, dann erscheint ein Leer-Hinweis mit „Filter zurücksetzen"
- [ ] **AC-5** — Angenommen ein Mitglied sieht die Karte, wenn Mitglieder ihre Stadt freigegeben haben, dann zeigt eine eigene, feste Deutschlandkarte (ohne Zoomen, ohne fremden Kartendienst) je Ballungsraum einen Kreis mit der Zahl der Mitglieder dort und dem Namen der größten Stadt; Städte im Umkreis von 25 km zählen zum selben Ballungsraum (z. B. Heidelberg zu Mannheim); nie einzelne Personen oder genaue Orte _(neu gefasst 2026-11-16)_
- [ ] **AC-6** — Angenommen ein Mitglied klickt auf einen Eintrag der Liste, wenn das Profil geöffnet wird, dann sieht es nur die freigegebenen Felder _(neu gefasst 2026-11-16: Klick auf einen Kreis siehe AC-13)_
- [ ] **AC-7** — Angenommen ein Mitglied sieht ein fremdes Profil, wenn es „Nachricht schreiben" klickt, dann öffnet sich der Chat mit dieser Person (PROJ-7)
- [ ] **AC-8** — Angenommen ein Mitglied hat Standort oder Felder auf „nicht öffentlich" gestellt, wenn andere das Verzeichnis nutzen, dann tauchen diese Daten nirgends auf, auch nicht in Karte oder Suche
- [ ] **AC-9** — Angenommen die Liste ist lang, wenn das Mitglied scrollt oder blättert, dann werden Profile seitenweise geladen (z. B. 20 pro Seite)
- [ ] **AC-10** — Angenommen ein Besucher ist nicht eingeloggt, wenn er das Verzeichnis aufruft, dann wird er zum Login geleitet
- [ ] **AC-11** — ~~Angenommen die Karte nutzt einen externen Kartendienst, wenn sie geladen wird, dann geschieht dies erst nach einer Zustimmung des Mitglieds~~ _(gestrichen 2026-11-16: die Karte kommt ohne fremden Dienst aus, es wird nichts an Dritte geladen)_
- [ ] **AC-12** — Angenommen ein Mitglied hat keine Stadt, sie nicht freigegeben oder eine Stadt, die das System nicht kennt, wenn das Verzeichnis angezeigt wird, dann steht es weiter in der Liste, aber auf der Karte zählt es nicht mit
- [ ] **AC-13** — Angenommen ein Mitglied klickt auf einen Kreis der Karte, wenn er ausgewählt ist, dann zeigt die Liste nur die Mitglieder dieses Ballungsraums (mit sichtbarem, entfernbarem Filter „Karte: Mannheim und Umgebung"); ein zweiter Klick oder „×" hebt das wieder auf
- [ ] **AC-14** — Angenommen ein Mitglied nutzt nur die Tastatur oder einen Screenreader, wenn es die Karte bedient, dann sind die Kreise als Knöpfe erreichbar und beschriftet („Mannheim, 12 Mitglieder")
- [ ] **AC-15** — Angenommen Mitglieder fehlen auf der Karte (AC-12), wenn die Karte angezeigt wird, dann steht darunter eine knappe Zeile mit den Gründen getrennt gezählt, z. B. „Nicht auf der Karte: 1 mit kleinerem Ort, 2 ohne Wohnort.“; das Wort „freigeben“ kommt nicht vor _(neu gefasst 2026-12-07)_

## Edge Cases
- **EC-1** — Angenommen noch niemand aus der Auswahl ist auf der Karte, wenn die Karte geöffnet wird, dann steht statt einer leeren Karte genau eine Meldung mit dem Grund – „Kleine Orte kennt die Karte noch nicht.“ (alle mit unbekanntem Ort), „Niemand aus deiner Auswahl zeigt seinen Wohnort.“ (alle ohne Wohnort) oder „Niemand aus deiner Auswahl ist auf der Karte.“ (gemischt oder leer); die Zeile aus AC-15 entfällt dann _(neu gefasst 2026-12-07)_
- **EC-2** — Angenommen viele Mitglieder wohnen in derselben Stadt, wenn die Karte zeigt, dann steht dort ein Kreis mit der Zahl; der Kreis wächst mit der Zahl, ohne andere Städte ganz zu verdecken _(neu gefasst 2026-11-16)_
- **EC-3** — Angenommen ein Mitglied schreibt sich selbst, wenn es sein eigenes Profil sieht, dann gibt es keinen „Nachricht schreiben"-Button
- **EC-4** — Angenommen die Karte oder Suche lädt nicht, wenn ein Fehler auftritt, dann bleibt die Liste nutzbar und es erscheint eine Meldung

## Technical Requirements
- Datenschutz: Sichtbarkeit wird serverseitig und per Row Level Security erzwungen
- Barrierefreiheit: Karte hat eine gleichwertige Listenansicht

## Open Questions
- [x] Welcher Kartendienst (EU-konform, kostenlos) kommt zum Einsatz? Entscheidung in `/architecture` → keiner: eigene, feste Deutschlandkarte mit Kreisen pro Stadt (2026-11-16)
- [x] Sollen sich Mitglieder per Profileinstellung ganz aus dem Verzeichnis ausblenden können? → Nein. Mitglieder entscheiden beim Profil, ob ihre Stadt sichtbar ist; der Schalter sagt dazu, dass man dann auch auf der Karte erscheint. Ausgeschaltet stehen sie nur in der Liste, ohne Stadt (PROJ-4 AC-21, 2026-11-16)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Standort nur auf Stadtebene | Datensparsamkeit (PRD) | 2026-11-04 |
| Karte gleichwertig mit Liste | Barrierefreiheit und Fallback bei Kartenausfall | 2026-11-04 |
| Eigene, feste Deutschlandkarte mit Zahlen pro Stadt statt echter Karte (AC-5, AC-11 gestrichen, AC-13) | Vom Team gewünscht: man soll Ballungsräume sehen, nicht hineinzoomen; kein fremder Dienst, keine Zustimmung, kein AVV | 2026-11-16 |
| Keine Profilfotos auf der Karte; Klick auf einen Kreis zeigt die Personen dieser Stadt in der Liste (AC-13) | Vom Team gewünscht | 2026-11-16 |
| Nur Deutschland auf der Karte | Vom Team gewählt; übersichtlicher | 2026-11-16 |
| Liste und Karte nebeneinander statt Umschalter (AC-1, AC-3) | Wireframe | 2026-11-16 |
| Kein komplettes Ausblenden aus dem Verzeichnis; der Standort-Schalter im Profil entscheidet über die Karte | Vom Team entschieden | 2026-11-16 |
| Städte im Umkreis von 25 km zu einem Ballungsraum zusammengefasst (AC-5, AC-13) | Nahe Städte (Mannheim/Heidelberg) überdeckten sich sonst auf der Karte; das Team wollte Ballungsräume sehen | 2026-11-16 |
| Der Filter „Jahrgang" meint das Jahr des Studienbeginns (PROJ-4 AC-22) | Umstellung im Profil, 2026-11-17 | 2026-11-17 |
| Hinweis unter der Karte nennt auch unbekannte kleine Orte (AC-15) | Feedback: Dörfer fehlten ohne Erklärung | 2026-12-07 |
| Kartentexte ohne „freigeben“, Gründe getrennt gezählt (AC-15 neu gefasst, EC-1) | Feedback: Orte werden nicht „freigegeben“; bei einem kleinen Ort war der Text schlicht falsch | 2026-12-07 |
| Leere Karte: eine Meldung mit Grund statt zwei Sätzen (EC-1) | Feedback: „niemand auf der Karte“ plus „1 mit kleinerem Ort“ wirkte widersprüchlich | 2026-12-07 |
| Leere Karte bei unbekannten Orten: „Kleine Orte kennt die Karte noch nicht.“ (EC-1) | Einheitlich mit dem Profil (PROJ-4 AC-33, AC-36) | 2026-12-07 |
