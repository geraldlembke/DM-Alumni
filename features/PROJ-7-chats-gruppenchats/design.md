# PROJ-7 — Tech Design

> Technisches Design (das WIE) für Chats und Gruppenchats. Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste in `tasks.md`.
>
> Beide Bereiche sitzen im Dashboard-Bereich aus PROJ-3 (Seitenleiste). Namen und Fotos kommen aus „Mein Profil" (PROJ-4), fremde Profile ausschließlich über die Sicht `profile_fuer_mitglieder`.

## Komponentenstruktur

```
/dashboard/chats                     Liste links, rechts „Wähl links einen Chat"          → AC-1, AC-13, AC-15
/dashboard/chats/[id]                Liste links, rechts der Chat                          → AC-2 bis AC-5, AC-9, AC-11, AC-13
  (unter md: /chats zeigt nur die Liste, /chats/[id] nur den Chat mit „Zurück")            → AC-14
+-- ChatListe (Client)
|     Überschrift „Chats" · Button „Neuer Chat" (+) · Suchfeld
|     Einträge: Avatar · Name (bzw. Gruppenname) · letzte Nachricht (gekürzt) · Zeit · roter Punkt bei ungelesen
|     Suche: filtert die Liste und zeigt darunter „Mitglieder" aus profile_fuer_mitglieder (Name)
|     leer: LeerZustand „Noch keine Chats. Finde Leute im Mitgliederverzeichnis." → /dashboard/mitglieder
+-- ChatFenster (Client)
      Kopf: Avatar, Name (Einzelchat: Name und Bild öffnen das Profil, AC-31; Gruppe: Gruppenbild oder Kategorie-Icon)
            · Menü (⋯): „Stummschalten"/„Ton an", „Person melden" (nur Einzelchat),
            bei Gruppen „Mitglieder" und „Gruppe verlassen", für Verwalter „Gruppe verwalten"
      Verlauf: eigene Nachrichten rechts (Rot zart), empfangene links (Hellgrau), Absender bei Gruppen
               (Name klickbar → Profil, AC-31; „Ehemaliges Mitglied" nicht klickbar, EC-15),
               Zeit; Datums-Trenner; neueste unten; ältere beim Hochscrollen nachladen (50 je Schritt)
      leer: „Schreib die erste Nachricht"                                                   → EC-5
      Eingabe: Textfeld (Enter sendet, Shift+Enter Zeilenumbruch, Zähler ab 1800/2000) · „Senden"
      nicht gesendet: an der Nachricht „Nicht gesendet – erneut versuchen"                 → EC-1

/dashboard/gruppenchats              Gruppenübersicht                                        → AC-16 bis AC-21
+-- Überschrift „Gruppenchats" · Suchfeld · Button „Neue Gruppe erstellen"
+-- Reiter „Alle Gruppen" | „Meine Gruppen" · Kategorie-Chips: Alle, Studium, Karriere, Regionen, Interessen
+-- Raster (1 / 2 / 3 Spalten): GruppenKarte
|     Gruppenbild (falls vorhanden, AC-27) – sonst Kategorie-Fläche mit Icon (Studium: Mütze, Karriere: Koffer, Regionen: Pin, Interessen: Stern)
|     Name · Schloss bei privat · „34 Mitglieder" · Beschreibung (2 Zeilen)
|     Button: „Beitreten" (offen) · „Anfragen" (privat) · „Angefragt" (deaktiviert) · „Öffnen" (Mitglied)
|     ohne Treffer: LeerZustand mit „Filter zurücksetzen"
+-- Dialog „Neue Gruppe erstellen": Gruppenname* · Beschreibung · Kategorie* · offen/privat
|     · Gruppenbild (optional, mit Ausschnitt und Hinweis zu Rechten/Einverständnis) · Abbrechen/Erstellen   → AC-27, AC-29

/dashboard/gruppenchats/[id]         der Gruppenchat (dasselbe ChatFenster, volle Breite, „Zurück zur Übersicht")
+-- „Mitglieder" (Sheet, alle Teilnehmenden): Liste mit Bild/Initialen und Name, Verwalter zuerst mit Plakette
|     „Verwalter"; Name/Bild öffnen das Profil (AC-31); für Verwalter je Mitglied „Zum Verwalter machen"   → AC-25, AC-22
+-- „Gruppe verwalten" (Sheet, nur Verwalter):
      Anfragen annehmen/ablehnen (Name/Bild öffnen das Profil)                             → AC-20, AC-31
      Gruppenbild: Vorschau · „Bild ändern" (Ausschnitt 16:9) · „Bild entfernen"            → AC-27, AC-29, AC-30, EC-14
      Name/Beschreibung/Kategorie ändern                                                    → AC-22
      Gefahrenbereich: „Gruppe löschen" → Rückfrage „Gruppe endgültig löschen? Alle Nachrichten
      verschwinden für alle Mitglieder." · Abbrechen / Endgültig löschen                   → AC-26
      danach /dashboard/gruppenchats?hinweis=gruppe-geloescht („Gruppe gelöscht")

Profil-Dialog überall (AC-31): MitgliedLink (Baustein aus PROJ-6) – Bild und/oder Name als Knopf; der Klick lädt das
Profil nach und öffnet den bekannten MitgliedDialog (nur freigegebene Felder, „Nachricht schreiben", beim eigenen
Profil ohne Knopf, EC-16). Nicht in Einträgen, die selbst Links sind (Chatliste, Dashboard-Vorschauen).

Gruppe gibt es nicht mehr (EC-12): Seite des Gruppenchats zeigt „Diese Gruppe gibt es nicht mehr" mit Link zur
Übersicht; Senden in eine gelöschte Gruppe meldet dasselbe.
```

