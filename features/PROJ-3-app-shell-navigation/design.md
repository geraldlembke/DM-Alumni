# PROJ-3 — Tech Design

> Technisches Design (das WIE) für App-Shell & Navigation. Der Vertrag (WAS) steht in `spec.md`, die Aufgabenliste folgt in `tasks.md`.
>
> Baut auf dem Header und Footer aus PROJ-1 und der Anmeldung aus PROJ-2 auf. Gestaltung nach `docs/design-system.md` (Pillen-Tabs, aktive Seite schwarz gefüllt).

## Komponentenstruktur

```
Jede Seite
+-- „Zum Inhalt springen"-Link (besteht, layout.tsx)                                  → AC-10
+-- SiteHeader (Server-Komponente, liest den Anmeldestatus beim Rendern)               → AC-1, AC-2, EC-1
|   |
|   +-- ausgeloggt:  Logo-Platzhalter → /  ·  „Anmelden"  ·  „Registrieren" (rot)      → AC-1, AC-4
|   |
|   +-- eingeloggt:
|       +-- Logo-Platzhalter → /dashboard                                              → AC-4
|       +-- ab md:  Hauptnavigation (Pillen-Tabs)                                       → AC-2, AC-3
|       |     Dashboard · Mein Profil · Insights
|       |     aktiver Bereich schwarz gefüllt + aria-current="page"
|       +-- ab md:  Profilmenü (Kreis mit Anfangsbuchstaben, ▾)                         → AC-2, EC-2
|       |     ├ E-Mail-Adresse (gekürzt, ganze Adresse als title)
|       |     ├ Mein Konto → /konto
|       |     └ Abmelden (Formular, POST)                                               → AC-7
|       +-- unter md: Button „Menü" (Icon + Text) → Schublade von rechts                → AC-5
|             Hauptnavigation untereinander, darunter Mein Konto und Abmelden
|             schließt mit Esc, mit „Schließen" und beim Klick auf einen Link
+-- Seiteninhalt (main#inhalt)
+-- SiteFooter: FAQ · Kontakt · Impressum · Datenschutz (besteht)                     → AC-8
+-- Rückmeldung (einmal im Layout): zeigt Hinweise nach Weiterleitungen als Meldung    → AC-7
      ?hinweis=abgemeldet  → „Du bist abgemeldet."
      ?hinweis=geloescht   → „Dein Konto ist gelöscht."
      danach wird der Parameter aus der Adresse entfernt
```

**Gemeinsames Seitenmuster** (für alle späteren Features, AC-9):

```
Seitenkopf      Display-Titel, optional Untertitel, optional Hauptaktion rechts
LadeZustand     Skeleton-Flächen in Hellgrau (shadcn skeleton), aria-busy
LeerZustand     ein Satz Erklärung + ein Button für den nächsten Schritt
FehlerZustand   Meldung in einfachen Worten + Button „Erneut versuchen"
```

**Platzhalterseiten** für die Navigationsziele, die es noch nicht gibt (nur eingeloggt erreichbar, Proxy schützt sie schon):
- `/dashboard`: „Dashboard folgt in Kürze“ (PROJ-5)
- `/profil`: „Mein Profil folgt in Kürze“ (PROJ-4)
- `/wissen`: „Insights folgt in Kürze“ (PROJ-9)

Sie nutzen die vorhandene Platzhalterseite aus PROJ-1. Die späteren Features ersetzen sie.

