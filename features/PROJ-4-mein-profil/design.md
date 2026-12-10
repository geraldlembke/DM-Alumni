# PROJ-4 — Tech Design

> Technisches Design (das WIE) für „Mein Profil". Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste in `tasks.md`.
>
> „Mein Profil" ist die Seite hinter dem Profilkreis (PROJ-3). Heute stehen dort nur Abmelden und Konto löschen (PROJ-2); dieses Feature setzt das eigene Profil darüber.

## Komponentenstruktur

```
/profil   (nur eingeloggt)
+-- SiteHeader – Profilkreis zeigt jetzt das Foto bzw. die Initialen               → AC-11
+-- main#inhalt
|   +-- Seitenkopf „Mein Profil" · Aktionen „Profil bearbeiten", „Vorschau"
|   +-- ProfilAnsicht (eigene Sicht: alle Felder, mit Schloss-Symbol an „nicht öffentlich")
|   |     Foto/Initialen 120 px · Name · Studiengang + Jahrgang · Beruf/Firma · Stadt
|   |     Kurzvorstellung · Interessen als Chips · LinkedIn-Link
|   |     leer (Profil noch nicht angelegt): LeerZustand „Leg dein Profil an" → /profil/bearbeiten
|   +-- Vorschau-Umschalter: zeigt die ProfilKarte so, wie andere Mitglieder sie sehen   → AC-9
|   +-- KontoEinstellungen (unverändert aus PROJ-2: Abmelden, Konto löschen)
+-- SiteFooter

/profil/bearbeiten   (nur eingeloggt)                                                  → AC-1 bis AC-7, AC-10 bis AC-15
+-- Seitenkopf „Profil anlegen" (erstes Mal) bzw. „Profil bearbeiten"
+-- FotoFeld: Foto/Initialen · „Foto wählen"/„Foto ändern" · „Foto entfernen"
|     Hinweis: „Nur ein Foto von dir. Sehen nur eingeloggte Mitglieder."            → AC-15
|     eigener Upload, sofort gespeichert, mit Lade- und Fehlerzustand               → EC-6, EC-8
+-- ProfilFormular (react-hook-form + Zod)
|     Pflicht (mit *): Vorname · Nachname · Studiengang (MMK/MPG) · Abschlussjahr
|     Freiwillig: Beruf/Firma · Stadt · Kurzvorstellung (Zähler 0/500 + Hinweis „keine sensiblen
|       Angaben") · Interessen (Schlagworte, Enter zum Hinzufügen) · LinkedIn-Link
|     Neben Stadt, Beruf/Firma, LinkedIn je ein Schalter „Für Mitglieder sichtbar"     → AC-7
|     Beispieltexte in allen Feldern (Heuristik 6), Fehler direkt am Feld            → AC-3
|     „Abbrechen" (bei Änderungen Rückfrage im AlertDialog) · „Speichern"             → AC-5
+-- nach dem Speichern: Weiterleitung zu /profil?hinweis=profil-gespeichert            → AC-4
```

