# PROJ-4: Mein Profil

## Dependencies
- Requires: PROJ-2 (Benutzerkonto & Login)

## User Stories
- Als neues Mitglied möchte ich mein Profil mit wenigen Angaben anlegen, damit andere mich finden.
- Als Mitglied möchte ich mein Profil jederzeit ändern.
- Als Mitglied möchte ich selbst bestimmen, was andere sehen, vor allem beim Standort.
- Als Mitglied möchte ich sehen, wie mein Profil für andere aussieht.
- Als Mitglied möchte ich ein Foto von mir zeigen, damit andere mich wiedererkennen.

## Out of Scope
- Profile anderer ansehen (PROJ-6)
- Lebenslauf-Upload, Verifizierung des Abschlusses
- Genaue Adresse (nur grober Standort)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied loggt sich zum ersten Mal ein, wenn sein Profil leer ist, dann wird es zum Anlegen des Profils geleitet
- [ ] **AC-2** — Angenommen das Formular wird angezeigt, wenn das Mitglied es ausfüllt, dann sind Pflichtfelder markiert (Vorname, Nachname, Studiengang MMK/MPG, Abschlussjahr – seit 2026-11-17: Jahrgang (Studienbeginn), siehe AC-22) und die übrigen freiwillig (Beruf/Firma, Kurzvorstellung, LinkedIn-Link, Instagram-Link seit AC-37, Interessen)
- [ ] **AC-3** — Angenommen ein Pflichtfeld fehlt oder ist ungültig, wenn das Mitglied speichern will, dann erscheint direkt am Feld eine verständliche Meldung und nichts wird gespeichert
- [ ] **AC-4** — Angenommen das Formular ist gültig, wenn das Mitglied speichert, dann erscheint „Profil gespeichert" und es sieht sein Profil _(seit 2026-12-07: beim ersten Anlegen geht es stattdessen zur Übersicht, siehe AC-25)_
- [ ] **AC-5** — Angenommen ein Mitglied bearbeitet sein Profil, wenn es „Abbrechen" klickt, dann kehrt es ohne Speichern zurück (bei Änderungen nach Rückfrage) _(beim ersten Anlegen heißt der Button „Später ausfüllen", siehe AC-24)_
- [ ] **AC-6** — Angenommen ein Mitglied möchte seinen Standort teilen, wenn es ihn eingibt, dann ist das nur auf Stadtebene möglich, freiwillig, und es kann ihn jederzeit entfernen
- [ ] **AC-7** — Angenommen ein Mitglied legt die Sichtbarkeit fest, wenn es einzelne Felder (Standort, LinkedIn, Firma) als „nicht öffentlich" markiert, dann sehen andere Mitglieder diese Felder nie
- [ ] **AC-8** — Angenommen ein Mitglied will ein fremdes Profil ändern, wenn es das versucht (auch direkt über die Schnittstelle), dann wird es serverseitig abgelehnt
- [ ] **AC-9** — Angenommen ein Mitglied hat ein Profil, wenn es „Vorschau" wählt, dann sieht es sein Profil so, wie andere Mitglieder es sehen
- [ ] **AC-10** — Angenommen Text enthält HTML oder Skripte, wenn er gespeichert und angezeigt wird, dann wird er sicher dargestellt und nicht ausgeführt
- [ ] **AC-11** — Angenommen ein Mitglied möchte ein Profilfoto, wenn es freiwillig ein Bild (JPG, PNG oder WebP, höchstens 5 MB) hochlädt, dann erscheint es rund zugeschnitten überall dort, wo sonst seine Initialen stehen (Profilkreis im Header, Chats, Verzeichnis, Neuigkeiten)
- [ ] **AC-12** — Angenommen ein Mitglied ändert oder entfernt sein Foto beim Bearbeiten, wenn es danach „Speichern" klickt, dann gilt das neue Foto bzw. die Initialen und das alte Bild wird gelöscht; klickt es stattdessen „Abbrechen" (oder verlässt die Seite), bleibt das bisherige Foto unverändert _(neu gefasst 2026-11-16: das Foto wird erst mit „Speichern" übernommen)_
- [ ] **AC-13** — Angenommen jemand ist nicht eingeloggt, wenn er die Adresse eines Profilfotos aufruft, dann bekommt er das Bild nicht; Fotos sehen nur eingeloggte Mitglieder
- [ ] **AC-14** — Angenommen ein Mitglied lädt ein Foto hoch, wenn es gespeichert wird, dann sind versteckte Bildinformationen (z. B. GPS-Aufnahmeort, Kameradaten) entfernt *(aus der Datenschutz-Prüfung, Art. 5 Abs. 1 lit. c DSGVO)*
- [ ] **AC-15** — Angenommen ein Mitglied füllt die Kurzvorstellung aus oder wählt ein Foto, wenn das Feld angezeigt wird, dann steht ein kurzer Hinweis dabei: keine sensiblen Angaben (z. B. Gesundheit, Religion), nur ein Foto von dir selbst, und wer es sieht (nur eingeloggte Mitglieder) *(aus der Datenschutz-Prüfung)*
- [ ] **AC-16** — Angenommen ein Mitglied löscht sein Konto, wenn die Löschung bestätigt ist, dann sind Profil und Profilfoto sofort entfernt *(aus der Datenschutz-Prüfung, Art. 17 DSGVO)*
- [ ] **AC-18** — Angenommen ein Mitglied bearbeitet sein Profil, wenn es „Vorschau" wählt, dann sieht es noch auf der Bearbeitungsseite groß, wie andere sein Profil mit den aktuellen, noch nicht gespeicherten Angaben und Foto sehen würden
- [ ] **AC-19** — Angenommen ein Mitglied wählt ein Foto, wenn es hochgeladen werden soll, dann kann es vorher einen quadratischen Ausschnitt verschieben und zoomen; gespeichert wird nur dieser Ausschnitt
- [ ] **AC-20** — Angenommen ein Mitglied tippt seine Stadt ein, wenn es mindestens zwei Buchstaben getippt hat, dann schlägt das Formular passende deutsche Städte vor; eine andere Eingabe bleibt möglich, erscheint aber nicht auf der Karte im Verzeichnis (PROJ-6 AC-12)
- [ ] **AC-21** — Angenommen ein Mitglied legt sein Profil an oder bearbeitet es, wenn es den Schalter „Stadt zeigen" sieht, dann steht dabei, dass es mit eingeschaltetem Schalter auch auf der Landkarte im Mitgliederverzeichnis erscheint; ausgeschaltet sehen andere die Stadt nirgends, auch nicht auf der Karte
- [ ] **AC-17** — Angenommen ein Profil mit Foto wird angezeigt (eigene Vorschau, später Verzeichnis und Chats), wenn ein Mitglied auf das Foto klickt, dann öffnet sich das Foto groß in einem Fenster, das sich per „Schließen" oder Esc wieder schließt; ohne Foto gibt es nichts zu vergrößern
- [ ] **AC-22** — Angenommen ein Mitglied füllt sein Profil aus, wenn es den Jahrgang angibt, dann ist das Pflichtfeld „Jahrgang (Studienbeginn)" eine Auswahl der Jahre ab 2009 bis zum nächsten Jahr, absteigend sortiert (aktuellstes Jahr zuerst); überall, wo bisher das Abschlussjahr stand (Profil, Verzeichnis, Profil-Dialog, Filter), steht „Jahrgang 2024" für das Jahr des Studienbeginns _(neu gefasst 2026-12-10: Freitextfeld wird zur Auswahl, da 2009 der erste Jahrgang von MMK/MPG ist – AC-37)_
- [ ] **AC-23** — Angenommen ein Mitglied hatte vor der Umstellung ein Abschlussjahr eingetragen, wenn die Umstellung läuft, dann steht als Jahrgang das Abschlussjahr minus 3 (sechs Semester); das Mitglied kann es im Profil korrigieren
- [ ] **AC-24** — Angenommen ein Mitglied legt sein Profil zum ersten Mal an, wenn die Seite „Profil anlegen" erscheint, dann steht über dem Formular „Schritt 1 von 2: Profil anlegen – danach geht's zur Übersicht", und statt „Abbrechen" gibt es „Später ausfüllen", das (bei Änderungen nach Rückfrage) zur Übersicht führt
- [ ] **AC-25** — Angenommen ein Mitglied hatte noch kein vollständiges Profil, wenn es sein Profil erfolgreich speichert, dann landet es auf der Übersicht mit der Meldung „Profil angelegt – willkommen in deiner Übersicht!"; wer ein schon vollständiges Profil ändert, sieht wie bisher sein Profil (AC-4)
- [ ] **AC-26** — Angenommen ein Mitglied legt sein Profil an oder bearbeitet es, wenn das Formular erscheint, dann stehen Wohnort, Interessen und Kurzvorstellung in einem eigenen Abschnitt „Damit dich die Richtigen finden", als freiwillig gekennzeichnet _(seit 2026-12-07 ohne graue Fläche: Überschrift mit Trennlinie, Felder wie im übrigen Formular)_
- [ ] **AC-27** — Angenommen der Abschnitt aus AC-26 wird angezeigt, wenn das Mitglied ihn liest, dann sagt ein einleitender Satz, wofür sich die Angaben lohnen, und jedes der drei Felder hat einen Satz zu seinem Nutzen (Wohnort: erscheint auf der Karte, Mitglieder in der Nähe finden dich; Interessen: andere sehen, worüber ihr euch austauschen könnt; Kurzvorstellung: andere schreiben dich leichter an); keine Prozentanzeige
- [ ] **AC-28** — Angenommen ein Mitglied gibt seinen Standort an, wenn das Feld erscheint, dann heißt es „Wohnort" (Hinweis „Nur die Stadt, keine Adresse", Beispiel „z. B. Mannheim") und der Schalter „Wohnort zeigen"; überall, wo die Angabe angezeigt oder gefiltert wird (Profil, Vorschau, Verzeichnis-Filter und Karte in PROJ-6, Datenschutzerklärung), steht „Wohnort" statt „Stadt". Gemeint ist der Ort, an dem das Mitglied wohnt, nicht der Firmensitz. AC-6, AC-20 und AC-21 gelten unverändert für den Wohnort
- [ ] **AC-29** — Angenommen ein Mitglied tippt ein Interesse, wenn es das Feld sieht, dann steht neben dem Feld ein Button „Hinzufügen" und darunter der Hinweis „Mit Enter oder „Hinzufügen" übernehmen. Bis zu 10 Schlagworte."; beide Wege fügen das Schlagwort hinzu, ein leeres Feld fügt nichts hinzu
- [ ] **AC-30** — Angenommen ein Mitglied sieht die Schalter für Wohnort, Beruf/Firma, LinkedIn und (seit AC-37) Instagram, wenn es sie ein- oder ausschaltet, dann steht direkt darunter in Worten, wer die Angabe sieht – eingeschaltet „Sichtbar für alle eingeloggten Mitglieder", ausgeschaltet „Nur für dich sichtbar" – und die Anzeige wechselt sofort mit dem Schalter
- [ ] **AC-31** — Angenommen ein Mitglied gibt seinen Jahrgang ein, wenn es das Feld sieht, dann steht dort kein Hinweis auf ein „voraussichtliches Jahr" mehr, sondern „Das Jahr, in dem du dein Studium begonnen hast."
- [ ] **AC-32** — Angenommen ein Mitglied gibt seinen Beruf an, wenn das Feld erscheint, dann heißt es „Beruf und Unternehmen" (Schalter „Beruf und Unternehmen zeigen"); so steht es auch in Profil, Vorschau und Datenschutzerklärung. Es bleibt ein Feld
- [ ] **AC-33** — Angenommen im Wohnort-Feld steht ein Ort, den die Karte nicht kennt (z. B. ein Dorf), wenn das Formular erscheint oder das Mitglied das Feld verlässt, dann steht am Feld „Kleine Orte kennt die Karte noch nicht – gib die nächste größere Stadt an.“; speichern lässt sich der Ort trotzdem _(neu gefasst 2026-12-07: auch beim Öffnen mit gespeichertem Ort, kürzerer Text)_
- [ ] **AC-34** — Angenommen der Abschnitt aus AC-26 wird angezeigt, wenn das Mitglied ihn liest, dann ist er knapp: der Wohnort hat einen einzigen Hinweis („Nur die Stadt, keine Adresse – so finden dich Mitglieder in deiner Nähe."), und der Schalter „Wohnort zeigen" sagt in seiner Statuszeile zugleich, ob man auf der Karte erscheint („Sichtbar für alle eingeloggten Mitglieder und auf der Karte" bzw. „Nur für dich sichtbar, nicht auf der Karte"); der eigene Satz zur Landkarte unter dem Schalter (AC-21) entfällt, die Einleitung hat einen Satz ohne Wiederholung von „freiwillig"
- [ ] **AC-35** — Angenommen ein Profil mit Wohnort wird angezeigt (eigenes Profil, Profil-Fenster anderer Mitglieder), wenn ein Mitglied auf den Wohnort klickt, dann öffnet sich das Mitgliederverzeichnis, gefiltert auf diesen Ort, mit Liste und Karte; in der Vorschau auf der Bearbeitungsseite ist der Wohnort kein Link, damit keine Eingaben verloren gehen
- [ ] **AC-36** — Angenommen ein Mitglied sieht sein eigenes Profil und hat einen freigegebenen Wohnort, den die Karte nicht kennt, wenn das Profil angezeigt wird, dann steht hinter dem Wohnort „Kleine Orte kennt die Karte noch nicht – gib die nächste größere Stadt an.“; andere Mitglieder sehen den Hinweis nicht _(neu gefasst 2026-12-07)_
- [ ] **AC-37** — Angenommen ein Mitglied möchte sein Instagram-Profil angeben, wenn es das freiwillige Feld „Instagram" ausfüllt, dann erscheint es wie LinkedIn: mit eigenem Schalter „Instagram zeigen" (Sichtbar für alle eingeloggten Mitglieder / Nur für dich sichtbar) und wird überall angezeigt, wo auch LinkedIn steht (Profil, Vorschau, Profil-Dialog im Verzeichnis) _(neu, 2026-12-10)_
- [ ] **AC-38** — Angenommen ein Mitglied wählt seinen Studiengang, wenn „MPG" zur Auswahl steht, dann trägt die Option ein Sternchen, und darunter steht als Fußnote „* MPG-Alumni werden aktuell in der Text- und Aufbauphase aufgrund beschränkter Organisationsressourcen noch nicht berücksichtigt." _(neu, 2026-12-10)_

## Edge Cases
- **EC-1** — Angenommen das Mitglied speichert zweimal schnell, wenn beide Anfragen ankommen, dann entsteht kein doppeltes Profil
- **EC-2** — Angenommen das Netzwerk fällt beim Speichern aus, wenn das Mitglied speichert, dann sieht es eine Fehlermeldung und seine Eingaben bleiben im Formular
- **EC-3** — Angenommen die Kurzvorstellung ist über dem Limit (500 Zeichen), wenn das Mitglied tippt, dann sieht es einen Zeichenzähler und kann nicht weiter speichern, bis es kürzt
- **EC-4** — Angenommen zwei Tabs bearbeiten dasselbe Profil, wenn beide speichern, dann gewinnt der letzte Stand und beide sehen danach den aktuellen
- **EC-5** — Angenommen das Mitglied hat noch kein Profilfoto, wenn Profil oder Verzeichnis es zeigen, dann erscheint ein Avatar mit Initialen
- **EC-6** — Angenommen die Datei ist zu groß oder kein Bild, wenn das Mitglied sie hochladen will, dann erscheint „Bitte wähl ein Bild (JPG, PNG oder WebP) bis 5 MB" und nichts wird gespeichert
- **EC-7** — Angenommen das Mitglied löscht sein Konto, wenn die Löschung abgeschlossen ist, dann ist auch sein Profilfoto gelöscht
- **EC-9** — Angenommen ein Mitglied lädt Fotos hoch und bricht dann ab, wenn es später wieder speichert oder sein Konto löscht, dann werden auch diese nie übernommenen Fotos gelöscht
- **EC-8** — Angenommen das Hochladen bricht ab, wenn das Netzwerk ausfällt, dann bleibt das bisherige Foto (oder die Initialen) und es erscheint eine Meldung mit „Erneut versuchen"
- **EC-10** — Angenommen ein neues Mitglied wählt „Später ausfüllen", wenn es auf der Übersicht ist, dann sieht es dort den Hinweis „Profil vervollständigen" (PROJ-5), und beim nächsten Login mit leerem Profil wird es wieder zum Anlegen geleitet (AC-1)
- **EC-11** — Angenommen ein Profil hat (z. B. aus der Abschlussjahr-Umstellung, AC-23) einen Jahrgang vor 2009 gespeichert, wenn das Formular die Auswahl aus AC-22 zeigt, dann steht der gespeicherte Jahrgang trotzdem zur Auswahl, nur ganz unten – kein bestehender Wert geht verloren

## Technical Requirements
- Datenschutz: Datensparsamkeit; nicht öffentliche Felder werden nie an andere Mitglieder ausgeliefert (serverseitig und per Row Level Security)

## Open Questions
- [x] Soll es ein Profilfoto geben (Upload, Speicherung, Löschung)? → Ja, freiwillig, nur für eingeloggte Mitglieder sichtbar (AC-11 bis AC-13, 2026-11-16)
- [ ] Liste der Interessen/Themen: freie Eingabe oder feste Auswahl?

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Wenige Pflichtfelder | Fehlervermeidung und geringe Hürde (Heuristik 5) | 2026-11-04 |
| Standort nur Stadtebene, freiwillig | Vorgabe aus dem PRD (Datensparsamkeit) | 2026-11-04 |
| ~~Foto-Upload vorerst nicht dabei~~ – ersetzt am 2026-11-16 | – | 2026-11-04 |
| Freiwilliges Profilfoto (AC-11 bis AC-13) | Vom Team gewünscht (Wireframe zeigt Fotos); Wiedererkennen macht die Community lebendiger | 2026-11-16 |
| Das Foto bleibt immer freiwillig; wer eins hochlädt, entscheidet sich damit selbst dafür. Keine an die Mitgliedschaft gekoppelte Einwilligung | Eine gekoppelte Einwilligung wäre nicht freiwillig (Art. 7 Abs. 4 DSGVO); Rechtsgrundlage ist die Mitgliedschaft (Art. 6 Abs. 1 lit. b) | 2026-11-16 |
| Datenschutz-Kriterien AC-14 bis AC-16 aufgenommen; kein Daten-Download | Aus `/dsgvo PROJ-4`; der Download aus PROJ-2 entfällt auf Wunsch des Teams | 2026-11-16 |
| Profilfoto per Klick groß ansehen (AC-17) | Vom Team gewünscht; der gemeinsame Baustein wird später in Verzeichnis und Chats wiederverwendet | 2026-11-16 |
| Foto wird erst mit „Speichern" übernommen, „Abbrechen" lässt das alte (AC-12 neu gefasst) | Vom Team so gewünscht: ein Bearbeitungsvorgang, eine Entscheidung | 2026-11-16 |
| Vorschau groß auf der Bearbeitungsseite (AC-18) und Zuschneiden vor dem Hochladen (AC-19) | Vom Team gewünscht | 2026-11-16 |
| Stadt mit Vorschlägen aus einer Liste deutscher Städte (AC-20) | Für die Deutschlandkarte im Verzeichnis (PROJ-6) | 2026-11-16 |
| Schalter „Stadt zeigen" mit Hinweis auf die Landkarte (AC-21) | Vom Team gewünscht: man entscheidet bewusst, ob man auf der Karte erscheint | 2026-11-16 |
| Jahrgang = Jahr des Studienbeginns statt Abschlussjahr (AC-22, AC-23); vorhandene Abschlussjahre werden um 3 Jahre zurückgerechnet | Die Studierenden identifizieren sich mit dem Jahrgang, mit dem sie anfangen (Team, 2026-11-17) | 2026-11-17 |
| Geführter erster Einstieg: „Schritt 1 von 2", „Später ausfüllen", nach dem ersten Speichern zur Übersicht (AC-24, AC-25, EC-10) | Usertesting 2026-12-07: Neue fanden vom Profil nicht zur Übersicht, das Logo als Weg wurde nicht erkannt | 2026-12-07 |
| Freiwillige Angaben in eigenem Abschnitt mit Nutzen-Sätzen, ohne Prozentanzeige (AC-26, AC-27) | Usertesting: freiwillige Felder gingen unter; das Team will den Nutzen erklären, aber keinen Druck durch eine Prozentzahl | 2026-12-07 |
| „Stadt" heißt „Wohnort" (AC-28); Daten bleiben gleich | Usertesting: unklar, ob Wohnort oder Firmensitz gemeint war; das Team meint den Wohnort | 2026-12-07 |
| Interessen mit Button „Hinzufügen" und Hinweis auf Enter (AC-29) | Usertesting: Schlagworte gingen verloren, weil niemand Enter drückte | 2026-12-07 |
| Sichtbarkeit unter jedem Schalter in Worten (AC-30) | Usertesting: unklar, ob der LinkedIn-Link für andere sichtbar ist | 2026-12-07 |
| Abschnitt der freiwilligen Angaben ohne graue Fläche (AC-26 angepasst) | Feedback nach dem Bau: die graue Fläche wirkte unruhiger als vorher | 2026-12-07 |
| Jahrgang-Hinweis passend zum Studienbeginn (AC-31) | Der alte Hinweis stammte noch vom Abschlussjahr | 2026-12-07 |
| „Beruf / Firma" heißt „Beruf und Unternehmen", ein Feld (AC-32) | Usertesting; zwei Felder wären eine Datenänderung ohne erkennbaren Mehrwert | 2026-12-07 |
| Hinweis bei Orten, die die Karte nicht kennt (AC-33); weniger Text im Abschnitt, Karten-Hinweis in die Statuszeile (AC-34) | Feedback: Dörfer fehlten ohne Erklärung auf der Karte; der Abschnitt wirkte überladen | 2026-12-07 |
| Wohnort im Profil führt ins Verzeichnis, gefiltert auf den Ort (AC-35) | Feedback: man will sehen, wer noch in der Nähe wohnt | 2026-12-07 |
| Kurzer Hinweis „nicht auf der Karte“ im eigenen Profil bei unbekanntem Ort (AC-36) | Feedback: der Hinweis soll auch im Profil stehen, mit so wenig Text wie möglich | 2026-12-07 |
| Ein Satz für alle Hinweise zu kleinen Orten: „Kleine Orte kennt die Karte noch nicht.“ (AC-33, AC-36, PROJ-6 EC-1) | Feedback: eine einheitliche, kurze Formulierung | 2026-12-07 |
| Im Profil (Formular und eigene Ansicht) mit Rat: „Kleine Orte kennt die Karte noch nicht – gib die nächste größere Stadt an.“; die Karte behält den kurzen Satz (AC-33, AC-36) | Feedback: im Profil soll man erfahren, was man tun kann | 2026-12-07 |
| Jahrgang wird zur Auswahl, Jahre ab 2009 (AC-22 neu gefasst); bestehende Werte vor 2009 bleiben über die Auswahl erreichbar (EC-11) | 2009 ist der erste Jahrgang von MMK/MPG; eine Auswahl verhindert Tippfehler und unmögliche Jahre (Heuristik 5) | 2026-12-10 |
| Instagram wie LinkedIn: freiwilliges Feld mit eigenem Sichtbarkeits-Schalter (AC-37) | Vom Team gewünscht, gleiches Muster wie LinkedIn – keine neue Datenkategorie, gleiche Rechtsgrundlage (Art. 6 Abs. 1 lit. b DSGVO, Mitgliedschaft) | 2026-12-10 |
| MPG-Option mit Sternchen und Fußnote zur eingeschränkten Berücksichtigung (AC-38) | MPG-Alumni-Arbeit ist aktuell in Aufbau, begrenzte Organisationsressourcen – soll im Formular transparent stehen | 2026-12-10 |
