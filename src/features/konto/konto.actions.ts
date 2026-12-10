'use server'

// Every account flow as a Server Action: the form POSTs here (also without JavaScript), so neither
// e-mail nor password ever lands in a URL (AC-12). Order in each action: validate → throttle →
// Supabase Auth → one of the agreed messages (no hints whether an account exists, AC-10).
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { istGesperrt, zaehle } from '@/lib/rate-limit'
import { createClient } from '@/lib/supabase/server'
import { aktuellerNutzer, kontoLoeschen } from './konto.data'
import {
  anmeldeFehler,
  linkFehler,
  MELDUNGEN,
  sichererRueckkehrPfad,
  PROFIL_ANLEGEN,
  STANDARD_ZIEL,
  THROTTLE,
} from './konto.rules'
import {
  anmeldungAnfrage,
  bestaetigenAnfrage,
  emailAnfrage,
  neuesPasswortAnfrage,
  registrierungAnfrage,
} from './konto.schema'

export type FormularZustand = {
  status: 'leer' | 'erfolg' | 'fehler'
  meldung?: string
  /** Set after a correct password on an unconfirmed address, so the form can offer "send again". */
  nichtBestaetigt?: boolean
  feldFehler?: Record<string, string>
  /** The entered e-mail, so it survives an error (the password field is cleared on purpose). */
  email?: string
}

const BOT_FELD = 'cf-turnstile-response'

function text(formData: FormData, name: string) {
  const wert = formData.get(name)
  return typeof wert === 'string' ? wert : ''
}

function feldFehler(issues: { path: PropertyKey[]; message: string }[]) {
  const fehler: Record<string, string> = {}
  for (const issue of issues) {
    const feld = String(issue.path[0] ?? 'formular')
    fehler[feld] ??= issue.message
  }
  return fehler
}

/** Logs why a flow failed for the server log – the message only, never input values or keys. */
function protokolliere(ablauf: string, ursache: unknown) {
  console.error(`[konto] ${ablauf} fehlgeschlagen:`, ursache instanceof Error ? ursache.message : String(ursache))
}

function fehler(meldung: string, email?: string, extra: Partial<FormularZustand> = {}): FormularZustand {
  return { status: 'fehler', meldung, email, ...extra }
}

/**
 * The client may send its own X-Forwarded-For; a proxy only appends to it. So the first entry is
 * whatever the client wrote, and only the last one – appended by the hosting proxy in front of this
 * Node server (Hostinger) – is an address the client cannot choose (BUG-3). x-real-ip is the
 * fallback for proxies that set only that header.
 */
async function clientIp() {
  const kopf = await headers()
  const letzter = kopf.get('x-forwarded-for')?.split(',').map((eintrag) => eintrag.trim()).filter(Boolean).at(-1)
  return letzter || kopf.get('x-real-ip')?.trim() || 'unbekannt'
}

/**
 * Counts the request per IP and, where given, per e-mail. Returns the message for the limit that
 * was exceeded, or null. The two limits have different windows, so they get different messages.
 */
async function grenzeUeberschritten(email?: string): Promise<string | null> {
  const ip = await zaehle(THROTTLE.ip, await clientIp())
  if (!ip.erlaubt) return MELDUNGEN.zuVieleIp
  if (email) {
    const links = await zaehle(THROTTLE.links, email)
    if (!links.erlaubt) return MELDUNGEN.zuViele
  }
  return null
}

