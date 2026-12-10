# PROJ-9: Beiträge

> Bis 2026-12-07 hieß der Bereich „Insights" (Ordnername und Code-Bezeichner bleiben).

## Dependencies
- Requires: PROJ-2 (Benutzerkonto & Login), PROJ-4 (Profil für den Autor: Name, Foto, vollständiges Profil)
- Liefert die Vorschau „Neueste Beiträge" und die Zahl der Kachel „Beiträge" fürs Dashboard (PROJ-5 AC-16, AC-17)
- Liegt im Dashboard-Bereich mit Seitenleiste aus PROJ-3 (AC-16)

## User Stories
- Als Mitglied möchte ich Beiträge und Alumni-Stories lesen, damit ich aus Erfahrungen anderer lerne.
- Als Alumni möchte ich mein Wissen als Beitrag teilen.
- Als Mitglied möchte ich Beiträge nach Thema finden.

## Out of Scope
- Kommentare, Likes, Moderationsworkflow
- ~~Bilder-Uploads in Beiträgen~~ (seit 2026-11-16 im Umfang, AC-14 bis AC-17)
- Ein schon eingefügtes Bild nachträglich neu zuschneiden (dafür müsste das Original aufbewahrt werden; stattdessen Bild entfernen und neu einfügen)
- Videos, Dateianhänge, Bildergalerien
- Eigene Themen oder freie Schlagwörter (feste Themenliste, 2026-11-16)
- Öffentlich sichtbare Beiträge (nur für Mitglieder)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied öffnet „Beiträge", wenn Beiträge existieren, dann sieht es eine Liste mit Titel, Kurztext, Autor, Thema und Datum
- [ ] **AC-2** — Angenommen ein Mitglied wählt ein Thema oder sucht, wenn es filtert, dann zeigt die Liste nur Treffer, mit Leer-Hinweis bei keinem Treffer
- [ ] **AC-3** — Angenommen ein Mitglied klickt einen Beitrag, wenn er sich öffnet, dann liest es den vollen Text mit Autor und Datum
- [ ] **AC-4** — Angenommen ein Mitglied schreibt einen Beitrag, wenn es Titel, Thema und Text ausfüllt und speichert, dann erscheint der Beitrag mit Bestätigung in der Liste
- [ ] **AC-5** — Angenommen Pflichtfelder fehlen, wenn das Mitglied speichert, dann erscheint direkt am Feld eine Meldung und nichts wird gespeichert
- [ ] **AC-6** — Angenommen ein Mitglied ist Autor, wenn es den Beitrag bearbeitet oder löscht (Löschen nach Rückfrage), dann wird die Änderung gespeichert
- [ ] **AC-7** — Angenommen ein Mitglied ist nicht Autor, wenn es einen fremden Beitrag ändern will (auch direkt über die Schnittstelle), dann wird dies serverseitig abgelehnt
- [ ] **AC-8** — Angenommen ein Besucher ist nicht eingeloggt, wenn er einen Beitrag aufruft, dann wird er zum Login geleitet
- [ ] **AC-9** — Angenommen ein Mitglied löscht sein Konto, wenn die Löschung abgeschlossen ist, dann sind auch alle seine Beiträge gelöscht _(neu gefasst 2026-11-16: löschen statt anonymisieren – Beiträge erzählen oft Persönliches)_
- [ ] **AC-10** — Angenommen ein Mitglied schreibt einen Beitrag, wenn es das Thema wählt, dann stehen genau diese zur Wahl: Hochschule, Praxis, Karriere, Tipps, Sonstiges _(neu gefasst 2026-11-16)_
- [ ] **AC-11** — Angenommen ein Mitglied hat ein vollständiges Profil (Studi oder Alumni), wenn es „Beitrag schreiben" wählt, dann darf es schreiben; ohne vollständiges Profil sieht es stattdessen einen Hinweis mit Weg zu „Mein Profil" (auch serverseitig geprüft)
- [ ] **AC-12** — Angenommen ein Mitglied schreibt den Text, wenn es über die Werkzeugleiste (oder Tastenkürzel) Zwischenüberschriften, Fettdruck, Aufzählungen, nummerierte Listen oder Links setzt, dann sieht es die Formatierung direkt beim Schreiben im Textfeld, ohne Vorschau und ohne Sonderzeichen; angezeigt wird nur diese Formatierung, nie eingefügtes HTML _(neu gefasst 2026-11-16)_
- [ ] **AC-13** — Angenommen ein Mitglied liest einen Beitrag, wenn es auf Autor:in klickt, dann sieht es deren Profil (nur freigegebene Felder) mit „Nachricht schreiben"
- [ ] **AC-14** — Angenommen ein Mitglied schreibt einen Beitrag, wenn es „Bild einfügen" wählt, ein Bild (JPG, PNG oder WebP, höchstens 5 MB) hochlädt und eine kurze Bildbeschreibung angibt, dann erscheint das Bild an der Stelle im Text, an der der Cursor steht; höchstens 10 Bilder pro Beitrag
- [ ] **AC-15** — Angenommen ein Beitrag enthält Bilder, wenn er in der Liste oder auf dem Dashboard erscheint, dann ist das erste Bild sein Titelbild
- [ ] **AC-16** — Angenommen jemand ist nicht eingeloggt, wenn er die Adresse eines Beitragsbilds aufruft, dann bekommt er es nicht; Bilder werden beim Hochladen verkleinert und ohne versteckte Bildinformationen (z. B. GPS) gespeichert *(aus der Datenschutz-Prüfung)*
- [ ] **AC-17** — Angenommen ein Mitglied fügt ein Bild ein, wenn das Hochladen-Fenster offen ist, dann steht dort: nur Bilder, an denen du die Rechte hast, und Personen nur mit ihrem Einverständnis *(aus der Datenschutz-Prüfung)*
- [ ] **AC-18** — Angenommen ein Mitglied hat im Fenster „Bild einfügen“ ein Bild gewählt, wenn es das Bild vor dem Einfügen zuschneidet, dann wählt es einen Ausschnitt im Format Original, 16:9, 4:3 oder 1:1, und eingefügt und gespeichert wird nur dieser Ausschnitt; ändert es nichts, wird das ganze Bild eingefügt
- [ ] **AC-19** — Angenommen ein Mitglied hat ein Bild im Text, wenn es das Bild anklickt und „Klein“, „Mittel“ oder „Groß“ wählt (ein Drittel, die Hälfte oder die volle Textbreite, zentriert), dann erscheint das Bild im Editor und im veröffentlichten Beitrag in dieser Größe; neue und ältere Bilder sind „Groß“; auf schmalen Bildschirmen (Handy) sind alle Bilder so breit wie der Text; die Größenwahl geht auch per Tastatur
- [ ] **AC-20** — Angenommen ein Mitglied hat ein kleines oder mittleres Bild im Text, wenn es das Bild anklickt und „Links“, „Mitte“ oder „Rechts“ wählt, dann steht das Bild im Editor und im veröffentlichten Beitrag dort; bei „Links“ und „Rechts“ fließt der folgende Text daneben; voreingestellt ist „Mitte“; große Bilder sind immer textbreit; auf schmalen Bildschirmen (Handy) stehen alle Bilder textbreit ohne Umfließen; die Wahl geht auch per Tastatur
- [ ] **AC-21** — Angenommen ein Mitglied ist eingeloggt, wenn es irgendwo in der App auf den Bereich trifft, dann heißt er durchgängig „Beiträge" – in der Seitenleiste, in Seitentiteln und Browser-Tab, in Buttons, Hinweisen und Leer-Zuständen, auf Dashboard und Startseite und in der Datenschutzerklärung; „Insights" kommt nirgends mehr vor
- [ ] **AC-22** — Angenommen ein Mitglied öffnet die Beiträge, wenn die Seite lädt, dann liegen Liste, Beitrag, Schreiben und Bearbeiten unter `/dashboard/beitraege/…` im Dashboard-Bereich mit Seitenleiste; alte Adressen unter `/insights/…` und `/wissen/…` leiten dauerhaft auf dieselbe Seite weiter

