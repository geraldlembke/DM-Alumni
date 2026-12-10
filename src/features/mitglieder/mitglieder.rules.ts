// Pure rules of the member directory: filtering, counting per city, map positions and circle sizes.
// No framework, no IO (see .dependency-cruiser.cjs → pure-rules).
import { erkenneStadt, KLEINE_ORTE, regionVon } from "@/lib/staedte.rules"
import { GRENZEN, KARTE } from "./deutschland-umriss.rules"
import type { VerzeichnisFilter } from "./mitglieder.schema"

export type Mitglied = {
  id: string
  vorname: string
  nachname: string
  studiengang: "MMK" | "MPG"
  anfangsjahr: number
  /** Only when the member released it – the view leaves it empty otherwise (AC-8). */
  stadt: string | null
  beruf: string | null
  kurzvorstellung: string | null
  interessen: string[]
  linkedin: string | null
  instagram: string | null
  fotoAdresse: string | null
}

export const SEITE = 20

/** Same formula as scripts/deutschland-umriss.mjs, so cities sit where the outline is. */
export function projiziere(lat: number, lon: number): { x: number; y: number } {
  const breite = Math.cos((51 * Math.PI) / 180)
  return {
    x: KARTE.rand + (lon - GRENZEN.westen) * breite * KARTE.skala,
    y: KARTE.rand + (GRENZEN.norden - lat) * KARTE.skala,
  }
}

function name(m: Mitglied) {
  return `${m.vorname} ${m.nachname}`.toLocaleLowerCase("de-DE")
}

/** AC-2, AC-3, AC-13: search, study programme, year, city and map area combined. `ohneRegion` for the map count. */
export function mitgliederFiltern(alle: Mitglied[], filter: VerzeichnisFilter, ohneRegion = false): Mitglied[] {
  const begriff = filter.q.toLocaleLowerCase("de-DE")
  const stadt = filter.stadt ? (erkenneStadt(filter.stadt)?.name ?? filter.stadt) : null
  const region = ohneRegion || !filter.region ? null : (regionVon(filter.region)?.name ?? filter.region)
  return alle.filter(
    (m) =>
      (!begriff || name(m).includes(begriff)) &&
      (filter.studiengang === "alle" || m.studiengang === filter.studiengang) &&
      (!filter.jahrgang || String(m.anfangsjahr) === filter.jahrgang) &&
      (!stadt || (erkenneStadt(m.stadt)?.name ?? m.stadt) === stadt) &&
      (!region || regionVon(m.stadt)?.name === region)
  )
}

/** One circle: a metropolitan area, named after its centre, with the cities that are in it. */
export type StadtPunkt = { stadt: string; staedte: string[]; anzahl: number; x: number; y: number }

/** AC-5, AC-12, EC-2: one point per metropolitan area (cities within 25 km); unknown or hidden cities do not count. */
export type OhneKarte = { ohneOrt: number; unbekannt: number }

export function nachStadtZaehlen(mitglieder: Mitglied[]): { punkte: StadtPunkt[]; ohneKarte: OhneKarte } {
  const zaehler = new Map<string, StadtPunkt>()
  const ohneKarte: OhneKarte = { ohneOrt: 0, unbekannt: 0 }
  for (const m of mitglieder) {
    const zentrum = regionVon(m.stadt)
    const stadt = erkenneStadt(m.stadt)
    if (!zentrum || !stadt) {
      // AC-15: no visible place and a place the list does not know are told apart.
      if (m.stadt?.trim()) ohneKarte.unbekannt++
      else ohneKarte.ohneOrt++
      continue
    }
    const punkt = zaehler.get(zentrum.name) ?? { stadt: zentrum.name, staedte: [], anzahl: 0, ...projiziere(zentrum.lat, zentrum.lon) }
    punkt.anzahl++
    if (!punkt.staedte.includes(stadt.name)) punkt.staedte.push(stadt.name)
    zaehler.set(zentrum.name, punkt)
  }
  for (const punkt of zaehler.values()) punkt.staedte.sort((a, b) => (a === punkt.stadt ? -1 : b === punkt.stadt ? 1 : a.localeCompare(b, "de")))
  // Big circles first, so small ones are drawn on top and stay clickable (EC-2).
  return { punkte: [...zaehler.values()].sort((a, b) => b.anzahl - a.anzahl || a.stadt.localeCompare(b.stadt)), ohneKarte }
}

/** AC-15: "Nicht auf der Karte: 1 mit kleinerem Ort, 2 ohne Wohnort." – or null when everyone is on it. */
export function ohneKarteText({ ohneOrt, unbekannt }: OhneKarte): string | null {
  const gruende = [
    unbekannt > 0 && `${unbekannt} mit ${unbekannt === 1 ? "kleinerem Ort" : "kleineren Orten"}`,
    ohneOrt > 0 && `${ohneOrt} ohne Wohnort`,
  ].filter(Boolean)
  return gruende.length ? `Nicht auf der Karte: ${gruende.join(", ")}.` : null
}

/** EC-1: an empty map gets one message with the reason instead of two sentences. */
export function leereKarteText({ ohneOrt, unbekannt }: OhneKarte): string {
  if (unbekannt > 0 && ohneOrt === 0) return KLEINE_ORTE
  if (ohneOrt > 0 && unbekannt === 0) return "Niemand aus deiner Auswahl zeigt seinen Wohnort."
  return "Niemand aus deiner Auswahl ist auf der Karte."
}

/** EC-2: the area grows with the count, the diameter between 18 and 44 px. */
export function kreisGroesse(anzahl: number, groesste: number): number {
  if (groesste <= 1) return 18
  return Math.round(18 + 26 * Math.sqrt((anzahl - 1) / (groesste - 1)))
}

/** The choices of the filter dropdowns, from the members that exist. */
export function filterOptionen(alle: Mitglied[]): { staedte: string[]; jahrgaenge: number[] } {
  const staedte = new Set<string>()
  const jahrgaenge = new Set<number>()
  for (const m of alle) {
    const stadt = erkenneStadt(m.stadt)?.name ?? m.stadt?.trim()
    if (stadt) staedte.add(stadt)
    jahrgaenge.add(m.anfangsjahr)
  }
  return {
    staedte: [...staedte].sort((a, b) => a.localeCompare(b, "de")),
    jahrgaenge: [...jahrgaenge].sort((a, b) => b - a),
  }
}
