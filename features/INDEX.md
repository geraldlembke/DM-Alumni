# Feature Index

> Central tracking for all features. Updated by skills automatically.

## Status Legend
- **Roadmap** - `/init` done, feature identified in feature map, no spec file yet
- **Mapped** - already built before the kit arrived; proposed by `/map`, confirmed at `/init`, no spec folder yet — `/reverse-spec` writes it
- **Spec'd** - `/reverse-spec` done: runs in production, criteria confirmed, not yet verified — `/qa` closes that gap
- **Planned** - `/write-spec` done, full spec written, architecture not yet designed
- **Architected** - `/architecture` done, tech design approved, ready to build
- **Tasked** - `/tasks` done, tasks.md approved, ready to build
- **In Progress** - `/build` active or completed, not yet in QA
- **In Review** - `/qa` active, testing in progress
- **Approved** - `/qa` passed, no critical/high bugs, ready to deploy
- **Deployed** - `/deploy` done, live in production
- **Merged** - spec folded into another feature by `/refine`; the Spec cell names it, the folder lies in `features/archive/`
- **Gestrichen** - vom Team aus dem Produkt genommen; der Ordner liegt in `features/archive/`, die ID wird nicht neu vergeben

## Features

> The **Spec** column links to the feature **folder** (`features/PROJ-X-name/`), not a single file. Each folder contains `spec.md`, `design.md`, `tasks.md`, and `qa-report.md`.
>
> **A row is never a log.** This file is loaded into every session. What was built, fixed, measured or decided goes into the feature's folder (`design.md`, `qa-report.md`) and the commit — here only the status changes.
>
> **Feature** is the name only — two to four words, the way you would say it ("User accounts & login", "Kanban board"). **Description** is one sentence of what it does. Priority and dependencies are not columns: they are the **build order** line under the table, and it is the only place they live — there is no second roadmap table anywhere else.

| ID | Feature | Description | Status | Spec | Created |
|----|---------|-------------|--------|------|---------|
| PROJ-1 | Öffentliche Startseite | Besucher sehen, was das Netzwerk bringt, und kommen zu Registrierung und Login. | Approved | [PROJ-1-oeffentliche-startseite](PROJ-1-oeffentliche-startseite/) | 2026-11-04 |
| PROJ-2 | Benutzerkonto & Login | Registrierung mit E-Mail, Passwort und Bestätigungslink, Anmeldung, Profil-Grundlage und Zugriffsschutz pro Person. | Approved | [PROJ-2-benutzerkonto-login](PROJ-2-benutzerkonto-login/) | 2026-11-04 |
| PROJ-3 | App-Shell & Navigation | Der Rahmen nach dem Login mit Kopfzeile, Seitenleiste als einziger Navigation und gemeinsamem Seitenmuster. | Approved | [PROJ-3-app-shell-navigation](PROJ-3-app-shell-navigation/) | 2026-11-04 |
| PROJ-4 | Mein Profil | Eigenes Profil anlegen und pflegen, Standort freiwillig und nur grob. | Approved | [PROJ-4-mein-profil](PROJ-4-mein-profil/) | 2026-11-04 |
| PROJ-5 | Dashboard | Überblick nach dem Login mit Begrüßung, Einstiegs-Kacheln und Vorschauen. | Approved | [PROJ-5-dashboard](PROJ-5-dashboard/) | 2026-11-04 |
| PROJ-6 | Mitgliederverzeichnis mit Karte | Mitglieder finden und direkt kontaktieren (Unterseite des Dashboards). | Approved | [PROJ-6-mitgliederverzeichnis](PROJ-6-mitgliederverzeichnis/) | 2026-11-04 |
| PROJ-7 | Chats & Gruppenchats | Text-Nachrichten, einzeln und in Gruppen, in Echtzeit (Unterseite des Dashboards). | Approved | [PROJ-7-chats-gruppenchats](PROJ-7-chats-gruppenchats/) | 2026-11-04 |
| PROJ-8 | Jobbörse | Jobs und Projekte entdecken und einstellen. | Gestrichen | [archive/PROJ-8-jobboerse](archive/PROJ-8-jobboerse/) | 2026-11-04 |
| PROJ-9 | Beiträge | Beiträge mit Text und Bildern lesen und schreiben, nach Thema sortiert. | Approved | [PROJ-9-wissen-insights](PROJ-9-wissen-insights/) | 2026-11-04 |

**Build order:** P0 (MVP): PROJ-1 → PROJ-2 → PROJ-3 (needs PROJ-2) → PROJ-4 (needs PROJ-2) · P1: PROJ-5 (needs PROJ-3) → PROJ-6, PROJ-7 (je needs PROJ-4 und PROJ-5) · P2: PROJ-9 (needs PROJ-2) — written by `/init`, kept current by `/refine`

<!-- Add features above this line -->

## Deployments

> One line per release, written by `/deploy` — **the single deployment record**: tag · date · production URL · the features it shipped. `/security-check` reads the production URL here, `/audit` expects every Deployed feature on one line. A feature that was live before the kit arrived (reconstructed from code) gets its line from `/qa`: `live before the kit — verified by /qa on <date> · PROJ-X`.

- _v1.0.0 · 2026-01-31 · https://app.example.com · PROJ-1, PROJ-2_

## Next Available ID: PROJ-10
