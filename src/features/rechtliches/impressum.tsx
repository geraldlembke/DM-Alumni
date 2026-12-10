import { Abschnitt, Platzhalter, RechtlicheSeite } from "./rechtliche-seite"
import { ANBIETER } from "./rechtliches.content"

// PROJ-1 AC-21: Impressum as an example – who runs the platform and how to reach them (§ 5 DDG, § 18 MStV).
export function Impressum() {
  return (
    <RechtlicheSeite titel="Impressum">
      <Abschnitt titel="Angaben gemäß § 5 DDG">
        <p>
          <Platzhalter>{ANBIETER.name}</Platzhalter>
          <br />
          {ANBIETER.rolle}
          <br />
          <Platzhalter>{ANBIETER.strasse}</Platzhalter>
          <br />
          <Platzhalter>{ANBIETER.ort}</Platzhalter>
        </p>
      </Abschnitt>
      <Abschnitt titel="Kontakt">
        <p>
          E-Mail: <a href={`mailto:${ANBIETER.email}`}>{ANBIETER.email}</a>
        </p>
      </Abschnitt>
      <Abschnitt titel="Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV">
        <p>
          <Platzhalter>{ANBIETER.name}</Platzhalter>, Anschrift wie oben.
        </p>
      </Abschnitt>
      <Abschnitt titel="Hinweis">
        <p>
          digital.connect ist ein privat betriebenes Netzwerk für Studierende und Alumni der DHBW-Absolventen, initiiert und umgesetzt von Studierenden des
          Kurses MMK24, weiter betrieben von Prof. Dr. Gerald Lembke. Es ist kein offizielles Angebot der DHBW Mannheim.
        </p>
        <p>Wir danken der Hochschule für die technische und finanzielle Projektunterstützung.</p>
        <p>Beiträge, Profile und Nachrichten stammen von den Mitgliedern selbst. Hinweise auf problematische Inhalte nehmen wir gern per E-Mail entgegen.</p>
      </Abschnitt>
    </RechtlicheSeite>
  )
}
