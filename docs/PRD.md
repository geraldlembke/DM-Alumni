# Product Requirements Document

## Vision
Das Alumni-Netzwerk der DHBW Mannheim ist eine moderne, responsive Plattform für die Studiengänge MMK und MPG. Sie ist keine klassische Hochschulseite, sondern eine lebendige Community mit konkretem Nutzen: Menschen finden und direkt kontaktieren, Wissen und Erfahrungen austauschen. Anders als bei LinkedIn verbindet die Mitglieder der gemeinsame Studienhintergrund. Leitidee: Wir sind im Studium gemeinsam gewachsen, und die Kontakte sollen auch danach bleiben.

## Zielgruppen
- **Aktuelle Studis (MMK, MPG):** wollen Kontakte, Berufseinstieg, Austausch und Praktika finden.
- **Alumni:** wollen Austausch auf Augenhöhe, Kooperationen, Karriere, Nachwuchs finden und Wissen weitergeben. Sie sind digital-affin, wollen schnell sehen, was ihnen das Portal bringt.

## Kernfunktionen
Die Funktionsübersicht steht in `features/INDEX.md`. Es gibt keine Roadmap mit späteren Ausbaustufen: Die Plattform bringt alle Hauptbereiche aus der Sitemap von Anfang an mit: öffentliche Startseite, Dashboard, Networking (Mitglieder mit Karte, Chats, Gruppenchats), Beiträge (bis 2026-12-07 „Insights") und Mein Profil; alle außer Mein Profil liegen im Dashboard-Bereich. Eine Jobbörse gehört nicht dazu (2026-11-13 gestrichen).

## Erfolgskriterien
Noch nicht festgelegt.

## Rahmenbedingungen
- **Technik:** Next.js, TypeScript, Tailwind CSS und shadcn/ui, Supabase als Backend (Datenbank, Login, Echtzeit).
- **Umgebungen:** Environment strategy: two-projects (ein Supabase-Projekt zum Testen, eins für echte Nutzer).
- **Datenregion:** Data region: eu-central-1 (Frankfurt), nach Anlegen der Projekte zu bestätigen.
- **Hosting:** Hostinger (Node.js-App, EU), gewählt am 2026-12-07. Alle Live-Konten (Hostinger, Supabase-Live, Cloudflare, Brevo, GitHub) gehen vor dem Start an den Studiengangsleiter als Verantwortlichen über, siehe `docs/go-live-uebergabe.md`.
- **Anmeldung:** Registrierung mit E-Mail-Adresse und eigenem Passwort (mindestens 8 Zeichen). Danach kommt eine Mail mit Bestätigungslink; mit dem Klick darauf ist das Konto aktiv. Anmelden mit E-Mail und Passwort, „Passwort vergessen" per Mail-Link. Keine Freischaltung und keine Domain-Beschränkung: Den Link zur Website bekommen nur Studis und Alumni.
- **Datenschutz:** Data protection law: GDPR (EU/DE), Data protection stance: standard. Datensparsamkeit, Standort freiwillig und nur grob, private Nachrichten und nicht öffentliche Profildaten nie öffentlich, Profile nur durch ihre Besitzer änderbar, Berechtigungen serverseitig geprüft.
- **Barrierefreiheit:** BFSG und WCAG, semantisches HTML, Tastaturbedienung, sichtbarer Fokus, guter Kontrast, Labels, Alt-Texte. Jede interaktive Fläche hat Lade-, Leer-, Erfolgs- und Fehlerzustand.
- **Design:** mobile first, siehe `docs/design-system.md`.
- **Beispieldaten:** Vor der Anbindung der Datenbank dürfen Demo-Daten genutzt werden, sie müssen klar als Demo gekennzeichnet sein.

## Nicht-Ziele
- Keine Jobbörse: keine Job-, Praktikums- oder Projektanzeigen (vom Team gestrichen, 2026-11-13).
- Keine native Smartphone-App, nur die responsive Website.
- Keine Audio- und Videoanrufe, im Chat nur Text.
- Keine Bezahlfunktionen und keine Anbindung an Hochschulsysteme.
- Keine Mehrsprachigkeit, die Plattform ist deutsch.
- Keine Verschlüsselung der Nachrichten von Ende zu Ende.