**Erster Login (AC-1):** Anmelden und E-Mail-Bestätigung prüfen nach Erfolg, ob das Profil Vorname und Nachname hat. Wenn nicht und kein bestimmtes Ziel (`weiter`) angegeben ist, geht es zu `/profil/bearbeiten` statt zum Dashboard. Danach erinnert nur noch der Profil-Hinweis auf dem Dashboard (PROJ-5 AC-6).

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/features/profil/profil.schema.ts` | Zod-Schemas: `profilEingabe` (alle Felder mit Grenzen, siehe Data Model) und `fotoDatei` (Typ, Größe); Client und Server nutzen dasselbe | `zod` |
| `src/features/profil/profil.rules.ts` | Rein: `istVollstaendig(profil)`, `sichtbareFelder(profil)` (was andere sehen, AC-7/AC-9), `interessenBereinigen(liste)` (trimmen, doppelte ohne Groß/Klein entfernen, max. 10), `initialen(vorname, nachname)` | `zod` (nur Typen) |
| `src/features/profil/profil.data.ts` | Nur Server: `eigenesProfil()` (über die Sitzung, RLS), `fotoAdresse(pfad)` → signierte Adresse (1 Stunde) | `server-only`, `src/lib/supabase/server.ts` |
| `src/features/profil/profil.actions.ts` | Server Actions: `profilSpeichern` (validiert, schreibt nur eigene Zeile, leitet weiter), `fotoHochladen` (prüft, verarbeitet, lädt hoch, löscht altes), `fotoEntfernen` | `profil.schema`, `profil.rules`, `src/lib/supabase/server.ts`, `src/lib/bild.ts` |
| `src/lib/bild.ts` | Nur Server: `profilbildAufbereiten(datei)` → quadratisch 512 × 512, WebP, Drehung nach EXIF korrigiert, **alle Metadaten entfernt** (AC-14) | `sharp` |
| `src/features/profil/profil-ansicht.tsx`, `profil-karte.tsx` | Eigene Ansicht bzw. Karte für andere (Vorschau; später auch PROJ-6) | `avatar`, `badge`, `profil.rules` |
| `src/features/profil/profil-formular.tsx`, `foto-feld.tsx`, `interessen-feld.tsx` | Client: Formular, Foto-Upload, Schlagwort-Eingabe | `form`, `input`, `textarea`, `select`, `switch`, `alert-dialog`, `profil.schema`, `profil.actions` |
| `src/components/profil-avatar.tsx` | Gemeinsam: rundes Foto oder Initialen in Größen 40/120 px; ersetzt die Initialen im Profilkreis | shadcn `avatar` |
| `src/lib/supabase/nutzer.ts` | `angemeldeterNutzer()` liefert zusätzlich `vorname`, `nachname`, `fotoAdresse` für den Header | `profil`-Tabelle über die Sitzung |
| `src/app/profil/page.tsx`, `src/app/profil/bearbeiten/page.tsx` | Seiten | `src/features/profil/` |
| `src/features/konto/konto.actions.ts` | `anmelden`/`adresseBestaetigen`: Ziel bei leerem Profil `/profil/bearbeiten`; `kontoLoeschenAktion`: löscht vor dem Konto die Fotos des Mitglieds (EC-7, AC-16) | `src/features/profil/profil.data.ts` |
| `src/features/dashboard/dashboard.data.ts` | `profilUebersicht()` liest jetzt echt: Vorname und `istVollstaendig` (PROJ-5 AC-1, AC-6) | `src/features/profil/` |
| `supabase/migrations/2026111…_profil_felder.sql` | Spalten, Prüfregeln, Spaltenrechte, Sicht für andere Mitglieder, Foto-Speicher mit Zugriffsregeln | — |
| `next.config.ts` | Server Actions dürfen bis 6 MB empfangen (Foto bis 5 MB + Formular) | — |

## Footprint

- **Code und Tests:** `src/features/profil/` (≈ 11 Module mit Tests), `src/lib/bild.ts`, `src/components/profil-avatar.tsx`, 2 Seiten; Änderungen in `nutzer.ts`, `kopfzeile.tsx`/`profil-link.tsx`, `konto.actions.ts`, `dashboard.data.ts`, `next.config.ts`
- **Migrationen, Tabellen, Zugriffsregeln:** 1 Migration: neue Spalten in `profiles`, Spaltenrechte, Sicht `profile_fuer_mitglieder`, Storage-Bucket `profilfotos` mit 4 Zugriffsregeln
- **Umgebungsvariablen:** none
- **Pakete:** `sharp` (ist über Next.js schon installiert, wird ausdrücklich als Abhängigkeit eingetragen)
- **Anbindung:** Route `/profil` (besteht), neue Route `/profil/bearbeiten`, Profilkreis im Header, Ziel nach dem ersten Login

## Data Model

**Tabelle `profiles` (besteht, eine Zeile pro Konto)** – neue Spalten, alle anfangs leer:

| Feld | Typ und Grenzen | Pflicht im Formular |
| --- | --- | --- |
| Vorname, Nachname | Text, 1–50 Zeichen | ja |
| Studiengang | genau einer von: MMK, MPG | ja |
| Abschlussjahr | Zahl, 1990 bis aktuelles Jahr + 5 (für Studis das voraussichtliche) | ja |
| Beruf/Firma | Text, max. 100 | nein |
| Stadt | Text, max. 60, nur Stadt (keine Straße; Hinweis am Feld) | nein |
| Kurzvorstellung | Text, max. 500 | nein |
| Interessen | Liste von Schlagworten, max. 10, je 2–30 Zeichen, frei eingegeben | nein |
| LinkedIn | Adresse, muss mit `https://www.linkedin.com/` oder `https://linkedin.com/` beginnen | nein |
| Foto-Pfad | Pfad der Datei im Foto-Speicher oder leer | – |
| Sichtbarkeit Stadt | ja/nein, **Standard: nein** (Datenschutz durch Voreinstellung, Art. 25 Abs. 2 DSGVO) | – |
| Sichtbarkeit Beruf/Firma | ja/nein, Standard: ja | – |
| Sichtbarkeit LinkedIn | ja/nein, Standard: ja | – |

