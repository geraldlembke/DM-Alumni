'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { gruppenbildAufbereiten, KeinBild } from '@/lib/bild'
import { mailSenden } from '@/lib/mail'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { GRUPPENBILD_BUCKET } from '@/lib/supabase/profilfoto'
import { createClient } from '@/lib/supabase/server'
import { ausschnitt, fotoDatei, MELDUNGEN_PROFIL } from '@/features/profil/profil.schema'
import { anzeigeName } from './chats.rules'
import { chatMitNachrichten, mitgliederSuchen, type Nachricht, type Person } from './chats.data'
import { gruppeBearbeitenEingabe, gruppeEingabe, MELDUNGEN_CHAT, meldungEingabe, nachrichtEingabe } from './chats.schema'

export type ChatZustand = {
  status: 'leer' | 'erfolg' | 'fehler'
  meldung?: string
  feldFehler?: Record<string, string>
}

const TECHNISCH = 'Da ist gerade etwas schiefgelaufen. Bitte versuch es gleich noch einmal.'
const NICHT_ERLAUBT = 'Das geht hier leider nicht.'
const PROFIL_FEHLT = 'Leg zuerst dein Profil an (Name, Studiengang, Jahrgang) – dann kannst du chatten.'
const GRUPPE_WEG = 'Diese Gruppe gibt es nicht mehr.'

function protokolliere(was: string, ursache: unknown) {
  console.error(`[chats] ${was}:`, ursache instanceof Error ? ursache.message : ursache)
}

/** Turns the keys the database functions raise into words members understand. */
function alsMeldung(fehler: { message?: string; code?: string }): string {
  if (fehler.message?.includes('profil_unvollstaendig')) return PROFIL_FEHLT
  if (fehler.message?.includes('nicht_erlaubt') || fehler.message?.includes('nicht_gefunden')) return NICHT_ERLAUBT
  return TECHNISCH
}

async function eingeloggt() {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect('/anmelden?weiter=%2Fdashboard%2Fchats')
  return nutzer
}

function text(formData: FormData, name: string) {
  const wert = formData.get(name)
  return typeof wert === 'string' ? wert : ''
}

function feldFehler(issues: { path: PropertyKey[]; message: string }[]) {
  const fehler: Record<string, string> = {}
  for (const issue of issues) fehler[String(issue.path[0])] ??= issue.message
  return fehler
}

export type SendeErgebnis = { status: 'gesendet'; nachricht: Nachricht } | { status: 'fehler'; meldung: string; weg?: true }

/** AC-3, AC-9, EC-1, EC-2: the same client id never creates a second message. */
export async function nachrichtSenden(eingabe: { chatId: string; text: string; clientId: string }): Promise<SendeErgebnis> {
  await eingeloggt()
  const geprueft = nachrichtEingabe.safeParse(eingabe)
  if (!geprueft.success) return { status: 'fehler', meldung: geprueft.error.issues[0]?.message ?? MELDUNGEN_CHAT.leer }
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.rpc('nachricht_senden', {
      p_chat: geprueft.data.chatId,
      p_text: geprueft.data.text,
      p_client_id: geprueft.data.clientId,
    })
    if (error) {
      // EC-12: the group was deleted while the chat was open.
      const { data: chat } = await supabase.from('chats').select('id').eq('id', geprueft.data.chatId).maybeSingle()
      return chat ? { status: 'fehler', meldung: alsMeldung(error) } : { status: 'fehler', meldung: GRUPPE_WEG, weg: true }
    }
    const nachricht = (data as Nachricht[] | null)?.[0]
    if (!nachricht) throw new Error('keine Nachricht zurück')
    return { status: 'gesendet', nachricht }
  } catch (ursache) {
    protokolliere('senden', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }
}

/** AC-5, AC-15, EC-4: opens the one direct chat with a member. */
export async function einzelchatOeffnen(profilId: string): Promise<ChatZustand> {
  await eingeloggt()
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('einzelchat_oeffnen', { p_mit: profilId })
  // EC-20: first the chat notice, then straight on to this chat.
  if (error?.message?.includes('chat_hinweis_fehlt')) redirect(`/dashboard/chats?mit=${encodeURIComponent(profilId)}`)
  if (error || typeof data !== 'string') {
    if (error) protokolliere('einzelchat', error.message)
    return { status: 'fehler', meldung: error ? alsMeldung(error) : TECHNISCH }
  }
  redirect(`/dashboard/chats/${data}`)
}

