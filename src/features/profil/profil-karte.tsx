import Link from "next/link"
import { Lock, MapPin } from "lucide-react"
import { Kachel } from "@/components/kachel"
import { ProfilFotoGross } from "@/components/profil-foto-gross"
import { Badge } from "@/components/ui/badge"
import { erkenneStadt, KLEINE_ORTE_RAT } from "@/lib/staedte.rules"
import { initialen, type SichtbaresProfil } from "./profil.rules"

export type PrivatesFeld = "stadt" | "beruf" | "linkedin" | "instagram"

// A profile as a card. Other members (and the preview, AC-9) get only the visible fields;
// the own view passes all fields and marks the ones only the member sees (AC-7).
export function ProfilKarte({
  profil,
  fotoAdresse,
  nurFuerDich = [],
  wohnortVerlinken = true,
  beimVerlassen,
  eigenes = false,
}: {
  profil: SichtbaresProfil
  fotoAdresse: string | null
  nurFuerDich?: PrivatesFeld[]
  /** AC-35: off in the form preview, where leaving would lose unsaved entries. */
  wohnortVerlinken?: boolean
  /** Lets a surrounding dialog close when the link leads away. */
  beimVerlassen?: () => void
  /** AC-36: the own profile says when the map does not know the place. */
  eigenes?: boolean
}) {
  const name = [profil.vorname, profil.nachname].filter(Boolean).join(" ")
  const privat = (feld: PrivatesFeld) =>
    nurFuerDich.includes(feld) ? (
      <span className="ml-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
        <Lock aria-hidden="true" className="size-3" />
        nur für dich sichtbar
      </span>
    ) : null

  return (
    <Kachel ton="weiss" className="grid gap-5 p-6 md:p-8">
      {/* Photo and name side by side, the photo sized to the name block rather than dominating it. */}
      <div className="flex items-center gap-4 md:gap-5">
        <ProfilFotoGross fotoAdresse={fotoAdresse} initialen={initialen(profil.vorname, profil.nachname)} name={name} />
        <div className="min-w-0">
          {/* AC-10: everything below is plain text – React escapes it, nothing is rendered as HTML. */}
          <h2 className="display break-words text-[clamp(42px,7vw,76px)]">{name}</h2>
          {/* The display font sits tight (line-height 0.88), so descenders need room before the next line. */}
          <p className="mt-4 flex flex-wrap items-center gap-2 text-sm md:mt-5">
            {profil.studiengang && <Badge variant={profil.studiengang === "MMK" ? "mmk" : "mpg"}>{profil.studiengang}</Badge>}
            {profil.anfangsjahr && <span>Jahrgang {profil.anfangsjahr}</span>}
          </p>
        </div>
      </div>
      <div className="grid content-start gap-4">
        <dl className="grid gap-2 text-sm">
          {profil.beruf && (
            <div>
              <dt className="sr-only">Beruf und Unternehmen</dt>
              <dd>
                {profil.beruf}
                {privat("beruf")}
              </dd>
            </div>
          )}
          {profil.stadt && (
            <div>
              <dt className="sr-only">Wohnort</dt>
              <dd>
                {wohnortVerlinken ? (
                  // AC-35: the place leads to the directory, filtered to everyone who lives there.
                  <Link
                    href={`/dashboard/mitglieder?stadt=${encodeURIComponent(profil.stadt)}`}
                    onClick={beimVerlassen}
                    title={`Mitglieder in ${profil.stadt} anzeigen`}
                    aria-label={`${profil.stadt} – Mitglieder dort anzeigen`}
                    className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-primary"
                  >
                    <MapPin aria-hidden="true" className="size-3.5" />
                    {profil.stadt}
                  </Link>
                ) : (
                  profil.stadt
                )}
                {privat("stadt")}
                {eigenes && !nurFuerDich.includes("stadt") && !erkenneStadt(profil.stadt) && (
                  <span className="ml-1.5 text-xs text-muted-foreground">· {KLEINE_ORTE_RAT}</span>
                )}
              </dd>
            </div>
          )}
          {profil.linkedin && (
            <div>
              <dt className="sr-only">LinkedIn</dt>
              <dd>
                <a href={profil.linkedin} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-primary">
                  LinkedIn-Profil
                </a>
                {privat("linkedin")}
              </dd>
            </div>
          )}
          {profil.instagram && (
            <div>
              <dt className="sr-only">Instagram</dt>
              <dd>
                <a href={profil.instagram} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-primary">
                  Instagram-Profil
                </a>
                {privat("instagram")}
              </dd>
            </div>
          )}
        </dl>
        {profil.kurzvorstellung && <p className="max-w-[60ch] whitespace-pre-line">{profil.kurzvorstellung}</p>}
        {profil.interessen.length > 0 && (
          <ul aria-label="Interessen" className="flex flex-wrap gap-1.5">
            {profil.interessen.map((i) => (
              <li key={i} className="flex h-7 items-center rounded-full bg-muted px-3.5 text-xs leading-none">
                {i}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Kachel>
  )
}