Die Grenzen prüft die Datenbank zusätzlich selbst (Prüfregeln), nicht nur das Formular.

**Vollständig** ist ein Profil, wenn Vorname, Nachname, Studiengang und Abschlussjahr gesetzt sind.

**Sicht `profile_fuer_mitglieder` (neu):** Das, was andere Mitglieder von einem Profil sehen dürfen: id, Vorname, Nachname, Studiengang, Abschlussjahr, Kurzvorstellung, Interessen, Foto-Pfad – und Stadt, Beruf/Firma, LinkedIn **nur, wenn freigegeben**, sonst leer. Nur vollständige Profile, nur für eingeloggte Mitglieder, nie für Besucher. PROJ-6 und PROJ-7 lesen fremde Profile ausschließlich hierüber; die Tabelle selbst bleibt „nur die eigene Zeile".

**Foto-Speicher `profilfotos` (neu, privat):** Eine Datei pro Mitglied unter `<Konto-ID>/<Zufalls-ID>.webp`. Die Zufalls-ID macht alte Adressen nach einem Wechsel wertlos.

## Behaviors & Access

```
- Eigenes Profil lesen — nur die Person selbst (bestehende Regel „read own row")
- Eigenes Profil ändern — nur die Person selbst, nur die neuen Profilspalten (Spaltenrechte; id, Zeitstempel und Zustimmung bleiben gesperrt)   → AC-8
- Fremde Profile lesen — eingeloggte Mitglieder, nur über die Sicht, nur freigegebene Felder   → AC-7
- Profil anlegen/löschen — niemand direkt (Zeile entsteht mit dem Konto, verschwindet mit ihm)
- Foto hochladen, ersetzen, löschen — nur in den eigenen Ordner (`<eigene Konto-ID>/…`)
- Foto ansehen — nur eingeloggte Mitglieder, über signierte Adressen mit 1 Stunde Gültigkeit; Besucher bekommen nichts   → AC-13
```

**Server-Prüfung:** Jede Aktion prüft die Anmeldung, validiert mit demselben Zod-Schema wie das Formular und schreibt über die Sitzung des Mitglieds – die Zugriffsregeln der Datenbank greifen also zusätzlich. Text wird nie als HTML ausgegeben (React escapt; AC-10).

**Foto-Ablauf (AC-11, AC-12, AC-14, EC-6, EC-8):** Datei ankommt → Typ (JPG/PNG/WebP, am Inhalt erkannt, nicht nur an der Endung) und Größe (≤ 5 MB) prüfen → zuschneiden, umwandeln, Metadaten entfernen → neue Datei hochladen → Pfad im Profil setzen → alte Datei löschen. Schlägt ein Schritt fehl, bleibt das alte Foto und es erscheint eine Meldung.

**Konto löschen (AC-16, EC-7):** Vor dem Löschen des Kontos werden alle Dateien im Ordner des Mitglieds entfernt; das Profil verschwindet wie bisher mit dem Konto.

## Design-Umsetzung

