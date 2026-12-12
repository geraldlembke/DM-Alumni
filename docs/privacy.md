# Datenschutz-Übersicht – was digital.connect mit personenbezogenen Daten macht

> Die ehrliche Übersicht, welche personenbezogenen Daten das Produkt verarbeitet, warum und wie lange.
>
> - Angelegt und aktuell gehalten von `/dsgvo`, ein Eintrag pro Zweck.
> - Wächst mit dem Produkt: Ändert ein Feature, was gespeichert wird, ändert sich auch sein Eintrag.
> - Flughöhe: Zwecke, Rechtsgrundlagen, Fristen, wer sonst die Daten sieht. Feld-Details stehen in `docs/data-model.md` und den Feature-Designs.
>
> Entspricht in etwa dem Verzeichnis von Verarbeitungstätigkeiten (Art. 30 DSGVO), ist aber ein technisches Arbeitsdokument, keine rechtliche Erklärung. Das letzte Wort haben eine Anwältin bzw. ein Anwalt oder der Datenschutzbeauftragte.

**Anwendbares Recht:** DSGVO (EU/DE) – `.ai-eng-kit` → `law: ["gdpr"]`
**Datenschutz-Haltung:** standard (`docs/PRD.md` → Rahmenbedingungen)
**Verantwortlicher:** der Studiengangsleiter Digitale Medien (MMK/MPG) als Privatperson, nicht die DHBW Mannheim (vom Team bestätigt 2026-11-16); Name und Anschrift für Impressum und Datenschutzerklärung noch einzutragen
**Zuletzt geprüft:** 2026-11-16 (`/dsgvo PROJ-4`)

---

## Verarbeitungstätigkeiten

