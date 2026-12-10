# PROJ-2: Benutzerkonto & Login

## Dependencies
- Keine (Grundlage für PROJ-3 bis PROJ-9)
- Die öffentliche Startseite (PROJ-1) beschreibt diesen Ablauf in „So geht's" und im FAQ; beide müssen zu dieser Spec passen.

## User Stories
- Als Studi oder Alumni möchte ich mich mit meiner E-Mail-Adresse und einem eigenen Passwort registrieren und die Adresse per Link bestätigen, damit ich Mitglied werde.
- Als Mitglied möchte ich mich mit E-Mail und Passwort anmelden.
- Als Mitglied möchte ich ein vergessenes Passwort per E-Mail-Link neu setzen können, damit ich mein Konto nicht verliere.
- Als Mitglied möchte ich mich abmelden können, damit niemand sonst auf mein Konto zugreift.
- Als Mitglied möchte ich sicher sein, dass nur ich meine Daten ändern kann.
- Als Mitglied möchte ich mein Konto mit allen Daten löschen können.

## Out of Scope
- Anmeldung per E-Mail-Link ohne Passwort und Anmeldung über Fremdkonten (Google, LinkedIn)
- Zwei-Faktor-Anmeldung
- Rollen (Admin, Moderation)
- Profilpflege (PROJ-4)
- Prüfung der Hochschulzugehörigkeit und Freischaltung – den Link zur Website bekommen nur Studis und Alumni
- Passwort ändern im eingeloggten Zustand (kommt mit den Kontoeinstellungen; bis dahin über „Passwort vergessen")

## Acceptance Criteria

- [ ] **AC-1** — Angenommen ein Besucher gibt eine gültige E-Mail-Adresse und ein Passwort mit mindestens 8 Zeichen ein und bestätigt die Nutzungsbedingungen, wenn er „Registrieren" klickt, dann sieht er auf der Seite den Hinweis, dass eine Bestätigungsmail unterwegs ist, und erhält eine E-Mail mit Bestätigungslink _(neu gefasst 2026-11-13)_
- [ ] **AC-2** — Angenommen ein Besucher öffnet den Bestätigungslink aus der E-Mail, wenn der Link gültig ist, dann ist seine Adresse bestätigt, er ist eingeloggt und sein Profil-Grundeintrag existiert _(neu gefasst 2026-11-13)_
- [ ] **AC-3** — Angenommen ein Besucher gibt eine ungültige E-Mail-Adresse ein, wenn er tippt oder absendet, dann erscheint „Bitte gib eine gültige E-Mail-Adresse ein"
- [ ] **AC-4** — Angenommen ein Bestätigungs- oder Passwort-Link ist abgelaufen oder bereits benutzt, wenn er geöffnet wird, dann sieht der Nutzer eine verständliche Meldung und kann einen neuen Link anfordern _(neu gefasst 2026-11-13)_
- [ ] **AC-5** — Angenommen ein Mitglied ist eingeloggt, wenn es „Abmelden" klickt, dann ist die Sitzung beendet und geschützte Seiten leiten zum Login
- [ ] **AC-6** — Angenommen ein Besucher ist nicht eingeloggt, wenn er eine geschützte Seite aufruft, dann wird er zum Login geleitet und kommt nach dem Login zur gewünschten Seite
- [ ] **AC-7** — Angenommen ein Mitglied ist eingeloggt, wenn es Daten eines anderen Mitglieds ändern oder nicht freigegebene Felder lesen will (auch direkt über die Schnittstelle), dann wird dies serverseitig abgelehnt
- [ ] **AC-8** — Angenommen für dieselbe E-Mail-Adresse gab es 5 fehlgeschlagene Anmeldeversuche oder 5 Link-Anfragen (Bestätigung, Passwort vergessen) innerhalb von 15 Minuten, wenn ein weiterer Versuch erfolgt, dann wird er abgelehnt und der Nutzer sieht, dass er es in 15 Minuten erneut versuchen kann _(neu gefasst 2026-11-13; gilt für die Anmeldung über die App – für den direkten Weg zu Supabase siehe AC-21, 2026-12-07)_
- [ ] **AC-9** — Angenommen von derselben Adresse (IP) kommen mehr als 20 Anfragen pro Stunde an Registrieren, Anmelden oder Passwort vergessen, wenn eine weitere erfolgt, dann wird sie abgelehnt _(neu gefasst 2026-11-13)_
- [ ] **AC-10** — Angenommen jemand meldet sich an, registriert sich oder fordert „Passwort vergessen" an, wenn die Antwort angezeigt wird, dann verrät sie nicht, ob es ein Konto zur Adresse gibt: Falsches Passwort und unbekannte Adresse ergeben dieselbe Meldung „E-Mail oder Passwort stimmt nicht", und Registrieren sowie Passwort vergessen zeigen für bekannte und unbekannte Adressen dieselbe Bestätigung _(neu gefasst 2026-11-13)_
- [ ] **AC-11** — Angenommen ein Skript ruft die Formulare Registrieren, Anmelden oder Passwort vergessen massenhaft auf, wenn es Anfragen sendet, dann verhindert ein CAPTCHA die automatische Nutzung _(neu gefasst 2026-11-13)_
- [ ] **AC-12** — Angenommen ein Formular wird abgeschickt, wenn es sendet, dann geschieht dies per POST, und weder E-Mail-Adresse noch Passwort stehen je in der URL _(neu gefasst 2026-11-13)_
- [ ] **AC-13** — Angenommen ein Mitglied ist eingeloggt, wenn es „Konto löschen" wählt und bestätigt, dann sind Konto, Profil und alle seine Daten innerhalb von 30 Tagen gelöscht und es wird abgemeldet *(aus der Datenschutz-Prüfung)*
- [ ] **AC-14** — ~~Angenommen ein Mitglied ist eingeloggt, wenn es „Meine Daten herunterladen" wählt, dann erhält es seine gespeicherten Daten in maschinenlesbarer Form~~ _(gestrichen 2026-11-16 auf Wunsch des Teams: Auskunft und Datenkopie gibt es auf Anfrage per E-Mail an den Verantwortlichen, siehe `docs/privacy.md`)_
- [ ] **AC-15** — Angenommen ein Besucher registriert sich, wenn er das Formular sieht, dann steht dort ein Hinweis auf die Datenschutzerklärung, und er muss die Nutzungsbedingungen bestätigen *(aus der Datenschutz-Prüfung)*
- [ ] **AC-16** — Angenommen ein Besucher wählt ein Passwort mit weniger als 8 Zeichen, wenn er tippt oder absendet, dann erscheint „Dein Passwort braucht mindestens 8 Zeichen" und die Registrierung wird nicht abgeschickt
- [ ] **AC-17** — Angenommen jemand hat sich registriert, aber die Adresse noch nicht bestätigt, wenn er sich mit E-Mail und Passwort anmeldet, dann wird er nicht eingeloggt, sieht den Hinweis, die Mail zu bestätigen, und kann den Bestätigungslink erneut anfordern
- [ ] **AC-18** — Angenommen ein Mitglied hat sein Passwort vergessen, wenn es auf „Passwort vergessen" seine E-Mail eingibt, dann erhält es eine Mail mit einem Link; über diesen Link setzt es ein neues Passwort (mindestens 8 Zeichen) und kann sich damit anmelden; das alte Passwort gilt danach nicht mehr
- [ ] **AC-19** — Angenommen ein Besucher füllt ein Passwortfeld aus, wenn er tippt, dann ist die Eingabe verdeckt, er kann sie über „Passwort anzeigen" sichtbar machen, und der Passwort-Manager des Browsers kann das Feld ausfüllen und speichern
- [ ] **AC-20** — Angenommen ein Mitglied ist auf „Mein Profil", wenn es die Konto-Einstellungen sieht, dann ist „Abmelden" die sichtbare Kachel und „Konto löschen" nur ein dezenter Textlink darunter; der Link öffnet dieselbe Rückfrage wie bisher (AC-13)
- [ ] **AC-21** — Angenommen jemand umgeht die App und meldet sich direkt bei Supabase mit dem öffentlichen Schlüssel an, wenn er Passwörter durchprobiert, dann verlangt jeder Versuch ein gelöstes Turnstile-Token und Supabase begrenzt je IP auf 150 Anmelde- und Registrierungsversuche pro 5 Minuten _(geändert 2026-12-07 von 10: alle Anmeldungen über die App kommen von der IP des Servers und teilen sich diese Grenze, QA BUG-14)_; eine Sperre je Konto gibt es auf diesem Weg nicht – ein vom Team bewusst angenommenes Restrisiko, weil die dafür nötige Funktion (Password Verification Hook) nur im Team-Tarif von Supabase verfügbar ist
- [ ] **AC-22** — Angenommen jemand schickt das Registrierungsformular ab, wenn die Bestätigung erscheint, dann nennt der Text zusätzlich den Weg für den Fall, dass zu dieser Adresse schon ein bestätigtes Konto besteht (direkt anmelden oder „Passwort vergessen"), ohne zu verraten, ob das bei dieser Adresse tatsächlich zutrifft – gilt zusammen mit AC-10 _(neu, 2026-12-10)_
- [ ] **AC-23** — Angenommen jemand hat auf „Anmelden" schon eine E-Mail-Adresse eingegeben, wenn die Anmeldung fehlschlägt und er auf „Passwort vergessen" klickt, dann steht die Adresse auf der Passwort-vergessen-Seite schon im E-Mail-Feld, ohne dass sie durch die URL übertragen wird _(neu, 2026-12-10)_

## Edge Cases
- **EC-1** — Angenommen ein Nutzer fordert zweimal schnell einen Bestätigungs- oder Passwort-Link an, wenn beide Mails ankommen, dann ist nur der neueste Link gültig
- **EC-2** — Angenommen der Bestätigungslink wird auf einem anderen Gerät geöffnet als dem, auf dem registriert wurde, wenn er geklickt wird, dann ist die Adresse bestätigt und auf diesem Gerät startet die Sitzung
- **EC-3** — Angenommen der Mailversand schlägt fehl oder das Netzwerk fällt aus, wenn der Nutzer absendet, dann sieht er eine verständliche Fehlermeldung und kann es erneut versuchen
- **EC-4** — Angenommen ein Nutzer klickt doppelt auf „Registrieren", wenn beide Klicks ankommen, dann entsteht nur ein Konto und nur eine Mail wird verschickt
- **EC-5** — Angenommen ein Mitglied löscht sein Konto, wenn es Chats und Beiträge hatte, dann werden seine Nachrichten und Beiträge entfernt oder anonymisiert (genaue Regel in `/architecture`)
- **EC-6** — Angenommen die Sitzung läuft ab, wenn das Mitglied eine Aktion ausführt, dann wird es zum Login geleitet, ohne dass eingegebene Daten ohne Hinweis verloren gehen
- **EC-7** — Angenommen jemand registriert sich mit einer Adresse, für die es schon ein Konto gibt, wenn er absendet, dann sieht er dieselbe Bestätigung wie bei einer neuen Adresse, und es entsteht kein zweites Konto

## Technical Requirements
- Security: Zugriff wird in jedem Request und zusätzlich in der Datenbank geprüft (Row Level Security)
- Security: Passwörter werden nie im Klartext gespeichert oder protokolliert (das übernimmt die Anmeldung von Supabase)
- Datenschutz: GDPR; Daten in der EU (Frankfurt); E-Mail-Versand über einen EU-konformen Dienst

## Open Questions
- [x] Soll die Registrierung auf bestimmte E-Mail-Domains (z. B. `@dhbw-mannheim.de`) beschränkt werden? → Nein, keine Beschränkung und keine Freischaltung: Den Link zur Website bekommen nur Studis und Alumni (2026-11-13)
- [ ] Welche Regel gilt für Nachrichten gelöschter Konten (löschen oder anonymisieren)?
- [ ] Texte für Nutzungsbedingungen und Datenschutzerklärung (rechtlich zu klären)
- [ ] Prüfung auf bekannte, geleakte Passwörter: gibt es bei Supabase nur im kostenpflichtigen Pro-Tarif. Vorschlag aus `/architecture`: vorerst aus, einschalten mit Pro-Tarif – Entscheidung des Teams

## Decision Log

### Product Decisions
| Decision | Rationale | Date |
|----------|-----------|------|
| ~~Anmeldung nur per E-Mail-Link~~ – ersetzt am 2026-11-13 | So im PRD festgelegt, kein Passwort nötig | 2026-11-04 |
| 5 Versuche / 15 Minuten pro E-Mail, 20 pro Stunde pro IP | Standardwerte gegen automatisiertes Raten, Zahlen zu bestätigen | 2026-11-04 |
| AC-8 bis AC-12 sind Missbrauchsschutz, AC-13 bis AC-15 kommen aus dem Datenschutz | Gehören zu einem fertigen Login und sind nicht optional | 2026-11-04 |
| Registrierung mit E-Mail + Passwort, Bestätigung der Adresse per Link (kein Code); Anmeldung danach nur mit E-Mail + Passwort | Vom Team so entschieden; ein Weg für alle, wie auf der Startseite beschrieben (PROJ-1) | 2026-11-13 |
| „Passwort vergessen" per Mail-Link (AC-18) | Ohne diesen Weg wäre ein vergessenes Passwort ein verlorenes Konto | 2026-11-13 |
| Passwort mindestens 8 Zeichen, keine Pflicht zu Sonderzeichen (AC-16) | Länge schützt besser als Komplexitätsregeln und ist nutzerfreundlicher | 2026-11-13 |
| Keine Domain-Beschränkung, keine Freischaltung | Nur Studis und Alumni bekommen den Link zur Website | 2026-11-13 |
| Missbrauchsschutz (AC-8 bis AC-11) gilt jetzt auch für Passwort-Anmeldung und Passwort vergessen | Eine Passwort-Anmeldung ohne Begrenzung lässt sich durch Raten knacken | 2026-11-13 |
| „Meine Daten herunterladen" entfällt (AC-14 gestrichen) | Vom Team so entschieden. Das Recht auf Auskunft und Datenkopie (Art. 15, 20 DSGVO) bleibt bestehen und wird auf Anfrage per E-Mail innerhalb eines Monats erfüllt | 2026-11-16 |
| „Konto löschen" als Textlink statt roter Kachel (AC-20) | Usertesting: die Funktion war zu prominent | 2026-12-07 |
| Sperre je Konto nur auf dem App-Weg; direkter Supabase-Weg geschützt durch Turnstile und IP-Grenze, Restrisiko angenommen (AC-8 eingegrenzt, AC-21; QA BUG-1) | Der Password Verification Hook, der jede Passwortprüfung abfangen könnte, gibt es nur im Team-Tarif (mehrere hundert Dollar im Monat); für ein kleines Alumni-Netzwerk mit Bot-Schutz bei jedem Versuch vertretbar | 2026-12-07 |
| Supabase-Grenze je IP auf 150 je 5 Minuten statt 10 (AC-21) | Die App ruft Supabase vom Server aus auf; die Grenze gilt deshalb für alle Nutzer zusammen (QA BUG-14). Die Sperren je Konto und je Nutzer-IP macht die App selbst | 2026-12-07 |
| Supabase-Grenze für Token-Verifikationen auf 150 je 5 Minuten (QA BUG-16) | Wie bei BUG-14: alle Bestätigungen und Passwort-Resets kommen von der Server-IP und teilen sich die Grenze | 2026-12-07 |
| Registrierungs-Bestätigung nennt zusätzlich „direkt anmelden oder Passwort vergessen" für den Fall eines bereits bestehenden Kontos, statt zu sagen, ob eins existiert (AC-22) | Ein Mitglied, das sich mit einer schon bestätigten Adresse erneut registriert, bekommt laut AC-10/EC-7 bewusst keine neue Mail und würde sonst grundlos auf eine wartet; eine Aussage, ob ein Konto existiert, würde Account-Enumeration ermöglichen (Sicherheitsregel des Projekts) – deshalb ein neutraler Hinweis für alle statt einer gezielten Meldung | 2026-12-10 |
| E-Mail-Übernahme von Anmelden zu Passwort vergessen läuft über `sessionStorage`, nicht über einen URL-Parameter (AC-23) | Die Sicherheitsregeln des Projekts verbieten PII in der URL (Browser-Verlauf, Server-Logs, Referrer); `sessionStorage` ist rein clientseitig und erreicht den Server nie | 2026-12-10 |