- Profilansicht als weiße Kachel: Foto links (120 px, rund), rechts Name in Oswald, Studiengang-Badge (`mmk`/`mpg`) und Jahrgang; darunter Kurzvorstellung und Interessen-Chips (hellgrau).
- Formular einspaltig auf Mobil, ab `md` zweispaltig für kurze Felder (Vorname/Nachname, Studiengang/Jahrgang).
- Schalter „Für Mitglieder sichtbar" direkt rechts neben dem jeweiligen Feld, beschriftet.

## Dependencies

- `sharp` – Bildbearbeitung auf dem Server (Zuschneiden, WebP, Metadaten entfernen). Wird von Next.js schon mitgebracht.

## Settings the user makes

none – Foto-Speicher, Zugriffsregeln und Spalten kommen per Migration (`supabase db push`).

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Profil als eigenes Feature-Modul `src/features/profil/` | Pack-Konvention; Konto (PROJ-2) bleibt getrennt | Im Konto-Modul | Zwei Module für eine Seite | 2026-11-16 |
| Fremde Profile nur über eine Sicht mit freigegebenen Feldern | AC-7 an der Datenbank durchgesetzt, nicht nur im Code; PROJ-6/7 können es nicht vergessen | Spalten-Filter im Code | Eine zusätzliche Sicht | 2026-11-16 |
| Privater Foto-Speicher mit signierten Adressen | AC-13: Besucher bekommen keine Fotos, auch nicht mit der Adresse | Öffentlicher Bucket | Adressen laufen nach 1 Stunde ab und werden je Seitenaufruf neu erzeugt | 2026-11-16 |
| Foto auf dem Server neu kodieren (sharp) statt die Originaldatei zu speichern | Entfernt GPS und Kameradaten zuverlässig (AC-14), einheitliche Größe, kleinere Dateien | Original speichern, im Browser verkleinern | Rechenzeit beim Hochladen | 2026-11-16 |
| Stadt standardmäßig nicht sichtbar, Beruf/LinkedIn standardmäßig sichtbar | Datenschutz durch Voreinstellung für den Standort (PRD: Standort freiwillig und grob) | Alles sichtbar | Mitglieder müssen die Stadt aktiv freigeben | 2026-11-16 |
| Interessen als freie Schlagworte, bereinigt (Leerzeichen, Doppelte) | Vom Team gewählt | Feste Liste | Schlechter filterbar in PROJ-6 | 2026-11-16 |
| Erstes Login führt zu `/profil/bearbeiten`, nur wenn das Profil leer ist | AC-1, ohne dauerhaften Zwang | Dashboard sperren, bis das Profil steht | Wer abbricht, sieht danach nur noch den Hinweis auf dem Dashboard | 2026-11-16 |
| Upload-Grenze der Server Actions auf 6 MB | Standard ist 1 MB, Fotos dürfen 5 MB haben | Upload direkt aus dem Browser in den Speicher | Größere Anfragen an den Server | 2026-11-16 |

## Open Questions

- [ ] Stadt ist freier Text. Für die Karte in PROJ-6 braucht es Koordinaten – dort entscheiden, ob die Stadt aus einer Liste gewählt wird (dann ändert sich dieses Feld per `/refine PROJ-4`).

## Umsetzungsnotizen (/build, 2026-11-16)

- `formular-teile.tsx` (Feld, Meldung, Feldklassen) liegt jetzt in `src/components/`, weil Konto und Profil es nutzen.
- Signierte Foto-Adressen und der Bucket-Name liegen in `src/lib/supabase/profilfoto.ts`, weil der Header (gemeinsam) und das Profil sie brauchen. Der Header liest dafür einmal pro Seite Vorname, Nachname und Foto-Pfad.
- Das Foto-Feld nutzt einen gemeinsamen Zustand für Hochladen und Entfernen; ein fehlgeschlagener Vorgang behält das vorherige Foto (EC-8).
- Migration am 2026-11-16 ins Test-Projekt übertragen. Mit dem öffentlichen Schlüssel geprüft: Sicht für Besucher gesperrt (42501), Profile leer, Ändern verweigert (42501), Fotos nicht öffentlich abrufbar, Liste leer, Upload abgelehnt (RLS). Nicht automatisch geprüft: ein eingeloggtes Mitglied, das eine fremde Zeile oder einen fremden Foto-Ordner ändern will – das deckt die Zeilen- und Ordnerregel ab und gehört in `/qa`.

