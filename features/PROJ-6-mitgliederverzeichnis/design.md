# PROJ-6 — Tech Design

> Technisches Design (das WIE) für das Mitgliederverzeichnis. Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste in `tasks.md`.
>
> Seite `/dashboard/mitglieder` im Dashboard-Bereich (PROJ-3). Fremde Profile kommen ausschließlich aus der Sicht `profile_fuer_mitglieder` (PROJ-4): nur vollständige Profile, nicht freigegebene Felder sind dort schon leer.

## Komponentenstruktur

```
/dashboard/mitglieder?q=&studiengang=&stadt=&jahrgang=
+-- Überschrift „Mitgliederverzeichnis"
+-- Filterleiste                                                              → AC-2, AC-3, AC-4
|     Suchfeld „Nach Namen suchen …" · Studiengang (Alle/MMK/MPG) · Stadt (Alle + Städte mit Mitgliedern)
|     · Jahrgang (Alle + vorhandene Jahre) · „Filter zurücksetzen"
|     aktive Stadt aus der Karte als Chip „Stadt: Mannheim ×"                  → AC-13
+-- zwei Spalten ab lg (mobil: Karte oben, Liste darunter)
    +-- MitgliederListe (links, eigene Scrollfläche)                          → AC-1, AC-6, AC-9, AC-12
    |     Zeile: Avatar · Vor- und Nachname · „MMK · Jahrgang 2023" · Stadt (falls freigegeben)
    |     je 20, darunter „Weitere anzeigen (n übrig)"
    |     ohne Treffer: „Niemand passt zu deiner Suche." + „Filter zurücksetzen"
    |     Klick → Dialog mit ProfilKarte (PROJ-4) + „Nachricht schreiben" (nicht beim eigenen Profil)   → AC-6, AC-7, EC-3
    +-- DeutschlandKarte (rechts)                                              → AC-5, AC-13, AC-14, EC-1, EC-2
          gezeichneter Umriss Deutschlands (SVG, feste Größe, kein Zoom)
          je Stadt ein roter Kreis mit Zahl; Fläche wächst mit der Wurzel der Zahl (18–44 px)
          Kreise sind Knöpfe: „Mannheim, 12 Mitglieder" · gewählter Kreis schwarz
          darunter „n Mitglieder ohne Stadt auf der Karte" (AC-12)
          niemand mit Stadt: Hinweis statt leerer Karte (EC-1)
          eigene Fehlergrenze: fällt die Karte aus, bleibt die Liste (EC-4)
```

