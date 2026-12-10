"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { Search, X } from "lucide-react"
import { feldKlassen } from "@/components/formular-teile"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { BereichFehlergrenze } from "@/features/dashboard/bereich-fehlergrenze"
import { erkenneStadt, regionVon } from "@/lib/staedte.rules"
import { cn } from "@/lib/utils"
import { DeutschlandKarte } from "./deutschland-karte"
import { MitgliederListe } from "./mitglieder-liste"
import { filterOptionen, mitgliederFiltern, nachStadtZaehlen, type Mitglied } from "./mitglieder.rules"
import type { VerzeichnisFilter } from "./mitglieder.schema"

const auswahl = `${feldKlassen} w-full appearance-none pr-10`

// AC-2 to AC-4, AC-13, EC-4: one filter bar for list and map; the filters live in the address.
export function MitgliederVerzeichnis({ mitglieder, ichId, filter }: { mitglieder: Mitglied[]; ichId: string; filter: VerzeichnisFilter }) {
  const router = useRouter()
  const pfad = usePathname()
  const [suche, setSuche] = React.useState(filter.q)
  const aktiv: VerzeichnisFilter = { ...filter, q: suche.trim() }

  function setze(neu: Partial<VerzeichnisFilter>) {
    const werte = { ...aktiv, ...neu }
    const adresse = new URLSearchParams()
    if (werte.q) adresse.set("q", werte.q)
    if (werte.studiengang !== "alle") adresse.set("studiengang", werte.studiengang)
    if (werte.stadt) adresse.set("stadt", werte.stadt)
    if (werte.region) adresse.set("region", werte.region)
    if (werte.jahrgang) adresse.set("jahrgang", werte.jahrgang)
    const teil = adresse.toString()
    router.replace(teil ? `${pfad}?${teil}` : pfad, { scroll: false })
  }

  function zuruecksetzen() {
    setSuche("")
    router.replace(pfad, { scroll: false })
  }

  const basisOptionen = React.useMemo(() => filterOptionen(mitglieder), [mitglieder])
  const treffer = mitgliederFiltern(mitglieder, aktiv)
  // The map counts with every filter except its own area, so other areas stay visible and clickable.
  const karte = nachStadtZaehlen(mitgliederFiltern(mitglieder, aktiv, true))
  const gewaehlteStadt = filter.stadt ? (erkenneStadt(filter.stadt)?.name ?? filter.stadt) : null
  const gewaehlteRegion = filter.region ? (regionVon(filter.region)?.name ?? null) : null
  const regionPunkt = karte.punkte.find((p) => p.stadt === gewaehlteRegion)
  const regionName = gewaehlteRegion && regionPunkt && regionPunkt.staedte.length > 1 ? `${gewaehlteRegion} und Umgebung` : gewaehlteRegion
  // BUG-12: a value from the address that no visible member has (e.g. via the own profile's city link)
  // still filters, so it gets its own option – otherwise the select shows "Alle" over an empty list.
  const optionen = {
    staedte: gewaehlteStadt && !basisOptionen.staedte.includes(gewaehlteStadt) ? [gewaehlteStadt, ...basisOptionen.staedte] : basisOptionen.staedte,
    jahrgaenge:
      filter.jahrgang && !basisOptionen.jahrgaenge.includes(Number(filter.jahrgang))
        ? [...basisOptionen.jahrgaenge, Number(filter.jahrgang)].sort((a, b) => b - a)
        : basisOptionen.jahrgaenge,
  }
  const gefiltert = Boolean(aktiv.q || filter.studiengang !== "alle" || filter.stadt || filter.region || filter.jahrgang)

  return (
    <div className="grid gap-6 pt-2">
      <h1 className="display text-[clamp(44px,7vw,88px)]">Mitgliederverzeichnis</h1>

      <div role="search" aria-label="Mitglieder filtern" className="grid gap-3 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto] md:items-end">
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="mitglieder-suche" className="sr-only">
            Nach Namen suchen
          </label>
          <Input
            id="mitglieder-suche"
            type="search"
            value={suche}
            placeholder="Nach Namen suchen …"
            className={cn(feldKlassen, "pl-10")}
            onChange={(e) => setSuche(e.target.value)}
            onBlur={() => setze({ q: suche.trim() })}
            onKeyDown={(e) => e.key === "Enter" && setze({ q: suche.trim() })}
          />
        </div>
        <label className="grid gap-1 text-xs font-semibold uppercase tracking-wide">
          Studiengang
          <select value={filter.studiengang} onChange={(e) => setze({ studiengang: e.target.value as VerzeichnisFilter["studiengang"] })} className={auswahl}>
            <option value="alle">Alle</option>
            <option value="MMK">MMK</option>
            <option value="MPG">MPG</option>
          </select>
        </label>
        <label className="grid gap-1 text-xs font-semibold uppercase tracking-wide">
          Wohnort
          <select value={gewaehlteStadt ?? ""} onChange={(e) => setze({ stadt: e.target.value })} className={auswahl}>
            <option value="">Alle</option>
            {optionen.staedte.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-xs font-semibold uppercase tracking-wide">
          Jahrgang
          <select value={filter.jahrgang} onChange={(e) => setze({ jahrgang: e.target.value })} className={auswahl}>
            <option value="">Alle</option>
            {optionen.jahrgaenge.map((j) => (
              <option key={j} value={String(j)}>
                {j}
              </option>
            ))}
          </select>
        </label>
        <Button type="button" variant="link" onClick={zuruecksetzen} disabled={!gefiltert} className="justify-self-start md:mb-3">
          Filter zurücksetzen
        </Button>
      </div>

      {regionName && (
        <p className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-foreground py-1 pl-3 pr-1 text-sm text-background">
            Karte: {regionName}
            <button
              type="button"
              aria-label={`Filter Karte: ${regionName} entfernen`}
              onClick={() => setze({ region: "" })}
              className="grid size-6 place-items-center rounded-full hover:bg-background/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </span>
        </p>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-labelledby="liste-titel" className="grid content-start rounded-lg border border-border bg-background p-3 lg:order-1 lg:max-h-[78vh] lg:overflow-y-auto">
          <h2 id="liste-titel" className="px-2.5 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground" aria-live="polite">
            {treffer.length === 1 ? "1 Mitglied" : `${treffer.length} Mitglieder`}
          </h2>
          {treffer.length === 0 ? (
            // AC-4
            <div className="grid justify-items-start gap-4 rounded-lg bg-muted p-6">
              <p>{mitglieder.length === 0 ? "Noch hat niemand ein vollständiges Profil." : "Niemand passt zu deiner Suche."}</p>
              {gefiltert && (
                <Button type="button" onClick={zuruecksetzen}>
                  Filter zurücksetzen
                </Button>
              )}
            </div>
          ) : (
            <MitgliederListe key={JSON.stringify(aktiv)} mitglieder={treffer} ichId={ichId} />
          )}
        </section>
        {/* EC-4: if the map fails, the list stays usable. */}
        <div className="lg:order-2">
          <BereichFehlergrenze>
            <DeutschlandKarte
              punkte={karte.punkte}
              ohneKarte={karte.ohneKarte}
              ausgewaehlt={gewaehlteRegion}
              onAuswahl={(region) => setze({ region: region ?? "" })}
            />
          </BereichFehlergrenze>
        </div>
      </div>
    </div>
  )
}
