# PROJ-9 — Tech Design

> Technisches Design (das WIE) für „Insights". Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste in `tasks.md`.
>
> Eigener Bereich der Hauptnavigation (`/wissen`), außerhalb des Dashboard-Bereichs – also ohne Seitenleiste (PROJ-3 EC-4), mit Header, Footer und Seitenmuster.

## Komponentenstruktur

```
/wissen?q=&thema=                                                     → AC-1, AC-2, EC-3
+-- Seitenkopf „Insights" · Button „Beitrag schreiben"
+-- Suchfeld · Themen-Chips (Alle + 6 Themen)
+-- Beitragsliste (Karten, 1 / 2 Spalten): Thema-Badge · Titel · Kurztext (erste ~180 Zeichen ohne Formatierung)
|     · Avatar + Name · Datum („4. Nov. 2026")
|     leer: „Noch keine Beiträge. Teil als Erste:r dein Wissen." → Beitrag schreiben
|     keine Treffer: „Kein Beitrag passt." + „Filter zurücksetzen"
+-- je 12, darunter „Weitere anzeigen"

/wissen/[id]                                                          → AC-3, AC-6, AC-13, EC-2
+-- „Zurück zu Insights" · Thema-Badge · Titel (Oswald)
+-- Autor:in (Avatar + Name, Klick → Profil-Dialog mit „Nachricht schreiben", wie im Verzeichnis) · Datum (· „bearbeitet")
+-- Text, formatiert (nur die erlaubte Auswahl)
+-- für den Autor: „Bearbeiten" · „Löschen" (AlertDialog „Beitrag wirklich löschen?")

/wissen/neu, /wissen/[id]/bearbeiten                                  → AC-4, AC-5, AC-10, AC-11, AC-12, EC-1, EC-4, EC-5
+-- ohne vollständiges Profil: Hinweis „Leg zuerst dein Profil an" → /profil/bearbeiten
+-- Titel* (5–120) · Thema* (Auswahl) · Text* (20–10 000, Zähler ab 9 000)
+-- Werkzeugleiste über dem Text: Zwischenüberschrift · Fett · Aufzählung · Nummerierung · Link
+-- Reiter „Schreiben" | „Vorschau"
+-- „Veröffentlichen"/„Speichern" · „Abbrechen" (Rückfrage bei Änderungen)
```

Nach dem Speichern: Weiterleitung auf den Beitrag mit Einblendung „Beitrag veröffentlicht." bzw. „Änderungen gespeichert." (Rückmeldung `?hinweis=`); nach dem Löschen auf `/wissen` mit „Beitrag gelöscht.".

**Dashboard (PROJ-5 AC-16):** unter „Deine ungelesenen Chats" eine Kachel „Neueste Beiträge" mit den drei neuesten (Thema, Titel, Autor:in, Datum) und „Alle Beiträge".

## Formatierung (AC-12, EC-2)

Der Text wird so gespeichert, wie er getippt wurde, in einer kleinen Markdown-Auswahl:

| Getippt | Angezeigt |
| --- | --- |
| `## Text` am Zeilenanfang | Zwischenüberschrift |
| `**Text**` | fett |
| `- Punkt` | Aufzählung |
| `1. Punkt` | nummerierte Liste |
| `[Text](https://…)` oder eine nackte `https://…`-Adresse | Link (öffnet in neuem Tab, nur `https:`/`http:`) |
| Leerzeile | neuer Absatz |

