# PROJ-7 Aufgaben

> Erstellt von `/tasks` aus `spec.md` + `design.md`. `[P]` = parallel: keine gemeinsamen Dateien mit anderen `[P]`-Aufgaben derselben Stufe.
> Stufen laufen nacheinander. Jede Aufgabe nennt die AC-IDs aus `spec.md` (Kette AC → Aufgabe → Test).

## Stufe 1 — Daten, Regeln, Mail

- [x] T1 [P]  Migration: `chats`, `chat_teilnahmen`, `nachrichten`, `meldungen`, Sicht `gruppen_uebersicht`, Datenbankfunktionen (Einzelchat öffnen, Gruppe erstellen/beitreten/verlassen/bearbeiten, Anfrage beantworten, Verwalter ernennen, stummschalten, gelesen, melden), Aufräum-Trigger, Zugriffsregeln, Realtime  · files: supabase/migrations/20261116150000_chats.sql  · → AC-1 bis AC-8, AC-10 bis AC-12, AC-16, AC-19 bis AC-24, EC-2 bis EC-4, EC-8 bis EC-11
- [x] T2 [P]  Zod-Schemas und reine Regeln + Tests  · files: src/features/chats/chats.schema.ts, src/features/chats/chats.schema.test.ts, src/features/chats/chats.rules.ts, src/features/chats/chats.rules.test.ts  · → AC-1, AC-9, AC-10, AC-16, AC-17, AC-18, EC-5, EC-7
- [x] T3 [P]  Mailversand über Brevo (ohne Schlüssel: nur Log) + Test; Platzhalter in `.env.local.example`  · files: src/lib/mail.ts, src/lib/mail.test.ts, .env.local.example  · → AC-23

## Stufe 2 — Server

- [x] T4 [P]  Daten laden: eigene Chats, Chat mit Nachrichten, Gruppenübersicht, Verwaltung, Mitgliedersuche, Ungelesen-Zahl + Tests  · files: src/features/chats/chats.data.ts, src/features/chats/chats.data.test.ts  · → AC-1, AC-2, AC-10, AC-15, AC-17, AC-21
- [x] T5 [P]  Server Actions (senden, Einzelchat, Gruppen, Anfragen, Verwalter, verlassen, stumm, gelesen, melden) + Tests  · files: src/features/chats/chats.actions.ts, src/features/chats/chats.actions.test.ts  · → AC-3, AC-5, AC-7, AC-9, AC-11, AC-16, AC-19, AC-20, AC-22, AC-23, EC-1, EC-2, EC-9, EC-10
- [x] T6 [P]  Echtzeit-Hook mit Nachladen nach Verbindungsabbruch + Test  · files: src/features/chats/use-echtzeit.ts, src/features/chats/use-echtzeit.test.ts  · → AC-4, EC-3, EC-6

## Stufe 3 — Oberfläche

- [x] T7 [P]  Chat-Liste mit Suche und neuem Chat + Tests  · files: src/features/chats/chat-liste.tsx, src/features/chats/chat-liste.test.tsx  · → AC-1, AC-13, AC-15, AC-5
- [x] T8 [P]  Chat-Fenster mit Eingabe, Senden-Zustand, Menü (stumm, melden, verlassen) + Tests  · files: src/features/chats/chat-fenster.tsx, src/features/chats/nachricht-eingabe.tsx, src/features/chats/melden-dialog.tsx, src/features/chats/chat-fenster.test.tsx  · → AC-2, AC-3, AC-7, AC-9, AC-11, AC-13, AC-14, AC-23, EC-1, EC-5, EC-7
- [x] T9 [P]  Gruppenübersicht, Karten, „Neue Gruppe erstellen" + Tests  · files: src/features/chats/gruppen-uebersicht.tsx, src/features/chats/gruppen-karte.tsx, src/features/chats/gruppe-erstellen-dialog.tsx, src/features/chats/gruppen-uebersicht.test.tsx  · → AC-16 bis AC-19, AC-21, EC-9
- [x] T10 [P]  Gruppe verwalten (Anfragen, Verwalter, bearbeiten) + Tests  · files: src/features/chats/gruppen-verwaltung.tsx, src/features/chats/gruppen-verwaltung.test.tsx  · → AC-20, AC-22, EC-11