## Code Structure

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/lib/supabase/nutzer.ts` | Nur Server: `angemeldeterNutzer()` → `{ id, email }` oder `null`, über die geprüften Token-Daten (`getClaims`) | `server-only`, `src/lib/supabase/server.ts` |
| `src/lib/supabase/abmelden.ts` | Server Action `abmelden()`: meldet ab und leitet zu `/?hinweis=abgemeldet` | `src/lib/supabase/server.ts` |
| `src/components/site-header.tsx` | Async Server-Komponente: liest `angemeldeterNutzer()` und rendert `KopfzeileAusgeloggt` oder `KopfzeileEingeloggt` | `nutzer.ts`, die beiden Kopfzeilen |
| `src/components/kopfzeile.tsx` | `KopfzeileAusgeloggt` (bisheriger Inhalt) und `KopfzeileEingeloggt({ email })`, reine Darstellung, testbar ohne Server | `haupt-navigation`, `profil-menue`, `mobil-menue`, `button`, `pfeil-punkt` |
| `src/components/haupt-navigation.tsx` | Client: `NAV_PUNKTE` (Dashboard `/dashboard`, Mein Profil `/profil`, Insights `/wissen`), markiert den aktiven Punkt über den Pfad | `next/navigation` |
| `src/components/profil-menue.tsx` | Client: shadcn DropdownMenu mit Anfangsbuchstabe, E-Mail, „Mein Konto“, „Abmelden“ (Formular → `abmelden`) | shadcn `dropdown-menu`, `abmelden.ts` |
| `src/components/mobil-menue.tsx` | Client: shadcn Sheet mit Button „Menü“, Navigation und Konto-Punkten | shadcn `sheet`, `haupt-navigation`, `abmelden.ts` |
| `src/components/rueckmeldung.tsx` | Client: liest `?hinweis=…`, zeigt die Meldung per Sonner-Toast, entfernt den Parameter | `next/navigation`, shadcn `sonner` |
| `src/components/seitenmuster.tsx` | `Seitenkopf`, `LadeZustand`, `LeerZustand`, `FehlerZustand` (Client wegen „Erneut versuchen“) | shadcn `skeleton`, `button` |
| `src/app/layout.tsx` | bindet `Toaster` und `Rueckmeldung` ein (in `Suspense`) | — |
| `src/app/{dashboard,profil,wissen}/page.tsx` | Platzhalterseiten | `src/features/startseite/placeholder-page.tsx` |
| `src/features/konto/konto.actions.ts` | `abmelden` nutzt die gemeinsame Aktion. `kontoLoeschenAktion` leitet zu `/?hinweis=geloescht` | `src/lib/supabase/abmelden.ts` |

**Warum `abmelden` nach `src/lib/` wandert:** Der Header liegt in `src/components/`, und gemeinsamer Code darf keine Feature-Module importieren (Regel `shared-does-not-import-features`). Die Abmelde-Aktion ist ohnehin Teil der Shell.

**Tests der Startseite und der Platzhalterseite:** `SiteHeader` wird zur async Server-Komponente. Die Seitentests mocken ihn deshalb, und die Kopfzeilen selbst werden einzeln getestet.

## Footprint

- Code und Tests: 8 Module unter `src/components/` und `src/lib/supabase/` (siehe oben), 3 Platzhalter-Routen, Anpassungen in `layout.tsx` und `konto.actions.ts`; Vitest-Tests neben den Modulen
- Migrationen, Tabellen, Zugriffsregeln: none
- Umgebungsvariablen: none
- Pakete: none (shadcn `sheet`, `dropdown-menu`, `skeleton`, `sonner` sind installiert)
- Anbindung: Header und Footer auf jeder Seite; Layout für Rückmeldungen; Routen `/dashboard`, `/profil`, `/wissen`

## Data Model

Keine eigenen Daten. Gelesen werden nur ID und E-Mail des angemeldeten Kontos aus der Sitzung. Der Vorname für das Profilmenü kommt mit PROJ-4. Bis dahin zeigt der Kreis den ersten Buchstaben der E-Mail.

## Behaviors & Access

```
- Abmelden — nur eingeloggt; beendet die Sitzung, Weiterleitung zu /?hinweis=abgemeldet
- Geschützte Bereiche (/dashboard, /profil, /wissen, /konto …) — der Proxy aus PROJ-2 leitet
  Ausgeloggte zu /anmelden?weiter=… (AC-6); abgelaufene Sitzung in einem zweiten Tab genauso (EC-3)
