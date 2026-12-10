'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { beitragsbildAufbereiten, KeinBild } from '@/lib/bild'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { BEITRAGSBILD_BUCKET, fotoSignieren } from '@/lib/supabase/profilfoto'
import { createClient } from '@/lib/supabase/server'
import { alsText, bilderIn, dokumentBereinigen, MAX_BILDER, type Dokument } from './wissen.dokument.rules'
import { beitragEingabe } from './wissen.schema'
import { ausschnitt, fotoDatei, MELDUNGEN_PROFIL } from '@/features/profil/profil.schema'

export type WissenZustand = {
  status: 'leer' | 'erfolg' | 'fehler'
  meldung?: string
  feldFehler?: Record<string, string>
}

const TECHNISCH = 'Da ist gerade etwas schiefgelaufen. Bitte versuch es gleich noch einmal. Dein Text bleibt hier stehen.'
const PROFIL_FEHLT = 'Leg zuerst dein Profil an (Name, Studiengang, Jahrgang) – dann kannst du Beiträge schreiben.'

function protokolliere(was: string, ursache: unknown) {
  console.error(`[wissen] ${was}:`, ursache instanceof Error ? ursache.message : ursache)
}

function text(formData: FormData, name: string) {
  const wert = formData.get(name)
  return typeof wert === 'string' ? wert : ''
}

type SupabaseServer = Awaited<ReturnType<typeof createClient>>

/** Every file in the member's image folder; list() returns at most `limit` entries (default 100, BUG-8). */
async function alleBilder(supabase: SupabaseServer, nutzerId: string) {
  const SEITE = 100
  const pfade: string[] = []
  for (let offset = 0; ; offset += SEITE) {
    const { data } = await supabase.storage.from(BEITRAGSBILD_BUCKET).list(nutzerId, { limit: SEITE, offset })
    pfade.push(...(data ?? []).map((d) => `${nutzerId}/${d.name}`))
    if (!data || data.length < SEITE) return pfade
  }
}

/**
 * EC-7: removes the member's post images that no saved post uses any more – images taken out of a
 * text, drafts of a cancelled post, images of a deleted post.
 */
async function bilderAufraeumen(supabase: SupabaseServer, nutzerId: string) {
  const [dateien, { data: beitraege, error }] = await Promise.all([
    alleBilder(supabase, nutzerId),
    supabase.from('wissensbeitraege').select('inhalt').eq('autor_id', nutzerId),
  ])
  // BUG-29: without a sure list of the images still in use nothing is deleted. Tidying up is a
  // side job – the post itself is saved, so this is only logged and tried again next time.
  if (error || !beitraege) {
    protokolliere('aufraeumen', error ?? 'keine Beiträge gelesen')
    return
  }
  // Read like any stored document: checked, never trusted (BUG-1).
  const genutzt = new Set(beitraege.flatMap((b) => bilderIn(dokumentBereinigen(b.inhalt, nutzerId))))
  const weg = dateien.filter((pfad) => !genutzt.has(pfad))
  if (weg.length) await supabase.storage.from(BEITRAGSBILD_BUCKET).remove(weg)
}

/** The editor document from the form, checked against the positive list (AC-12, EC-2). */
function dokumentAus(formData: FormData, nutzerId: string): Dokument {
  try {
    return dokumentBereinigen(JSON.parse(text(formData, 'inhalt') || '{}'), nutzerId)
  } catch {
    return { type: 'doc', content: [] }
  }
}

/**
 * AC-4 to AC-7, AC-11, EC-1, EC-5. Without an id it publishes, with an id it edits – the row rules let
 * only the author change a post and only members with a complete profile write one.
 */
