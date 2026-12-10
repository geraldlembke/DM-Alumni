import { Abschnitt, Platzhalter, RechtlicheSeite } from "./rechtliche-seite"
import { ANBIETER, AUFSICHTSBEHOERDE, HOSTING, STAND } from "./rechtliches.content"

// PROJ-1 AC-22: an example privacy policy derived from docs/privacy.md. Not legal advice – a lawyer checks
// the final text before going live.
export function Datenschutz() {
  return (
    <RechtlicheSeite titel="Datenschutz" intro="Welche Daten digital.connect über dich verarbeitet, wozu, wie lange – und welche Rechte du hast.">
      <Abschnitt titel="1. Verantwortlich">
        <p>
          <Platzhalter>{ANBIETER.name}</Platzhalter>, {ANBIETER.rolle}, <Platzhalter>{ANBIETER.strasse}</Platzhalter>,{" "}
          <Platzhalter>{ANBIETER.ort}</Platzhalter>, E-Mail: <a href={`mailto:${ANBIETER.email}`}>{ANBIETER.email}</a>
        </p>
      </Abschnitt>

      <Abschnitt titel="2. Wenn du die Website besuchst">
        <p>
          Beim Aufruf verarbeitet unser Hosting-Anbieter technisch nötige Daten wie IP-Adresse, Zeitpunkt und aufgerufene Seite, damit die Seite ausgeliefert
          und vor Angriffen geschützt werden kann (Art. 6 Abs. 1 lit. f DSGVO). Hosting: <Platzhalter>{HOSTING}</Platzhalter>.
        </p>
        <p>
          Wir nutzen keine Tracking- oder Werbe-Cookies und keine Analyse-Werkzeuge. Schriften und Video liegen auf unserem eigenen Server; beim Besuch wird
          keine Verbindung zu Google oder Video-Plattformen aufgebaut.
        </p>
      </Abschnitt>

      <Abschnitt titel="3. Dein Konto">
        <p>
          Für die Mitgliedschaft speichern wir deine E-Mail-Adresse, dein Passwort (nur verschlüsselt als Hash), den Zeitpunkt der Bestätigung und deine
          Zustimmung zu den Nutzungsbedingungen. Rechtsgrundlage ist die Mitgliedschaft (Art. 6 Abs. 1 lit. b DSGVO). Damit du angemeldet bleibst, setzen wir
          ein technisch notwendiges Anmelde-Cookie.
        </p>
        <p>
          Zum Schutz vor Passwort-Raten zählen wir fehlgeschlagene Anmeldungen (gespeichert nur als unkenntlicher Hash von E-Mail bzw. IP, gelöscht nach 15
          Minuten bzw. einer Stunde). Beim Anmelden und Registrieren prüft Cloudflare Turnstile, ob ein Mensch das Formular nutzt; dabei werden IP-Adresse und
          Browser-Merkmale an Cloudflare übermittelt (Art. 6 Abs. 1 lit. f DSGVO).
        </p>
      </Abschnitt>

      <Abschnitt titel="4. Dein Profil">
        <p>
          Pflicht sind Vorname, Nachname, Studiengang und Jahrgang (Studienbeginn). Freiwillig sind Beruf und Unternehmen, Kurzvorstellung, LinkedIn-Link, Interessen,
          Wohnort (nur die Stadt) und Profilfoto. Andere eingeloggte Mitglieder sehen nur, was du freigibst; Besucher ohne Konto sehen nichts davon. Profilfotos werden verkleinert
          und ohne versteckte Bildinformationen (z. B. GPS) gespeichert. Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO.
        </p>
      </Abschnitt>

      <Abschnitt titel="5. Chats und Gruppen">
        <p>
          Wir speichern deine Nachrichten, in welchen Chats und Gruppen du bist, deine Rolle, Beitrittsanfragen und wann du zuletzt gelesen hast. Nachrichten
          lesen nur die Teilnehmenden des Chats. Sie sind auf dem Weg und auf dem Server geschützt, aber <strong>nicht Ende-zu-Ende verschlüsselt</strong> –
          teil dort bitte keine sensiblen Daten wie Bankverbindungen, Passwörter, Ausweis- oder Gesundheitsdaten. Deine Bestätigung dieses Hinweises speichern
          wir mit Zeitpunkt.
        </p>
        <p>
          Nachrichten bleiben gespeichert, solange der Chat besteht. Löschst du einen Einzelchat, verschwindet er nur für dich; haben beide gelöscht, wird er
          ganz entfernt. Gruppenbilder legen Verwalter fest; sie werden gelöscht, wenn das Bild ersetzt oder die Gruppe gelöscht wird. Rechtsgrundlage: Art. 6
          Abs. 1 lit. b DSGVO.
        </p>
        <p>
          Meldest du eine Person wegen Belästigung, speichern wir Grund, Zeitpunkt, den Chat und wer gemeldet hat und wer gemeldet wurde. Die Moderation
          bekommt die Meldung per E-Mail über den Versanddienst Brevo; die gemeldete Person erfährt nicht, wer gemeldet hat (Art. 6 Abs. 1 lit. f DSGVO).
          Aufbewahrung: <Platzhalter>[Frist, z. B. 6 Monate nach Bearbeitung]</Platzhalter>.
        </p>
      </Abschnitt>

      <Abschnitt titel="6. Beiträge">
        <p>
          Beiträge sehen alle eingeloggten Mitglieder mit deinem Namen. Bilder werden verkleinert und ohne versteckte Bildinformationen
          gespeichert. Sie bleiben, bis du den Beitrag oder dein Konto löschst. Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO.
        </p>
      </Abschnitt>

      <Abschnitt titel="7. Wer deine Daten außerdem verarbeitet">
        <ul>
          <li>Supabase (Datenbank, Anmeldung, Speicher) – Server in Frankfurt am Main (EU)</li>
          <li>Cloudflare (Turnstile, Schutz vor Bots) – Daten können in die USA übermittelt werden; Grundlage ist das EU-US Data Privacy Framework</li>
          <li>Brevo (Versand von E-Mails) – Server in der EU</li>
          <li>
            Hosting: <Platzhalter>{HOSTING}</Platzhalter>
          </li>
        </ul>
        <p>Mit allen schließen wir Verträge zur Auftragsverarbeitung (Art. 28 DSGVO). Eine Weitergabe zu Werbezwecken gibt es nicht.</p>
      </Abschnitt>

      <Abschnitt titel="8. Wie lange wir speichern">
        <p>
          Grundsätzlich so lange, wie du Mitglied bist. Löschst du dein Konto, entfernen wir Konto, Profil, Profilfoto und deine Beiträge; deine
          Chat-Nachrichten erscheinen danach als „Ehemaliges Mitglied“. Konten werden nicht wegen Inaktivität gelöscht.
        </p>
      </Abschnitt>

      <Abschnitt titel="9. Deine Rechte">
        <p>
          Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15 bis 21 DSGVO).
          Vieles kannst du selbst erledigen: Profil bearbeiten oder Konto löschen. Für alles andere genügt eine E-Mail an{" "}
          <a href={`mailto:${ANBIETER.email}`}>{ANBIETER.email}</a> – wir antworten innerhalb eines Monats.
        </p>
        <p>
          Du kannst dich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel bei: {AUFSICHTSBEHOERDE.name},{" "}
          <a href={AUFSICHTSBEHOERDE.web} rel="noopener noreferrer" target="_blank">
            {AUFSICHTSBEHOERDE.web.replace("https://", "")}
          </a>
          .
        </p>
      </Abschnitt>

      <p className="text-sm text-muted-foreground">Stand: {STAND}</p>
    </RechtlicheSeite>
  )
}