```

## Design-Umsetzung

- **Kopfzeile eingeloggt:**
  - Pillen-Tabs nach Design-System; der aktive Tab ist schwarz gefüllt, die anderen haben einen Rahmen.
  - Der Profilkreis hat 40 px und zeigt den Anfangsbuchstaben auf Grau.
- **Mobil (unter `md`):** Statt Tabs und Profilkreis erscheint ein Umriss-Button „Menü“ mit Burger-Icon. Die Schublade kommt von rechts und ist höchstens 320 px breit.
- **Fokus:** roter Fokusring auf allen Navigationselementen (AC-10).
- **Lange E-Mail (EC-2):** wird mit „…“ gekürzt; die ganze Adresse steht im `title` und ist für Screenreader lesbar.
- **Kein Springen beim Laden (EC-1):** Der Anmeldestatus wird auf dem Server gelesen, bevor die Seite ausgeliefert wird. Es gibt also keinen unklaren Zwischenzustand und keinen Platzhalter.

## Dependencies

Keine neuen Pakete.

## Settings the user makes

none

## Technical Decisions

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Header liest den Anmeldestatus auf dem Server | Kein Flackern zwischen aus- und eingeloggt (EC-1); kein Supabase-Client im Browser nötig | Status im Browser abfragen, Platzhalter zeigen | Seiten mit Header werden dynamisch gerendert statt statisch | 2026-11-13 |
| `getClaims` statt `getUser` für den Header | Prüft das Token ohne zusätzlichen Netzaufruf; der Proxy hat die Sitzung gerade erneuert | `getUser` | Gelöschte Konten sieht der Header erst nach Ablauf des Tokens; geschützte Daten prüfen weiterhin RLS | 2026-11-13 |
| Abmelden als gemeinsame Aktion in `src/lib/supabase/abmelden.ts` | Header (gemeinsam) darf keine Features importieren; eine Abmelde-Aktion für Shell und Konto-Seite | Aktion als Prop durchreichen | Konto-Feature nutzt die gemeinsame Aktion | 2026-11-13 |
| Rückmeldung über `?hinweis=` + Sonner-Toast im Layout | Ein Muster für alle Bestätigungen nach Weiterleitungen (App-Shell: „Rückmeldung“) | Meldung je Seite selbst bauen | Parameter wird nach dem Anzeigen entfernt, damit ein Neuladen ihn nicht wiederholt | 2026-11-13 |
| Mobiles Menü mit shadcn Sheet | Bringt Fokusfalle, Esc zum Schließen und Beschriftung mit (AC-5) | Eigenes Overlay | — | 2026-11-13 |
| Platzhalterseiten für Dashboard, Profil, Wissen | Keine Navigation ins Leere (404) | Punkte erst mit den Features zeigen | Drei fast leere Seiten bis PROJ-4/5/9 | 2026-11-13 |
| Ziel nach der Anmeldung bleibt `/konto`, das Logo führt eingeloggt zu `/dashboard` | AC-4; das Login-Ziel stellt PROJ-5 um, wenn das Dashboard Inhalt hat | Login-Ziel jetzt auf den Platzhalter | Kurzzeitig unterschiedliche Ziele | 2026-11-13 |

## Open Questions

- [ ] Die Startseite zeigt eingeloggten Mitgliedern im Inhalt weiterhin „Profil anlegen“ und „Registrieren“ (PROJ-1 EC-4). Der Header wechselt mit diesem Feature. Die Buttons im Inhalt passt `/refine PROJ-1` an, oder sie bleiben, bis PROJ-5 steht.

## Umsetzungsnotizen (`/build`, 2026-11-13)

- **Gebaut ohne parallele Sub-Agenten**, Level für Level im Hauptkontext. Level 3 und 4 sind in einem Commit zusammengefasst.
- **Abweichungen von der Aufgabenliste:**
  - `src/features/konto/konto-einstellungen.tsx` (+ Test) importiert `abmelden` jetzt aus `src/lib/supabase/abmelden.ts`. Die Konto-Aktion `abmelden` ist entfernt, nicht nur umgeleitet.
  - shadcn `sheet.tsx`: Die unsichtbare Beschriftung „Close“ heißt jetzt „Schließen“.
- **Abmelden aus Menüs:**
  - Im Profilmenü sendet „Abmelden“ ein Formular außerhalb des Menüs per `requestSubmit` ab. Ein Menüpunkt schließt das Menü und würde ein Formular darin vor dem Absenden entfernen, wie beim Löschdialog in PROJ-2.
  - In der Schublade ist es ein normaler Absende-Button.
- **Rückmeldung:** Der Toast hat eine feste Kennung, sonst erscheint er im Entwicklungsmodus doppelt (React führt Effekte dort zweimal aus).
- **Im Browser geprüft (ausgeloggt):**
  - Header mit Logo → `/`, Anmelden, Registrieren
  - `?hinweis=abgemeldet` zeigt einmal „Du bist abgemeldet.“ und verschwindet aus der Adresse
  - „Zum Inhalt springen“ ist das erste Element bei Tab
  - kein seitliches Scrollen bei 375 px
  - `/dashboard`, `/profil`, `/wissen` leiten Ausgeloggte zum Login
- **Durch das Team zu prüfen (eingeloggt):**
  - Navigation und aktive Markierung
  - Profilmenü mit Mein Konto und Abmelden
  - mobiles Menü
  - Logo → Dashboard
  - Abmelden mit Hinweis
  - EC-3 (Sitzung in einem zweiten Tab beenden, im ersten weiterklicken)

  Eingeloggt testen kann ich hier nicht: Das braucht das CAPTCHA und die Zugangsdaten des Test-Nutzers.

## Änderung nach Review (2026-11-13)

Nach dem Test des Teams per `/refine` (AC-2 und AC-7 neu gefasst):
- **Navigation:** nur noch **Dashboard · Insights** (`NAV_PUNKTE`).
- **Profilkreis statt Profilmenü:** `src/components/profil-link.tsx` ersetzt `profil-menue.tsx`. Der Kreis ist ein Link direkt zu **Mein Profil** (`/profil`), ohne Dreieck und ohne Menü. Auf der Profilseite ist er als aktuelle Seite markiert.
- **„Mein Profil“ (`/profil`)** ist die bisherige Konto-Seite: Begrüßung, Herunterladen, Abmelden, Konto löschen. PROJ-4 ergänzt dort später das eigentliche Profil. `/konto` leitet zu `/profil` weiter, die Export-Route bleibt `/konto/export`.
- **Ziel nach Anmeldung und Bestätigung:** jetzt `/profil` (vorher `/konto`). Mit PROJ-5 wechselt es zum Dashboard (UX-Empfehlung, vom Team noch zu bestätigen).
- **Mobiles Menü:** Navigation plus ein Link „Mein Profil“. Abmelden gibt es nur noch auf der Profilseite.
- **`src/lib/supabase/abmelden.ts`** wird nur noch von der Profilseite genutzt und bleibt gemeinsam.

## Erweiterung: Dashboard-Bereich mit Seitenleiste (2026-11-13, AC-11 bis AC-15, EC-4, EC-5)

### Komponentenstruktur

```
/dashboard/*   (nur eingeloggt)
+-- SiteHeader (unverändert: Logo, Dashboard · Insights, Profilkreis)
+-- Dashboard-Bereich (gemeinsames Layout für alle vier Unterseiten)
|   +-- DashboardSeitenleiste  nav „Dashboard-Bereich"                       → AC-11, AC-13, AC-15
|   |     Dashboard /dashboard · Chats /dashboard/chats
|   |     Gruppenchats /dashboard/gruppenchats · Mitgliederverzeichnis /dashboard/mitglieder
|   |     je Icon + Beschriftung; aktiver Punkt rot hinterlegt, aria-current="page"
|   |     ab md: links, 240 px breit, bleibt beim Scrollen oben (sticky)
|   |     unter md: waagerechte Reiterleiste über dem Inhalt, wischbar
|   +-- main#inhalt  – Inhalt der Unterseite (nur dieser wechselt)              → AC-12
+-- SiteFooter
```

- **Unterseiten:** `/dashboard` (Übersicht, PROJ-5), `/dashboard/chats` und `/dashboard/gruppenchats` (PROJ-7), `/dashboard/mitglieder` (PROJ-6). Bis diese Features gebaut sind, zeigen die drei Unterseiten Seitenkopf und einen Leer-Hinweis „folgt in Kürze“.
- **Hauptnavigation:** Weil alle Unterseiten unter `/dashboard/` liegen, bleibt „Dashboard“ oben automatisch markiert (bestehende Regel `istAktiv`, AC-13).
- **Alte Adressen (EC-5):** `/chats` → `/dashboard/chats`, `/netzwerk` → `/dashboard/mitglieder`, als dauerhafte Weiterleitung.
- **Außerhalb (EC-4):** Insights und Mein Profil nutzen das gemeinsame Layout nicht, also keine Seitenleiste.
- **Anmeldung:** Das Layout prüft die Anmeldung einmal für alle Unterseiten (zusätzlich zum Proxy), wie bisher `/profil`.

### Code Structure (Ergänzung)

| Modul / Pfad | Verantwortung und Schnittstelle | Erlaubte Abhängigkeiten |
| --- | --- | --- |
| `src/components/dashboard-seitenleiste.tsx` | Client: `BEREICH_PUNKTE` (4 Einträge mit Icon), `istBereichAktiv(pfad, href)` (Übersicht nur exakt, sonst auch Unterpfade), rendert die Leiste bzw. mobil die Reiter | `next/navigation`, `lucide-react` |
| `src/app/dashboard/layout.tsx` | Gemeinsamer Rahmen: Anmeldeprüfung, Header, Seitenleiste + `main#inhalt`, Footer | `site-header`, `site-footer`, `dashboard-seitenleiste`, `src/lib/supabase/nutzer.ts` |
| `src/app/dashboard/{chats,gruppenchats,mitglieder}/page.tsx` | Platzhalter-Inhalt (Seitenkopf + LeerZustand) | `seitenmuster` |
| `src/app/{chats,netzwerk}/page.tsx` | dauerhafte Weiterleitung auf die neuen Adressen | — |

### Technical Decisions (Ergänzung)

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| Unterseiten unter `/dashboard/…` mit gemeinsamem Layout | Seitenleiste bleibt beim Wechsel stehen, nur der Inhalt wechselt (AC-12); „Dashboard" oben bleibt markiert (AC-13) | Eigene Routen `/chats` usw. mit Seitenleiste in jeder Seite | Alte Adressen brauchen Weiterleitungen (EC-5) | 2026-11-13 |
| Eigene schlanke Seitenleiste statt shadcn `Sidebar` | Die shadcn-Sidebar ist eine volle App-Seitenleiste über die ganze Höhe mit eigener Mobil-Schublade und Einklapp-Zustand. Unsere sitzt unter dem bestehenden Header und wird mobil zu Reitern (AC-15); eine zweite Schublade neben „Menü" wollen wir nicht | shadcn `Sidebar` | Eine kleine eigene Navigationsliste (wie `HauptNavigation`), keine Kopie der shadcn-Komponente | 2026-11-13 |
| Icons aus `lucide-react`, immer mit Beschriftung | Heuristik 6; Paket ist schon installiert | Nur Text | — | 2026-11-13 |
| Kein eigenes Logo in der Seitenleiste (abweichend vom Wireframe) | Der bestehende Header mit Logo bleibt darüber | Logo doppelt | — | 2026-11-13 |

## Änderung nach User-Testing (2026-12-07): eine Navigation statt zwei (AC-2, AC-5 ersetzt, AC-11, AC-13, AC-14, AC-16 bis AC-18, EC-4, EC-5)

### Komponentenstruktur

```
Header, eingeloggt (alle Breiten gleich)                                   → AC-2, AC-18
+-- Logo „digital.connect" → /dashboard                                     → AC-4, AC-14
+-- ProfilLink (Profilkreis) → /profil, auf /profil markiert (Ring + aria-current) → AC-17
    (keine Hauptnavigation, kein „Menü"-Button, keine Schublade)

/dashboard/*  (Dashboard-Bereich, Layout unverändert)
+-- DashboardSeitenleiste  nav „Dashboard-Bereich"                           → AC-11, AC-13, AC-15
|     Übersicht   /dashboard               Icon LayoutDashboard  (nur exakt markiert)
|     Mitglieder  /dashboard/mitglieder    Icon Users
|     Chats       /dashboard/chats         Icon MessageCircle   + Zähler ungelesen (wie bisher)
|     Gruppenchats /dashboard/gruppenchats Icon UsersRound
|     Beiträge    /dashboard/beitraege     Icon Newspaper
|     (außer „Übersicht" bleibt jeder Eintrag auch auf seinen Unterseiten markiert, z. B. ein Beitrag)
+-- main#inhalt                                                             → AC-12, AC-16
```

- **Header:** `KopfzeileEingeloggt` zeigt nur noch Logo und Profilkreis, auf jeder Breite. Die E-Mail-Adresse, die bisher in der Schublade stand, bleibt als Tooltip am Profilkreis (`title`).
- **Seitenleiste:** Nur die Einträge ändern sich (Reihenfolge, Beschriftung „Übersicht“ und „Mitglieder“, neuer Eintrag „Beiträge“). Verhalten, Breite, Sticky und mobile Reiterleiste bleiben. Mit fünf Einträgen wird die mobile Reiterleiste etwas länger; sie war schon wischbar (AC-15).
- **Außerhalb des Bereichs (EC-4):** Mein Profil, Kontakt und die Rechtsseiten bleiben ohne Seitenleiste; der Weg zurück ist das Logo.
- **Alte Adressen (EC-5):** `/insights/…` und `/wissen/…` → `/dashboard/beitraege/…`, siehe PROJ-9.

### Code Structure (Ergänzung)

| Modul / Pfad | Änderung |
| --- | --- |
| `src/components/kopfzeile.tsx` | `KopfzeileEingeloggt`: HauptNavigation und MobilMenue raus, ProfilLink auf allen Breiten |
| `src/components/profil-link.tsx` | Die kleine Regel „aktiv, wenn Pfad gleich oder darunter" zieht hierher (bisher aus `haupt-navigation` importiert); Verhalten unverändert |
| `src/components/dashboard-seitenleiste.tsx` | `BEREICH_PUNKTE`: fünf Einträge in der neuen Reihenfolge und Beschriftung |
| `src/components/haupt-navigation.tsx`, `mobil-menue.tsx` + ihre Tests | **entfallen** |
| `docs/app-shell.md` | Hinweis „Bis `/build` …" bei den Shell-Komponenten entfernen |

### Footprint (Änderung)

Code: 3 Dateien geändert, 2 Komponenten + 2 Testdateien gelöscht. Migrationen, Tabellen, Policies: keine. Umgebungsvariablen: keine. Pakete: keine (Icon aus dem vorhandenen `lucide-react`). Attach points: Header aller eingeloggten Seiten, Dashboard-Layout.

### Technical Decisions (Ergänzung)

| Decision | Rationale | Alternative considered | Trade-off | Date |
| --- | --- | --- | --- | --- |
| HauptNavigation und MobilMenue löschen statt ausblenden | Nichts mehr nutzt sie; toter Code würde beim nächsten Umbau wieder auftauchen | Komponenten behalten, nur nicht rendern | Ein späterer Wunsch nach Hauptnavigation muss sie neu bauen | 2026-12-07 |
| Profilkreis auch mobil statt „Menü"-Button | Ein Ziel, ein Klick (wie ab `md`); die Schublade hätte nur noch „Mein Profil" enthalten | Schublade mit nur „Mein Profil" und „Abmelden" | Die E-Mail-Adresse ist mobil nicht mehr sichtbar (Tooltip gibt es auf Touch nicht); sie steht auf „Mein Profil" | 2026-12-07 |
| Icon `Newspaper` für Beiträge | Liest sich als „Artikel/Beiträge"; mit Beschriftung (Heuristik 6) | `FileText`, `BookOpen` | — | 2026-12-07 |