/** AC-16, EC-9 */
export async function gruppeErstellen(_vorher: ChatZustand, formData: FormData): Promise<ChatZustand> {
  await eingeloggt()
  const eingabe = gruppeEingabe.safeParse({
    name: text(formData, 'name'),
    beschreibung: text(formData, 'beschreibung'),
    kategorie: text(formData, 'kategorie'),
    sichtbarkeit: text(formData, 'sichtbarkeit'),
  })
  if (!eingabe.success) return { status: 'fehler', meldung: 'Bitte prüf die markierten Felder.', feldFehler: feldFehler(eingabe.error.issues) }
  // AC-27, EC-14: a wrong file stops before anything is created.
  const mitBild = hatBild(formData)
  if (mitBild && !fotoDatei.safeParse(formData.get('bild')).success) return { status: 'fehler', feldFehler: { bild: MELDUNGEN_PROFIL.foto } }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('gruppe_erstellen', {
    p_name: eingabe.data.name,
    p_beschreibung: eingabe.data.beschreibung,
    p_kategorie: eingabe.data.kategorie,
    p_sichtbarkeit: eingabe.data.sichtbarkeit,
  })
  if (error?.code === '23505') return { status: 'fehler', feldFehler: { name: MELDUNGEN_CHAT.nameVergeben } }
  if (error || typeof data !== 'string') {
    if (error) protokolliere('gruppe erstellen', error.message)
    return { status: 'fehler', meldung: error ? alsMeldung(error) : TECHNISCH }
  }
  revalidatePath('/dashboard', 'layout')
  if (mitBild && (await gruppenbildAblegen(data, formData)).status === 'fehler') {
    redirect(`/dashboard/gruppenchats/${data}?hinweis=bild-fehlgeschlagen`)
  }
  redirect(`/dashboard/gruppenchats/${data}`)
}

function hatBild(formData: FormData) {
  const bild = formData.get('bild')
  return bild instanceof Blob && bild.size > 0
}

async function bildLoeschen(supabase: Awaited<ReturnType<typeof createClient>>, pfad: unknown) {
  if (typeof pfad !== 'string' || !pfad) return
  const { error } = await supabase.storage.from(GRUPPENBILD_BUCKET).remove([pfad])
  // AC-30: a file that could not be deleted is logged; the group no longer points at it.
  if (error) protokolliere('altes gruppenbild löschen', error.message)
}

/**
 * AC-27, AC-28, AC-30, EC-14: prepares and uploads the image into the group's folder (the storage rule
 * lets only admins write there), then points the group at it and deletes the old file.
 */
async function gruppenbildAblegen(chatId: string, formData: FormData): Promise<ChatZustand> {
  const datei = fotoDatei.safeParse(formData.get('bild'))
  const bereich = ausschnitt.safeParse(
    formData.has('x') ? { x: text(formData, 'x'), y: text(formData, 'y'), breite: text(formData, 'breite'), hoehe: text(formData, 'hoehe') } : undefined
  )
  if (!datei.success || !bereich.success) return { status: 'fehler', feldFehler: { bild: MELDUNGEN_PROFIL.foto } }

  let bild: Buffer
  try {
    bild = await gruppenbildAufbereiten(await datei.data.arrayBuffer(), bereich.data)
  } catch (ursache) {
    if (ursache instanceof KeinBild) return { status: 'fehler', feldFehler: { bild: MELDUNGEN_PROFIL.foto } }
    protokolliere('gruppenbild aufbereiten', ursache)
    return { status: 'fehler', meldung: TECHNISCH }
  }

  const supabase = await createClient()
  const pfad = `${chatId}/${crypto.randomUUID()}.webp`
  const hochgeladen = await supabase.storage.from(GRUPPENBILD_BUCKET).upload(pfad, bild, { contentType: 'image/webp', upsert: false })
  if (hochgeladen.error) {
    protokolliere('gruppenbild hochladen', hochgeladen.error.message)
    return { status: 'fehler', meldung: NICHT_ERLAUBT }
  }
  const { data: alt, error } = await supabase.rpc('gruppenbild_setzen', { p_chat: chatId, p_pfad: pfad })
  if (error) {
    await bildLoeschen(supabase, pfad)
    return { status: 'fehler', meldung: alsMeldung(error) }
  }
  await bildLoeschen(supabase, alt)
  return { status: 'erfolg' }
}

const gruppenId = z.uuid()

/** AC-27, EC-14: set or replace the group image (admins). */
export async function gruppenbildSpeichern(chatId: string, _vorher: ChatZustand, formData: FormData): Promise<ChatZustand> {
  await eingeloggt()
  if (!gruppenId.safeParse(chatId).success) return { status: 'fehler', meldung: NICHT_ERLAUBT }
  const ergebnis = await gruppenbildAblegen(chatId, formData)
  if (ergebnis.status === 'fehler') return ergebnis
  revalidatePath('/dashboard', 'layout')
  return { status: 'erfolg', meldung: 'Gruppenbild gespeichert.' }
}

