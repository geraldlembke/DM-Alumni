// Pure profile rules: completeness, what other members see, interests and initials.
// No framework, no IO (see .dependency-cruiser.cjs → pure-rules).

export type Studiengang = "MMK" | "MPG"

export type Profil = {
  vorname: string | null
  nachname: string | null
  studiengang: Studiengang | null
  anfangsjahr: number | null
  beruf: string | null
  stadt: string | null
  kurzvorstellung: string | null
  interessen: string[]
  linkedin: string | null
  instagram: string | null
  fotoPfad: string | null
  stadtSichtbar: boolean
  berufSichtbar: boolean
  linkedinSichtbar: boolean
  instagramSichtbar: boolean
}

export const MAX_INTERESSEN = 10

/** AC-22: the year studies began – at most next year (people who start soon). */
export function hoechstesAnfangsjahr(heute = new Date()) {
  return heute.getFullYear() + 1
}

/** AC-22: the dropdown starts at the first MMK/MPG cohort. */
export const JAHRGANG_MIN = 2009

/** AC-22, EC-11: selectable years, newest first; a saved year before 2009 stays choosable, at the end. */
export function jahrgangOptionen(aktuell: number | null, heute = new Date()): number[] {
  const jahre: number[] = []
  for (let jahr = hoechstesAnfangsjahr(heute); jahr >= JAHRGANG_MIN; jahr--) jahre.push(jahr)
  if (aktuell !== null && aktuell < JAHRGANG_MIN) jahre.push(aktuell)
  return jahre
}

/** Required fields from AC-2; the dashboard's profile hint (PROJ-5 AC-6) uses the same rule. */
export function istVollstaendig(p: Pick<Profil, "vorname" | "nachname" | "studiengang" | "anfangsjahr">): boolean {
  return Boolean(p.vorname && p.nachname && p.studiengang && p.anfangsjahr)
}

export type SichtbaresProfil = Omit<Profil, "stadtSichtbar" | "berufSichtbar" | "linkedinSichtbar" | "instagramSichtbar">

/** AC-7, AC-9: the profile as other members see it – the same rule as the view profile_fuer_mitglieder. */
export function sichtbareFelder(p: Profil): SichtbaresProfil {
  const { stadtSichtbar, berufSichtbar, linkedinSichtbar, instagramSichtbar, ...rest } = p
  return {
    ...rest,
    stadt: stadtSichtbar ? p.stadt : null,
    beruf: berufSichtbar ? p.beruf : null,
    linkedin: linkedinSichtbar ? p.linkedin : null,
    instagram: instagramSichtbar ? p.instagram : null,
  }
}

/** Free tags: trimmed, inner spaces collapsed, no empties, no duplicates ignoring case, at most 10. */
export function interessenBereinigen(liste: string[]): string[] {
  const gesehen = new Set<string>()
  const ergebnis: string[] = []
  for (const roh of liste) {
    const wert = roh.trim().replace(/\s+/g, " ")
    const schluessel = wert.toLocaleLowerCase("de-DE")
    if (!wert || gesehen.has(schluessel)) continue
    gesehen.add(schluessel)
    ergebnis.push(wert)
  }
  return ergebnis.slice(0, MAX_INTERESSEN)
}

/** Avatar fallback (EC-5): "Lea Weber" → "LW"; without a name the first letter of the e-mail. */
export function initialen(vorname: string | null, nachname: string | null, ersatz = ""): string {
  const teile = [vorname, nachname].map((t) => t?.trim().charAt(0) ?? "").join("")
  return (teile || ersatz.trim().charAt(0) || "?").toUpperCase()
}