## Edge Cases
- **EC-1** — Angenommen ein Mitglied speichert doppelt, wenn beide Anfragen ankommen, dann entsteht nur ein Beitrag
- **EC-2** — Angenommen ein Beitrag enthält HTML oder Skripte, wenn er angezeigt wird, dann wird er sicher als Text dargestellt
- **EC-3** — Angenommen es gibt noch keine Beiträge, wenn der Bereich geöffnet wird, dann lädt ein Hinweis ein, den ersten Beitrag zu schreiben
- **EC-4** — Angenommen ein sehr langer Beitrag (über 10 000 Zeichen), wenn das Mitglied speichert, dann wird es auf das Limit hingewiesen
- **EC-5** — Angenommen das Netzwerk fällt beim Speichern aus, wenn das Mitglied speichert, dann bleibt der Text im Editor erhalten
- **EC-6** — Angenommen die Datei ist zu groß, kein Bild oder es wären mehr als 10 Bilder, wenn das Mitglied hochladen will, dann erscheint eine verständliche Meldung und nichts wird eingefügt
- **EC-7** — Angenommen ein Mitglied entfernt Bilder aus dem Text oder bricht das Schreiben ab, wenn der Beitrag gespeichert bzw. verworfen wird, dann werden nicht mehr verwendete Bilder gelöscht; beim Löschen des Beitrags oder Kontos alle seine Bilder
- **EC-8** — Angenommen ein Mitglied bricht das Fenster „Bild einfügen“ nach dem Zuschneiden ab, wenn es schließt, dann wird nichts hochgeladen und nichts eingefügt