## Änderung nach Review (2026-11-16): Foto erst mit „Speichern", Zuschneiden, Vorschau

- **Foto als Entwurf (AC-12, EC-9):** „Foto wählen" lädt das zugeschnittene Bild als Entwurf in den eigenen Ordner, ohne das Profil zu ändern (`fotoEntwurfHochladen`). Erst `profilSpeichern` setzt den Foto-Pfad (`fotoAktion`: behalten, neu, entfernen; ein neuer Pfad muss im eigenen Ordner liegen und das vorgegebene Namensmuster haben). Danach löscht das Speichern alle anderen Dateien im Ordner – altes Foto und liegengebliebene Entwürfe. „Abbrechen" und ein ersetzter Entwurf rufen `fotoEntwurfVerwerfen`, das nie das gespeicherte Foto löscht. Beim Kontolöschen wird ohnehin der ganze Ordner geleert.
- **Zuschneiden (AC-19):** `react-easy-crop` 6.2.4 im Browser (runder, quadratischer Ausschnitt, Zoom 1–3); übertragen werden nur die Pixel-Koordinaten des Ausschnitts, ausgeschnitten wird auf dem Server (`profilbildAufbereiten(datei, ausschnitt)`), nach dem Aufrichten per EXIF, damit Browser und Server dasselbe Bild meinen.
- **Vorschau (AC-18):** Button „Vorschau" im Formular öffnet die Profilkarte in einem Dialog, gebaut aus den aktuellen Formularwerten und dem Entwurfsfoto, mit `sichtbareFelder` wie für andere.
- **Dialoge:** Der Schließen-Knopf aller Dialoge ist größer (40 px, rund, X 20 px).
- Neue Abhängigkeit: `react-easy-crop` (MIT, ohne weitere Abhängigkeiten).

## Erweiterung 2026-11-17: Jahrgang (Studienbeginn) statt Abschlussjahr (AC-22, AC-23)

- Migration `supabase/migrations/20261117200000_jahrgang_studienbeginn.sql`: Spalte `abschlussjahr` heißt `anfangsjahr` (Pflicht, Jahr 1990 bis nächstes Jahr); vorhandene Werte minus 3; Sicht `profile_fuer_mitglieder` und `profil_vollstaendig()` neu mit `anfangsjahr`. Das Spaltenrecht zum Ändern geht mit der Umbenennung mit.
- Code: Feld heißt überall `anfangsjahr`; Formular-Feld „Jahrgang (Studienbeginn)", Beispiel „z. B. 2024", Meldung „Bitte gib das Jahr deines Studienbeginns ein (1990 bis ‹nächstes Jahr›), z. B. 2024."; Anzeigen bleiben „Jahrgang 2024" (Profil, Verzeichnis, Dialog, Filter, Insights-Autor).
- Betroffen: `src/features/profil/` (Schema, Regeln, Formular, Karte, Aktionen, Daten), `src/features/mitglieder/` (Regeln, Daten, Liste), `src/features/wissen/wissen.data.ts` und die zugehörigen Tests.
- Umsetzung 2026-11-17: Migration im Test-Projekt; vorhandene Jahrgänge um 3 zurückgerechnet. Sicht `profile_fuer_mitglieder` für Besucher weiter gesperrt (42501). Browser-Prüfung (T14) am 2026-11-17 vom Team durchgeklickt – alles wie erwartet.

## Erweiterung 2026-12-07: Usertesting – Einstieg, freiwillige Angaben, Wohnort (AC-24 bis AC-30, EC-10)

Keine neuen Daten, keine Migration, keine neuen Zugriffsregeln. Die Spalte `stadt` behält ihren Namen; nur die sichtbaren Texte heißen „Wohnort".