export async function beitragSpeichern(id: string | null, _vorher: WissenZustand, formData: FormData): Promise<WissenZustand> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect('/anmelden?weiter=%2Fdashboard%2Fbeitraege')
  // The plain text comes from the checked document, so search and the length limit see what is shown.
  const dokument = formData.has('inhalt') ? dokumentAus(formData, nutzer.id) : null
  const eingabe = beitragEingabe.safeParse({
    titel: text(formData, 'titel'),
    thema: text(formData, 'thema'),
    text: dokument ? alsText(dokument) : text(formData, 'text'),
    clientId: text(formData, 'clientId'),
  })
  const feldFehler: Record<string, string> = {}
  if (!eingabe.success) for (const issue of eingabe.error.issues) feldFehler[String(issue.path[0])] ??= issue.message
  if (dokument && bilderIn(dokument).length > MAX_BILDER) feldFehler.text ??= `Höchstens ${MAX_BILDER} Bilder pro Beitrag.`
  if (!eingabe.success || Object.keys(feldFehler).length) {
    return { status: 'fehler', meldung: 'Bitte prüf die markierten Felder.', feldFehler }
  }
  const { titel, thema, text: inhalt, clientId } = eingabe.data
  const mitDokument = dokument ? { inhalt: dokument } : {}

  let ziel: string
  try {
    const supabase = await createClient()
    if (id) {
      const { data, error } = await supabase
        .from('wissensbeitraege')
        // bearbeitet_am is set by the database (BUG-1), so nobody can backdate an edit.
        .update({ titel, thema, text: inhalt, ...mitDokument })
        .eq('id', id)
        .eq('autor_id', nutzer.id)
        .select('id')
      if (error) throw new Error(error.message)
      // The row rule hides other people's posts from an update: nothing changed means "not yours" (AC-7).
      if (!data?.length) return { status: 'fehler', meldung: 'Diesen Beitrag kannst nur du ändern, wenn du ihn geschrieben hast.' }
      ziel = `/dashboard/beitraege/${id}?hinweis=beitrag-gespeichert`
    } else {
      const { data, error } = await supabase
        .from('wissensbeitraege')
        .upsert({ autor_id: nutzer.id, titel, thema, text: inhalt, ...mitDokument, client_id: clientId }, { onConflict: 'autor_id,client_id', ignoreDuplicates: true })
        .select('id')
      if (error?.code === '42501') return { status: 'fehler', meldung: PROFIL_FEHLT }
      if (error) throw new Error(error.message)
      let neueId = data?.[0]?.id as string | undefined
      if (!neueId) {
        // EC-1: the second click of a double submit finds the post the first one created.
        const { data: vorhanden } = await supabase.from('wissensbeitraege').select('id').eq('autor_id', nutzer.id).eq('client_id', clientId).maybeSingle()
        neueId = vorhanden?.id
      }
      if (!neueId) throw new Error('kein Beitrag zurück')
      ziel = `/dashboard/beitraege/${neueId}?hinweis=beitrag-veroeffentlicht`
    }
    await bilderAufraeumen(supabase, nutzer.id)
  } catch (ursache) {
    protokolliere('speichern', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
  revalidatePath('/dashboard/beitraege')
  revalidatePath('/dashboard')
  redirect(ziel)
}

/** AC-6, AC-7: only the author deletes; the row rule refuses everybody else. */
export async function beitragLoeschen(id: string): Promise<WissenZustand> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect('/anmelden?weiter=%2Fdashboard%2Fbeitraege')
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.from('wissensbeitraege').delete().eq('id', id).eq('autor_id', nutzer.id).select('id')
    if (error) throw new Error(error.message)
    if (!data?.length) return { status: 'fehler', meldung: 'Diesen Beitrag kannst nur du löschen, wenn du ihn geschrieben hast.' }
    await bilderAufraeumen(supabase, nutzer.id)
  } catch (ursache) {
    protokolliere('löschen', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
  revalidatePath('/dashboard/beitraege')
  revalidatePath('/dashboard')
  redirect('/dashboard/beitraege?hinweis=beitrag-geloescht')
}

export type BildHochgeladen = { status: 'erfolg'; pfad: string; adresse: string } | { status: 'fehler'; meldung: string }

/**
 * AC-14, AC-16, AC-18, EC-6: prepares and stores one image in the member's folder – only the chosen part,
 * if there is one; the post uses it once saved.
 */
export async function beitragsbildHochladen(formData: FormData): Promise<BildHochgeladen> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect('/anmelden?weiter=%2Fdashboard%2Fbeitraege')
  const datei = fotoDatei.safeParse(formData.get('bild'))
  const bereich = ausschnitt.safeParse(
    formData.has('x') ? { x: text(formData, 'x'), y: text(formData, 'y'), breite: text(formData, 'breite'), hoehe: text(formData, 'hoehe') } : undefined
  )
  if (!datei.success || !bereich.success) return { status: 'fehler', meldung: MELDUNGEN_PROFIL.foto }
  let bild: Buffer
  try {
    bild = await beitragsbildAufbereiten(await datei.data.arrayBuffer(), bereich.data)
  } catch (ursache) {
    if (ursache instanceof KeinBild) return { status: 'fehler', meldung: MELDUNGEN_PROFIL.foto }
    protokolliere('bild aufbereiten', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
  try {
    const supabase = await createClient()
    const pfad = `${nutzer.id}/${crypto.randomUUID()}.webp`
    const { error } = await supabase.storage.from(BEITRAGSBILD_BUCKET).upload(pfad, bild, { contentType: 'image/webp', upsert: false })
    if (error) throw new Error(error.message)
    const adresse = await fotoSignieren(pfad, BEITRAGSBILD_BUCKET)
    if (!adresse) throw new Error('keine Adresse')
    return { status: 'erfolg', pfad, adresse }
  } catch (ursache) {
    protokolliere('bild hochladen', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
}

/** EC-7: "Abbrechen" drops images uploaded for a post that is not saved. */
export async function beitragsbilderVerwerfen(): Promise<void> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) return
  try {
    await bilderAufraeumen(await createClient(), nutzer.id)
  } catch (ursache) {
    protokolliere('bilder verwerfen', ursache)
  }
}
