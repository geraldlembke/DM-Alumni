import { Mail } from "lucide-react"
import { Abschnitt, RechtlicheSeite } from "./rechtliche-seite"
import { ANBIETER } from "./rechtliches.content"

// PROJ-1 AC-23: one e-mail address and what it is for – no form (no extra data, no mail sending).
export function Kontakt() {
  return (
    <RechtlicheSeite titel="Kontakt" intro="Du hast eine Frage oder ein Problem? Schreib uns eine E-Mail – wir melden uns so schnell wie möglich.">
      <Abschnitt titel="So erreichst du uns">
        <p>
          <a href={`mailto:${ANBIETER.email}`} className="inline-flex items-center gap-2 text-lg font-semibold">
            <Mail aria-hidden="true" className="size-5 text-primary" />
            {ANBIETER.email}
          </a>
        </p>
      </Abschnitt>
      <Abschnitt titel="Wobei wir helfen">
        <ul>
          <li>Fragen zum Netzwerk und zur Anmeldung</li>
          <li>Probleme mit deinem Konto, z. B. wenn keine Bestätigungs-Mail ankommt</li>
          <li>Inhalte oder Verhalten melden, die nicht in Ordnung sind – im Chat geht das auch direkt über „melden“</li>
          <li>Anfragen zu deinen Daten: Auskunft, Kopie oder Löschung</li>
        </ul>
      </Abschnitt>
      <Abschnitt titel="Gut zu wissen">
        <p>Bitte schick uns keine Passwörter oder anderen sensiblen Daten per E-Mail. Dein Konto kannst du jederzeit selbst unter „Konto“ löschen.</p>
      </Abschnitt>
    </RechtlicheSeite>
  )
}