## Stufe 4 — Seiten und Abschluss

- [x] T11  Seiten `/dashboard/chats`, `/dashboard/chats/[id]`, `/dashboard/gruppenchats`, `/dashboard/gruppenchats/[id]`  · files: src/app/dashboard/chats/layout.tsx, src/app/dashboard/chats/page.tsx, src/app/dashboard/chats/[id]/page.tsx, src/app/dashboard/gruppenchats/page.tsx, src/app/dashboard/gruppenchats/[id]/page.tsx  · → AC-13, AC-14, AC-17, AC-19
- [x] T12  Ungelesen-Zahl in der Seitenleiste, echte Kennzahlen auf dem Dashboard  · files: src/components/dashboard-seitenleiste.tsx, src/app/dashboard/layout.tsx, src/features/dashboard/dashboard.data.ts, src/features/dashboard/kennzahlen.tsx  · → AC-10
- [x] T13  Migration ins Test-Projekt übertragen; Zugriffsregeln mit dem öffentlichen Schlüssel prüfen  · files: —  · → AC-8, AC-21
- [x] T14  Prüfen: `npm run check`, Browser (zwei Mitglieder: Einzelchat, Gruppe offen/privat, Echtzeit, Melden, 360 px)  · files: —  · → AC-1 bis AC-24
- [ ] T15 [user go-live]  Brevo: Konto auf den Studiengangsleiter, Absender bestätigen, API-Schlüssel; `BREVO_API_KEY`, `MAIL_ABSENDER`, `MODERATION_EMAIL` beim Hosting eintragen; AVV abschließen  · where: brevo.com → Senders / SMTP & API → API Keys; Hosting → Umgebungsvariablen  · → AC-23

## Erweiterung 2026-11-17: Mitgliederliste, Gruppe löschen, Gruppenbild, Profil per Klick

### Stufe 5 — Daten und Grundbausteine

- [x] T16 [P]  Migration: Spalte `bild_pfad`, Sicht `gruppen_uebersicht` und `meine_chats()` mit Gruppenbild, Funktionen `gruppenbild_setzen` (prüft Verwalter und Ordner, gibt alten Pfad zurück) und `gruppe_loeschen` (prüft Verwalter, endet still, wenn schon weg), Aufräum-Trigger verträgt gelöschten Chat, Speicherbereich `gruppenbilder` (privat, WebP, 1 MB) mit Regeln: lesen eingeloggt, schreiben/löschen nur Verwalter des Ordners  · files: supabase/migrations/20261117120000_gruppen_erweiterung.sql  · → AC-26, AC-27, AC-28, AC-30, EC-13
- [x] T17 [P]  `gruppenbildAufbereiten` (Ausschnitt, 960 × 540, WebP, ohne Metadaten) + Test; Konstante `GRUPPENBILD_BUCKET`  · files: src/lib/bild.ts, src/lib/bild.test.ts, src/lib/supabase/profilfoto.ts  · → AC-28
- [x] T18 [P]  `einMitglied(id)` und Server Action `mitgliedProfilLaden(id)` + Tests  · files: src/features/mitglieder/mitglieder.data.ts, src/features/mitglieder/mitglieder.data.test.ts, src/features/mitglieder/mitglieder.actions.ts, src/features/mitglieder/mitglieder.actions.test.ts  · → AC-31

### Stufe 6 — Server

- [x] T19 [P]  Daten: `gruppenMitglieder(chatId)`, signierte Gruppenbilder in `gruppenUebersicht`, `meineChats`, `chatMitNachrichten`; `gruppenVerwaltung` nur noch Anfragen und Stammdaten; gelöschte Gruppe → kein Chat + Tests  · files: src/features/chats/chats.data.ts, src/features/chats/chats.data.test.ts  · → AC-25, AC-27, EC-12
- [x] T20 [P]  Aktionen: `gruppenbildSpeichern`, `gruppenbildEntfernen`, `gruppeLoeschen`, `gruppeErstellen` mit optionalem Bild, Senden in gelöschte Gruppe meldet „Diese Gruppe gibt es nicht mehr"; Schema für Ausschnitt + Tests  · files: src/features/chats/chats.actions.ts, src/features/chats/chats.actions.test.ts, src/features/chats/chats.schema.ts, src/features/chats/chats.schema.test.ts  · → AC-26, AC-27, AC-30, EC-12, EC-13, EC-14

