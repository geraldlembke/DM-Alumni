// Profile photos live in a private bucket (PROJ-4 AC-13): every address is signed and short-lived.
// Shared by the header (profile circle) and the profile feature.
import 'server-only'
import { createClient } from './server'

export const FOTO_BUCKET = 'profilfotos'
/** Images in posts (PROJ-9), private like the profile photos. */
export const BEITRAGSBILD_BUCKET = 'beitragsbilder'
/** Group images (PROJ-7 AC-27, AC-28), private like the others; one folder per group. */
export const GRUPPENBILD_BUCKET = 'gruppenbilder'
const GUELTIG_SEKUNDEN = 60 * 60

export async function fotoSignieren(pfad: string | null, bucket: string = FOTO_BUCKET): Promise<string | null> {
  if (!pfad) return null
  const supabase = await createClient()
  const { data } = await supabase.storage.from(bucket).createSignedUrl(pfad, GUELTIG_SEKUNDEN)
  return data?.signedUrl ?? null
}

/** Many photos at once (chat lists, members): one request instead of one per photo. */
export async function fotosSignieren(pfade: (string | null)[], bucket: string = FOTO_BUCKET): Promise<Map<string, string>> {
  const echte = [...new Set(pfade.filter((p): p is string => Boolean(p)))]
  const ergebnis = new Map<string, string>()
  if (!echte.length) return ergebnis
  const supabase = await createClient()
  const { data } = await supabase.storage.from(bucket).createSignedUrls(echte, GUELTIG_SEKUNDEN)
  for (const eintrag of data ?? []) if (eintrag.path && eintrag.signedUrl) ergebnis.set(eintrag.path, eintrag.signedUrl)
  return ergebnis
}

export type KopfzeilenProfil = { initialen: string; fotoAdresse: string | null }

/** What the profile circle needs (AC-11): the photo, otherwise initials from the name or the e-mail. */
export async function kopfzeilenProfil(nutzerId: string, email: string): Promise<KopfzeilenProfil> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('profiles')
    .select('vorname, nachname, foto_pfad')
    .eq('id', nutzerId)
    .maybeSingle<{ vorname: string | null; nachname: string | null; foto_pfad: string | null }>()
  const initialen = [data?.vorname, data?.nachname].map((t) => t?.trim().charAt(0) ?? '').join('') || email.charAt(0) || '?'
  return { initialen: initialen.toUpperCase(), fotoAdresse: await fotoSignieren(data?.foto_pfad ?? null) }
}