/** AC-27, AC-30: back to the category area; the file is deleted. */
export async function gruppenbildEntfernen(chatId: string): Promise<ChatZustand> {
  await eingeloggt()
  if (!gruppenId.safeParse(chatId).success) return { status: 'fehler', meldung: NICHT_ERLAUBT }
  const supabase = await createClient()
  const { data: alt, error } = await supabase.rpc('gruppenbild_setzen', { p_chat: chatId, p_pfad: null })
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }
  await bildLoeschen(supabase, alt)
  revalidatePath('/dashboard', 'layout')
  return { status: 'erfolg', meldung: 'Gruppenbild entfernt.' }
}

/**
 * AC-26, AC-30, EC-13: admins delete the group with all messages. The image goes first – afterwards the
 * storage rule no longer knows anybody as admin of that folder. A group that is already gone ends quietly.
 */
export async function gruppeLoeschen(chatId: string): Promise<ChatZustand> {
  await eingeloggt()
  if (!gruppenId.safeParse(chatId).success) return { status: 'fehler', meldung: NICHT_ERLAUBT }
  const supabase = await createClient()
  const { data: alt, error: bildFehler } = await supabase.rpc('gruppenbild_setzen', { p_chat: chatId, p_pfad: null })
  if (!bildFehler) await bildLoeschen(supabase, alt)
  const { error } = await supabase.rpc('gruppe_loeschen', { p_chat: chatId })
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }
  revalidatePath('/dashboard', 'layout')
  redirect('/dashboard/gruppenchats?hinweis=gruppe-geloescht')
}

/** AC-19, AC-20, EC-10: open groups let you in, private ones get a request. */
export async function gruppeBeitreten(chatId: string): Promise<ChatZustand> {
  await eingeloggt()
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('gruppe_beitreten', { p_chat: chatId })
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }
  revalidatePath('/dashboard', 'layout')
  if (data === 'dabei') redirect(`/dashboard/gruppenchats/${chatId}`)
  return { status: 'erfolg', meldung: 'Deine Anfrage ist verschickt. Du bist dabei, sobald jemand aus der Gruppe sie annimmt.' }
}

async function verwaltungsAufruf(name: string, argumente: Record<string, unknown>, pfad: string): Promise<ChatZustand> {
  await eingeloggt()
  const supabase = await createClient()
  const { error } = await supabase.rpc(name, argumente)
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }
  revalidatePath(pfad)
  return { status: 'erfolg' }
}

/** AC-20, EC-11 */
export async function anfrageBeantworten(chatId: string, profilId: string, annehmen: boolean) {
  return verwaltungsAufruf('anfrage_beantworten', { p_chat: chatId, p_profil: profilId, p_annehmen: annehmen }, `/dashboard/gruppenchats/${chatId}`)
}

/** AC-22 */
export async function zumVerwalterMachen(chatId: string, profilId: string) {
  return verwaltungsAufruf('zum_verwalter_machen', { p_chat: chatId, p_profil: profilId }, `/dashboard/gruppenchats/${chatId}`)
}

/** AC-22 */
export async function gruppeBearbeiten(chatId: string, _vorher: ChatZustand, formData: FormData): Promise<ChatZustand> {
  const eingabe = gruppeBearbeitenEingabe.safeParse({
    name: text(formData, 'name'),
    beschreibung: text(formData, 'beschreibung'),
    kategorie: text(formData, 'kategorie'),
  })
  if (!eingabe.success) return { status: 'fehler', meldung: 'Bitte prüf die markierten Felder.', feldFehler: feldFehler(eingabe.error.issues) }
  await eingeloggt()
  const supabase = await createClient()
  const { error } = await supabase.rpc('gruppe_bearbeiten', {
    p_chat: chatId,
    p_name: eingabe.data.name,
    p_beschreibung: eingabe.data.beschreibung,
    p_kategorie: eingabe.data.kategorie,
  })
  if (error?.code === '23505') return { status: 'fehler', feldFehler: { name: MELDUNGEN_CHAT.nameVergeben } }
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }
  revalidatePath(`/dashboard/gruppenchats/${chatId}`)
  return { status: 'erfolg', meldung: 'Gespeichert.' }
}

/** AC-36, EC-19: the member has read the chat notice – once per account. */
export async function chatHinweisBestaetigen(): Promise<ChatZustand> {
  await eingeloggt()
  const supabase = await createClient()
  const { error } = await supabase.rpc('chat_hinweis_bestaetigen')
  if (error) {
    protokolliere('chat-hinweis', error.message)
    return { status: 'fehler', meldung: 'Das hat nicht geklappt. Bitte versuch es noch einmal.' }
  }
  revalidatePath('/dashboard', 'layout')
  return { status: 'erfolg' }
}