Suche und Filter der Gruppen stehen in der Adresse (`?q=…&reiter=meine&kategorie=karriere`), damit „Zurück" und Neuladen den Stand behalten.

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/features/chats/chats.schema.ts` | Zod: `nachricht` (1–2000 Zeichen nach Trimmen, Client-ID), `gruppeEingabe` (Name 3–60, Beschreibung ≤ 300, Kategorie, Sichtbarkeit), `meldung` (Grund 10–500), `gruppenFilter` (q, reiter, kategorie) | `zod` |
| `src/features/chats/chats.rules.ts` | Rein: `istUngelesen`, `anzahlUngelesen`, `vorschauText` (letzte Nachricht kürzen), `anzeigeName` (Name oder „Ehemaliges Mitglied"), `datumTrenner`, `gruppenFiltern`, `knopfFuerGruppe` (Beitreten/Anfragen/Angefragt/Öffnen), `KATEGORIEN` | `zod`, `dashboard.rules` (relativeZeit) |
| `src/features/chats/chats.data.ts` | Nur Server, über die Sitzung: `meineChats()`, `chatMitNachrichten(id, vorId?)`, `gruppenUebersicht()`, `gruppenVerwaltung(id)`, `mitgliederSuchen(q)`, `zaehleUngelesen()` | `server-only`, `supabase/server`, `profilfoto` |
| `src/features/chats/chats.actions.ts` | Server Actions: `nachrichtSenden`, `einzelchatOeffnen`, `gruppeErstellen`, `gruppeBeitreten`, `anfrageBeantworten`, `zumVerwalterMachen`, `gruppeBearbeiten`, `gruppeVerlassen`, `stummschalten`, `alsGelesenMarkieren`, `personMelden` – jede prüft Anmeldung, validiert, ruft die passende Datenbankfunktion | `chats.schema`, `supabase/server`, `src/lib/mail.ts` |
| `src/features/chats/use-echtzeit.ts` | Client: abonniert neue Nachrichten eines Chats bzw. der eigenen Chats (Supabase Realtime), lädt nach einem Verbindungsabbruch das Verpasste nach | `supabase/client` |
| `src/features/chats/*.tsx` | `chat-liste`, `chat-fenster`, `nachricht-eingabe`, `neuer-chat-suche`, `melden-dialog`, `gruppen-uebersicht`, `gruppen-karte`, `gruppe-erstellen-dialog`, `gruppen-verwaltung` | shadcn `dialog`, `sheet`, `tabs`, `dropdown-menu`, `textarea`, `input`, `radio-group`, `profil-avatar`, `seitenmuster` |
| `src/features/chats/gruppen-mitglieder.tsx` | „Mitglieder"-Sheet für Teilnehmende (AC-25); Verwalter-Aktion „Zum Verwalter machen" zieht aus der Verwaltung hierher | `mitglieder/mitglied-link`, `profil-avatar`, shadcn `sheet`, `badge` |
| `src/features/chats/gruppenbild-feld.tsx` | Datei wählen, Ausschnitt 16:9 (react-easy-crop), Vorschau, Hinweis zu Rechten und Einverständnis (AC-27, AC-29); clientseitige Vorprüfung Typ/Größe (EC-14) | `react-easy-crop`, `profil.schema` (erlaubte Typen, 5 MB) |
| `src/features/chats/gruppe-loeschen-dialog.tsx` | Rückfrage und Auslösen von `gruppeLoeschen` (AC-26) | shadcn `alert-dialog` |
| `src/features/mitglieder/mitglied-link.tsx` | Neuer Baustein: Name/Bild als Knopf, lädt per `mitgliedProfilLaden` und zeigt `MitgliedDialog`; ohne Profil-ID nur Text (EC-15) | `mitglied-dialog`, `mitglieder.actions`, `profil-avatar` |
| `src/features/mitglieder/mitglieder.actions.ts` | Neu: `mitgliedProfilLaden(id)` – angemeldet prüfen, ID prüfen (uuid), ein Mitglied aus `profile_fuer_mitglieder` mit signiertem Foto; `null`, wenn es kein vollständiges Profil (mehr) gibt | `mitglieder.data` |
| `src/features/mitglieder/mitglieder.data.ts` | Neu: `einMitglied(id)` neben `alleMitglieder()` | `supabase/server`, `profilfoto` |
| `src/lib/bild.ts` | Neu: `gruppenbildAufbereiten(eingabe, ausschnitt)` – 960 × 540, WebP, ohne Metadaten (AC-28) | `sharp` |
| `src/lib/supabase/profilfoto.ts` | Neu: Konstante `GRUPPENBILD_BUCKET`; Signieren wie gehabt | — |
| `src/lib/mail.ts` | Nur Server: `mailSenden({ an, betreff, text })` über die Brevo-API; ohne Schlüssel wird nichts gesendet und es wird protokolliert | `server-only` |
| `src/app/dashboard/chats/{layout,page}.tsx`, `chats/[id]/page.tsx`, `gruppenchats/page.tsx`, `gruppenchats/[id]/page.tsx` | Seiten; ersetzen die Platzhalter | `src/features/chats/` |
| `src/components/dashboard-seitenleiste.tsx` | Zahl ungelesener Chats neben „Chats" (AC-10) | — |
| `src/features/dashboard/dashboard.data.ts` | Kennzahlen „Aktive Chats" und „Gruppenchats" echt, „Mitglieder im Netzwerk" aus der Profil-Sicht; Demo-Kennzeichnung entfällt (PROJ-5 AC-12) | `chats.data`, `profil` |
| `supabase/migrations/2026111…_chats.sql` | Tabellen, Funktionen, Zugriffsregeln, Realtime | — |
| `supabase/migrations/20261117…_gruppen_erweiterung.sql` | Neu: Spalte Gruppenbild, Sicht und `meine_chats()` liefern es mit, Funktionen `gruppenbild_setzen` und `gruppe_loeschen`, Speicherbereich `gruppenbilder` mit Regeln | — |

Erweiterte Schnittstellen: `chats.actions` bekommt `gruppenbildSpeichern(chatId, FormData)`, `gruppenbildEntfernen(chatId)`, `gruppeLoeschen(chatId)`; `gruppeErstellen` nimmt optional ein Bild mit. `chats.data` bekommt `gruppenMitglieder(chatId)`; `gruppenUebersicht()`, `meineChats()` und `chatMitNachrichten()` liefern die signierte Adresse des Gruppenbilds (gesammelt signiert). `gruppenVerwaltung(id)` liefert nur noch Anfragen und Stammdaten – die Mitglieder kommen aus `gruppenMitglieder`.

## Footprint

- **Code und Tests:** `src/features/chats/` (≈ 16 Module mit Tests), `src/lib/mail.ts`, 5 Seiten; kleine Änderungen an Seitenleiste und Dashboard-Daten
- **Migrationen, Tabellen, Zugriffsregeln:** 1 Migration: 4 Tabellen (`chats`, `chat_teilnahmen`, `nachrichten`, `meldungen`), 1 Sicht (`gruppen_uebersicht`), ≈ 10 Datenbankfunktionen, Zugriffsregeln, Realtime für `nachrichten`
- **Umgebungsvariablen:** `BREVO_API_KEY` (geheim, nur Server), `MAIL_ABSENDER`, `MODERATION_EMAIL` – als Platzhalter in `.env.local.example`
- **Pakete:** none (Brevo per `fetch`; `react-easy-crop` und `sharp` sind schon da)
- **Erweiterung 2026-11-17:** 1 weitere Migration (1 Spalte, 2 Funktionen, Sicht und `meine_chats()` erneuert, Speicherbereich `gruppenbilder` mit 3 Regeln); 3 neue Bausteine in `chats/`, 3 in `mitglieder/`; keine neuen Umgebungsvariablen
- **Anbindung:** Seitenleisten-Punkte Chats und Gruppenchats; „Nachricht schreiben" aus PROJ-6 ruft später `einzelchatOeffnen`

## Data Model

**`chats`** – eine Unterhaltung
| Feld | Bedeutung |
| --- | --- |
| id | Kennung |
| art | `einzel` oder `gruppe` |
| einzel_schluessel | nur Einzelchat: die beiden Konto-IDs sortiert, **eindeutig** – zwei Mitglieder haben nie zwei Einzelchats (AC-5, EC-4) |
| name, beschreibung | nur Gruppe: Name 3–60 Zeichen, **eindeutig ohne Groß/Klein** (EC-9); Beschreibung ≤ 300 |
| kategorie | nur Gruppe: `studium`, `karriere`, `regionen`, `interessen` |
| sichtbarkeit | nur Gruppe: `offen` oder `privat` |
| bild_pfad | nur Gruppe, optional: Pfad des Gruppenbilds `‹chat-id›/‹zufällige-id›.webp` im Speicherbereich `gruppenbilder`; leer = Kategorie-Fläche (AC-27) |
| erstellt_von, erstellt_am | Ersteller (wird bei Kontolöschung leer), Zeitpunkt |
| letzte_nachricht_am | für Sortierung und „ungelesen"; setzt die Datenbank beim Senden |

**`chat_teilnahmen`** – wer in welchem Chat ist (eindeutig je Chat und Person)
| Feld | Bedeutung |
| --- | --- |
| chat_id, profil_id | Chat und Mitglied (verschwindet mit dem Konto) |
| rolle | `verwalter` oder `mitglied` (Einzelchats: beide `mitglied`) |
| status | `dabei` oder `angefragt` (nur private Gruppen) |
| beigetreten_am | für die Nachfolge-Regel (EC-8) |
| zuletzt_gelesen_am | für „ungelesen" (AC-1, AC-10) |
| stumm | ja/nein – stumme Chats zählen nicht als ungelesen (AC-11) |

**`nachrichten`**
| Feld | Bedeutung |
| --- | --- |
| id, chat_id | Kennung, Chat |
| absender_id | Mitglied; **wird bei Kontolöschung leer** → Anzeige „Ehemaliges Mitglied" (AC-12) |
| text | 1–2000 Zeichen, nur Text (AC-9, EC-7) |
| client_id | vom Browser erzeugte Kennung, **eindeutig je Absender** – Doppelklick ergibt eine Nachricht (EC-2) |
| erstellt_am | Serverzeit; Reihenfolge nach erstellt_am, dann id – bei allen gleich (EC-3) |

**`meldungen`** – meldende Person, gemeldete Person, Chat, Grund (10–500), Zeitpunkt. Niemand außer dem Server liest sie (keine Zugriffsregel für Mitglieder).

**Sicht `gruppen_uebersicht`** – je Gruppe: id, Name, Beschreibung, Kategorie, Sichtbarkeit, Gruppenbild-Pfad, Anzahl Mitglieder (`dabei`) und der **eigene** Status (keiner/angefragt/dabei/verwalter). Keine Teilnehmerliste (AC-21).

**Speicherbereich `gruppenbilder`** (privat, nur WebP, höchstens 1 MB – der Server liefert 960 × 540 ohne Metadaten): ein Ordner je Gruppe (`‹chat-id›/`). Lesen: alle eingeloggten Mitglieder (die Karte sehen alle, AC-27), per signierter Adresse für 1 Stunde; Besucher nie (AC-28). Hochladen und Löschen: nur Verwalter der Gruppe, deren ID der Ordnername ist. Behalten: bis ein Verwalter das Bild ersetzt oder entfernt oder die Gruppe löscht (AC-30); beim Ersetzen löscht der Server die alte Datei sofort.

**Mitgliederliste (AC-25)** braucht keine neue Tabelle: Teilnehmende dürfen die Teilnahmen „dabei" ihres Chats schon lesen (bestehende Zeilenregel); Namen und Fotos kommen aus `profile_fuer_mitglieder`. Wer nicht dabei ist, bekommt keine Zeile.

**Aufräumen (AC-24, EC-8):** Verschwindet eine Teilnahme (Verlassen oder Kontolöschung), sorgt die Datenbank dafür, dass eine Gruppe ohne Verwalter das am längsten dabei gewesene Mitglied als Verwalter bekommt, eine Gruppe ohne Mitglieder gelöscht wird und ein Einzelchat ohne Teilnehmer gelöscht wird.

`docs/data-model.md` ist entsprechend ergänzt (Meldung als neue Entität).

## Behaviors & Access

```
- Chat sehen, Nachrichten lesen — nur Teilnehmer mit Status „dabei" (auch über die Schnittstelle, AC-8)
- Gruppe in der Übersicht sehen — alle eingeloggten Mitglieder, nur Name/Beschreibung/Kategorie/Zahl (AC-21)
- Nachricht senden — Teilnehmer „dabei", nur als sie selbst, 1–2000 Zeichen
- Einzelchat öffnen/anlegen — eingeloggte Mitglieder, nur mit vollständigem Profil auf beiden Seiten
- Gruppe erstellen — eingeloggte Mitglieder mit vollständigem Profil; wird Verwalter
- Offener Gruppe beitreten — alle; private Gruppe anfragen — alle; Anfrage annehmen/ablehnen — Verwalter der Gruppe
- Zum Verwalter machen, Gruppe bearbeiten — Verwalter der Gruppe (AC-22)
- Mitgliederliste sehen — Teilnehmende „dabei" der Gruppe (AC-25); alle anderen bekommen nichts
- Gruppenbild setzen, ersetzen, entfernen — Verwalter der Gruppe; JPG/PNG/WebP bis 5 MB, Server macht 960 × 540 WebP (AC-27, AC-28, EC-14)
- Gruppe löschen — Verwalter der Gruppe; löscht Gruppe, Nachrichten, Teilnahmen, Anfragen und Bild (AC-26, AC-30)
- Profil einer Person laden (Dialog) — eingeloggte Mitglieder, nur freigegebene Felder aus `profile_fuer_mitglieder` (AC-31)
- Gruppe verlassen — Teilnehmer selbst; Stummschalten, als gelesen markieren — nur eigene Teilnahme
- Person melden — Teilnehmer eines Einzelchats; Meldung lesen — niemand in der App (Mail an Moderation, AC-23)
```

**Wie das durchgesetzt wird:** Lesen über Zeilenregeln (eine Hilfsfunktion „bin ich dabei?", ohne Rekursion). **Alles Schreiben außer dem Senden läuft über Datenbankfunktionen**, die die Regeln oben selbst prüfen (z. B. „ist Verwalter"); direkte Schreibrechte auf `chats` und `chat_teilnahmen` haben Mitglieder nicht. So kann niemand über die Schnittstelle sich selbst zum Verwalter machen oder in eine private Gruppe schreiben.

**Echtzeit (AC-4, EC-6):** `nachrichten` wird für Supabase Realtime freigegeben; Realtime liefert nur Zeilen, die die Zeilenregel erlaubt. Der Chat abonniert seine Nachrichten, die Liste die eigenen Chats. Bricht die Verbindung ab, lädt der Chat nach dem Wiederverbinden alles nach der zuletzt gesehenen Nachricht.

**Senden (AC-3, EC-1, EC-2):** Die Nachricht erscheint sofort (vorläufig, grau). Bestätigt der Server, wird sie normal; scheitert es, steht „Nicht gesendet – erneut versuchen" daran, der Text bleibt. Erneutes Senden nutzt dieselbe Client-ID.

**Gruppenbild (AC-27 bis AC-30, EC-14):** Die Aktion prüft Anmeldung, Typ und Größe, bereitet das Bild auf (Ausschnitt, 960 × 540, WebP, Metadaten weg) und lädt es mit der Sitzung des Verwalters hoch (die Speicherregel lehnt Nicht-Verwalter ab). Dann setzt die Datenbankfunktion `gruppenbild_setzen` den neuen Pfad – sie prüft „ist Verwalter" und dass der Pfad im Ordner dieser Gruppe liegt – und gibt den alten Pfad zurück; die Aktion löscht die alte Datei. Scheitert ein Schritt, bleibt das bisherige Bild, und eine schon hochgeladene neue Datei wird wieder gelöscht. „Bild entfernen" = Pfad leeren, alte Datei löschen. Beim Erstellen einer Gruppe mit Bild: erst Gruppe anlegen (Ersteller ist Verwalter), dann das Bild wie oben; scheitert nur das Bild, gibt es die Gruppe trotzdem und die Meldung „Gruppe erstellt, das Bild hat nicht geklappt – du kannst es in der Verwaltung hinzufügen".

**Gruppe löschen (AC-26, AC-30, EC-12, EC-13):** Die Aktion holt mit `gruppenbild_setzen(…, leer)` den Bildpfad (prüft dabei „ist Verwalter"), löscht die Bilddatei, solange die Speicherregel den Verwalter noch erkennt, und ruft dann `gruppe_loeschen`. Die Funktion prüft erneut „ist Verwalter" und löscht die Gruppe; Nachrichten und Teilnahmen verschwinden mit ihr (bestehende Löschkaskade). Die Aufräum-Funktion für Teilnahmen (EC-8) darf dabei nicht stolpern, wenn der Chat schon weg ist. Gibt es die Gruppe beim zweiten gleichzeitigen Aufruf nicht mehr, endet die Aktion ohne Fehler (EC-13). Danach: Übersicht mit „Gruppe gelöscht". Andere Teilnehmende mit offenem Chat sehen beim nächsten Laden oder Senden „Diese Gruppe gibt es nicht mehr" (EC-12).

**Profil per Klick (AC-31):** `MitgliedLink` ruft `mitgliedProfilLaden(id)` erst beim Klick (keine Profildaten auf Vorrat im Chat), zeigt kurz „Profil wird geladen …" und dann den `MitgliedDialog`. Gibt es kein vollständiges Profil mehr: „Dieses Profil ist nicht mehr verfügbar." Tastatur: echter Knopf mit sichtbarem Fokus; Name als Beschriftung („Profil von Lisa Müller").

**Melden (AC-23):** Meldung speichern → Mail an `MODERATION_EMAIL` mit Grund, Name der gemeldeten Person, Chat-Kennung und Zeitpunkt (ohne Name der meldenden Person in der Betreffzeile). Schlägt die Mail fehl, bleibt die Meldung gespeichert und wird protokolliert; das Mitglied sieht trotzdem die Bestätigung.

## Design-Umsetzung

- Wie im Wireframe, in unserer Palette: Liste und Chat als weiße Kacheln mit Rahmen; aktiver Chat in der Liste Rot zart; eigene Blasen Rot zart (#FCE4E7, wie im Design-System), fremde Hellgrau; Senden-Button rot mit Pfeil.
- Gruppenkarten: oben das Gruppenbild (füllt die Fläche, Höhe wie bisher) oder die Kategorie-Fläche (Hellgrau, Rot zart, Schwarz, Grau je Kategorie) mit großem Icon; Alt-Text des Bildes leer (dekorativ, der Gruppenname steht direkt darunter); „Beitreten" als rote Pille, „Öffnen" schwarz, „Angefragt" grau deaktiviert.
- Kein Online-Status, keine Anruf-, Video- oder Anhang-Symbole.

## Dependencies

Keine neuen Pakete. Brevo wird per `fetch` angesprochen.

## Erweiterung 2026-11-17: Einzelchat löschen (AC-32 bis AC-34, EC-17, EC-18)

**Oberfläche:** Im Chat-Menü (⋯) eines Einzelchats steht „Chat löschen". Es öffnet eine Rückfrage „Chat löschen?" mit dem Text „Der Verlauf verschwindet nur bei dir. ‹Name› behält ihn." und den Knöpfen „Abbrechen" / „Chat löschen". Danach: `/dashboard/chats?hinweis=chat-geloescht` („Chat gelöscht", über die bestehende Rückmeldung des App-Rahmens). Neuer Baustein `src/features/chats/chat-loeschen-dialog.tsx` (shadcn `alert-dialog`), Menüeintrag in `chat-fenster.tsx`.

**Daten:** `chat_teilnahmen` bekommt **`geloescht_am`** (Zeitpunkt, leer = nie gelöscht). Mehr nicht – die Nachrichten bleiben für die andere Person unverändert.

- **Lesen (AC-33, EC-17):** Die Zeilenregel für `nachrichten` zeigt dem Mitglied nur Nachrichten, die **nach** seinem `geloescht_am` geschrieben wurden (Hilfsfunktion „mein Löschzeitpunkt in diesem Chat", ohne Rekursion). Damit gilt das überall: Chat-Seite, „ältere laden", Echtzeit, Schnittstelle.
- **Liste und Zähler:** `meine_chats()` lässt einen Chat weg, solange nach dem Löschen niemand geschrieben hat, und zeigt als letzte Nachricht nur eine sichtbare. `anzahl_ungelesen()` zählt ihn nicht. Schreibt jemand neu, ist er wieder da (AC-33, EC-18).
- **Öffnen über Verzeichnis/Suche (EC-17):** `einzelchat_oeffnen` liefert weiter denselben Chat (eindeutiger Schlüssel); er erscheint leer, weil die Regel die alten Nachrichten verbirgt.
- **Funktion `chat_loeschen(chat)`** – nur Teilnehmende „dabei", nur Einzelchats: sperrt die Chat-Zeile (dieselbe Zeile, die das Senden über den Trigger aktualisiert – so kommen Senden und Löschen nie gleichzeitig durch, EC-18), setzt `geloescht_am` und `zuletzt_gelesen_am` auf jetzt. **Haben danach alle Teilnehmenden einen Löschzeitpunkt, der nach der letzten Nachricht liegt (oder es gibt keine), löscht sie den Chat samt Nachrichten (AC-34).** Danach kann ein neuer Einzelchat zwischen den beiden entstehen.

**Behalten:** Nachrichten eines Einzelchats bleiben, solange mindestens eine Person sie noch sehen kann (AC-24 unverändert); sobald keine es mehr kann, werden sie gelöscht (AC-34).

**Schnittstelle:** `chats.actions` bekommt `chatLoeschen(chatId)` – prüft Anmeldung und ID, ruft `chat_loeschen`, leitet zur Chatliste mit Hinweis. Neue Migration `supabase/migrations/20261117180000_chat_loeschen.sql` (Spalte, Hilfsfunktion, erneuerte Zeilenregel für `nachrichten`, `meine_chats()`, `anzahl_ungelesen()`, `chat_loeschen`). Keine neuen Pakete, keine Umgebungsvariablen, keine Dashboard-Einstellung.

## Erweiterung 2026-11-17: Datenschutz-Hinweis vor den Chats (AC-35 bis AC-38, EC-19, EC-20)

**Daten:** `profiles` bekommt **`chat_hinweis_bestaetigt_am`** (Zeitpunkt, leer = noch nicht bestätigt). Gesetzt nur über die Funktion `chat_hinweis_bestaetigen()` (eigene Zeile, setzt jetzt; Mitglieder haben kein direktes Schreibrecht auf die Spalte). Gelöscht mit dem Konto (hängt am Profil).

**Serverseitig gesperrt (AC-37):** Eine Hilfsfunktion „Hinweis bestätigt?" kommt an die zentralen Stellen, die alle Chat-Wege schon nutzen:
- `angemeldet()` – von jeder Chat-Funktion (Einzelchat öffnen, Gruppe erstellen/beitreten, senden, löschen …) zuerst gerufen – lehnt ohne Bestätigung mit dem Schlüssel `chat_hinweis_fehlt` ab.
- `ist_dabei()` – die Zeilenregeln für Chats, Teilnahmen und Nachrichten (und damit Realtime) – liefert ohne Bestätigung „nein".
- Gruppen-Sicht, `meine_chats()`, `anzahl_ungelesen()` – liefern ohne Bestätigung nichts.

**Oberfläche:** Neuer Baustein `src/features/chats/chat-hinweis.tsx`: Überschrift „Bevor du chattest", drei kurze Punkte (geschützt auf dem Weg und auf dem Server, aber nicht Ende-zu-Ende verschlüsselt; keine Bankverbindungen, Passwörter, Ausweis- oder Gesundheitsdaten; Link zur Datenschutzerklärung), Knopf „Verstanden, weiter" → Aktion `chatHinweisBestaetigen()`, danach Seite neu laden; bei Fehler Meldung (EC-19). Die Layouts von `/dashboard/chats` und `/dashboard/gruppenchats` (und damit alle Unterseiten) zeigen ohne Bestätigung nur diesen Baustein. Über dem Eingabefeld jedes Chats steht dauerhaft „Nicht Ende-zu-Ende verschlüsselt – teil hier keine sensiblen Daten." (AC-38).

**„Nachricht schreiben" ohne Bestätigung (EC-20):** `einzelchatOeffnen` erkennt `chat_hinweis_fehlt` und leitet zu `/dashboard/chats?mit=‹profil-id›`; der Hinweis öffnet nach dem Bestätigen direkt diesen Chat.

**Schnittstelle:** `chats.data` → `chatHinweisBestaetigt()`; `chats.actions` → `chatHinweisBestaetigen()`. Migration `supabase/migrations/20261117210000_chat_hinweis.sql`.

## Settings the user makes

| Einstellung | Wo | Wert | Warum | Wann |
| --- | --- | --- | --- | --- |
| Brevo-Konto anlegen (durch den Studiengangsleiter als Verantwortlichen) und Absender-Adresse bestätigen | brevo.com → Senders, Domains & Dedicated IPs | eine Adresse, die er verwaltet (z. B. `noreply@…`) | Ohne bestätigten Absender verschickt Brevo nichts | go-live |
| API-Schlüssel erzeugen und eintragen | Brevo → SMTP & API → API Keys; dann in `.env.local` bzw. beim Hosting: `BREVO_API_KEY`, `MAIL_ABSENDER`, `MODERATION_EMAIL` | Schlüssel; Absender; Adresse der Hilfskraft | AC-23 | go-live |
| AVV mit Brevo abschließen | Brevo → Account → Security/Legal (DPA) | — | Art. 28 DSGVO | go-live |
| Dieselben drei Variablen beim Hosting eintragen | Hosting → Umgebungsvariablen | wie oben | Mail aus der Live-App | go-live |

Brevo wird erst vor dem Livegang eingerichtet, weil das Konto auf den Studiengangsleiter als Verantwortlichen laufen soll (Entscheidung des Teams 2026-11-16). Bis dahin funktioniert alles außer der Mail: Meldungen werden gespeichert, die Mail wird im Server-Log protokolliert statt gesendet (Testzwilling für `/qa`; AC-23 gilt dort als „Mail-Versand NICHT VERIFIZIERT").

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Schreiben (außer Senden) nur über Datenbankfunktionen mit eigenen Prüfungen | Rollen- und Statusregeln (Verwalter, Anfragen, Nachfolge) lassen sich mit reinen Zeilenregeln kaum sicher abbilden | Zeilenregeln für Insert/Update | Mehr SQL, dafür eine Stelle für jede Regel | 2026-11-16 |
| Eindeutiger Einzelchat-Schlüssel aus beiden Konto-IDs | EC-4 ohne Wettlauf: die Datenbank verhindert den zweiten | Prüfen im Code | — | 2026-11-16 |
| Client-ID je Nachricht, eindeutig je Absender | EC-2: Doppelklick und „erneut senden" erzeugen keine Doppelten | Button sperren | — | 2026-11-16 |
| Supabase Realtime (Postgres Changes) mit Zeilenregeln | Liefert nur, was das Mitglied lesen darf; kein eigener Server nötig | Polling alle paar Sekunden | Verbindung pro offenem Tab | 2026-11-16 |
| Gruppenchat unter `/dashboard/gruppenchats/[id]`, gleiches ChatFenster | Seitenleiste markiert „Gruppenchats"; ein Chat-Baustein für beide | Gruppen in der Chat-Liste | Gruppen erscheinen zusätzlich in der Chat-Liste (alle eigenen Unterhaltungen) | 2026-11-16 |
| ~~Kategorie-Fläche mit Icon statt Gruppenfoto~~ (ersetzt 2026-11-17: Gruppenbild optional, Kategorie-Fläche als Ersatz) | Kein Upload, keine Bildmoderation (Spec) | Foto-Upload | Weniger lebendig als im Wireframe | 2026-11-16 |
| Mail über die Brevo-API per `fetch`, Schlüssel nur auf dem Server | Kein zusätzliches Paket; EU-Anbieter; später auch SMTP für Supabase-Login-Mails | Resend, Supabase Edge Function | Ein neuer Auftragsverarbeiter (AVV nötig) | 2026-11-16 |
| Kennzahlen „Aktive Chats" und „Gruppenchats" echt; „aktiv" = Nachricht in den letzten 30 Tagen | Beantwortet die offene Frage aus PROJ-5; Demo-Kennzeichnung entfällt dort (AC-12) | weiter Demo | Neuigkeiten bleiben Demo, bis ihre Speicherung geklärt ist | 2026-11-16 |
| Nur Mitglieder mit vollständigem Profil können chatten | Ohne Namen wüsste niemand, wer schreibt; fremde Profile gibt es nur über die Sicht (vollständige Profile) | Chat mit E-Mail-Adresse | Neue Mitglieder müssen erst ihr Profil anlegen (dorthin führt der erste Login ohnehin) | 2026-11-16 |
| Gruppenbild in eigenem privatem Speicherbereich `gruppenbilder`, Ordner je Gruppe, Schreiben nur für Verwalter (Speicherregel mit „ist Verwalter") | Gleiches Muster wie Profilfotos und Beitragsbilder; die Datenbank setzt durch, wer schreiben darf (AC-27, AC-28) | Bild als Teil von `beitragsbilder` bzw. öffentlicher Bucket | Ein Speicherbereich mehr | 2026-11-17 |
| Gruppenbild 16:9 (960 × 540), im Chat-Kopf rund aus der Mitte | Passt zur breiten Fläche auf der Karte; 960 px reichen für die Kartenbreite auf Retina | Quadrat wie das Profilfoto | Im runden Kopf-Avatar wird links und rechts abgeschnitten | 2026-11-17 |
| Altes Bild wird vom Server sofort gelöscht, Pfad über eine Datenbankfunktion gesetzt, die den alten Pfad zurückgibt | AC-30 ohne Aufräum-Job; die Funktion prüft Verwalter und Ordner, damit niemand fremde Pfade einträgt | Aufräumen nach Zeitplan | Schlägt das Löschen der Datei fehl, bleibt eine verwaiste Datei (wird protokolliert) | 2026-11-17 |
| Gruppe löschen: erst Bilddatei, dann Gruppe | Nach dem Löschen der Gruppe erkennt die Speicherregel niemanden mehr als Verwalter; ohne Dienstschlüssel geht es nur in dieser Reihenfolge | Löschen mit Dienstschlüssel (Admin-Client) | Scheitert das Löschen der Gruppe danach, fehlt nur das Bild (Kategorie-Fläche erscheint) | 2026-11-17 |
| Gleichzeitiges Löschen (EC-13): Funktion endet still, wenn die Gruppe schon weg ist | Beide Verwalter wollten dasselbe; ein Fehler wäre verwirrend | Fehlermeldung „gibt es nicht mehr" | — | 2026-11-17 |
| Profil per Klick lädt erst beim Klicken (`mitgliedProfilLaden`) und nutzt den bestehenden `MitgliedDialog` aus PROJ-6 über den neuen Baustein `MitgliedLink` | Ein Dialog für Verzeichnis, Insights und Chats; Chats laden keine Profildaten auf Vorrat (Datensparsamkeit); kein Import-Kreis, weil der Dialog nur `chats.actions` nutzt und die Chat-Bausteine den Dialog | Profildaten in jede Chat-Abfrage packen | Ein kurzer Ladezustand beim Öffnen | 2026-11-17 |
| Mitgliederliste aus der bestehenden Zeilenregel statt neuer Datenbankfunktion; „Zum Verwalter machen" wandert aus der Verwaltung in die Mitgliederliste | Teilnehmende dürfen die Teilnahmen ihres Chats schon lesen; eine Liste statt zwei | eigene Funktion `gruppen_mitglieder()` | — | 2026-11-17 |
| Einzelchat löschen als Löschzeitpunkt je Teilnahme statt Nachrichten zu löschen | „Nur für mich" (AC-32): die andere Person behält alles; die Zeilenregel verbirgt die alten Nachrichten überall gleich | Nachrichten kopieren/markieren je Person | Nachrichten bleiben gespeichert, bis beide gelöscht haben | 2026-11-17 |
| Endgültiges Löschen, sobald alle Teilnehmenden gelöscht haben und seitdem niemand schrieb (AC-34) | Datensparsamkeit; kein Aufräum-Job nötig | Aufräumen nach Zeitplan | — | 2026-11-17 |
| Senden und Löschen sperren dieselbe Chat-Zeile (EC-18) | Eine Nachricht kommt entweder vor dem Löschen (verborgen) oder danach (Chat erscheint wieder) an – nie halb | — | — | 2026-11-17 |
| Chat-Hinweis über `angemeldet()` und `ist_dabei()` durchgesetzt | Diese zwei Funktionen stehen schon an jedem Chat-Weg (Funktionen, Zeilenregeln, Realtime) – eine Stelle statt vieler | jede Funktion einzeln prüfen | Wer bestätigt hat, merkt nichts; vorher ist alles zu | 2026-11-17 |
| Keine eigene Sendebremse in dieser Fassung | Kein Anmelde-Merkmal, geschlossene Community; Text auf 2000 Zeichen begrenzt | 30 Nachrichten pro Minute | Spam durch ein Mitglied wäre nur über Meldungen greifbar | 2026-11-16 |

## Open Questions

- [ ] Wie lange werden Meldungen aufbewahrt (Vorschlag: 6 Monate nach Bearbeitung)? → mit der Hilfskraft klären, in `docs/privacy.md` eintragen.
- [ ] Maximale Gruppengröße – vorerst keine Grenze.

## Umsetzungsnotizen (/build, 2026-11-16)

- Migration `20261116150000_chats.sql` am 2026-11-16 ins Test-Projekt übertragen. Mit dem öffentlichen Schlüssel geprüft: alle vier Tabellen und die Gruppen-Sicht gesperrt (42501), direktes Schreiben gesperrt, alle Datenbankfunktionen für Besucher gesperrt. Nicht automatisch geprüft: zwei eingeloggte Mitglieder gegeneinander (fremde Chats lesen, sich selbst zum Verwalter machen, in private Gruppe schreiben) – das gehört in `/qa`.
- Die Liste der eigenen Chats und die Ungelesen-Zahl liefern die Datenbankfunktionen `meine_chats()` und `anzahl_ungelesen()` (je eine Abfrage statt vieler).
- `ChatsRahmen` nutzt das gewählte Layout-Segment, damit unter `md` entweder die Liste oder der Chat zu sehen ist (AC-14).
- Fotos in Listen werden gesammelt signiert (`fotosSignieren` in `src/lib/supabase/profilfoto.ts`).
- Die Ungelesen-Zahl steht neben „Chats" in der Seitenleiste; das Dashboard-Layout lädt sie, das Chat-Fenster aktualisiert sie nach dem Lesen.
- Die Kennzahlen auf dem Dashboard sind jetzt echt (PROJ-5 AC-12 erfüllt für die Zahlen); nur die Neuigkeiten bleiben Demo.
- Meldungs-Mail: bis Brevo eingerichtet ist (T15, go-live), steht nur der Betreff im Server-Log.

## Umsetzungsnotizen (/build, 2026-11-17: Gruppen-Erweiterung)

- Migration `20261117120000_gruppen_erweiterung.sql` am 2026-11-17 ins Test-Projekt übertragen. Mit dem öffentlichen Schlüssel geprüft: `gruppenbild_setzen`, `gruppe_loeschen`, `ist_verwalter_ordner` und `meine_chats` für Besucher gesperrt (42501), Gruppen-Sicht und `chats` gesperrt, Hochladen in `gruppenbilder` abgelehnt, Liste des Speicherbereichs für Besucher leer. Nicht automatisch geprüft: zwei eingeloggte Mitglieder gegeneinander (Nicht-Verwalter lädt Bild hoch oder löscht, Mitgliederliste einer fremden Gruppe) – das gehört in `/qa`.
- Abweichung: Die Mitgliederliste kommt nicht aus einer eigenen `gruppenMitglieder()`, sondern aus `ChatDetail.teilnehmer` (jetzt mit Verwalter-Kennzeichen, Verwalter zuerst) – die Seite lädt die Teilnahmen ohnehin. Gleiches Ergebnis, eine Abfrage weniger.
- Abweichung: Kein eigenes Schema für den Ausschnitt in `chats.schema` – die Aktionen nutzen `fotoDatei` und `ausschnitt` aus `profil.schema`.
- Bildaufbereitung: Profilfoto und Gruppenbild teilen sich in `src/lib/bild.ts` die Schritte Formatprüfung, Aufrichten und Ausschnitt.
- Verlässt die letzte Person eine Gruppe (die Datenbank löscht sie dann), nimmt `gruppeVerlassen` vorher das Gruppenbild mit (AC-30). Bleibt eine Gruppe durch Kontolöschungen leer, bleibt die Bilddatei liegen (nur aufräumbar mit Dienstschlüssel) – Kandidat für `/qa` bzw. ein späteres Aufräumen.
- Hinweise nach Weiterleitung („Gruppe gelöscht", „Bild hat nicht geklappt") laufen über die bestehende Rückmeldung des App-Rahmens (`HINWEISE` in `src/components/rueckmeldung.tsx`).
- Im Einzelchat öffnet das Bild im Kopf jetzt das Profil (AC-31) statt das Foto groß; groß wird es im Profil-Dialog.
- Browser-Prüfung (T28) am 2026-11-17 vom Team selbst durchgeklickt (Gruppe mit Bild, Mitglieder, Profil per Klick, Bild ändern/entfernen, falsche Datei, Gruppe löschen) – alles wie erwartet. Die Vorschau im Agenten scheiterte am Bot-Schutz der Anmeldung.
- Chat löschen (2026-11-17): Migration `20261117180000_chat_loeschen.sql` ins Test-Projekt übertragen; `chat_loeschen` und `mein_loeschzeitpunkt` für Besucher gesperrt (42501), `nachrichten` weiter gesperrt. Ergänzung zum Design: Ein neuer Trigger vor dem Speichern einer Nachricht sperrt die Chat-Zeile und setzt den Zeitstempel erst dann (Uhrzeit des Speicherns statt Beginn der Transaktion) – nur so liegen Senden und Löschen sicher in einer Reihenfolge (EC-18). Browser-Prüfung (T32) am 2026-11-17 vom Team durchgeklickt – alles wie erwartet, Senden funktioniert weiter.
- Chat-Hinweis (2026-11-17): Migration `20261117210000_chat_hinweis.sql` im Test-Projekt; `chat_hinweis_bestaetigen` und `chat_hinweis_ok` für Besucher gesperrt. Der dauerhafte Hinweis steht im Eingabefeld-Bereich und ist dem Textfeld als Beschreibung zugeordnet (Screenreader). Bisherige Konten (auch Testkonten) müssen den Hinweis einmal bestätigen, bevor sie ihre Chats wieder sehen. Browser-Prüfung (T36) am 2026-11-17 vom Team durchgeklickt – alles wie erwartet.

## Änderung 2026-12-07: Plus-Symbol entfällt (AC-39)

In der Chat-Liste fällt der runde Button „Neuer Chat" (+) neben der Überschrift weg. Das Suchfeld bekommt den Platzhalter „Name eingeben, um einen Chat zu starten …"; seine unsichtbare Beschriftung bleibt „Personen oder Chats suchen". Sonst ändert sich nichts. Datei: `src/features/chats/chat-liste.tsx` und ihr Test.

## Änderung 2026-12-07: Profil-Klick erkennbar, Suche ohne Groß-/Kleinschreibung (AC-40, AC-41)
- `MitgliedLink` (geteilt mit Verzeichnis und Beiträgen): Name unterstrichen bei Hover und Fokus, Avatar mit rotem Ring (`ring-2 ring-primary`), `cursor-pointer`, Tooltip „Profil von … ansehen".
- Die Suche ist bereits unabhängig von der Schreibweise (Liste: Kleinschreibung beider Seiten; Mitgliedersuche: `ilike`). Ein Test hält das fest.