Ein eigener, kleiner Übersetzer baut daraus **React-Elemente** – kein HTML-String, kein `dangerouslySetInnerHTML`. Alles andere (auch `<script>`, `<b>`, Bilder-Syntax) bleibt sichtbarer Text. Die Werkzeugleiste fügt nur diese Zeichen um die Markierung ein.

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/features/wissen/wissen.schema.ts` | Zod: `beitragEingabe` (Titel, Thema, Text, Client-ID), `wissenFilter` (q, thema) | `zod` |
| `src/features/wissen/wissen.rules.ts` | Rein: `THEMEN` + Namen, `zerlege(text)` → Blöcke (Überschrift, Absatz, Liste) mit Inline-Teilen (Text, fett, Link), `kurztext(text)`, `beitraegeFiltern`, `formatEinfuegen(text, auswahl, art)` für die Werkzeugleiste | `zod` |
| `src/features/wissen/wissen.data.ts` | Nur Server: `alleBeitraege()`, `beitrag(id)` mit Autor:in aus `profile_fuer_mitglieder`, `neuesteBeitraege(3)` | `server-only`, `supabase/server`, `profilfoto` |
| `src/features/wissen/wissen.actions.ts` | `beitragSpeichern` (neu oder bearbeiten), `beitragLoeschen` | `wissen.schema`, `supabase/server`, `nutzer` |
| `src/features/wissen/formatierter-text.tsx` | Rendert `zerlege(...)` als React-Elemente | `wissen.rules` |
| `src/features/wissen/*.tsx` | `beitrags-liste`, `beitrag-ansicht`, `beitrag-formular` (mit Werkzeugleiste und Vorschau), `beitrag-loeschen` | shadcn `tabs`, `alert-dialog`, `badge`, `profil-avatar`, `mitglied-dialog` (PROJ-6) |
| `src/app/wissen/page.tsx`, `wissen/neu/page.tsx`, `wissen/[id]/page.tsx`, `wissen/[id]/bearbeiten/page.tsx` | Seiten; ersetzen den Platzhalter | `src/features/wissen/` |
| `src/features/dashboard/beitrags-vorschau.tsx` | Kachel „Neueste Beiträge" (PROJ-5 AC-16) | `wissen.data` |
| `src/components/rueckmeldung.tsx` | Hinweise `beitrag-veroeffentlicht`, `beitrag-gespeichert`, `beitrag-geloescht` | — |
| `supabase/migrations/2026111…_wissensbeitraege.sql` | Tabelle, Prüfregeln, Zugriffsregeln | — |

## Footprint

- **Code und Tests:** `src/features/wissen/` (≈ 12 Module mit Tests), 4 Seiten, eine Dashboard-Kachel, drei Hinweistexte
- **Migrationen, Tabellen, Zugriffsregeln:** 1 Migration: Tabelle `wissensbeitraege` mit 4 Zugriffsregeln
- **Umgebungsvariablen:** none
- **Pakete:** none (eigener Übersetzer statt Markdown-Bibliothek)
- **Anbindung:** Hauptnavigation „Insights" (besteht), Dashboard-Kachel

## Data Model

**`wissensbeitraege`**

| Feld | Bedeutung |
| --- | --- |
| id | Kennung |
| autor_id | Mitglied; **wird mit dem Konto gelöscht** (AC-9) |
| titel | 5–120 Zeichen |
| thema | `alumni-story`, `karriere`, `studium-praxis`, `tools-skills`, `selbststaendigkeit`, `branche-trends` |
| text | 20–10 000 Zeichen (EC-4), Markdown-Auswahl |
| client_id | vom Formular erzeugt, **eindeutig je Autor:in** – doppeltes Absenden ergibt einen Beitrag (EC-1) |
| erstellt_am, bearbeitet_am | Zeitpunkte; „bearbeitet" erscheint, wenn geändert |

`docs/data-model.md` kennt den Wissensbeitrag schon; ergänzt wird nur „wird mit dem Konto gelöscht".

## Behaviors & Access

```
- Beiträge lesen — alle eingeloggten Mitglieder (Besucher: nichts, AC-8)
- Beitrag schreiben — eingeloggte Mitglieder mit vollständigem Profil, nur als sie selbst (AC-11)
- Beitrag ändern / löschen — nur die Autorin / der Autor (AC-6, AC-7)
```

Durchgesetzt doppelt: Server Actions prüfen Anmeldung und Eingabe; die Zeilenregeln der Datenbank erlauben Lesen nur angemeldet, Schreiben nur mit `autor_id = eigene Konto-ID` und vollständigem Profil (Hilfsfunktion `profil_vollstaendig` aus PROJ-7), Ändern und Löschen nur der eigenen Zeilen. Autor:innen-Namen und -Fotos kommen aus `profile_fuer_mitglieder`.

## Design-Umsetzung

- Beitragskarten als weiße Kacheln mit Rahmen; Thema als kleines Badge (Rot zart), Titel fett, Kurztext grau, unten Avatar + Name + Datum.
- Beitragsseite mit schmaler Lesebreite (~68 Zeichen), Titel in Oswald, Zwischenüberschriften in Plus Jakarta fett.
- Werkzeugleiste als Reihe beschrifteter Knöpfe (Icon + Tooltip, für Screenreader benannt).

## Dependencies

Keine neuen Pakete.

## Settings the user makes

none

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Eigener kleiner Markdown-Übersetzer → React-Elemente | Nur die erlaubte Auswahl, kein HTML möglich (EC-2), keine Abhängigkeit | `react-markdown`; Rich-Text-Editor (Tiptap) | Formatierung über Zeichen statt sichtbar im Eingabefeld; dafür Vorschau | 2026-11-16 |
| Text als Markdown speichern | Lesbar, klein, später erweiterbar | HTML speichern | — | 2026-11-16 |
| Client-ID je Beitrag | EC-1 ohne Wettlauf | Button sperren | — | 2026-11-16 |
| Beiträge mit dem Konto löschen | Spec AC-9 | Anonymisieren | Wissen geht mit dem Konto verloren | 2026-11-16 |
| Alles laden, im Browser filtern | Kleine Community, sofortige Filter (wie Verzeichnis) | Serverseitige Suche | Später auf Seiten umstellen | 2026-11-16 |
| Bereich ohne Seitenleiste unter `/wissen` | Eigener Punkt der Hauptnavigation (PROJ-3) | Unter `/dashboard/…` | — | 2026-11-16 |

## Open Questions

none

## Umsetzungsnotizen (/build, 2026-11-16)

- Migration `20261116190000_wissensbeitraege.sql` ins Test-Projekt übertragen; mit dem öffentlichen Schlüssel geprüft: Lesen, Schreiben und Löschen für Besucher gesperrt (42501). Nicht automatisch geprüft: ein eingeloggtes Mitglied, das einen fremden Beitrag ändert – Server Action und Zeilenregel lehnen ab; gehört in `/qa`.
- Neu anlegen über `upsert … ignoreDuplicates` auf (autor_id, client_id); ein zweiter Klick findet den vorhandenen Beitrag (EC-1).
- Der Text bleibt bei jedem Fehler stehen, weil das Formular Titel, Thema und Text selbst hält (EC-5).
- Die Profil-Karte der Autor:in nutzt den Dialog aus dem Mitgliederverzeichnis (PROJ-6).

## Änderung nach Review (2026-11-16): Editor mit sichtbarer Formatierung und Bildern

### Editor (AC-12)
- **Tiptap 3.32.2** (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-image`, `@tiptap/pm`; MIT) ersetzt Textfeld, Markdown-Zeichen und Vorschau-Reiter. Formatierung erscheint direkt beim Schreiben. Erlaubt sind nur: Absatz, Zwischenüberschrift (Ebene 2), fett, Aufzählung, nummerierte Liste, Link (nur http/https), Bild. Alles andere (Zitat, Code, Tabellen …) ist im Editor abgeschaltet.
- Werkzeugleiste wie bisher (Zwischenüberschrift, Fett, Aufzählung, Nummerierung, Link) plus **„Bild einfügen"**; Knöpfe zeigen an, ob die Formatierung gerade aktiv ist (`aria-pressed`). Tastenkürzel von Tiptap (Strg/Cmd+B usw.) funktionieren.
- **Gespeichert wird das Dokument als JSON** (neue Spalte `inhalt`, Tiptap-Format) und zusätzlich als reiner Text in `text` (für Suche, Kurztext, Längenprüfung 20–10 000 Zeichen). Der Server prüft das JSON gegen eine **Positivliste** (nur die erlaubten Knoten, Marken und Attribute; Links nur http/https; Bilder nur eigene Pfade) und verwirft alles andere (EC-2).
- **Anzeige:** eigener Renderer aus dem geprüften JSON → React-Elemente (kein HTML-String). Ältere Beiträge ohne `inhalt` werden wie bisher aus dem Markdown-Text angezeigt.

### Bilder (AC-14 bis AC-17, EC-6, EC-7)
- „Bild einfügen" öffnet einen Dialog: Datei wählen, **Bildbeschreibung (Pflicht, max. 150 Zeichen)**, Hinweis zu Bildrechten und abgebildeten Personen (AC-17).
- Server: Typ/Größe prüfen (JPG/PNG/WebP, ≤ 5 MB), mit `sharp` aufrichten, auf höchstens 1600 px Breite verkleinern, als WebP ohne Metadaten speichern (wie das Profilfoto, `src/lib/bild.ts` bekommt `beitragsbildAufbereiten`).
- **Privater Bucket `beitragsbilder`**, Ordner je Autor:in: `<Konto-ID>/<Zufalls-ID>.webp`. Lesen nur eingeloggt, Schreiben/Löschen nur im eigenen Ordner (Zugriffsregeln wie bei `profilfotos`). Im Dokument steht nur der Pfad; beim Anzeigen werden signierte Adressen (1 Stunde) erzeugt.
- Höchstens 10 Bilder pro Beitrag (Editor zählt, Server prüft beim Speichern).
- **Titelbild (AC-15):** das erste Bild im Dokument; Liste und Dashboard-Kachel zeigen es oben auf der Karte.
- **Aufräumen (EC-7):** Beim Speichern werden Bilder des Beitrags gelöscht, die nicht mehr im Dokument stehen; „Abbrechen" verwirft frisch hochgeladene Bilder; Beitrag löschen löscht seine Bilder; Konto löschen leert den Ordner (in `kontoLoeschen`).

### Code Structure (Ergänzung)
| Modul / Pfad | Verantwortung |
| --- | --- |
| `src/features/wissen/wissen.dokument.rules.ts` | Rein: Positivliste `dokumentBereinigen(json, nutzerId)`, `alsText(json)`, `bilderIn(json)`, Typen der erlaubten Knoten |
| `src/features/wissen/beitrag-editor.tsx` | Client: Tiptap mit erlaubten Erweiterungen, Werkzeugleiste, Bild-Dialog |
| `src/features/wissen/dokument-anzeige.tsx` | Rendert das geprüfte Dokument (mit signierten Bildadressen) |
| `src/features/wissen/wissen.actions.ts` | + `beitragsbildHochladen`, `beitragsbildVerwerfen`; `beitragSpeichern` nimmt `inhalt` (JSON) entgegen, räumt Bilder auf |
| `src/lib/bild.ts` | + `beitragsbildAufbereiten` |
| `supabase/migrations/…_beitragsbilder.sql` | Spalte `inhalt jsonb`, Bucket `beitragsbilder` mit Zugriffsregeln |
| `supabase/migrations/…_wissen_inhalt_absichern.sql` | Formregel für `inhalt`, Trigger für `bearbeitet_am` (QA BUG-1) |

### Technical Decisions (Ergänzung)
| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Tiptap als Editor | Formatierung direkt sichtbar (Team-Wunsch), verbreitet, MIT, React 19 | Eigenes `contenteditable`; Lexical | Neue Abhängigkeit (~4 Pakete) | 2026-11-16 |
| Dokument als JSON + reiner Text, Positivliste auf dem Server | Kein HTML in der Datenbank, nichts Unerlaubtes kommt durch, Suche bleibt einfach | HTML speichern und säubern | Zwei Spalten | 2026-11-16 |
| Bilder in eigenem privaten Bucket, signierte Adressen | Wie Profilfotos: nur Mitglieder sehen sie | öffentlicher Bucket | Adressen laufen ab, werden je Seitenaufruf erzeugt | 2026-11-16 |
| Bildbeschreibung als Pflichtfeld | Barrierefreiheit (BFSG) | optional | Ein Feld mehr beim Hochladen | 2026-11-16 |
| Positivliste läuft auch beim Lesen; Such- und Kurztext kommen aus dem geprüften Dokument (QA BUG-1) | Die Spalten sind über die eigene Sitzung direkt beschreibbar. Wer an der App vorbei kaputtes JSON speichert, legt so nicht mehr `/insights` für alle lahm, und `data:`-Links oder fremde Bilder kommen nicht in die Anzeige. Die Datenbank nimmt nur noch ein Dokument (`type: doc`, `content` als Liste, höchstens 200 KB) an und setzt `bearbeitet_am` selbst per Trigger. | Schreibrechte entziehen und nur über die Service-Rolle schreiben | Prüfung bei jedem Lesen (klein, rein im Speicher); die Textspalte ist für Dokument-Beiträge nur noch für die Längenregel da. Zugriffsregeln bleiben unverändert. | 2026-11-19 |
| Positivliste nimmt alles an, was der Editor erzeugt: Listenpunkte mit Unterlisten, Bildern und Zwischenüberschriften (QA BUG-2) | Tiptap erlaubt im Listenpunkt `paragraph block*`. Vorher gingen Unterpunkte und Bilder in Listen beim Speichern still verloren, das Bild wurde zusätzlich gelöscht. Ab 5 Ebenen wird flach gemacht, der Text bleibt. | Tab im Editor sperren, keine Bilder in Listen | Anzeige und Bildzähler im Editor arbeiten jetzt rekursiv | 2026-11-19 |

### Umsetzungsnotizen (/build, 2026-11-16, Editor und Bilder)
- Im echten Browser geprüft (eigene Testseite, danach gelöscht): Zwischenüberschrift und Fett erscheinen direkt im Text, die Knöpfe zeigen den aktiven Zustand. In jsdom (Vitest) lassen sich Formatierungen nicht umschalten, weil es dort keine echte Auswahl gibt; die Tests prüfen Werkzeugleiste, Bild-Dialog, Dokument und Server.
- Aufräumen der Bilder: Beim Speichern, Löschen und Abbrechen werden alle Bilder im eigenen Ordner entfernt, die kein gespeicherter Beitrag verwendet. Ein Entwurf, der gleichzeitig in einem zweiten Tab bearbeitet wird, kann dadurch frisch hochgeladene Bilder verlieren – bewusst in Kauf genommen.
- Ältere Beiträge ohne `inhalt` werden wie bisher aus Markdown angezeigt und beim Bearbeiten in ein Editor-Dokument umgewandelt.

## Änderung (2026-11-19): Bilder beim Einfügen zuschneiden (AC-18, EC-8)

- **Ablauf:** Im Fenster „Bild einfügen“ erscheint nach der Dateiwahl der Zuschnitt, derselbe wie bei Profilfoto und Gruppenbild (react-easy-crop, Verschieben und Zoom, Zoom auch per Schieberegler). Darüber liegt die Formatwahl als Knopfgruppe: **Original** (Voreinstellung, Seitenverhältnis der Datei), **16:9**, **4:3**, **1:1**. Darunter folgen Bildbeschreibung (weiter Pflicht) und „Einfügen“.
- **Was gesendet wird:** Die ganze Datei und, nur wenn etwas geändert wurde (anderes Format oder Zoom bzw. Verschieben), der Ausschnitt in Pixeln des aufrechten Originals (`x`, `y`, `breite`, `hoehe`). Die Feldnamen und die Prüfung (`ausschnitt` aus `profil.schema.ts`) sind dieselben wie beim Gruppenbild. Ohne Ausschnitt wird das ganze Bild genommen.
- **Server:** `beitragsbildAufbereiten` nimmt den Ausschnitt optional an und nutzt den gemeinsamen Schritt `aufrechtAusgeschnitten` (Format prüfen, aufrichten, ausschneiden). Danach bleibt alles wie bisher: höchstens 1600 px breit, WebP ohne Metadaten. Gespeichert wird nur der Ausschnitt, das Original nicht.
- **EC-8:** Hochgeladen wird erst mit „Einfügen“. Wer schließt oder „Abbrechen“ klickt, lädt nichts hoch.
- **Kein Datenmodell- oder Zugriffswechsel.**

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Ausschnitt auf dem Server anwenden (Koordinaten senden) | Wie Profilfoto und Gruppenbild; ein Prüf- und Aufbereitungsweg; EXIF-Drehung wird vor dem Schnitt berücksichtigt | Im Browser per Canvas zuschneiden | Die ganze Datei (bis 5 MB) geht weiter über die Leitung | 2026-11-19 |

## Änderung (2026-11-19): Bildgröße im Text (AC-19)

- **Daten:** Das Bild im Dokument bekommt ein optionales Merkmal `groesse`, entweder „klein“ oder „mittel“. Fehlt es, ist das Bild „Groß“. So bleiben ältere Beiträge unverändert. Die Positivliste übernimmt nur diese beiden Werte, alles andere wird zu „Groß“. Es gibt keine Änderung an Datenbank oder Zugriffsregeln.
- **Editor:** Ein Klick auf das Bild markiert es; per Tastatur kommt man mit den Pfeiltasten auf das Bild. Ist ein Bild markiert, erscheint in der Werkzeugleiste die Gruppe „Bildgröße“ mit den Knöpfen „Klein“, „Mittel“ und „Groß“. Der gewählte Knopf ist als gedrückt markiert, und das markierte Bild hat einen sichtbaren Rahmen.
- **Anzeige:** Editor und Beitragsseite nutzen dieselbe Regel (`.beitrag-bild` in `globals.css`). Ab 640 px Breite ist „Klein“ ein Drittel und „Mittel“ die Hälfte der Textbreite, das Bild steht zentriert. Darunter sind alle Bilder so breit wie der Text.

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Größe als Merkmal am Bildknoten, eine gemeinsame CSS-Regel für Editor und Anzeige | Was man im Editor sieht, steht so im Beitrag; Positivliste prüft einen festen Wert | Pixelbreite speichern (frei ziehen) | Nur drei Größen | 2026-11-19 |

## Änderung (2026-11-19): Bildposition mit Umfließen (AC-20)

- **Daten:** Das Bild bekommt ein optionales Merkmal `position`, entweder „links“ oder „rechts“; fehlt es, steht das Bild in der Mitte. Die Positivliste übernimmt die Position nur bei kleinen und mittleren Bildern, bei großen fällt sie weg.
- **Editor:** Wenn ein kleines oder mittleres Bild markiert ist, erscheint neben „Bildgröße“ die Gruppe „Bildposition“ mit den Knöpfen „Links“, „Mitte“ und „Rechts“. Wer auf „Groß“ wechselt, setzt die Position zurück.
- **Anzeige:** Ab 640 px Breite steht ein Bild bei „Links“ oder „Rechts“ am jeweiligen Rand, und der folgende Text fließt daneben. Unter 640 px gibt es kein Umfließen. Damit das geht, steht der Beitragstext in einem normalen Textfluss mit Abständen statt in einem Raster; der Beitrag schließt das umflossene Bild unten ein. Listen neben einem Bild rücken als Ganzes ein, damit die Aufzählungspunkte nicht auf dem Bild liegen.

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Umfließen per CSS-Float über dieselbe `.beitrag-bild`-Regel; Beitragsanzeige im Textfluss statt im Raster | Float wirkt nur im normalen Textfluss; Editor und Anzeige bleiben gleich | Bild und Text nebeneinander im Raster | Abstände zwischen Absätzen kommen jetzt aus dem Textfluss | 2026-11-19 |

## Bugfixes nach der Nachprüfung (2026-11-19): BUG-1 (Rest), BUG-13, BUG-15, BUG-17

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Positivliste steigt nur bis `MAX_TIEFE` rekursiv ab, tiefer wird mit eigenem Stapel ohne Rekursion entpackt; beim Lesen zusätzlich auf 10 000 Zeichen und 10 Bilder gekappt; ein unlesbarer Beitrag wird als leer gezeigt statt die Liste zu sprengen | Ein an der App vorbei gespeichertes, tausendfach verschachteltes Dokument (unter der DB-Grenze von 200 KB) brachte den Stack zum Überlaufen (QA BUG-1, Rest) | Tiefe in der Datenbank prüfen; Schreibrechte entziehen | Beim Speichern wird nicht gekappt, damit das Formular weiter „zu lang“ melden kann (EC-4) | 2026-11-19 |
| Nummerierte Listen behalten ihre Startnummer (2 bis 10 000) | Der Editor erzeugt sie (z. B. „3. “), die Positivliste hatte sie verworfen (QA BUG-13) | — | — | 2026-11-19 |
| „Bild einfügen“ setzt ein neues Bild hinter ein markiertes | Für Größe und Position bleibt ein Bild markiert; Einfügen hatte es ersetzt (QA BUG-15) | Markierung vor dem Dialog aufheben | — | 2026-11-19 |
| Markdown-Auswahl (ältere Beiträge) wird in einem Durchlauf von links nach rechts gelesen statt mit regulären Ausdrücken, die ab jeder Stelle den Rest erneut durchsuchen; die Kurzvorschau nutzt denselben Leser | Ein präparierter Text von 10 000 Zeichen blockierte den Server rund 9 s pro Aufruf (QA BUG-19). Ergebnis für normale Texte unverändert, per Test gegen die alte Ausgabe festgehalten | Speichern ohne Editor-Dokument verbieten | Der Markdown-Weg bleibt für ältere Beiträge und für Direktschreiben offen, ist jetzt aber in linearer Zeit | 2026-11-19 |
| Zeilenarten (Überschrift, Punkt, Nummer), Satzzeichen nach Adressen und die Kurzvorschau werden Zeichen für Zeichen geprüft statt mit Mustern, die über lange Leerraum- oder Satzzeichenläufe zurückspringen; die Kurzvorschau liest nur so viele Zeilen, wie sie braucht; Markdown-Beiträge werden beim Lesen auf 10 000 Zeichen gekürzt | Ein mit Leerraum aufgefüllter Text (die DB zählt die Länge ohne umgebende Leerzeichen) blockierte die Liste rund 3,4 s pro Aufruf (QA BUG-24) | Längenprüfung in der DB verschärfen | Die DB-Regel bleibt, wie sie ist; die App schützt sich beim Lesen selbst. Dieselbe Längenregel steht auch bei Chat-Nachrichten (PROJ-7), dort ungeprüft | 2026-12-02 |


## Änderung nach User-Testing (2026-12-07): „Beiträge" im Dashboard-Bereich (AC-1 neu gefasst, AC-21, AC-22)

### Komponentenstruktur

```
/dashboard/beitraege/*   (im Dashboard-Bereich: Header, Seitenleiste mit „Beiträge" markiert, Footer kommen vom Layout)
+-- /dashboard/beitraege                 Liste, Suche, Themenfilter       → AC-1, AC-2, EC-3
|     Seitenkopf „Beiträge" · „Alumni-Stories, Tipps und Erfahrungen aus Studium und Beruf." · [Beitrag schreiben]
+-- /dashboard/beitraege/neu             Schreiben                        → AC-4, AC-11
+-- /dashboard/beitraege/[id]            Beitrag lesen, „Zurück zu den Beiträgen"  → AC-3, AC-13
+-- /dashboard/beitraege/[id]/bearbeiten Bearbeiten (nur Autor:in)        → AC-6, AC-7
```

- **Umzug, kein Umbau:** Die vier Seiten ziehen mit unverändertem Inhalt von `src/app/insights/` nach `src/app/dashboard/beitraege/`. Header, Footer und der äußere `main`-Rahmen entfallen in den Seiten, weil das Dashboard-Layout sie liefert. Die bisherigen Breiten bleiben als innerer Rahmen (Lesen voll, Schreiben/Bearbeiten höchstens 880 px).
- **Anmeldung (AC-8):** Das Dashboard-Layout prüft die Anmeldung für alle Seiten. Die Seiten behalten ihre eigene Prüfung mit genauer Rücksprungadresse (`weiter=/dashboard/beitraege/…`), damit man nach dem Login wieder beim selben Beitrag landet.
- **Weiterleitungen (AC-22, PROJ-3 EC-5):** dauerhaft, direkt ohne Zwischenstation, Suchparameter (`?q=`, `?thema=`, `?hinweis=`) bleiben erhalten:
  - `/insights` und `/wissen` → `/dashboard/beitraege`
  - `/insights/…` und `/wissen/…` → `/dashboard/beitraege/…`
- **Nach dem Speichern und Löschen:** Weiterleitung auf die neuen Adressen (mit den bekannten `hinweis`-Werten). Neu geladen werden Liste und Übersicht (wegen Vorschau und Zahl).

### Wording (AC-21)

Jede sichtbare Stelle mit „Insights" heißt „Beiträge" bzw. passt den Satz an:

| Stelle | Neu |
| --- | --- |
| Seitenkopf der Liste | „Beiträge" |
| Browser-Tab | „Beiträge – Alumni-Netzwerk DHBW Mannheim", „Beitrag – Alumni-Netzwerk DHBW Mannheim", „Beitrag bearbeiten – Alumni-Netzwerk DHBW Mannheim" |
| Zurück-Link im Beitrag | „Zurück zu den Beiträgen" |
| Dashboard-Vorschau (PROJ-5) | Leer-Hinweis „Noch keine Beiträge. Teil als Erste:r dein Wissen." |
| Startseite „Was dich erwartet" (PROJ-1) | Kachel 03 „Beiträge" |
| Datenschutzerklärung (Beispieltext) | Abschnitt „6. Beiträge", Satz „Beiträge sehen alle eingeloggten Mitglieder …" |

Code-Bezeichner, der Ordner `src/features/wissen/` und die Tabelle `wissensbeitraege` bleiben (Code bleibt englisch-neutral; ein Umbenennen der Tabelle wäre eine Migration ohne Nutzen). Kommentare, die den Bereich beim Namen nennen, werden mitgezogen, damit eine spätere Suche nach „Insights" nur noch Weiterleitungen und Historie findet.

### Data Model / Behaviors & Access

Keine Änderung an Tabelle, Spalten oder Zeilenregeln. Neu ist eine reine Lesefunktion für die Dashboard-Kachel (PROJ-5 AC-17): **Anzahl aller Beiträge**, mit der Sitzung des Mitglieds gelesen (nur eingeloggte Mitglieder dürfen lesen, wie bei der Liste), ohne Inhalte zu laden.

### Code Structure (Ergänzung)

| Modul / Pfad | Änderung |
| --- | --- |
| `src/app/dashboard/beitraege/{page, neu/page, [id]/page, [id]/bearbeiten/page}.tsx` | **neu** (umgezogen aus `src/app/insights/…`, ohne Header/Footer/äußeres `main`) |
| `src/app/insights/` | **entfällt** |
| `next.config.ts` | Weiterleitungen `/insights…` und `/wissen…` → `/dashboard/beitraege…` |
| `src/features/wissen/wissen.data.ts` | neu: Anzahl der Beiträge |
| `src/features/wissen/wissen.actions.ts` | Ziele nach Speichern/Löschen und neu zu ladende Pfade |
| `src/features/wissen/{beitrags-liste, beitrag-ansicht, beitrag-formular}.tsx` | Links und Texte |
| `src/features/startseite/startseite.content.ts`, `src/features/rechtliches/datenschutz.tsx` | nur Wording |
| `src/features/konto/konto.rules.ts` | `/insights` aus den geschützten Pfaden nehmen (wird schon vorher weitergeleitet; `/dashboard` deckt die neuen ab) |

### Footprint (Änderung)

Code: 4 Seiten umgezogen, rund 9 Dateien geändert, Tests der betroffenen Dateien angepasst. Migrationen, Tabellen, Policies: keine. Umgebungsvariablen: keine. Pakete: keine. Attach points: Dashboard-Layout (PROJ-3), Seitenleisten-Eintrag „Beiträge" (PROJ-3), Kachel und Vorschau auf der Übersicht (PROJ-5), Weiterleitungen in `next.config.ts`.

### Technical Decisions (Ergänzung)

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Seiten unter `/dashboard/beitraege` ins gemeinsame Layout | Seitenleiste bleibt stehen, nur der Inhalt wechselt (PROJ-3 AC-12, AC-16); keine zweite Navigation nötig | `/beitraege` als eigener Bereich mit eingebauter Seitenleiste | Längere Adresse; alte Links brauchen Weiterleitungen | 2026-12-07 |
| Weiterleitungen in `next.config.ts`, direkt aufs Ziel | Greifen vor jeder Seite und vor dem Login-Proxy; `/wissen` springt nicht erst über `/insights` | Weiterleitungsseiten wie `/chats` | — | 2026-12-07 |
| Code-Bezeichner und Tabelle behalten den Namen „wissen" | Der Name ist nur für Menschen sichtbar falsch; ein Umbenennen im Code bringt Risiko ohne Nutzen | Alles umbenennen inkl. Migration | Im Code heißt der Bereich weiter `wissen` | 2026-12-07 |