| Zweck | Daten | Wessen | Rechtsgrundlage | Aufbewahrung | Beteiligte Dienste |
|-------|-------|--------|-----------------|--------------|--------------------|
| Benutzerkonten betreiben (PROJ-2) | E-Mail, Passwort-Hash, Bestätigungs- und Anmeldezeitpunkte, Zeitpunkt der Zustimmung zu den Nutzungsbedingungen | registrierte Mitglieder | Art. 6 Abs. 1 lit. b DSGVO (Mitgliedschaft) | bis zur Kontolöschung | Supabase (EU), Brevo (Bestätigungs- und Passwort-Mail) |
| Schutz vor Passwort-Raten und Bots (PROJ-2) | Hash von E-Mail bzw. IP, Zähler, Ablaufzeit; beim Bot-Schutz IP und Browser-Merkmale | alle, die sich anmelden oder registrieren | Art. 6 Abs. 1 lit. f DSGVO (Schutz der Konten) | Zähler 15 Min. bzw. 1 Stunde | Supabase (EU), Cloudflare Turnstile |
| Chats und Gruppenchats (PROJ-7) | Nachrichten (Text), Teilnahmen, Rollen, Beitrittsanfragen, Lesestand, Löschzeitpunkt je Teilnahme, Zeitpunkt der Bestätigung des Chat-Hinweises | Mitglieder | Art. 6 Abs. 1 lit. b DSGVO (Austausch ist Zweck der Mitgliedschaft) | solange der Chat besteht; bei Kontolöschung werden Nachrichten anonymisiert („Ehemaliges Mitglied"), Einzelchats ohne verbleibende Konten gelöscht | Supabase (EU) |
| Gruppenbilder (PROJ-7) | Bild der Gruppe (verkleinert, ohne Metadaten), wer es hochgeladen hat | Verwalter der Gruppe; auf Bildern evtl. weitere Personen | Art. 6 Abs. 1 lit. b DSGVO (Austausch ist Zweck der Mitgliedschaft); abgebildete Dritte: Einverständnis holt der Verwalter ein (Hinweis beim Hochladen) | bis ein Verwalter das Bild ersetzt, entfernt oder die Gruppe löscht | Supabase (EU): Storage |
| Meldungen gegen Belästigung (PROJ-7) | meldende und gemeldete Person, Chat, Grund, Zeitpunkt | Mitglieder | Art. 6 Abs. 1 lit. f DSGVO (Schutz der Community) | 6 Monate nach Bearbeitung, dann gelöscht (Team, 2026-12-12) | Supabase (EU), Brevo (Mail an die Moderation) |
| Wissensbeiträge mit Bildern (PROJ-9) | Titel, Text, Thema, Bilder (verkleinert, ohne Metadaten), Autor:in, Zeitpunkte | Mitglieder; auf Bildern evtl. weitere Personen | Art. 6 Abs. 1 lit. b DSGVO (Austausch ist Zweck der Mitgliedschaft); abgebildete Dritte: Einverständnis holt die Autorin / der Autor ein (Hinweis beim Hochladen) | bis die Autorin / der Autor den Beitrag oder das Konto löscht | Supabase (EU): Datenbank und Storage |
| Eigenes Profil zeigen, damit Mitglieder sich finden (PROJ-4) | Pflicht: Vorname, Nachname, Studiengang, Jahrgang (Studienbeginn). Freiwillig: Beruf/Firma, Kurzvorstellung, LinkedIn-Link, Interessen, Stadt, Profilfoto; Sichtbarkeits-Einstellungen | registrierte Mitglieder | Art. 6 Abs. 1 lit. b DSGVO (Zweck der Mitgliedschaft: gefunden werden); freiwillige Felder entscheidet das Mitglied selbst und kann sie jederzeit entfernen | bis das Mitglied das Feld leert bzw. das Foto entfernt, spätestens bis zur Kontolöschung; Konten werden nicht wegen Inaktivität gelöscht (Entscheidung des Teams 2026-11-16) | Supabase (EU): Datenbank und Storage |

## Besondere Kategorien (Art. 9 DSGVO)

- Keine geplant. **Aber:** Die freie Kurzvorstellung kann Gesundheit, Religion o. Ä. enthalten, wenn Mitglieder sie selbst hineinschreiben. Ein Hinweis am Feld lenkt davon weg (vorgeschlagen als AC).
- Profilfotos sind keine biometrischen Daten im Sinne von Art. 9, solange sie nicht zur eindeutigen Identifizierung technisch ausgewertet werden (ErwG 51). Es gibt keine Gesichtserkennung und soll keine geben.

## Auftragsverarbeiter

| Dienst | Was er verarbeitet | Region | AVV unterschrieben | Außerhalb sicherer Drittländer? |
|--------|--------------------|--------|--------------------|---------------------------------|
| Supabase | alle App-Daten: Konten, Profile, Fotos, später Chats | eu-central-1 (Frankfurt), Testprojekt am 2026-11-16 geprüft; Live-Projekt noch nicht angelegt | ☐ | US-Unternehmen, Hosting in der EU |
| Cloudflare (Turnstile) | IP und Browser-Merkmale beim Anmelden und Registrieren | weltweit | ☐ | US-Unternehmen (EU-US Data Privacy Framework prüfen) |
| Brevo | Mails: Bestätigungs- und Passwort-Mail (PROJ-2), Meldungen an die Moderation (PROJ-7) | EU (Frankreich) | ☐ | nein |
| Hostinger | Anfragen, Server-Logs | EU, Rechenzentrum beim Buchen wählen (gewählt 2026-12-07) | ☐ | nein, wenn EU-Rechenzentrum |

## Betroffenenrechte – wie die Plattform sie erfüllt

Frist: **ein Monat** (Art. 12 Abs. 3 DSGVO), bei komplexen Fällen um zwei Monate verlängerbar, wenn man das innerhalb des ersten Monats mitteilt.

| Recht | DSGVO | Wie die Plattform es erfüllt |
|-------|-------|------------------------------|
| Auskunft / Kopie | Art. 15 | auf Anfrage per E-Mail an den Verantwortlichen, innerhalb eines Monats (kein Download in der App, Entscheidung des Teams 2026-11-16) |
| Berichtigung | Art. 16 | Mitglied bearbeitet sein Profil selbst (PROJ-4) |
| Löschung | Art. 17 | „Konto löschen" entfernt Konto, Profil und Foto (PROJ-2, PROJ-4 EC-7) |
| Datenübertragbarkeit | Art. 20 | auf Anfrage per E-Mail, als maschinenlesbare Datei (z. B. JSON) |
| Widerspruch | Art. 21 | freiwillige Felder leeren bzw. auf „nicht öffentlich" stellen; sonst per E-Mail an den Verantwortlichen |

## Offene Punkte

- [x] Verantwortlicher geklärt → der Studiengangsleiter als Privatperson (2026-11-16)
- [ ] Name, Anschrift und Kontakt des Verantwortlichen für Impressum und Datenschutzerklärung
- [x] Logo der DHBW → wird nicht verwendet; die Seite hat nur den eigenen Schriftzug „digital.connect“ (Team, 2026-12-07)
- [ ] Mit der DHBW klären, ob der Name „DHBW Mannheim“ (z. B. im Seitentitel) für eine privat betriebene Plattform genannt werden darf
- [ ] AVV mit Supabase, Cloudflare, Hostinger und Brevo abschließen – durch den Studiengangsleiter in seinen eigenen Konten (`docs/go-live-uebergabe.md`)
- [ ] Live-Supabase-Projekt ebenfalls in eu-central-1 anlegen
- [ ] Studentische Hilfskraft für die Moderation: schriftlich zur Vertraulichkeit verpflichten (sie sieht Meldungen mit personenbezogenen Daten)
- [x] Aufbewahrungsfrist für Meldungen → 6 Monate nach Bearbeitung, dann gelöscht (Team, 2026-12-12)
- [ ] Ablauf für Auskunftsanfragen festlegen: wer beantwortet E-Mails, wie werden die Daten zusammengestellt (es gibt keinen Download in der App)
- [ ] Datenschutzerklärung und Impressum vor dem Livegang (Seiten `/datenschutz` und `/impressum` sind noch Platzhalter)
- [x] Löschfrist für inaktive Konten → keine; Konten bleiben, bis das Mitglied sie löscht (Entscheidung des Teams 2026-11-16). Die Datenschutzerklärung muss das so nennen.

## Für Anwalt bzw. Datenschutzbeauftragten

1. **Private Verantwortung:** Der Studiengangsleiter betreibt die Plattform als Privatperson, aber mit dem Namen der DHBW Mannheim und für deren Studierende. Haftet er persönlich, und braucht er die Zustimmung der Hochschule für Name und Logo?
2. **Profilfoto:** Das Team möchte, dass das Foto „mit der Mitgliedschaft eingewilligt" ist. Eine Einwilligung, die an die Mitgliedschaft gekoppelt ist, gilt nach Art. 7 Abs. 4 DSGVO nicht als freiwillig. Vorschlag: Das Foto bleibt freiwillig, das Hochladen ist die Entscheidung des Mitglieds, Rechtsgrundlage ist die Mitgliedschaft (Art. 6 Abs. 1 lit. b) mit einem Hinweis beim Hochladen. Trägt das?
4. **Bilder mit anderen Personen in Wissensbeiträgen und Gruppenbildern:** Mitglieder werden beim Hochladen darauf hingewiesen, Personen nur mit deren Einverständnis zu zeigen. Reicht dieser Hinweis, oder braucht es eine Meldemöglichkeit für Abgebildete (z. B. über die Moderations-Mail)?
3. **Inaktive Konten:** Das Team behält Konten unbegrenzt, auch wenn sie nie wieder genutzt werden. Ist das mit dem Grundsatz der Speicherbegrenzung (Art. 5 Abs. 1 lit. e) vertretbar, solange die Datenschutzerklärung es nennt und Mitglieder jederzeit selbst löschen können?