**Erster Einstieg (AC-24, AC-25, EC-10)**
- Die Seite „Profil anlegen" weiß schon, ob das Profil neu ist (unvollständig nach den vier Pflichtfeldern). Sie zeigt dann unter dem Seitentitel die Zeile „Schritt 1 von 2: Profil anlegen – danach geht's zur Übersicht" und gibt dem Formular mit, dass es neu ist.
- Im neuen Fall heißt der Abbrechen-Button „Später ausfüllen" und führt zur Übersicht (`/dashboard`); die Rückfrage bei Änderungen bleibt. Beim Bearbeiten bleibt alles wie bisher („Abbrechen" → `/profil`).
- Das Speichern liest vor dem Schreiben das bisherige Profil des Mitglieds. War es unvollständig, geht es nach dem Speichern zu `/dashboard?hinweis=profil-angelegt`, sonst wie bisher zu `/profil?hinweis=profil-gespeichert`. Die Entscheidung fällt auf dem Server, nicht durch ein Formularfeld.
- Neue Rückmeldung `profil-angelegt`: „Profil angelegt – willkommen in deiner Übersicht!" (im gemeinsamen Baustein `Rueckmeldung`, App-Shell).

**Formular (AC-26 bis AC-30)** – Reihenfolge neu:
1. Foto, Hinweis auf Pflichtfelder
2. Pflichtangaben wie bisher (Vorname, Nachname, Studiengang, Jahrgang)
3. **Abschnitt „Damit dich die Richtigen finden"** – hellgraue Fläche (`bg-muted`, abgerundet), Überschrift (h2) mit dem Zusatz „freiwillig", Einleitung „Freiwillig, aber es lohnt sich: Mit diesen Angaben finden dich die Leute, die zu dir passen." Darin:
   - Wohnort (Feld, Städte-Vorschläge, Schalter „Wohnort zeigen") – Nutzen: „Mit freigegebenem Wohnort erscheinst du auf der Karte und Mitglieder in deiner Nähe finden dich."
   - Interessen – Nutzen: „Andere sehen sofort, worüber ihr euch austauschen könnt."
   - Kurzvorstellung – Nutzen: „Ein paar Sätze über dich machen es leichter, dich anzuschreiben." (der Datenschutz-Hinweis aus AC-15 bleibt)
   Die Felder in der grauen Fläche bekommen weißen Grund, damit sie sich abheben.
4. Beruf/Firma und LinkedIn, je mit Schalter
5. Buttons

- Der Nutzen-Satz steht als Hinweis am Feld (per `aria-describedby` vorgelesen).
- **Sichtbarkeit (AC-30):** Unter jedem der drei Schalter eine Statuszeile mit Augen-Icon: an „Sichtbar für alle eingeloggten Mitglieder", aus „Nur für dich sichtbar" (Auge durchgestrichen). Die Zeile ist Teil der Beschreibung des Schalters. Schalter-Beschriftungen einheitlich: „Wohnort zeigen", „Beruf/Firma zeigen", „LinkedIn zeigen".
- **Interessen (AC-29):** Neben dem Eingabefeld ein Button „Hinzufügen" (Sekundär-Stil, deaktiviert bei leerem Feld oder 10 Schlagworten); Hinweis unter dem Feld „Mit Enter oder „Hinzufügen" übernehmen. Bis zu 10 Schlagworte."
- **Wohnort überall (AC-28):** Profilkarte/Vorschau, Fehlermeldung der Eingabeprüfung („Bitte nur den Ort angeben, ohne Straße oder Hausnummer."), Verzeichnis-Filter „Wohnort", Karten-Texte in PROJ-6 („…hat noch niemand den Wohnort freigegeben", „ohne freigegebenen Wohnort"), Datenschutzerklärung.

**Footprint:** `src/app/profil/bearbeiten/page.tsx`, `src/features/profil/profil-formular.tsx`, `interessen-feld.tsx`, `profil.actions.ts`, `profil.schema.ts`, `profil-karte.tsx`, `src/components/rueckmeldung.tsx`, `src/features/mitglieder/mitglieder-verzeichnis.tsx`, `deutschland-karte.tsx`, `src/features/rechtliches/datenschutz.tsx`, dazu die Tests daneben.

| Decision | Rationale | Alternative considered | Trade-off | Date |
|----------|-----------|------------------------|-----------|------|
| „Neu oder nicht" entscheidet der Server beim Speichern anhand des gespeicherten Profils | Kein manipulierbares Formularfeld, eine Abfrage mehr | Verstecktes Feld `neu` | Eine zusätzliche Leseabfrage pro Speichern | 2026-12-07 |
| Spalte `stadt` bleibt, nur Texte ändern sich | Keine Migration für eine reine Umbenennung | Spalte umbenennen | Code-Name und Text weichen voneinander ab | 2026-12-07 |

## Anpassung 2026-12-07 (nach dem Bau): ohne graue Fläche, Jahrgang-Hinweis, „Beruf und Unternehmen" (AC-26 angepasst, AC-31, AC-32)
- Der Abschnitt „Damit dich die Richtigen finden" verliert Fläche und weiße Felder: oben eine dünne Trennlinie (`border-t`), dann Überschrift, Einleitung und die drei Felder mit grauem Grund wie im Rest des Formulars. Nutzen-Sätze bleiben.
- Jahrgang-Hinweis: „Das Jahr, in dem du dein Studium begonnen hast."
- Feld-Beschriftung „Beruf und Unternehmen", Schalter „Beruf und Unternehmen zeigen"; Profilkarte und Datenschutzerklärung gleich. Spalte `beruf` bleibt.

## Anpassung 2026-12-07: unbekannte Orte, weniger Text (AC-33, AC-34)
- Nach dem Verlassen des Wohnort-Feldes (Feld berührt, mindestens zwei Zeichen) prüft das Formular den Ort mit `erkenneStadt` aus `src/lib/staedte.rules.ts`. Kennt die Liste ihn nicht, erscheint unter dem Feld der Hinweis aus AC-33 (Teil der Feldbeschreibung). Kein Fehler, Speichern bleibt möglich.
- Wohnort-Hinweis auf einen Satz gekürzt; der Landkarten-Satz unter dem Schalter entfällt, dafür nennt die Statuszeile des Wohnort-Schalters die Karte. Einleitung: „Mit diesen Angaben finden dich die Leute, die zu dir passen."

## Anpassung 2026-12-07: Wohnort als Link (AC-35)
`ProfilKarte` zeigt den Wohnort als Link (Ortsmarke-Icon, unterstrichen) auf `/dashboard/mitglieder?stadt=<Ort>`; das Verzeichnis filtert damit schon (PROJ-6). Unsichtbare Ergänzung für Screenreader: „– Mitglieder dort anzeigen". Neue Props: `wohnortVerlinken` (Standard an; aus in der Vorschau des Formulars) und `beimVerlassen` (das Profil-Fenster schließt sich beim Klick, sonst bliebe es über dem gefilterten Verzeichnis offen).

## Anpassung 2026-12-07: Hinweis im eigenen Profil (AC-36)
`ProfilKarte` bekommt die Prop `eigenes` (nur im Reiter „Mein Profil“ von `ProfilAnsicht`). Ist der Wohnort freigegeben und `erkenneStadt` kennt ihn nicht, folgt dahinter klein und gedämpft „· nicht auf der Karte“ mit Tooltip „Kleine Orte kennt die Karte noch nicht – gib die nächste größere Stadt an.“ Ist der Wohnort nicht freigegeben, steht dort schon „nur für dich sichtbar“ – kein zweiter Hinweis.

## Anpassung 2026-12-07: ein Satz für kleine Orte (AC-33, AC-36 neu gefasst)
Überall derselbe Satz „Kleine Orte kennt die Karte noch nicht.“ (gemeinsame Konstante in `src/lib/staedte.rules.ts`). Im Formular erscheint er auch, wenn der gespeicherte Ort beim Öffnen unbekannt ist (Feld unverändert oder verlassen); während des Tippens nicht. Im eigenen Profil steht er hinter dem Wohnort, ohne Tooltip.
