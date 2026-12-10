# Datenmodell

> Die App-weite Karte davon, **welche Daten das Produkt speichert und wie sie zusammenhängen**. Spaltentypen, Indizes und Fremdschlüssel entscheidet jedes Feature in seiner `design.md`.
>
> Erstellt von `/init`, verfeinert von `/architecture` pro Feature.

## Entitäten

| Entität | Was sie darstellt | Gehört / sichtbar für |
|---------|-------------------|-----------------------|
| Konto | Anmeldedaten einer Person (E-Mail, Passwort nur als Hash, Bestätigungsstatus), verwaltet von der Anmeldung selbst, nicht von uns gespeichert | nur die Person selbst |
| Profil | Das Profil einer Person: Zeitpunkt der Zustimmung zu den Nutzungsbedingungen, dazu Vorname, Nachname, Studiengang (MMK/MPG), Jahrgang (Jahr des Studienbeginns, Auswahl ab 2009), Zeitpunkt der Bestätigung des Chat-Hinweises, Beruf/Firma, Kurzvorstellung, Interessen (freie Schlagworte), LinkedIn, Instagram, optional Wohnort (nur die Stadt; bis 2026-12-07 „Stadt“ genannt), optional Profilfoto, und je Feld, ob Wohnort, Beruf/Firma, LinkedIn und Instagram für Mitglieder sichtbar sind | Besitzer ändert; andere eingeloggte Mitglieder sehen nur freigegebene Felder (über eine eigene Sicht); Besucher sehen nichts, auch keine Fotos |
| Chat | Eine Unterhaltung, einzeln oder als Gruppe; eine Gruppe hat Name, Beschreibung, Kategorie (Studium, Karriere, Regionen, Interessen), Sichtbarkeit (offen/privat) und optional ein Gruppenbild | Einzelchat: nur Teilnehmer. Gruppe: Name, Kategorie, Beschreibung, Gruppenbild und Mitgliederzahl sehen alle eingeloggten Mitglieder, Nachrichten und Teilnehmerliste nur Teilnehmer; Verwalter ändern und löschen sie |
| Chat-Teilnahme | Wer in welchem Chat ist, mit Rolle (Verwalter oder Mitglied) und Status (dabei oder angefragt) | Teilnehmer des Chats; eine Anfrage sehen die anfragende Person und der Verwalter |
| Nachricht | Eine Text-Nachricht in einem Chat | nur Teilnehmer des Chats |
| Meldung | Hinweis eines Mitglieds auf belästigendes Verhalten: meldende und gemeldete Person, Chat, Grund, Zeitpunkt | niemand in der App; die Moderation bekommt sie per Mail (PROJ-7) |
| Wissensbeitrag | Ein Beitrag im Bereich „Beiträge" (z. B. Alumni-Story, Tipp) | alle Mitglieder; ändern nur die Autoren |
| Anmelde-Zähler | Technischer Zähler gegen Passwort-Raten: Hash von E-Mail oder IP, Anzahl, Ablaufzeit; verfällt nach 15 Min bzw. 1 Stunde | niemand außer dem Server (PROJ-2) |

## Beziehungen

- Eine Person hat genau ein Konto und genau ein Profil; das Profil entsteht automatisch beim ersten Anlegen des Kontos und verschwindet mit dem Konto, samt Profilfoto.
- Ein Profil nimmt an vielen Chats teil, und ein Chat hat viele Teilnehmer (über die Chat-Teilnahme).
- Ein Chat hat viele Nachrichten; jede Nachricht gehört zu genau einem Chat und hat genau einen Absender (ein Profil, nach Kontolöschung „Ehemaliges Mitglied").
- Zwei Mitglieder haben höchstens einen gemeinsamen Einzelchat. Eine Gruppe hat einen oder mehrere Verwalter; löscht ein Verwalter die Gruppe, verschwinden ihre Nachrichten, Teilnahmen und das Gruppenbild mit ihr.
- Eine Meldung verweist auf die meldende und die gemeldete Person und den Chat.
- Ein Profil schreibt viele Wissensbeiträge; jeder Beitrag gehört zu genau einem Profil und wird mit dem Konto gelöscht.

## Diagramm

```
Profil
  ├─ nimmt teil an ── Chat ── hat viele ── Nachricht (Absender: Profil)
  └─ schreibt ─────── Wissensbeitrag
```

---

_Lebendes Dokument. Neue oder geänderte Entitäten trägt `/architecture` zuerst hier ein._
