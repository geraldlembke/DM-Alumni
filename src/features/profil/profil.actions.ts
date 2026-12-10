'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { KeinBild, profilbildAufbereiten } from '@/lib/bild'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { createClient } from '@/lib/supabase/server'
import { eigenesProfil, FOTO_BUCKET, fotoAdresse, zuZeile } from './profil.data'
import { istVollstaendig } from './profil.rules'
import { ausschnitt, fotoAktion, fotoDatei, MELDUNGEN_PROFIL, profilEingabe } from './profil.schema'

export type ProfilZustand = {
  status: 'leer' | 'erfolg' | 'fehler'
  meldung?: string
  feldFehler?: Record<string, string>
}

export type FotoEntwurf = {
  status: 'leer' | 'erfolg' | 'fehler'
  meldung?: string
  /** A photo that is uploaded but not yet part of the profile – that happens only on "Speichern" (AC-12). */
  fotoPfad?: string
  fotoAdresse?: string | null
}

const TECHNISCH = 'Da ist gerade etwas schiefgelaufen. Bitte versuch es gleich noch einmal.'

function protokolliere(was: string, ursache: unknown) {
  console.error(`[profil] ${was}:`, ursache instanceof Error ? ursache.message : ursache)
}

function text(formData: FormData, name: string) {
  const wert = formData.get(name)
  return typeof wert === 'string' ? wert : ''
}

async function eingeloggt() {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect('/anmelden?weiter=%2Fprofil%2Fbearbeiten')
  return nutzer
}

/** Only files in the member's own folder with the names this code gives them. */
function istEigenerEntwurf(nutzerId: string, pfad: string) {
  return new RegExp(`^${nutzerId}/[0-9a-f-]{36}\\.webp$`).test(pfad)
}

type SupabaseServer = Awaited<ReturnType<typeof createClient>>

/** EC-9: removes every file in the member's folder except the photo the profile uses now. */
async function ordnerAufraeumen(supabase: SupabaseServer, nutzerId: string, behalten: string | null) {
  // list() returns at most `limit` entries (default 100): page through first, then delete (BUG-8).
  const SEITE = 100
  const pfade: string[] = []
  for (let offset = 0; ; offset += SEITE) {
    const { data } = await supabase.storage.from(FOTO_BUCKET).list(nutzerId, { limit: SEITE, offset })
    pfade.push(...(data ?? []).map((d) => `${nutzerId}/${d.name}`))
    if (!data || data.length < SEITE) break
  }
  const weg = pfade.filter((pfad) => pfad !== behalten)
  if (weg.length) await supabase.storage.from(FOTO_BUCKET).remove(weg)
}

