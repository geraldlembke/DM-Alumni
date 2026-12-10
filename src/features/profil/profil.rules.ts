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
  fotoPfad: string | null
  stadtSichtbar: boolean
  berufSichtbar: boolean
  linkedinSichtbar: boolean
}

export const MAX_INTERESSEN = 10

/** Required fields from AC-2; the dashboard's profile hint (PROJ-5 AC-6) uses the same rule. */
export function istVollstaendig(p: Pick<Profil, "vorname" | "nachname" | "studiengang" | "anfangsjahr">): boolean {
  return Boolean(p.vorname && p.nachname && p.studiengang && p.anfangsjahr)
}

export type SichtbaresProfil = Omit<Profil, "stadtSichtbar" | "berufSichtbar" | "linkedinSichtbar">

/** AC-7, AC-9: the profile as other members see it – the same rule as the view profile_fuer_mitglieder. */
export function sichtbareFelder(p: Profil): SichtbaresProfil {
  const { stadtSichtbar, berufSichtbar, linkedinSichtbar, ...rest } = p
  return {
    ...rest,
    stadt: stadtSichtbar ? p.stadt : null,
    beruf: berufSichtbar ? p.beruf : null,
    linkedin: linkedinSichtbar ? p.linkedin : null,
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
