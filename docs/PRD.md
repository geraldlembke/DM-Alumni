# Product Requirements Document

## Vision
Das Alumni-Netzwerk der DHBW Mannheim ist eine moderne, responsive Plattform für die Studiengänge MMK und MPG. Sie ist keine klassische Hochschulseite, sondern eine lebendige Community mit konkretem Nutzen: Menschen finden und direkt kontaktieren, Jobs und Projekte entdecken, Wissen austauschen. Anders als bei LinkedIn verbindet die Mitglieder der gemeinsame Studienhintergrund. Leitidee: Wir sind im Studium gemeinsam gewachsen, und die Kontakte sollen auch danach bleiben.

## Zielgruppen
- **Aktuelle Studis (MMK, MPG):** wollen Kontakte, Berufseinstieg, Austausch und Praktika finden.
- **Alumni:** wollen Austausch auf Augenhöhe, Kooperationen, Karriere, Nachwuchs finden und Wissen weitergeben. Sie sind digital-affin, wollen schnell sehen, was ihnen das Portal bringt.

## Kernfunktionen
Die Funktionsübersicht steht in `features/INDEX.md`. Es gibt keine Roadmap mit späteren Ausbaustufen: Die Plattform bringt alle Hauptbereiche aus der Sitemap von Anfang an mit: öffentliche Startseite, Dashboard, Networking (Chats, Gruppenchats, Mitgliederverzeichnis mit Karte), Mein Profil, Jobbörse sowie Wissen & Insights.

## Erfolgskriterien
Noch nicht festgelegt.

## Rahmenbedingungen
- **Technik:** Next.js, TypeScript, Tailwind CSS und shadcn/ui, Supabase als Backend (Datenbank, Login, Echtzeit).
- **Umgebungen:** Environment strategy: two-projects (ein Supabase-Projekt zum Testen, eins für echte Nutzer).
- **Datenregion:** Data region: eu-central-1 (Frankfurt), nach Anlegen der Projekte zu bestätigen.
- **Hosting:** kostenlos und möglichst in der EU, die Auswahl erfolgt bei `/deploy`.
- **Anmeldung:** E-Mail-Bestätigung. Man bekommt einen Link zugeschickt und kann sich darüber über Mail registrieren.
- **Datenschutz:** Data protection law: GDPR (EU/DE), Data protection stance: standard. Datensparsamkeit, Standort freiwillig und nur grob, private Nachrichten und nicht öffentliche Profildaten nie öffentlich, Profile nur durch ihre Besitzer änderbar, Berechtigungen serverseitig geprüft.
- **Barrierefreiheit:** BFSG und WCAG, semantisches HTML, Tastaturbedienung, sichtbarer Fokus, guter Kontrast, Labels, Alt-Texte. Jede interaktive Fläche hat Lade-, Leer-, Erfolgs- und Fehlerzustand.
- **Design:** mobile first, siehe `docs/design-system.md`.
- **Beispieldaten:** Vor der Anbindung der Datenbank dürfen Demo-Daten genutzt werden, sie müssen klar als Demo gekennzeichnet sein.

## Nicht-Ziele
- Keine native Smartphone-App, nur die responsive Website.
- Keine Audio- und Videoanrufe, im Chat nur Text.
- Keine Bezahlfunktionen und keine Anbindung an Hochschulsysteme.
- Keine Mehrsprachigkeit, die Plattform ist deutsch.
- Keine Verschlüsselung der Nachrichten von Ende zu Ende.