### Stufe 7 — Neue Bausteine

- [x] T21 [P]  `MitgliedLink`: Name/Bild als Knopf, lädt Profil und öffnet `MitgliedDialog`; ohne ID nur Text; Ladezustand und „nicht mehr verfügbar" + Test  · files: src/features/mitglieder/mitglied-link.tsx, src/features/mitglieder/mitglied-link.test.tsx  · → AC-31, EC-15, EC-16
- [x] T22 [P]  `GruppenbildFeld` (Datei, Ausschnitt 16:9, Vorschau, Hinweis Rechte/Einverständnis, Vorprüfung) und `GruppeLoeschenDialog` + Tests  · files: src/features/chats/gruppenbild-feld.tsx, src/features/chats/gruppenbild-feld.test.tsx, src/features/chats/gruppe-loeschen-dialog.tsx, src/features/chats/gruppe-loeschen-dialog.test.tsx  · → AC-26, AC-27, AC-29, EC-14

### Stufe 8 — Einbauen

- [x] T23 [P]  „Mitglieder"-Sheet (Verwalter zuerst, Plakette, „Zum Verwalter machen") und Verwaltung umbauen (Gruppenbild, Gefahrenbereich „Gruppe löschen", Anfragen mit Profil-Link) + Tests  · files: src/features/chats/gruppen-mitglieder.tsx, src/features/chats/gruppen-mitglieder.test.tsx, src/features/chats/gruppen-verwaltung.tsx, src/features/chats/gruppen-verwaltung.test.tsx  · → AC-22, AC-25, AC-26, AC-27, AC-31
- [x] T24 [P]  Chat-Fenster: Kopf mit Profil-Link (Einzelchat) bzw. Gruppenbild, Absender in Gruppen klickbar, Menüpunkt „Mitglieder", Zustand „Diese Gruppe gibt es nicht mehr" + Tests  · files: src/features/chats/chat-fenster.tsx, src/features/chats/chat-fenster.test.tsx  · → AC-25, AC-27, AC-31, EC-12, EC-15, EC-16
- [x] T25 [P]  Gruppenkarte mit Bild, „Neue Gruppe erstellen" mit Bildfeld, Übersicht mit Meldung „Gruppe gelöscht", Gruppenbild in der Chatliste + Tests  · files: src/features/chats/gruppen-karte.tsx, src/features/chats/gruppe-erstellen-dialog.tsx, src/features/chats/gruppen-uebersicht.tsx, src/features/chats/gruppen-uebersicht.test.tsx, src/features/chats/chat-liste.tsx  · → AC-26, AC-27, AC-29

### Stufe 9 — Seiten und Abschluss

- [x] T26  Gruppenchat-Seite lädt Mitglieder und zeigt den Zustand „gelöscht"; Übersicht nimmt den Hinweis entgegen  · files: src/app/dashboard/gruppenchats/[id]/page.tsx, src/app/dashboard/gruppenchats/page.tsx  · → AC-25, AC-26, EC-12
- [x] T27  Migration ins Test-Projekt übertragen; mit dem öffentlichen Schlüssel prüfen: Gruppenbilder für Besucher gesperrt, Funktionen für Besucher gesperrt  · files: —  · → AC-28
- [x] T28  Prüfen: `npm run check`, Browser mit zwei Mitgliedern (Mitgliederliste, Bild setzen/ersetzen/entfernen, Gruppe löschen, Profil per Klick, 360 px)  · files: —  · → AC-25 bis AC-31, EC-12 bis EC-16

## Erweiterung 2026-11-17: Einzelchat löschen

### Stufe 10 — Daten

- [x] T29  Migration: `chat_teilnahmen.geloescht_am`, Hilfsfunktion „mein Löschzeitpunkt", Zeilenregel für `nachrichten` nur ab dem Löschzeitpunkt, `meine_chats()` und `anzahl_ungelesen()` lassen gelöschte Chats ohne neue Nachricht weg, Funktion `chat_loeschen` (sperrt die Chat-Zeile, löscht endgültig, wenn alle gelöscht haben)  · files: supabase/migrations/20261117180000_chat_loeschen.sql  · → AC-32, AC-33, AC-34, EC-17, EC-18

### Stufe 11 — Aktion und Oberfläche

- [x] T30 [P]  Aktion `chatLoeschen` + Tests; Hinweis „Chat gelöscht"  · files: src/features/chats/chats.actions.ts, src/features/chats/chats.actions.test.ts, src/components/rueckmeldung.tsx  · → AC-32
- [x] T31 [P]  `ChatLoeschenDialog` und Menüeintrag „Chat löschen" im Einzelchat + Tests  · files: src/features/chats/chat-loeschen-dialog.tsx, src/features/chats/chat-loeschen-dialog.test.tsx, src/features/chats/chat-fenster.tsx, src/features/chats/chat-fenster.test.tsx  · → AC-32

### Stufe 12 — Abschluss

- [x] T32  Migration ins Test-Projekt; als Besucher prüfen; `npm run check`; Browser-Prüfung (durch das Team)  · files: —  · → AC-32, AC-33, AC-34, EC-17, EC-18

## Erweiterung 2026-11-17: Datenschutz-Hinweis vor den Chats

- [x] T33  Migration: `profiles.chat_hinweis_bestaetigt_am`, `chat_hinweis_bestaetigen()`, Prüfung in `angemeldet()`, `ist_dabei()`, Gruppen-Sicht, `meine_chats()`, `anzahl_ungelesen()`  · files: supabase/migrations/20261117210000_chat_hinweis.sql  · → AC-36, AC-37
- [x] T34  Daten `chatHinweisBestaetigt`, Aktion `chatHinweisBestaetigen`, `einzelchatOeffnen` leitet ohne Bestätigung zum Hinweis + Tests  · files: src/features/chats/chats.data.ts, src/features/chats/chats.data.test.ts, src/features/chats/chats.actions.ts, src/features/chats/chats.actions.test.ts  · → AC-36, AC-37, EC-19, EC-20
- [x] T35  Baustein `ChatHinweis`, Sperre in den Layouts von Chats und Gruppenchats, dauerhafter Hinweis über dem Eingabefeld + Tests  · files: src/features/chats/chat-hinweis.tsx, src/features/chats/chat-hinweis.test.tsx, src/app/dashboard/chats/layout.tsx, src/app/dashboard/gruppenchats/layout.tsx, src/features/chats/chat-fenster.tsx  · → AC-35, AC-36, AC-38, EC-19, EC-20
- [x] T36  Migration ins Test-Projekt; als Besucher prüfen; `npm run check`; Browser-Prüfung (durch das Team)  · files: —  · → AC-35 bis AC-38

## Parallelisierung

- Stufen sind Schranken; `[P]`-Aufgaben einer Stufe teilen keine Dateien.
- T15 ist Arbeit für `/deploy`; bis dahin wird die Meldungs-Mail nur protokolliert (Testzwilling).

## Änderung 2026-12-07: Plus-Symbol entfällt

- [x] T-P1  Button „Neuer Chat" entfernen, Platzhalter der Suche ändern + Test  · files: src/features/chats/chat-liste.tsx, src/features/chats/chat-liste.test.tsx  · → AC-39
- [x] T-P2  Hover/Fokus-Effekt und Tooltip in `MitgliedLink`; Test für die Suche mit „lea/Lea/LEA"  · files: src/features/mitglieder/mitglied-link.tsx, src/features/mitglieder/mitglied-link.test.tsx, src/features/chats/chat-liste.test.tsx  · → AC-40, AC-41
