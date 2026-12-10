# PROJ-7: Chats & Gruppenchats

## Dependencies
- Requires: PROJ-4 (Mein Profil) — wird vorher gebaut, damit Chats echte Namen zeigen und die Personensuche funktioniert (2026-11-16)
- Requires: PROJ-3 (Dashboard-Bereich mit Seitenleiste) — Chats unter `/dashboard/chats`, Gruppenchats unter `/dashboard/gruppenchats`
- Einstieg auch aus PROJ-6 („Nachricht schreiben")

## User Stories
- Als Mitglied möchte ich einer Person direkt schreiben, damit ich Kontakte pflegen kann.
- Als Mitglied möchte ich Gruppenchats anlegen, damit sich Jahrgänge oder Interessengruppen austauschen.
- Als Mitglied möchte ich neue Nachrichten sofort sehen und ungelesene erkennen.
- Als Mitglied möchte ich sicher sein, dass nur Teilnehmende meine Nachrichten lesen.
- Als Mitglied möchte ich Gruppen zu Studium, Karriere, Regionen und Interessen finden und ihnen beitreten.
- Als Mitglied möchte ich eine private Gruppe gründen, in die nur kommt, wen ich annehme.
- Als Gruppenmitglied möchte ich sehen, wer alles in der Gruppe ist.
- Als Verwalter möchte ich der Gruppe ein Bild geben und sie löschen können, wenn sie nicht mehr gebraucht wird.
- Als Mitglied möchte ich mit einem Klick auf Name oder Bild das Profil einer Person sehen.
- Als Mitglied möchte ich einen Einzelchat aus meiner Liste löschen können, wenn ich ihn nicht mehr brauche.
- Als Mitglied möchte ich vor dem ersten Chat wissen, dass Nachrichten nicht Ende-zu-Ende verschlüsselt sind und was ich dort besser nicht teile.

## Out of Scope
- Audio- und Videoanrufe, Dateianhänge (nur Text)
- Ende-zu-Ende-Verschlüsselung (laut PRD nicht Ziel)
- Nachrichten bearbeiten, Reaktionen, Moderationswerkzeuge
- Einen Einzelchat für beide löschen oder einzelne Nachrichten löschen (2026-11-17: Löschen wirkt nur für die eigene Seite, AC-32)
- Online-Status, Anruf- und Video-Buttons, Büroklammer für Anhänge (aus dem Wireframe; Datensparsamkeit bzw. PRD-Nicht-Ziele, 2026-11-16)
- Der Reiter „Empfehlungen" (aus dem Wireframe, 2026-11-16); ~~Gruppenbilder zum Hochladen~~ (seit 2026-11-17 im Umfang, AC-27 bis AC-30)

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Mitglied öffnet „Chats", wenn es Unterhaltungen hat, dann sieht es eine Liste mit Name, letzter Nachricht, Zeit und Ungelesen-Markierung
- [ ] **AC-2** — Angenommen ein Mitglied öffnet einen Chat, wenn Nachrichten existieren, dann sieht es sie chronologisch mit Absender und Zeit, neueste unten
- [ ] **AC-3** — Angenommen ein Mitglied schreibt Text, wenn es senden klickt oder Enter drückt, dann erscheint die Nachricht sofort im Chat
- [ ] **AC-4** — Angenommen eine andere Person schreibt, wenn der Chat geöffnet ist, dann erscheint ihre Nachricht ohne Neuladen
- [ ] **AC-5** — Angenommen ein Mitglied startet einen neuen Chat, wenn es eine Person aus dem Verzeichnis wählt, dann entsteht ein Einzelchat, und existiert er schon, wird er geöffnet statt ein zweiter angelegt
- [ ] **AC-6** — ~~Angenommen ein Mitglied legt eine Gruppe an, wenn es Namen und mindestens 2 weitere Mitglieder wählt, dann entsteht ein Gruppenchat und alle Teilnehmenden sehen ihn~~ _(ersetzt 2026-11-16 durch AC-16: Gruppen werden mit Name, Kategorie und Sichtbarkeit angelegt, Mitglieder treten selbst bei)_
- [ ] **AC-7** — Angenommen ein Mitglied ist Teilnehmer einer Gruppe, wenn es „Gruppe verlassen" wählt, dann sieht es den Chat nicht mehr
- [ ] **AC-8** — Angenommen ein Mitglied ist nicht Teilnehmer eines Chats, wenn es diesen aufruft oder abfragt (auch direkt über die Schnittstelle), dann wird der Zugriff serverseitig abgelehnt
- [ ] **AC-9** — Angenommen eine Nachricht ist leer oder länger als 2000 Zeichen, wenn das Mitglied sendet, dann wird sie nicht gesendet und es erscheint eine verständliche Meldung
- [ ] **AC-10** — Angenommen das Mitglied hat ungelesene Nachrichten, wenn es das Dashboard oder die Navigation sieht, dann ist die Zahl der ungelesenen Chats sichtbar
- [ ] **AC-11** — Angenommen ein Mitglied will jemanden melden oder blockieren, wenn es dies im Chat wählt, dann kann es den Chat stummschalten und die Person melden *(aus der Datenschutz-Prüfung)*
- [ ] **AC-12** — Angenommen ein Mitglied löscht sein Konto, wenn die Löschung abgeschlossen ist, dann sind seine Nachrichten entfernt oder anonymisiert (Regel aus PROJ-2) *(aus der Datenschutz-Prüfung)*
- [ ] **AC-13** — Angenommen ein Mitglied öffnet „Chats", wenn die Seite angezeigt wird, dann ist sie zweispaltig: links Überschrift, Suchfeld, ~~Button „Neuer Chat"~~ (seit 2026-12-07 entfallen, siehe AC-39) und die Liste der Unterhaltungen (Bild bzw. Initialen, Name, letzte Nachricht, Zeit); rechts der ausgewählte Chat mit Kopfzeile (Bild, Name), Verlauf (eigene Nachrichten rechts, empfangene links) und unten Eingabefeld mit „Senden"
- [ ] **AC-14** — Angenommen die Bildschirmbreite ist unter `md`, wenn ein Mitglied „Chats" öffnet, dann sieht es zuerst nur die Liste; nach Auswahl nur den Chat mit einem „Zurück"-Button zur Liste
- [ ] **AC-15** — Angenommen ein Mitglied tippt in das Suchfeld der Chats, wenn es einen Namen eingibt, dann findet es bestehende Unterhaltungen und registrierte Mitglieder; ein Klick auf ein Mitglied öffnet den Einzelchat (wie AC-5)
- [ ] **AC-16** — Angenommen ein Mitglied klickt „Neue Gruppe erstellen", wenn es im Dialog Gruppenname (Pflicht, max. 60 Zeichen), Kategorie (Pflicht: Studium, Karriere, Regionen oder Interessen), Sichtbarkeit (offen oder privat) und optional eine Beschreibung (max. 300 Zeichen) angibt und „Erstellen" klickt, dann entsteht die Gruppe, es ist ihr Verwalter und der Gruppenchat öffnet sich; „Abbrechen" schließt ohne Speichern
- [ ] **AC-17** — Angenommen ein Mitglied öffnet „Gruppenchats", wenn Gruppen existieren, dann sieht es Überschrift, Suchfeld, „Neue Gruppe erstellen", die Reiter „Alle Gruppen" und „Meine Gruppen", Kategorie-Filter und ein Raster von Gruppenkarten (auf Desktop drei nebeneinander) mit Kategorie-Fläche und Icon, Name, Schloss bei privaten Gruppen, Mitgliederzahl und einem Button („Beitreten", „Anfragen", „Angefragt" oder „Öffnen")
- [ ] **AC-18** — Angenommen ein Mitglied sucht oder filtert Gruppen, wenn es Begriff, Reiter und Kategorie kombiniert, dann zeigt das Raster nur passende Gruppen; ohne Treffer erscheint ein Leer-Hinweis mit „Filter zurücksetzen"
- [ ] **AC-19** — Angenommen eine Gruppe ist offen, wenn ein Mitglied „Beitreten" klickt, dann ist es sofort Teilnehmer und der Gruppenchat öffnet sich
- [ ] **AC-20** — Angenommen eine Gruppe ist privat, wenn ein Mitglied „Anfragen" klickt, dann sieht der Verwalter die Anfrage und kann sie annehmen oder ablehnen; erst nach dem Annehmen sieht das Mitglied Nachrichten (serverseitig geprüft, wie AC-8)
- [ ] **AC-21** — Angenommen ein Mitglied ist nicht in einer Gruppe, wenn es die Übersicht sieht, dann erfährt es nur Name, Kategorie, Beschreibung und Mitgliederzahl, nicht wer Mitglied ist
- [ ] **AC-22** — Angenommen ein Mitglied ist Verwalter einer Gruppe, wenn es ein anderes Gruppenmitglied „Zum Verwalter machen" wählt, dann ist diese Person ebenfalls Verwalter; alle Verwalter dürfen Anfragen annehmen oder ablehnen und Name, Beschreibung und Kategorie ändern
- [ ] **AC-23** — Angenommen ein Mitglied meldet eine Person im Chat, wenn es einen Grund angibt und absendet, dann wird die Meldung gespeichert, die Moderation (studentische Hilfskraft) bekommt eine Mail mit Grund, gemeldeter Person und Chat, und das Mitglied sieht „Danke, wir schauen uns das an"; die gemeldete Person erfährt nicht, wer gemeldet hat
- [ ] **AC-24** — Angenommen ein Chat besteht, wenn Zeit vergeht, dann bleiben seine Nachrichten gespeichert, solange der Chat besteht; ein Einzelchat wird gelöscht, sobald beide Konten gelöscht sind, eine Gruppe, sobald niemand mehr in ihr ist
- [ ] **AC-25** — Angenommen ein Mitglied ist Teilnehmer einer Gruppe, wenn es im Gruppenchat „Mitglieder" öffnet, dann sieht es alle Teilnehmenden mit Profilbild bzw. Initialen und Namen, Verwalter zuerst und als „Verwalter" gekennzeichnet; wer nicht Teilnehmer ist, bekommt die Liste nicht (serverseitig geprüft, AC-21 gilt weiter)
- [ ] **AC-26** — Angenommen ein Mitglied ist Verwalter einer Gruppe, wenn es „Gruppe löschen" wählt, dann fragt eine Rückfrage nach, die sagt, dass alle Nachrichten für alle Mitglieder endgültig verschwinden; nach dem Bestätigen sind Gruppe, Nachrichten, Teilnahmen, Anfragen und Gruppenbild gelöscht und das Mitglied landet in der Gruppenübersicht mit der Meldung „Gruppe gelöscht"; „Abbrechen" ändert nichts; Nicht-Verwalter werden serverseitig abgelehnt
- [ ] **AC-27** — Angenommen ein Mitglied legt eine Gruppe an oder ist ihr Verwalter, wenn es ein Gruppenbild (JPG, PNG oder WebP, höchstens 5 MB) hochlädt und den Ausschnitt wählt (wie beim Profilfoto), dann erscheint das Bild auf der Gruppenkarte, in der Chatliste und im Kopf des Gruppenchats; Verwalter können es ersetzen oder entfernen; ohne Bild bleibt die Kategorie-Fläche mit Icon
- [ ] **AC-28** — Angenommen jemand ist nicht eingeloggt, wenn er die Adresse eines Gruppenbilds aufruft, dann bekommt er es nicht; Gruppenbilder werden beim Hochladen verkleinert und ohne versteckte Bildinformationen (z. B. GPS) gespeichert *(aus der Datenschutz-Prüfung)*
- [ ] **AC-29** — Angenommen ein Verwalter lädt ein Gruppenbild hoch, wenn das Hochladen-Fenster offen ist, dann steht dort: nur Bilder, an denen du die Rechte hast, und Personen nur mit ihrem Einverständnis *(aus der Datenschutz-Prüfung)*
- [ ] **AC-30** — Angenommen ein Gruppenbild wird ersetzt oder entfernt oder die Gruppe gelöscht, wenn das gespeichert ist, dann ist auch die alte Bilddatei gelöscht *(aus der Datenschutz-Prüfung, Art. 5 Abs. 1 lit. e DSGVO)*
- [ ] **AC-31** — Angenommen ein Mitglied sieht in den Chats den Namen oder das Bild einer Person (Kopf eines Einzelchats, Absender in Gruppenchats, Mitgliederliste, Anfragen), wenn es darauf klickt oder es per Tastatur auswählt, dann öffnet sich ihr Profil als Dialog wie im Mitgliederverzeichnis (nur freigegebene Felder, „Nachricht schreiben"); wo ein ganzer Eintrag schon ein Link ist (z. B. ein Chat in der Chatliste), öffnet der Klick weiterhin den Chat – keine Links in Links
- [ ] **AC-32** — Angenommen ein Mitglied ist in einem Einzelchat, wenn es im Chat-Menü „Chat löschen" wählt, dann fragt eine Rückfrage nach, die sagt, dass der Verlauf nur bei ihm verschwindet und die andere Person ihn behält; nach dem Bestätigen verschwindet der Chat aus seiner Liste und es landet in der Chatliste mit der Meldung „Chat gelöscht"; „Abbrechen" ändert nichts
- [ ] **AC-33** — Angenommen ein Mitglied hat einen Einzelchat gelöscht, wenn danach jemand in diesem Chat schreibt, dann erscheint der Chat wieder in seiner Liste, aber nur mit den Nachrichten ab dem Löschen; die älteren bleiben für ihn verborgen, auch über die Schnittstelle (serverseitig geprüft)
- [ ] **AC-34** — Angenommen beide Personen haben einen Einzelchat gelöscht und seitdem hat niemand geschrieben, wenn die zweite Person löscht, dann werden der Chat und alle seine Nachrichten endgültig gelöscht *(Datensparsamkeit, Art. 5 Abs. 1 lit. c und e DSGVO)*
- [ ] **AC-35** — Angenommen ein Mitglied hat den Chat-Hinweis noch nicht bestätigt, wenn es „Chats" oder „Gruppenchats" (oder einen einzelnen Chat) öffnet, dann sieht es statt Liste, Nachrichten und Gruppen nur einen Hinweis: Nachrichten sind auf dem Weg und auf dem Server geschützt, aber nicht Ende-zu-Ende verschlüsselt; keine sensiblen Daten wie Bankverbindungen, Passwörter, Ausweis- oder Gesundheitsdaten teilen; Link zur Datenschutzerklärung; Knopf „Verstanden, weiter" *(aus der Datenschutz-Prüfung, Art. 13 DSGVO)*
- [ ] **AC-36** — Angenommen das Mitglied klickt „Verstanden, weiter", wenn die Bestätigung gespeichert ist, dann öffnet sich die Chat-Funktion und der Hinweis erscheint für dieses Konto nicht mehr; der Zeitpunkt wird am Profil gespeichert und verschwindet mit dem Konto
- [ ] **AC-37** — Angenommen ein Mitglied hat den Hinweis nicht bestätigt, wenn es über die Schnittstelle Chats lesen, Nachrichten senden, einen Chat öffnen oder einer Gruppe beitreten will, dann wird das serverseitig abgelehnt
- [ ] **AC-38** — Angenommen der Hinweis ist bestätigt, wenn ein Mitglied in einem Chat schreibt, dann steht über dem Eingabefeld dauerhaft ein kurzer Hinweis „Nicht Ende-zu-Ende verschlüsselt – teil hier keine sensiblen Daten."
- [ ] **AC-39** — Angenommen ein Mitglied öffnet „Chats", wenn die Seite angezeigt wird, dann gibt es kein Plus-Symbol; einen neuen Chat beginnt es über das Suchfeld (Platzhalter „Name eingeben, um einen Chat zu starten …", wie AC-15) oder über „Nachricht schreiben" im Mitgliederverzeichnis
- [ ] **AC-40** — Angenommen ein Mitglied zeigt mit der Maus auf den Namen oder das Profilbild einer Person im Chat (Kopfzeile, Nachrichten, Teilnehmerliste), wenn es darüberfährt oder per Tastatur dorthin springt, dann wird der Name unterstrichen, das Bild bekommt einen roten Ring, der Zeiger wird zur Hand und ein Tooltip sagt „Profil von … ansehen"
- [ ] **AC-41** — Angenommen ein Mitglied sucht in den Chats nach einem Namen, wenn es „lea", „Lea" oder „LEA" eingibt, dann findet es jeweils dieselben Unterhaltungen und Mitglieder (Groß- und Kleinschreibung egal)

## Edge Cases
- **EC-1** — Angenommen das Netzwerk fällt beim Senden aus, wenn das Mitglied sendet, dann steht „Nicht gesendet – erneut versuchen" an der Nachricht und der Text geht nicht verloren
- **EC-2** — Angenommen ein Mitglied klickt doppelt auf Senden, wenn beide Klicks ankommen, dann entsteht nur eine Nachricht
- **EC-3** — Angenommen zwei Personen schreiben gleichzeitig, wenn beide senden, dann erscheinen beide in einer einheitlichen Reihenfolge bei allen
- **EC-4** — Angenommen zwei Mitglieder starten gleichzeitig einen Einzelchat miteinander, wenn beide anlegen, dann entsteht nur ein Chat
- **EC-5** — Angenommen ein Chat hat noch keine Nachrichten, wenn er geöffnet wird, dann erscheint ein Hinweis „Schreib die erste Nachricht"
- **EC-6** — Angenommen die Echtzeitverbindung bricht ab, wenn sie wieder steht, dann werden verpasste Nachrichten nachgeladen
- **EC-7** — Angenommen eine Nachricht enthält HTML oder Skripte, wenn sie angezeigt wird, dann wird sie als Text dargestellt
- **EC-8** — Angenommen der letzte Verwalter verlässt seine Gruppe (oder löscht sein Konto), wenn noch andere Teilnehmer da sind, dann wird das am längsten dabei gewesene Mitglied Verwalter; verlässt die letzte Person die Gruppe, wird sie gelöscht _(neu gefasst 2026-11-16: mehrere Verwalter)_
- **EC-9** — Angenommen ein Gruppenname ist schon vergeben (ohne Groß-/Kleinschreibung), wenn ein Mitglied erstellen will, dann erscheint am Feld „Diesen Namen gibt es schon" und nichts wird angelegt
- **EC-10** — Angenommen ein Mitglied klickt „Anfragen" doppelt, wenn beide Klicks ankommen, dann entsteht nur eine Anfrage
- **EC-11** — Angenommen eine Anfrage wurde abgelehnt, wenn das Mitglied die Gruppe wieder sieht, dann kann es erneut anfragen
- **EC-12** — Angenommen ein Verwalter löscht eine Gruppe, wenn andere sie gerade geöffnet haben, dann sehen sie beim nächsten Laden oder Senden „Diese Gruppe gibt es nicht mehr" mit einem Weg zur Gruppenübersicht
- **EC-13** — Angenommen zwei Verwalter löschen eine Gruppe gleichzeitig, wenn beide bestätigen, dann wird sie einmal gelöscht und beide landen ohne Fehlermeldung in der Übersicht
- **EC-14** — Angenommen ein Gruppenbild ist zu groß oder keine Bilddatei, wenn der Verwalter es hochlädt, dann erscheint eine verständliche Meldung und das bisherige Bild bleibt
- **EC-15** — Angenommen eine Person hat ihr Konto gelöscht („Ehemaliges Mitglied"), wenn ihr Name im Chat steht, dann ist er nicht anklickbar
- **EC-16** — Angenommen ein Mitglied klickt auf den eigenen Namen oder das eigene Bild, wenn der Dialog öffnet, dann zeigt er das eigene Profil ohne „Nachricht schreiben"
- **EC-17** — Angenommen ein Mitglied hat einen Einzelchat gelöscht, wenn es der Person über das Verzeichnis oder die Suche wieder schreibt, dann öffnet sich derselbe Chat leer (ohne die alten Nachrichten); es entsteht kein zweiter
- **EC-18** — Angenommen die andere Person schreibt genau, während das Mitglied löscht, wenn ihre Nachricht nach dem Löschen ankommt, dann erscheint der Chat mit dieser Nachricht wieder
- **EC-19** — Angenommen das Speichern der Bestätigung scheitert, wenn das Mitglied „Verstanden, weiter" klickt, dann bleibt der Hinweis stehen und es erscheint „Das hat nicht geklappt. Bitte versuch es noch einmal."
- **EC-20** — Angenommen das Mitglied kommt über „Nachricht schreiben" (Verzeichnis, Profil-Dialog) zum ersten Mal in die Chats, wenn es den Hinweis noch nicht bestätigt hat, dann sieht es zuerst den Hinweis und nach dem Bestätigen den gewünschten Chat

## Technical Requirements
- Datenschutz: Private Nachrichten nie öffentlich, nur Teilnehmende lesen sie (Row Level Security)
- Performance: Nachricht erscheint bei Empfängern in unter 2 Sekunden

## Open Questions
- [x] Wie lange werden Nachrichten aufbewahrt (Löschfrist)? → Solange der Chat besteht (AC-24, 2026-11-16)
- [ ] Maximale Gruppengröße? (vorerst keine Grenze)
- [x] Wer darf Gruppen löschen oder umbenennen (nur Verwalter?) und gibt es mehrere Verwalter? → Mehrere Verwalter; alle Verwalter dürfen umbenennen und Anfragen bearbeiten (AC-22, 2026-11-16)
- [x] Wer prüft Meldungen (Moderation ist hier nicht im Umfang)? → Eine (künftige) studentische Hilfskraft bekommt jede Meldung per Mail; Sperren o. Ä. entscheidet sie außerhalb der Plattform (AC-23, 2026-11-16)

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| Nur Text | Laut PRD keine Anrufe, einfacher Datenschutz | 2026-11-04 |
| Ungelesen-Zähler im Dashboard | Sichtbarkeit des Systemstatus (Heuristik 1) | 2026-11-04 |
| Melden und Stummschalten schon in der ersten Version | Schutz vor Belästigung in einer privaten Community | 2026-11-04 |
| Chats und Gruppen nach Wireframe; gleich echt (Datenbank, Echtzeit), keine Demo-Phase | Vom Team entschieden (2026-11-16) | 2026-11-16 |
| Mein Profil (PROJ-4) wird vor den Chats gebaut | Chats brauchen echte Namen; E-Mail-Adressen sollen nicht sichtbar sein | 2026-11-16 |
| Gruppen sind offen oder privat; privat = Anfrage, der Verwalter bestätigt (AC-16, AC-19, AC-20) | Vom Team gewählt; private Gruppen bleiben auffindbar, ihr Inhalt nicht | 2026-11-16 |
| Gruppen werden über Kategorie und Beitritt gebildet statt durch Einladen beim Anlegen (AC-6 ersetzt) | Wireframe: Gruppen entdecken und beitreten | 2026-11-16 |
| Kein Online-Status, keine Anruf-/Video-Buttons, keine Anhänge | Datensparsamkeit, PRD-Nicht-Ziele | 2026-11-16 |
| Kategorie-Fläche mit Icon statt Gruppenfoto; keine „Empfehlungen" | Kein Upload, keine Bildmoderation | 2026-11-16 |
| Wer in einer Gruppe ist, sehen nur ihre Teilnehmer (AC-21) | Gruppenzugehörigkeit (z. B. Region) verrät etwas über Personen | 2026-11-16 |
| Mehrere Verwalter pro Gruppe (AC-22, EC-8 neu gefasst) | Vom Team gewünscht | 2026-11-16 |
| Meldungen per Mail an eine studentische Hilfskraft, Versand über Brevo (EU) (AC-23) | Vom Team gewählt; Brevo verschickt später auch die Login-Mails | 2026-11-16 |
| Nachrichten bleiben, solange der Chat besteht (AC-24) | Vom Team gewählt | 2026-11-16 |
| Gruppenmitglieder sehen die Mitgliederliste ihrer Gruppe (AC-25); Außenstehende weiterhin nicht | Vom Team gewünscht; Gruppenzugehörigkeit bleibt privat (AC-21) | 2026-11-17 |
| Alle Verwalter dürfen die Gruppe löschen und das Gruppenbild ändern (AC-26, AC-27); der Ersteller ist der erste Verwalter | Vom Team gewählt; sonst wäre eine Gruppe nach Austritt oder Kontolöschung des Erstellers nie mehr löschbar | 2026-11-17 |
| Gruppenbild auf Karte, in der Chatliste und im Chat-Kopf, für alle eingeloggten Mitglieder sichtbar (AC-27); ersetzt „Kategorie-Fläche mit Icon statt Gruppenfoto" vom 2026-11-16 – ohne Bild bleibt die Kategorie-Fläche | Vom Team gewünscht | 2026-11-17 |
| Profil per Klick auf Name oder Bild als Dialog wie im Verzeichnis (AC-31), wie schon in Insights (PROJ-9 AC-13) | Vom Team gewählt: man bleibt im Chat bzw. Beitrag | 2026-11-17 |
| Einzelchats lassen sich löschen – nur für die eigene Seite, über das Chat-Menü mit Rückfrage (AC-32, AC-33); haben beide gelöscht, verschwindet der Chat ganz (AC-34) | Vom Team gewählt; niemand verliert ungefragt den Verlauf der anderen Person | 2026-11-17 |
| Vor dem ersten Chat einmal pro Konto ein Hinweis zur fehlenden Ende-zu-Ende-Verschlüsselung und zu sensiblen Daten, ohne Bestätigung keine Chat-Funktion (AC-35 bis AC-38) | Vom Team gewünscht; Transparenz (Art. 13 DSGVO) und Schutz vor dem Teilen sensibler Daten | 2026-11-17 |
| Plus-Symbol „Neuer Chat" entfernt, die Suche sagt selbst, dass man darüber Chats startet (AC-39) | Usertesting 2026-12-07: das Symbol sprang nur ins Suchfeld und wurde nicht verstanden; das Team will es nicht mit einer eigenen Funktion ersetzen | 2026-12-07 |
| Hover-Effekt und Tooltip an Namen und Bildern (AC-40); Suche unabhängig von Groß-/Kleinschreibung festgeschrieben (AC-41) | Usertesting: nicht klar, dass man zum Profil kommt | 2026-12-07 |
