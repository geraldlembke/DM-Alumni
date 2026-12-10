// Server-only data for "Beiträge", read through the member's session (row rules: members only).
// Author names and photos come from profile_fuer_mitglieder, never from the profiles table.
import 'server-only'
import type { Mitglied } from '@/features/mitglieder/mitglieder.rules'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { BEITRAGSBILD_BUCKET, fotosSignieren } from '@/lib/supabase/profilfoto'
import { createClient } from '@/lib/supabase/server'
import { alsText, bilderAnpassen, bilderIn, dokumentBereinigen, MAX_TEXT, type Dokument } from './wissen.dokument.rules'
import type { BeitragKurz } from './wissen.rules'
import type { Thema } from './wissen.schema'

export type Beitrag = BeitragKurz & {
  bearbeitetAm: string | null
  autorId: string
  /** The editor document with signed image addresses (src); null for older Markdown-only posts. */
  inhalt: Dokument | null
  /** AC-15: the first image of the post, signed. */
  titelbild: string | null
  /** null when the author's profile is no longer complete – shown as "Ehemaliges Mitglied". */
  autor: Mitglied | null
}

type Zeile = {
  id: string
  autor_id: string
  titel: string
  thema: Thema
  text: string
  inhalt: Dokument | null
  erstellt_am: string
  bearbeitet_am: string | null
}

/**
 * BUG-1: the columns can be written past the app, so a stored document is never trusted – it goes
 * through the positive list again, and search and short text come from what is actually shown.
 */
function geprueft(z: Zeile & { inhalt: unknown }): Zeile {
  // Older Markdown posts: the database counts the length without surrounding blanks, so padding can make
  // the column far longer than the limit – cut to what the app allows (BUG-24).
  if (z.inhalt === null || z.inhalt === undefined) return { ...z, inhalt: null, text: z.text.trim().slice(0, MAX_TEXT) }
  try {
    // Cut to the app's limits as well – saving checks them, writing past the app does not.
    const inhalt = dokumentBereinigen(z.inhalt, z.autor_id, { grenzen: true })
    return { ...z, inhalt, text: alsText(inhalt) }
  } catch (ursache) {
    // One broken post must never take the list down for everybody.
    console.error('[wissen] beitrag nicht lesbar:', z.id, ursache instanceof Error ? ursache.message : ursache)
    return { ...z, inhalt: { type: 'doc', content: [] }, text: '' }
  }
}
type ProfilZeile = Omit<Mitglied, 'fotoAdresse' | 'interessen'> & { interessen: string[] | null; foto_pfad: string | null }

const SPALTEN = 'id, autor_id, titel, thema, text, inhalt, erstellt_am, bearbeitet_am'

/** Signs the images of the posts – all of them for full posts, only the cover image for lists. */
async function mitBildern(zeilen: Zeile[], alleBilder: boolean): Promise<Map<string, string>> {
  const pfade = zeilen.flatMap((z) => (alleBilder ? bilderIn(z.inhalt) : bilderIn(z.inhalt).slice(0, 1)))
  return fotosSignieren(pfade, BEITRAGSBILD_BUCKET)
}

function signiert(dok: Dokument | null, adressen: Map<string, string>): Dokument | null {
  if (!dok) return null
  return bilderAnpassen(dok, (b) => ({ ...b, attrs: { ...b.attrs, src: adressen.get(b.attrs.pfad) } }))
}

async function mitAutoren(roh: Zeile[], alleBilder = false): Promise<Beitrag[]> {
  const zeilen = roh.map(geprueft)
  const adressen = await mitBildern(zeilen, alleBilder)
  const ids = [...new Set(zeilen.map((z) => z.autor_id))]
  const supabase = await createClient()
  const { data } = ids.length
    ? await supabase
        .from('profile_fuer_mitglieder')
        .select('id, vorname, nachname, studiengang, anfangsjahr, stadt, beruf, kurzvorstellung, interessen, linkedin, foto_pfad')
        .in('id', ids)
    : { data: [] }
  const profile = (data ?? []) as ProfilZeile[]
  const fotos = await fotosSignieren(profile.map((p) => p.foto_pfad))
  const autoren = new Map<string, Mitglied>(
    profile.map(({ foto_pfad, interessen, ...rest }) => [
      rest.id,
      { ...rest, interessen: interessen ?? [], fotoAdresse: foto_pfad ? (fotos.get(foto_pfad) ?? null) : null },
    ])
  )
  return zeilen.map((z) => ({
    id: z.id,
    titel: z.titel,
    thema: z.thema,
    text: z.text,
    erstelltAm: z.erstellt_am,
    bearbeitetAm: z.bearbeitet_am,
    autorId: z.autor_id,
    inhalt: alleBilder ? signiert(z.inhalt, adressen) : z.inhalt,
    titelbild: adressen.get(bilderIn(z.inhalt)[0] ?? '') ?? null,
    autor: autoren.get(z.autor_id) ?? null,
  }))
}

/** AC-1: all posts, newest first. */
export async function alleBeitraege(): Promise<Beitrag[]> {
  if (!(await angemeldeterNutzer())) return []
  const supabase = await createClient()
  const { data, error } = await supabase.from('wissensbeitraege').select(SPALTEN).order('erstellt_am', { ascending: false })
  if (error) throw new Error(`Beiträge nicht lesbar: ${error.message}`)
  return mitAutoren((data ?? []) as Zeile[])
}

/** AC-3: one post, or null when it does not exist. */
export async function beitrag(id: string): Promise<Beitrag | null> {
  if (!(await angemeldeterNutzer())) return null
  const supabase = await createClient()
  const { data, error } = await supabase.from('wissensbeitraege').select(SPALTEN).eq('id', id).maybeSingle<Zeile>()
  if (error) throw new Error(`Beitrag nicht lesbar: ${error.message}`)
  return data ? (await mitAutoren([data], true))[0]! : null
}

/** PROJ-5 AC-16: the newest posts for the dashboard. */
export async function neuesteBeitraege(anzahl = 3): Promise<Beitrag[]> {
  if (!(await angemeldeterNutzer())) return []
  const supabase = await createClient()
  const { data, error } = await supabase.from('wissensbeitraege').select(SPALTEN).order('erstellt_am', { ascending: false }).limit(anzahl)
  if (error) throw new Error(`Beiträge nicht lesbar: ${error.message}`)
  return mitAutoren((data ?? []) as Zeile[])
}

/** PROJ-5 AC-17: how many posts there are, for the dashboard tile – counted, no content loaded. */
export async function anzahlBeitraege(): Promise<number> {
  const supabase = await createClient()
  const { count, error } = await supabase.from('wissensbeitraege').select('id', { count: 'exact', head: true })
  if (error) throw new Error(`Beiträge nicht zählbar: ${error.message}`)
  return count ?? 0
}