Filter stehen in der Adresse (wie bei den Gruppen), Liste und Karte rechnen aus denselben gefilterten Daten – sie sind dadurch immer gleich (AC-3). Die Karte zählt nach allen Filtern **außer** der Stadt, damit die anderen Städte beim Wählen sichtbar bleiben.

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/lib/staedte.rules.ts` | Rein: `STAEDTE` (≈ 120 deutsche Städte mit Breiten-/Längengrad), `erkenneStadt(eingabe)` → Stadt oder null (Groß/Klein, ä/ae, „Frankfurt" → Frankfurt am Main, …), `stadtVorschlaege(eingabe)` | keine |
| `src/features/mitglieder/deutschland-umriss.rules.ts` | Rein, einmal erzeugt: SVG-Pfad des Umrisses und die Kartengrenzen; erzeugt mit `scripts/deutschland-umriss.mjs` aus Natural-Earth-Daten (gemeinfrei) | keine |
| `src/features/mitglieder/mitglieder.rules.ts` | Rein: `projiziere(lat, lon)` (dieselbe Formel wie beim Erzeugen des Pfads), `mitgliederFiltern`, `nachStadtZaehlen`, `kreisGroesse`, `filterOptionen` | `src/lib/staedte.rules.ts` |
| `src/features/mitglieder/mitglieder.schema.ts` | Zod: Filter aus der Adresse (`q`, `studiengang`, `stadt`, `jahrgang`), unbekannte Werte → „alle" | `zod` |
| `src/features/mitglieder/mitglieder.data.ts` | Nur Server: `alleMitglieder()` aus `profile_fuer_mitglieder` mit signierten Fotos, sortiert nach Nachname | `server-only`, `supabase/server`, `profilfoto` |
| `src/features/mitglieder/mitglieder-verzeichnis.tsx` | Client: Filterleiste, Zustand, verbindet Liste und Karte | die folgenden |
| `src/features/mitglieder/mitglieder-liste.tsx`, `deutschland-karte.tsx`, `mitglied-dialog.tsx` | Liste, Karte, Profil-Dialog mit „Nachricht schreiben" | `profil-avatar`, `profil-karte` (PROJ-4), `einzelchatOeffnen` (PROJ-7) |
| `src/app/dashboard/mitglieder/page.tsx` | ersetzt den Platzhalter | `src/features/mitglieder/` |
| `src/features/profil/profil-formular.tsx` | Stadtfeld mit Vorschlägen (`<datalist>`, PROJ-4 AC-20); Schalter „Stadt zeigen" mit Hinweis auf die Karte (PROJ-4 AC-21) | `src/lib/staedte.rules.ts` |

## Footprint

- **Code und Tests:** `src/features/mitglieder/` (≈ 9 Module mit Tests), `src/lib/staedte.rules.ts`, 1 Seite, 1 Erzeugungs-Skript; kleine Änderung im Profilformular
- **Migrationen, Tabellen, Zugriffsregeln:** none – es reicht die Sicht `profile_fuer_mitglieder` aus PROJ-4
- **Umgebungsvariablen:** none
- **Pakete:** none zur Laufzeit. Das Skript nutzt einmalig `world-atlas` (Natural Earth, gemeinfrei) und `topojson-client`, nur zum Erzeugen des Pfads; das Ergebnis wird eingecheckt
- **Anbindung:** Seitenleisten-Punkt „Mitgliederverzeichnis" (besteht); „Nachricht schreiben" → `einzelchatOeffnen` (PROJ-7)

## Data Model

Keine neuen Daten. Gelesen wird je Mitglied: id, Vorname, Nachname, Studiengang, Abschlussjahr, Stadt (nur wenn freigegeben), Beruf/Firma und LinkedIn (nur wenn freigegeben), Kurzvorstellung, Interessen, Foto-Pfad – alles aus der Sicht, die nur vollständige Profile und nur für eingeloggte Mitglieder liefert (AC-8, AC-10). Die Lage der Städte steht im Code, nicht in der Datenbank.

## Behaviors & Access

```
- Verzeichnis ansehen — eingeloggte Mitglieder (Proxy + Dashboard-Layout); Daten nur über profile_fuer_mitglieder
- Nachricht schreiben — eingeloggte Mitglieder mit vollständigem Profil (Prüfung in einzelchat_oeffnen, PROJ-7)
- keine Schreib-Aktionen im Verzeichnis selbst
```

Die ganze Liste wird einmal geladen und im Browser gefiltert (AC-2, AC-3 „sofort"). Bei einer Community dieser Größe (wenige Tausend) ist das schneller als eine Abfrage je Tastendruck. Angezeigt werden 20 und mehr auf Knopfdruck (AC-9).

## Design-Umsetzung

- Wie im Wireframe: Liste in einer weißen Kachel mit Rahmen, Karte in einer hellgrauen Kachel daneben.
- Kreise in Rot (#E2001A) mit weißer Zahl, dünner weißer Rand, damit sich überlappende Kreise trennen; gewählter Kreis schwarz; Hover hebt den Kreis an.
- Der Umriss ist eine hellgraue Fläche mit dunkler Linie; keine Bundesländer, keine Straßen.

## Dependencies

Keine neuen Laufzeit-Pakete.

## Settings the user makes

none

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Eigene SVG-Karte statt Kartendienst | Vom Team gewünscht (Ballungsräume statt Zoom); nichts geht an Dritte, keine Zustimmung, kein AVV | Leaflet + OpenStreetMap nach Zustimmung | Keine Details, kein Zoom | 2026-11-16 |
| Umriss einmal aus Natural Earth erzeugt und eingecheckt | Keine Laufzeit-Abhängigkeit, gemeinfreie Daten, kleine Datei | Umriss von Hand zeichnen | Ein Skript, das man nur bei Änderungen braucht | 2026-11-16 |
| Städteliste mit Koordinaten im Code | Kein Geocoding-Dienst, keine Adressen; Stadt bleibt grob | Geocoding über einen Dienst | Orte außerhalb der Liste erscheinen nicht auf der Karte (AC-12) | 2026-11-16 |
| Alles laden, im Browser filtern | Sofortige Filter, eine Abfrage | Serverseitige Suche je Eingabe | Bei sehr vielen Mitgliedern später auf Seiten umstellen | 2026-11-16 |
| Kartenzählung ignoriert den Stadtfilter | Andere Städte bleiben beim Auswählen sichtbar und anklickbar | Karte zeigt nur die gewählte Stadt | — | 2026-11-16 |
| Stadtvorschläge über `<datalist>` | Freie Eingabe bleibt, Vorschläge ohne zusätzliche Komponente, barrierearm | Combobox (Command) | Aussehen der Vorschläge bestimmt der Browser | 2026-11-16 |

## Open Questions

- [x] Ganz ausblenden? → Nein; der Standort-Schalter im Profil steuert, ob man auf der Karte erscheint (PROJ-4 AC-21).

## Umsetzungsnotizen (/build, 2026-11-16)

- **Ballungsräume statt einzelner Städte:** Beim Prüfen als Bild überdeckte Heidelberg die Zahl von Mannheim. Deshalb ordnet `regionVon` (in `src/lib/staedte.rules.ts`) jede Stadt der ersten größeren Stadt der Liste im Umkreis von 25 km zu; die Karte zählt je Ballungsraum, ein Klick setzt den Filter `region` (in der Adresse), der Stadt-Filter der Auswahlliste bleibt die einzelne Stadt. Kreise tragen die Zahl, daneben steht klein der Name der größten Stadt; der Tooltip nennt alle Städte darin.
- `staedte.ts` und der Umriss heißen `*.rules.ts`, weil die Strukturregel reinen Regeln nur Imports aus `.rules`/`.schema` erlaubt; beide sind reine Daten ohne IO.
- Keine Migration; Liste und Karte lesen nur `profile_fuer_mitglieder`.

## Änderung 2026-12-07: Hinweis unter der Karte (AC-15)
Der Satz unter der Karte nennt beide Gründe (kein freigegebener Wohnort oder unbekannter kleiner Ort); die Zählung `ohneKarte` bleibt eine Zahl.
- Nachtrag: `nachStadtZaehlen` zählt getrennt `ohneOrt` (kein sichtbarer Wohnort) und `unbekannt` (Ort, den die Liste nicht kennt). Die Zeile unter der Karte baut die reine Regel `ohneKarteText` („Nicht auf der Karte: 1 mit kleinerem Ort, 2 ohne Wohnort.“). Leere Karte: „Noch ist niemand aus deiner Auswahl auf der Karte.“
- Nachtrag: Ohne Punkte zeigt die Karte nur die Meldung aus der reinen Regel `leereKarteText(ohneKarte)`; die Zeile `ohneKarteText` erscheint nur, wenn die Karte Punkte hat (EC-1).
