# Design-System

> Gilt für jede Seite. `/build` wendet diese Werte an, ohne neu zu fragen. Die Tokens stehen als HSL-Werte in `src/app/globals.css`.
>
> **Vorschlag D „Editorial × Fokus"**, gewählt am 2026-11-11. Lebende Referenz mit allen Komponenten und einer Beispielseite: `docs/design-proposals/vorschlag-d-editorial.html`. Die schwarzen Kacheln darin gelten seit 2026-12-07 nicht mehr.

**Stimmung:** modern, klar, nicht altbacken – Magazin trifft App. Riesige, schmale Headlines in Kleinbuchstaben, Schwarz-Weiß-Fotos, Kacheln in Hellgrau und DHBW-Rot. Viel Weißraum, kurze Texte, keine typischen KI-Layouts (kein mittiges Verlaufs-Hero mit drei gleichen Feature-Karten).

## Farben

Nur ein helles Theme. Weißer Seitenhintergrund. **DHBW-Rot ist die einzige Buntfarbe** – kein Blau, kein Grün, kein Violett. Schwarz ist die Farbe für Text und kleine Akzente (Buttons, aktive Chips, Tags), nie für Flächen. **Keine schwarzen Kacheln** (vom Team entschieden am 2026-12-07).

| Token | Wert (HSL) | Hex | Verwendung |
|-------|-----------|-----|------------|
| `--background` | `0 0% 100%` | #FFFFFF | Seitenhintergrund |
| `--foreground` | `210 5% 8%` | #141516 | Text, Kontrast-Buttons, aktive Chips und Tabs, MMK-Tag – keine Kachelflächen |
| `--card` / `--popover` | `0 0% 100%` | #FFFFFF | Karten auf Weiß (mit Rahmen) |
| `--primary` | `354 100% 44%` | #E2001A | DHBW-Rot: Hauptaktion, rote Kacheln, „Neu"-Badge, Fokusring |
| `--primary-hover` | `353 100% 36%` | #B80016 | Hover von Rot, Fehlertext |
| `--primary-foreground` | `0 0% 100%` | #FFFFFF | Text auf Rot und auf schwarzen Buttons |
| `--secondary` / `--muted` | `210 6% 93%` | #EDEEEF | Hellgrau: Standard-Kachel, Eingabefelder, Chat-Nachricht vom Gegenüber |
| `--muted-hover` | `210 7% 89%` | #E2E4E6 | Hover auf hellgrauen Flächen |
| `--muted-foreground` | `205 8% 39%` | #5C666D | Nebentext (≥ 4,5:1 auf Weiß und Hellgrau) |
| `--grau` | `205 7% 45%` | #6B757C | Logo-Grau, Avatare, Bildton – nicht für kleinen Text |
| `--accent` | `353 80% 94%` | #FCE4E7 | Rot zart: eigene Chat-Nachrichten, Auswahl-Hintergrund |
| `--accent-foreground` | `210 5% 8%` | #141516 | Text auf Rot zart |
| `--destructive` | `353 100% 36%` | #B80016 | Fehler, Löschen |
| `--border` | `204 7% 86%` | #DADDDF | Linien, Rahmen |
| `--input` | `210 6% 93%` | #EDEEEF | Hintergrund der Eingabefelder |
| `--ring` | `354 100% 44%` | #E2001A | Fokusring |

**Kachel-Rhythmus:** Hellgrau trägt, Rot setzt Gewicht. In einer Reihe von Kacheln meist höchstens eine rote; nebeneinander liegende Kacheln wechseln die Fläche (hellgrau, rot, weiß mit Rahmen), damit sich keine Farbe doppelt (Beispiel: grau · rot · weiß). **Schwarze Kacheln gibt es nicht** – auch nicht für Hervorhebungen oder Meldungen.

- Text hat gegenüber seinem Hintergrund mindestens 4,5:1 Kontrast. Auf Rot und auf schwarzen Buttons steht immer weißer Text.
- Fotos sind immer schwarz-weiß, damit Rot die einzige Buntfarbe bleibt.
- Der Hintergrund ist Weiß, auch wenn das System auf Dunkelmodus steht. Es gibt keine `.dark`-Tokens.

## Typografie