## Open Questions
- [x] Feste Themenliste oder freie Schlagwörter? → Feste Themenliste (AC-10, 2026-11-16)
- [x] Dürfen alle Mitglieder schreiben oder nur Alumni? → Alle Mitglieder mit vollständigem Profil (AC-11, 2026-11-16)
- [x] Textformatierung (Überschriften, Listen) in der ersten Version? → Ja: Zwischenüberschriften, fett, Aufzählungen, Links mit Werkzeugleiste und Vorschau (AC-12, 2026-11-16)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Nur lesen und schreiben, ohne Kommentare | Klein halten, kann später per `/refine` wachsen (P2) | 2026-11-04 |
| Nur für eingeloggte Mitglieder | Inhalte bleiben in der Community | 2026-11-04 |
| Feste Themenliste mit sechs Themen (AC-10) | Vom Team gewählt; gut filterbar | 2026-11-16 |
| Alle Mitglieder mit vollständigem Profil dürfen schreiben (AC-11) | Vom Team gewählt; auch Studis haben Wissen aus der Praxis | 2026-11-16 |
| Formatierung mit Zwischenüberschriften, fett, Aufzählungen, Links (AC-12) | Vom Team gewünscht; nur diese Auswahl, damit Beiträge sicher und einheitlich bleiben | 2026-11-16 |
| Beiträge werden mit dem Konto gelöscht (AC-9 neu gefasst) | Datensparsamkeit; Alumni-Stories enthalten oft Persönliches | 2026-11-16 |
| Bilder im Text, erstes Bild als Titelbild, bis 10 pro Beitrag (AC-14, AC-15) | Vom Team gewünscht | 2026-11-16 |
| Formatierung direkt im Textfeld sichtbar statt Vorschau (AC-12 neu gefasst) | Vom Team gewünscht (Usability) | 2026-11-16 |
| Bildbeschreibung ist Pflicht (AC-14) | Barrierefreiheit (BFSG/WCAG: Alt-Texte) | 2026-11-16 |
| Bilder beim Einfügen freiwillig zuschneiden, Format wählbar: Original, 16:9, 4:3, 1:1 (AC-18) | Vom Team gewünscht; passt für Fotos, Screenshots und Grafiken; nur der Ausschnitt wird gespeichert (Datensparsamkeit) | 2026-11-19 |
| Bildgröße im Text: drei feste Größen statt frei ziehen; auf dem Handy immer volle Breite (AC-19) | Vom Team gewählt; einheitliches Bild, per Tastatur und auf dem Handy bedienbar; kleine Bilder wären auf dem Handy kaum erkennbar | 2026-11-19 |
| Bildposition Links/Mitte/Rechts mit Umfließen für kleine und mittlere Bilder (AC-20) | Vom Team gewählt; wirkt wie im Magazin, kein leerer Weißraum neben kleinen Bildern | 2026-11-19 |
| ~~Bereich heißt nur noch „Insights“ (Adresse `/insights`, alte Adressen leiten weiter)~~ – Name und Adresse ersetzt am 2026-12-07; fünf Themen: Hochschule, Praxis, Karriere, Tipps, Sonstiges (AC-10 neu gefasst; vorhandene Beiträge umsortiert) | Vom Team gewünscht | 2026-11-16 |
| Bereich heißt durchgängig „Beiträge" und liegt unter `/dashboard/beitraege` im Dashboard-Bereich; `/insights` und `/wissen` leiten weiter (AC-21, AC-22) | User-Testing: „Insights" war unklar (Heuristik 2), ein eigener Reiter oben doppelte die Navigation | 2026-12-07 |