/** AC-32 to AC-34: a direct chat disappears for the caller only; the database removes it once both did. */
export async function chatLoeschen(chatId: string): Promise<ChatZustand> {
  await eingeloggt()
  if (!gruppenId.safeParse(chatId).success) return { status: 'fehler', meldung: NICHT_ERLAUBT }
  const supabase = await createClient()
  const { error } = await supabase.rpc('chat_loeschen', { p_chat: chatId })
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }
  revalidatePath('/dashboard', 'layout')
  redirect('/dashboard/chats?hinweis=chat-geloescht')
}

/** AC-7: also withdraws an open request. */
export async function gruppeVerlassen(chatId: string): Promise<ChatZustand> {
  await eingeloggt()
  const supabase = await createClient()
  // AC-30: the last one out takes the image along – the group is deleted with them.
  const { count } = await supabase.from('chat_teilnahmen').select('profil_id', { count: 'exact', head: true }).eq('chat_id', chatId).eq('status', 'dabei')
  if (count === 1) {
    const { data: alt, error: bildFehler } = await supabase.rpc('gruppenbild_setzen', { p_chat: chatId, p_pfad: null })
    if (!bildFehler) await bildLoeschen(supabase, alt)
  }
  const { error } = await supabase.rpc('gruppe_verlassen', { p_chat: chatId })
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }
  revalidatePath('/dashboard', 'layout')
  redirect('/dashboard/gruppenchats')
}

/** AC-11 */
export async function stummschalten(chatId: string, stumm: boolean) {
  return verwaltungsAufruf('stummschalten', { p_chat: chatId, p_stumm: stumm }, '/dashboard')
}

/** AC-1, AC-10: opening a chat marks it read. */
export async function alsGelesenMarkieren(chatId: string): Promise<void> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) return
  const supabase = await createClient()
  await supabase.rpc('als_gelesen_markieren', { p_chat: chatId })
}

/** AC-23: stored first; the mail to the moderation follows (until go-live it is only logged). */
export async function personMelden(_vorher: ChatZustand, formData: FormData): Promise<ChatZustand> {
  const nutzer = await eingeloggt()
  const eingabe = meldungEingabe.safeParse({
    chatId: text(formData, 'chatId'),
    gemeldetId: text(formData, 'gemeldetId'),
    grund: text(formData, 'grund'),
  })
  if (!eingabe.success) return { status: 'fehler', feldFehler: feldFehler(eingabe.error.issues) }

  const supabase = await createClient()
  const { error } = await supabase.rpc('person_melden', {
    p_chat: eingabe.data.chatId,
    p_gemeldet: eingabe.data.gemeldetId,
    p_grund: eingabe.data.grund,
  })
  if (error) return { status: 'fehler', meldung: alsMeldung(error) }

  try {
    const { data } = await supabase
      .from('profile_fuer_mitglieder')
      .select('id, vorname, nachname')
      .in('id', [eingabe.data.gemeldetId, nutzer.id])
    const name = (id: string) => {
      const p = (data ?? []).find((z) => z.id === id)
      return `${anzeigeName(p ? `${p.vorname ?? ''} ${p.nachname ?? ''}` : null)} (${id})`
    }
    await mailSenden({
      an: process.env.MODERATION_EMAIL ?? '',
      betreff: 'Neue Meldung im Alumni-Netzwerk',
      text: [
        'Ein Mitglied hat eine Person gemeldet.',
        '',
        `Gemeldet: ${name(eingabe.data.gemeldetId)}`,
        `Gemeldet von: ${name(nutzer.id)}`,
        `Chat: ${eingabe.data.chatId}`,
        `Zeitpunkt: ${new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })}`,
        '',
        'Grund:',
        eingabe.data.grund,
      ].join('\n'),
    })
  } catch (ursache) {
    // The report is stored either way; a failed mail must not make the member report twice.
    protokolliere('meldung mailen', ursache)
  }
  return { status: 'erfolg', meldung: 'Danke, wir schauen uns das an.' }
}

/** AC-15: members by name for the chat search. */
export async function mitgliederFinden(begriff: string): Promise<Person[]> {
  await eingeloggt()
  return mitgliederSuchen(begriff)
}

/** AC-2: the next 50 older messages, scrolled back in the history. */
export async function aeltereLaden(chatId: string, vorId: number): Promise<{ nachrichten: Nachricht[]; weitereAeltere: boolean }> {
  await eingeloggt()
  const chat = await chatMitNachrichten(chatId, vorId)
  return { nachrichten: chat?.nachrichten ?? [], weitereAeltere: chat?.weitereAeltere ?? false }
}