/** AC-3, AC-4, AC-8, AC-12: validates on the server and writes only the member's own row – the photo included. */
export async function profilSpeichern(_vorher: ProfilZustand, formData: FormData): Promise<ProfilZustand> {
  const nutzer = await eingeloggt()
  const eingabe = profilEingabe.safeParse({
    vorname: text(formData, 'vorname'),
    nachname: text(formData, 'nachname'),
    studiengang: text(formData, 'studiengang'),
    anfangsjahr: text(formData, 'anfangsjahr'),
    beruf: text(formData, 'beruf'),
    stadt: text(formData, 'stadt'),
    kurzvorstellung: text(formData, 'kurzvorstellung'),
    interessen: formData.getAll('interessen').filter((w): w is string => typeof w === 'string'),
    linkedin: text(formData, 'linkedin'),
    instagram: text(formData, 'instagram'),
    stadtSichtbar: formData.get('stadtSichtbar') === 'on',
    berufSichtbar: formData.get('berufSichtbar') === 'on',
    linkedinSichtbar: formData.get('linkedinSichtbar') === 'on',
    instagramSichtbar: formData.get('instagramSichtbar') === 'on',
  })
  if (!eingabe.success) {
    const feldFehler: Record<string, string> = {}
    for (const issue of eingabe.error.issues) feldFehler[String(issue.path[0])] ??= issue.message
    return { status: 'fehler', meldung: 'Bitte prüf die markierten Felder.', feldFehler }
  }

  const aktion = fotoAktion.parse(text(formData, 'fotoAktion'))
  const neuerPfad = text(formData, 'fotoPfad')
  if (aktion === 'neu' && !istEigenerEntwurf(nutzer.id, neuerPfad)) {
    return { status: 'fehler', meldung: MELDUNGEN_PROFIL.foto }
  }

  let ersteAnlage = false
  try {
    const supabase = await createClient()
    // AC-25: decided from the stored profile, never from a form field.
    const vorher = await eigenesProfil(nutzer.id)
    ersteAnlage = !vorher || !istVollstaendig(vorher)
    const foto = aktion === 'neu' ? { foto_pfad: neuerPfad } : aktion === 'entfernen' ? { foto_pfad: null } : {}
    // EC-1, EC-4: an update of the one existing row – saving twice never creates a second profile.
    const { error } = await supabase.from('profiles').update({ ...zuZeile(eingabe.data), ...foto }).eq('id', nutzer.id)
    if (error) throw new Error(error.message)
    const aktuell = aktion === 'behalten' ? (vorher?.fotoPfad ?? null) : (foto.foto_pfad ?? null)
    await ordnerAufraeumen(supabase, nutzer.id, aktuell)
  } catch (ursache) {
    protokolliere('speichern', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
  revalidatePath('/', 'layout')
  redirect(ersteAnlage ? '/dashboard?hinweis=profil-angelegt' : '/profil?hinweis=profil-gespeichert')
}

/**
 * AC-11, AC-14, AC-19, EC-6, EC-8: crops, cleans and uploads a photo as a draft. The profile keeps its
 * current photo until the form is saved (AC-12).
 */
export async function fotoEntwurfHochladen(_vorher: FotoEntwurf, formData: FormData): Promise<FotoEntwurf> {
  const nutzer = await eingeloggt()
  const datei = fotoDatei.safeParse(formData.get('foto'))
  const bereich = ausschnitt.safeParse(
    formData.has('x')
      ? { x: text(formData, 'x'), y: text(formData, 'y'), breite: text(formData, 'breite'), hoehe: text(formData, 'hoehe') }
      : undefined
  )
  if (!datei.success || !bereich.success) return { status: 'fehler', meldung: MELDUNGEN_PROFIL.foto }

  let bild: Buffer
  try {
    bild = await profilbildAufbereiten(await datei.data.arrayBuffer(), bereich.data)
  } catch (ursache) {
    if (ursache instanceof KeinBild) return { status: 'fehler', meldung: MELDUNGEN_PROFIL.foto }
    protokolliere('foto aufbereiten', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }

  try {
    const supabase = await createClient()
    // A fresh name each time, so an old signed address shows nothing once the photo is changed.
    const pfad = `${nutzer.id}/${crypto.randomUUID()}.webp`
    const { error } = await supabase.storage.from(FOTO_BUCKET).upload(pfad, bild, { contentType: 'image/webp', upsert: false })
    if (error) throw new Error(error.message)
    return { status: 'erfolg', fotoPfad: pfad, fotoAdresse: await fotoAdresse(pfad) }
  } catch (ursache) {
    protokolliere('foto hochladen', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
}

/** AC-12: "Abbrechen" throws away a draft photo; the profile's own photo is never touched here. */
export async function fotoEntwurfVerwerfen(pfad: string): Promise<void> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer || !istEigenerEntwurf(nutzer.id, pfad)) return
  try {
    if ((await eigenesProfil(nutzer.id))?.fotoPfad === pfad) return
    const supabase = await createClient()
    await supabase.storage.from(FOTO_BUCKET).remove([pfad])
  } catch (ursache) {
    // Left-over drafts are removed on the next save anyway (EC-9).
    protokolliere('entwurf verwerfen', ursache)
  }
}
