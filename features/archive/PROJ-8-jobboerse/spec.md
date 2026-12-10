# PROJ-8: Jobbörse

## Dependencies
- Requires: PROJ-2 (Benutzerkonto & Login), PROJ-4 (Profil für den Absender)

## User Stories
- Als Studi möchte ich Praktika, Jobs und Projekte finden, damit ich in den Beruf starte.
- Als Alumni möchte ich Stellen und Projekte einstellen, damit ich Nachwuchs und Kooperationen finde.
- Als Mitglied möchte ich nach Art, Studiengang und Ort filtern.
- Als Mitglied möchte ich die Person hinter einer Anzeige direkt kontaktieren.

## Out of Scope
- Bewerbungsverwaltung, Lebenslauf-Upload
- Bezahlte Anzeigen
- Externe Firmen ohne Mitgliedskonto

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied öffnet die Jobbörse, wenn Anzeigen existieren, dann sieht es eine Liste mit Titel, Firma, Art (Job, Praktikum, Projekt), Ort und Datum
- [ ] **AC-2** — Angenommen ein Mitglied sucht oder filtert (Art, Studiengang, Ort), wenn es Kriterien setzt, dann zeigt die Liste nur Treffer, mit Leer-Hinweis und „Filter zurücksetzen" bei keinem Treffer
- [ ] **AC-3** — Angenommen ein Mitglied klickt eine Anzeige, wenn sie sich öffnet, dann sieht es Beschreibung, Anforderungen, Ersteller und Kontaktmöglichkeit
- [ ] **AC-4** — Angenommen ein Mitglied klickt „Kontakt aufnehmen", wenn der Klick erfolgt, dann öffnet sich der Chat mit dem Ersteller (PROJ-7)
- [ ] **AC-5** — Angenommen ein Mitglied will eine Anzeige erstellen, wenn es das Formular mit Titel, Art, Beschreibung und Ort ausfüllt, dann erscheint sie nach dem Speichern in der Liste mit Bestätigung
- [ ] **AC-6** — Angenommen Pflichtfelder fehlen, wenn das Mitglied speichert, dann erscheint direkt am Feld eine Meldung und nichts wird gespeichert
- [ ] **AC-7** — Angenommen ein Mitglied ist Ersteller, wenn es die Anzeige bearbeitet oder löscht (Löschen nach Rückfrage), dann wird die Änderung gespeichert
- [ ] **AC-8** — Angenommen ein Mitglied ist nicht Ersteller, wenn es eine fremde Anzeige ändern will (auch direkt über die Schnittstelle), dann wird dies serverseitig abgelehnt
- [ ] **AC-9** — Angenommen ein Besucher ist nicht eingeloggt, wenn er die Jobbörse aufruft, dann wird er zum Login geleitet
- [ ] **AC-10** — Angenommen eine Anzeige ist älter als 90 Tage, wenn die Liste geladen wird, dann ist sie als abgelaufen ausgeblendet, kann vom Ersteller aber verlängert werden

## Edge Cases
- **EC-1** — Angenommen ein Ersteller speichert doppelt, wenn beide Anfragen ankommen, dann entsteht nur eine Anzeige
- **EC-2** — Angenommen ein Ersteller löscht sein Konto, wenn die Löschung läuft, dann verschwinden seine Anzeigen
- **EC-3** — Angenommen eine Anzeige enthält HTML oder Skripte, wenn sie angezeigt wird, dann wird sie als Text dargestellt
- **EC-4** — Angenommen sehr viele Anzeigen existieren, wenn die Liste lädt, dann werden sie seitenweise geladen
- **EC-5** — Angenommen eine Anzeige wird gelöscht, während ein anderes Mitglied sie geöffnet hat, wenn es „Kontakt aufnehmen" klickt, dann sieht es „Diese Anzeige gibt es nicht mehr"

## Open Questions
- [ ] Darf jedes Mitglied Anzeigen einstellen oder nur Alumni?
- [ ] Soll eine Anzeige auch einen externen Bewerbungslink enthalten dürfen?
- [ ] Anfangs Demo-Anzeigen (gekennzeichnet), solange die Datenbank nicht angebunden ist?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Kontakt über Chat statt öffentlicher E-Mail | Datensparsamkeit, E-Mail-Adressen bleiben privat | 2026-11-04 |
| Anzeigen laufen nach 90 Tagen ab | Hält die Börse aktuell | 2026-11-04 |
