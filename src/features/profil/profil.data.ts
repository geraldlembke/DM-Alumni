// Server-only data access for the own profile: read it, map it to and from the database row,
// and sign photo addresses (the bucket is private, AC-13).
import 'server-only'
import { fotoSignieren } from '@/lib/supabase/profilfoto'
import { createClient } from '@/lib/supabase/server'
import type { Profil } from './profil.rules'
import type { ProfilDaten } from './profil.schema'

export { FOTO_BUCKET } from '@/lib/supabase/profilfoto'

const SPALTEN =
  'vorname, nachname, studiengang, anfangsjahr, beruf, stadt, kurzvorstellung, interessen, linkedin, instagram, foto_pfad, stadt_sichtbar, beruf_sichtbar, linkedin_sichtbar, instagram_sichtbar'

type Zeile = {
  vorname: string | null
  nachname: string | null
  studiengang: 'MMK' | 'MPG' | null
  anfangsjahr: number | null
  beruf: string | null
  stadt: string | null
  kurzvorstellung: string | null
  interessen: string[] | null
  linkedin: string | null
  instagram: string | null
  foto_pfad: string | null
  stadt_sichtbar: boolean
  beruf_sichtbar: boolean
  linkedin_sichtbar: boolean
  instagram_sichtbar: boolean
}

export function ausZeile(z: Zeile): Profil {
  return {
    vorname: z.vorname,
    nachname: z.nachname,
    studiengang: z.studiengang,
    anfangsjahr: z.anfangsjahr,
    beruf: z.beruf,
    stadt: z.stadt,
    kurzvorstellung: z.kurzvorstellung,
    interessen: z.interessen ?? [],
    linkedin: z.linkedin,
    instagram: z.instagram,
    fotoPfad: z.foto_pfad,
    stadtSichtbar: z.stadt_sichtbar,
    berufSichtbar: z.beruf_sichtbar,
    linkedinSichtbar: z.linkedin_sichtbar,
    instagramSichtbar: z.instagram_sichtbar,
  }
}

/** The columns a member may write (granted in the migration); the photo has its own actions. */
export function zuZeile(d: ProfilDaten) {
  return {
    vorname: d.vorname,
    nachname: d.nachname,
    studiengang: d.studiengang,
    anfangsjahr: d.anfangsjahr,
    beruf: d.beruf,
    stadt: d.stadt,
    kurzvorstellung: d.kurzvorstellung,
    interessen: d.interessen,
    linkedin: d.linkedin,
    instagram: d.instagram,
    stadt_sichtbar: d.stadtSichtbar,
    beruf_sichtbar: d.berufSichtbar,
    linkedin_sichtbar: d.linkedinSichtbar,
    instagram_sichtbar: d.instagramSichtbar,
  }
}

/** The member's own profile, read through their session (RLS: own row only). */
export async function eigenesProfil(nutzerId: string): Promise<Profil | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('profiles').select(SPALTEN).eq('id', nutzerId).maybeSingle<Zeile>()
  if (error) throw new Error(`Profil nicht lesbar: ${error.message}`)
  return data ? ausZeile(data) : null
}

/** A short-lived signed address for a photo; members only (AC-13). */
export async function fotoAdresse(pfad: string | null): Promise<string | null> {
  return fotoSignieren(pfad)
}