| Rolle | Schrift | Stil |
|-------|---------|------|
| **Display** (h1, große h2) | Oswald 300 | Kleinbuchstaben, Laufweite −0,035 em, Zeilenhöhe 0,88. h1 76–236 px, h2 64–150 px (`clamp`, fließend mit der Breite) |
| **Kachel-Titel** | Plus Jakarta Sans 300–400 | GROSSBUCHSTABEN, 20–32 px, Zeilenhöhe 1,05 |
| **Nummer + Titel** | Oswald 300 / 400 | große Ziffer „1." (48 px) neben unterstrichenem Titel in Kleinbuchstaben (18 px) |
| **Fließtext** | Plus Jakarta Sans 400 | 16 px, Zeilenhöhe 1,55, maximal ca. 65 Zeichen breit |
| **Meta / Labels** | Plus Jakarta Sans 500–600 | 11–12 px, GROSSBUCHSTABEN, leicht gesperrt |

- Beide Schriften werden über `next/font` selbst gehostet (keine Verbindung zu Google beim Seitenaufruf).
- Oswald nie für Fließtext oder Bedienelemente.
- Große Headlines müssen ab 360 px Breite umbrechen, ohne die Seite seitlich scrollen zu lassen.

## Form und Abstand
- **Radius:** `--radius: 1rem` (16 px) für Kacheln und Karten; Buttons, Chips, Tags und Eingabefelder sind Pillen (`rounded-full`); Fotos 4 px.
- **Abstand:** 4-px-Raster. Kacheln haben 10 px Abstand zueinander und 18 px Innenabstand. Abschnitte haben `py-20` (ab `md` ca. 88 px).
- **Flächen:** Kacheln trennen sich über die Farbe, nicht über Schatten. Schatten gibt es nur bei schwebenden Karten, also Chat-Vorschau und Job-Hinweis über einem Foto.
- **Layout:** mobile first, Inhaltsbreite maximal 1240 px, seitlicher Rand 16 px. Asymmetrische Raster (z. B. 1 : 1,25) statt gleich breiter Spalten.

## Komponenten-Konventionen
- Es werden nur installierte shadcn/ui-Komponenten verwendet (`src/components/ui/`), nie nachgebaut. Die Gestaltung unten kommt über Tokens und Varianten dazu.
- **Buttons:** Pillen, Höhe 44 px, Text in Großbuchstaben, rechts ein runder Punkt mit Pfeil (→) oder Punkt (●).
  - *Rot* für die eine Hauptaktion pro Bereich
  - *Schwarz* für die zweitwichtigste Aktion
  - *Hellgrau* für Kontakt-Aktionen wie „Schreiben" oder „Nachricht"
  - *Umriss* für neutrale Aktionen
  - *Textlink* (unterstrichen) für Abbrechen und Nebenwege
- **Kacheln:** Varianten hellgrau, rot und weiß mit Rahmen – **keine schwarze Variante**. Zahlen-Kacheln haben eine große Zahl (Plus Jakarta Sans 300, 34–52 px) mit kurzer Beschreibung. Der rote Stern ist das wiederkehrende Zeichen.
- **Tags und Badges:** Pillen mit Rahmen, 11 px, Großbuchstaben. MMK schwarz gefüllt, MPG mit Umriss, „Neu" und „Demo" rot gefüllt.
- **Filter-Chips:** weiße Pillen mit Rahmen; der aktive Chip ist schwarz gefüllt.
- **Formularfelder:** Pillen, Höhe 48 px, hellgrauer Hintergrund. Das Label steht darüber (12 px, Großbuchstaben), Pflichtfelder haben ein rotes Sternchen, dazu immer ein Beispieltext. Im Fokus wird das Feld weiß mit schwarzem Ring, bei Fehler mit rotem Ring und Fehlertext darunter.
- **Chat:** Nachrichten vom Gegenüber stehen auf Hellgrau (Ecke unten links spitz), eigene auf Rot zart (Ecke unten rechts spitz). Der Text ist immer dunkel.
- **Erfolgsmeldung:** hellgraue Kachel mit rotem runden Häkchen, z. B. „Profil angelegt. Andere können dich jetzt finden."
- **Navigation (eingeloggt):** Pillen-Tabs, die aktive Seite ist schwarz gefüllt.
- **Hover und Fokus:** Jedes interaktive Element hat einen sichtbaren Hover und einen deutlichen roten Fokusring (2 px, 3 px Abstand).
- **Icons:** immer mit Beschriftung oder `aria-label`. Dekorative Grafiken (Stern, schwebende Karten) bekommen `aria-hidden`.
- **Zustände:** Jede interaktive Fläche hat einen Lade- (Skeleton in Hellgrau), Leer-, Erfolgs- und Fehlerzustand. Meldungen sind in einfachen Worten geschrieben.
- **Demo-Daten** werden sichtbar mit einem roten Tag „Demo" gekennzeichnet.
