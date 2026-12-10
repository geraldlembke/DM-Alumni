// Pure chat rules: names, previews, unread counts, date separators, group filters and buttons.
// No framework, no IO (see .dependency-cruiser.cjs → pure-rules).
import type { GruppenFilter, Kategorie } from "./chats.schema"

export const EHEMALIG = "Ehemaliges Mitglied"

export const KATEGORIE_NAMEN: Record<Kategorie, string> = {
  studium: "Studium",
  karriere: "Karriere",
  regionen: "Regionen",
  interessen: "Interessen",
}

/** AC-12: a deleted account shows as "Ehemaliges Mitglied". */
export function anzeigeName(name: string | null | undefined): string {
  return name?.trim() || EHEMALIG
}

/** AC-1: the last message in the list, on one line and cut after 60 characters. */
export function vorschauText(text: string | null, vonMir: boolean): string {
  if (!text) return "Noch keine Nachrichten"
  const eineZeile = text.replace(/\s+/g, " ").trim()
  const kurz = eineZeile.length > 60 ? `${eineZeile.slice(0, 59).trimEnd()}…` : eineZeile
  return vonMir ? `Du: ${kurz}` : kurz
}

/** AC-10: unread chats, muted ones do not count (AC-11). */
export function anzahlUngelesen(chats: { ungelesen: boolean; stumm: boolean }[]): number {
  return chats.filter((c) => c.ungelesen && !c.stumm).length
}

/** EC-3: one order for everybody – time first, then the id the database gave. */
export function sortiereNachrichten<T extends { erstellt_am: string; id: number }>(liste: T[]): T[] {
  return [...liste].sort((a, b) => a.erstellt_am.localeCompare(b.erstellt_am) || a.id - b.id)
}

/** Date separators in the history: "Heute", "Gestern" or the date. */
export function datumTrenner(zeitpunkt: Date, jetzt: Date): string {
  const tag = (d: Date) => d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" })
  if (tag(zeitpunkt) === tag(jetzt)) return "Heute"
  const gestern = new Date(jetzt.getTime() - 24 * 60 * 60 * 1000)
  if (tag(zeitpunkt) === tag(gestern)) return "Gestern"
  return zeitpunkt.toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" })
}

export function uhrzeit(zeitpunkt: Date): string {
  return zeitpunkt.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })
}

export type MeinStatus = "keiner" | "angefragt" | "dabei" | "verwalter"

export type GruppeKurz = {
  id: string
  name: string
  beschreibung: string | null
  kategorie: Kategorie
  sichtbarkeit: "offen" | "privat"
  mitglieder: number
  meinStatus: MeinStatus
  /** AC-27: signed address of the group image; without one the card shows the category area. */
  bildAdresse: string | null
}

/** AC-18: search term, tab and category combined. */
export function gruppenFiltern(gruppen: GruppeKurz[], filter: GruppenFilter): GruppeKurz[] {
  const begriff = filter.q.toLocaleLowerCase("de-DE")
  return gruppen.filter(
    (g) =>
      (filter.reiter === "alle" || g.meinStatus === "dabei" || g.meinStatus === "verwalter") &&
      (filter.kategorie === "alle" || g.kategorie === filter.kategorie) &&
      (!begriff || `${g.name} ${g.beschreibung ?? ""}`.toLocaleLowerCase("de-DE").includes(begriff))
  )
}

export type GruppenKnopf = "beitreten" | "anfragen" | "angefragt" | "oeffnen"

/** AC-17, AC-19, AC-20: which button a group card shows. */
export function knopfFuerGruppe(g: Pick<GruppeKurz, "sichtbarkeit" | "meinStatus">): GruppenKnopf {
  if (g.meinStatus === "dabei" || g.meinStatus === "verwalter") return "oeffnen"
  if (g.meinStatus === "angefragt") return "angefragt"
  return g.sichtbarkeit === "offen" ? "beitreten" : "anfragen"
}

export function mitgliederText(anzahl: number): string {
  return anzahl === 1 ? "1 Mitglied" : `${anzahl} Mitglieder`
}