export async function registrieren(_vorher: FormularZustand, formData: FormData): Promise<FormularZustand> {
  const eingabe = registrierungAnfrage.safeParse({
    email: text(formData, 'email'),
    passwort: text(formData, 'passwort'),
    nutzungsbedingungen: formData.get('nutzungsbedingungen') === 'on',
    botToken: text(formData, BOT_FELD),
  })
  if (!eingabe.success) {
    const felder = feldFehler(eingabe.error.issues)
    return fehler(felder.botToken ?? 'Bitte prüf deine Eingaben.', text(formData, 'email'), { feldFehler: felder })
  }
  const { email, passwort, botToken } = eingabe.data

  try {
    const grenze = await grenzeUeberschritten(email)
    if (grenze) return fehler(grenze, email)

    const supabase = await createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password: passwort,
      // The profile trigger refuses sign-ups without this flag (AC-15); the time is set by the database.
      options: { captchaToken: botToken, data: { terms_accepted: true } },
    })
    // The member sees the same confirmation for most refusals (AC-10); the log keeps the code for us.
    if (error) console.warn('[konto] registrieren: Supabase lehnt ab:', error.code ?? error.status)
    const problem = error ? linkFehler(error.code, error.status) : null
    if (problem === 'technisch') protokolliere('supabase', error)
    if (problem === 'emailUngueltig') {
      return fehler(MELDUNGEN.emailUngueltig, email, { feldFehler: { email: MELDUNGEN.emailUngueltig } })
    }
    if (problem) return fehler(MELDUNGEN[problem], email)
  } catch (ursache) {
    protokolliere('registrieren', ursache)
    return fehler(MELDUNGEN.technisch, email)
  }
  // Same answer for new and already registered addresses (AC-10, EC-7).
  return { status: 'erfolg', meldung: MELDUNGEN.registriert, email }
}

type SupabaseServer = Awaited<ReturnType<typeof createClient>>

/** PROJ-4 AC-1: true when the member has not filled in a name yet. On doubt false – never block the login. */
async function profilIstLeer(supabase: SupabaseServer, nutzerId: string | undefined) {
  if (!nutzerId) return false
  try {
    const { data } = await supabase.from('profiles').select('vorname').eq('id', nutzerId).maybeSingle<{ vorname: string | null }>()
    return Boolean(data) && !data?.vorname
  } catch {
    return false
  }
}

export async function anmelden(_vorher: FormularZustand, formData: FormData): Promise<FormularZustand> {
  const eingabe = anmeldungAnfrage.safeParse({
    email: text(formData, 'email'),
    passwort: text(formData, 'passwort'),
    botToken: text(formData, BOT_FELD),
    weiter: text(formData, 'weiter') || undefined,
  })
  if (!eingabe.success) {
    const felder = feldFehler(eingabe.error.issues)
    return fehler(felder.botToken ?? 'Bitte prüf deine Eingaben.', text(formData, 'email'), { feldFehler: felder })
  }
  const { email, passwort, botToken, weiter } = eingabe.data

  let ziel = sichererRueckkehrPfad(weiter)
  try {
    const grenze = await grenzeUeberschritten()
    if (grenze) return fehler(grenze, email)
    if (await istGesperrt(THROTTLE.fehlversuche, email)) return fehler(MELDUNGEN.zuViele, email)

    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: passwort,
      options: { captchaToken: botToken },
    })
    if (error) {
      console.warn('[konto] anmelden: Supabase lehnt ab:', error.code ?? error.status)
      const art = anmeldeFehler(error.code, error.status)
      if (art === 'technisch') protokolliere('supabase', error)
      // Only wrong credentials count towards the lock (AC-8); a correct login is never blocked by old typos.
      if (art === 'falscheDaten') await zaehle(THROTTLE.fehlversuche, email)
      return fehler(MELDUNGEN[art], email, art === 'nichtBestaetigt' ? { nichtBestaetigt: true } : {})
    }
    if (!weiter && (await profilIstLeer(supabase, data?.user?.id))) ziel = PROFIL_ANLEGEN
  } catch (ursache) {
    protokolliere('anmelden', ursache)
    return fehler(MELDUNGEN.technisch, email)
  }
  redirect(ziel)
}

/** Shared by "send confirmation again" and "forgot password": always the same answer (AC-10). */
async function linkAnfordern(
  formData: FormData,
  senden: (email: string, botToken: string) => Promise<{ error: { code?: string; status?: number } | null }>
): Promise<FormularZustand> {
  const eingabe = emailAnfrage.safeParse({ email: text(formData, 'email'), botToken: text(formData, BOT_FELD) })
  if (!eingabe.success) {
    const felder = feldFehler(eingabe.error.issues)
    return fehler(felder.botToken ?? 'Bitte prüf deine Eingabe.', text(formData, 'email'), { feldFehler: felder })
  }
  const { email, botToken } = eingabe.data
  try {
    const grenze = await grenzeUeberschritten(email)
    if (grenze) return fehler(grenze, email)
    const { error } = await senden(email, botToken)
    // The member sees the same confirmation for most refusals (AC-10); the log keeps the code for us.
    if (error) console.warn('[konto] link anfordern: Supabase lehnt ab:', error.code ?? error.status)
    const problem = error ? linkFehler(error.code, error.status) : null
    if (problem === 'technisch') protokolliere('supabase', error)
    if (problem) return fehler(MELDUNGEN[problem], email)
  } catch (ursache) {
    protokolliere('link anfordern', ursache)
    return fehler(MELDUNGEN.technisch, email)
  }
  return { status: 'erfolg', meldung: MELDUNGEN.linkGesendet, email }
}

