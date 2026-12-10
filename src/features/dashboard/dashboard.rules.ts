// Pure dashboard rules: greeting, numbers and relative times. No framework, no IO
// (see .dependency-cruiser.cjs → pure-rules).

/** AC-1, EC-2: the first name when there is one. */
export function begruessung(vorname: string | null | undefined): string {
  const name = vorname?.trim()
  return name ? `Willkommen zurück, ${name}!` : "Willkommen zurück!"
}

/** EC-3: large numbers stay short so the tiles keep their layout. */
export function kennzahlText(anzahl: number): string {
  return anzahl > 999 ? "999+" : String(anzahl)
}

/** The three entry tiles of the overview (AC-17). */
export type Bereich = "mitglieder" | "chats" | "beitraege"

const ZAHLWORTE: Record<Bereich, [einzahl: string, mehrzahl: string]> = {
  mitglieder: ["Mitglied im Netzwerk", "Mitglieder im Netzwerk"],
  chats: ["aktiver Chat", "aktive Chats"],
  beitraege: ["Beitrag im Netzwerk", "Beiträge im Netzwerk"],
}

/** AC-17, EC-3: "1 aktiver Chat", "12 Beiträge im Netzwerk", "999+ Mitglieder im Netzwerk". */
export function zahlzeile(bereich: Bereich, anzahl: number): string {
  const [einzahl, mehrzahl] = ZAHLWORTE[bereich]
  return `${kennzahlText(anzahl)} ${anzahl === 1 ? einzahl : mehrzahl}`
}

const MINUTE = 60_000
const STUNDE = 60 * MINUTE
const TAG = 24 * STUNDE

/** "vor 2 Stunden" etc. (chat list). "jetzt" is an input, so the rule needs no clock. */
export function relativeZeit(zeitpunkt: Date, jetzt: Date): string {
  const abstand = jetzt.getTime() - zeitpunkt.getTime()
  if (abstand < MINUTE) return "gerade eben"
  if (abstand < STUNDE) {
    const minuten = Math.floor(abstand / MINUTE)
    return minuten === 1 ? "vor 1 Minute" : `vor ${minuten} Minuten`
  }
  if (abstand < TAG) {
    const stunden = Math.floor(abstand / STUNDE)
    return stunden === 1 ? "vor 1 Stunde" : `vor ${stunden} Stunden`
  }
  const tage = Math.floor(abstand / TAG)
  if (tage === 1) return "gestern"
  if (tage < 7) return `vor ${tage} Tagen`
  return zeitpunkt.toLocaleDateString("de-DE", { day: "numeric", month: "short", timeZone: "Europe/Berlin" })
}