export async function bestaetigungErneutSenden(_vorher: FormularZustand, formData: FormData): Promise<FormularZustand> {
  return linkAnfordern(formData, async (email, captchaToken) => {
    const supabase = await createClient()
    return supabase.auth.resend({ type: 'signup', email, options: { captchaToken } })
  })
}

export async function passwortVergessen(_vorher: FormularZustand, formData: FormData): Promise<FormularZustand> {
  return linkAnfordern(formData, async (email, captchaToken) => {
    const supabase = await createClient()
    return supabase.auth.resetPasswordForEmail(email, { captchaToken })
  })
}

/** Confirms the address only on this POST, so mail scanners opening the link cannot use it up. */
export async function adresseBestaetigen(_vorher: FormularZustand, formData: FormData): Promise<FormularZustand> {
  const eingabe = bestaetigenAnfrage.safeParse({
    tokenHash: text(formData, 'tokenHash'),
    weiter: text(formData, 'weiter') || undefined,
  })
  if (!eingabe.success) return fehler(MELDUNGEN.linkUngueltig)

  let ziel = sichererRueckkehrPfad(eingabe.data.weiter)
  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.verifyOtp({ type: 'email', token_hash: eingabe.data.tokenHash })
    if (error) return fehler(error.status && error.status >= 500 ? MELDUNGEN.technisch : MELDUNGEN.linkUngueltig)
    if (ziel === STANDARD_ZIEL) {
      ziel = `${(await profilIstLeer(supabase, data?.user?.id)) ? PROFIL_ANLEGEN : STANDARD_ZIEL}?hinweis=willkommen`
    }
  } catch (ursache) {
    protokolliere('adresse bestaetigen', ursache)
    return fehler(MELDUNGEN.technisch)
  }
  redirect(ziel)
}

export async function neuesPasswortSetzen(_vorher: FormularZustand, formData: FormData): Promise<FormularZustand> {
  const eingabe = neuesPasswortAnfrage.safeParse({
    passwort: text(formData, 'passwort'),
    tokenHash: text(formData, 'tokenHash'),
  })
  if (!eingabe.success) {
    const felder = feldFehler(eingabe.error.issues)
    return fehler(felder.passwort ?? MELDUNGEN.linkUngueltig, undefined, { feldFehler: felder })
  }

  try {
    const supabase = await createClient()
    const { error: linkProblem } = await supabase.auth.verifyOtp({ type: 'recovery', token_hash: eingabe.data.tokenHash })
    if (linkProblem) return fehler(MELDUNGEN.linkUngueltig)

    const { error } = await supabase.auth.updateUser({ password: eingabe.data.passwort })
    if (error) {
      if (error.code === 'same_password') return fehler('Bitte wähl ein anderes Passwort als bisher.')
      if (error.code === 'weak_password') return fehler(MELDUNGEN.schwachesPasswort)
      return fehler(MELDUNGEN.technisch)
    }
    // Whoever resets a password usually wants to end someone else's access.
    await supabase.auth.signOut({ scope: 'others' })
  } catch (ursache) {
    protokolliere('neues passwort', ursache)
    return fehler(MELDUNGEN.technisch)
  }
  redirect(`${STANDARD_ZIEL}?hinweis=passwort`)
}

export async function kontoLoeschenAktion(): Promise<FormularZustand> {
  const nutzer = await aktuellerNutzer()
  if (!nutzer) redirect('/anmelden')
  try {
    await kontoLoeschen(nutzer.id)
  } catch (ursache) {
    protokolliere('konto loeschen', ursache)
    return fehler(MELDUNGEN.technisch)
  }
  // The account is gone; clearing the local session cookies may fail without consequence.
  try {
    const supabase = await createClient()
    await supabase.auth.signOut({ scope: 'local' })
  } catch {}
  redirect('/?hinweis=geloescht')
}
