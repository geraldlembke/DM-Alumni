// Sends plain-text mails through the Brevo API (EU). Server only: the key never reaches the browser.
// Without BREVO_API_KEY (until go-live) nothing is sent and the mail is only logged (PROJ-7 AC-23).
import 'server-only'

const BREVO_ADRESSE = 'https://api.brevo.com/v3/smtp/email'
const ABSENDER_NAME = 'Prof. Dr. Gerald Lembke'

export type Mail = { an: string; betreff: string; text: string }

export type Versand = 'gesendet' | 'nur_protokolliert'

export async function mailSenden(mail: Mail): Promise<Versand> {
  const schluessel = process.env.BREVO_API_KEY
  const absender = process.env.MAIL_ABSENDER
  if (!schluessel || !absender || schluessel.startsWith('your_')) {
    // The content may hold personal data, so only the fact and the subject go to the log.
    console.warn(`[mail] Kein Mail-Dienst eingerichtet – nicht gesendet: „${mail.betreff}"`)
    return 'nur_protokolliert'
  }
  const antwort = await fetch(BREVO_ADRESSE, {
    method: 'POST',
    headers: { 'api-key': schluessel, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { email: absender, name: ABSENDER_NAME },
      to: [{ email: mail.an }],
      subject: mail.betreff,
      textContent: mail.text,
    }),
  })
  if (!antwort.ok) throw new Error(`Brevo lehnt ab: ${antwort.status}`)
  return 'gesendet'
}

export type Meldung = { gemeldet: string; gemeldetVon: string; chat: string; zeitpunkt: string; grund: string }

/** PROJ-7 AC-23: the branded Brevo template (not inline text), to every address in MODERATION_EMAIL. */
export async function meldungMailSenden(meldung: Meldung): Promise<Versand> {
  const schluessel = process.env.BREVO_API_KEY
  const absender = process.env.MAIL_ABSENDER
  const empfaenger = process.env.MODERATION_EMAIL
  const templateId = process.env.BREVO_MELDUNG_TEMPLATE_ID
  if (!schluessel || !absender || !empfaenger || !templateId || schluessel.startsWith('your_')) {
    console.warn(`[mail] Kein Mail-Dienst eingerichtet – Meldung nicht gesendet (Chat ${meldung.chat})`)
    return 'nur_protokolliert'
  }
  const antwort = await fetch(BREVO_ADRESSE, {
    method: 'POST',
    headers: { 'api-key': schluessel, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { email: absender, name: ABSENDER_NAME },
      to: empfaenger.split(',').map((adresse) => ({ email: adresse.trim() })),
      templateId: Number(templateId),
      params: {
        GEMELDET: meldung.gemeldet,
        GEMELDET_VON: meldung.gemeldetVon,
        CHAT: meldung.chat,
        ZEITPUNKT: meldung.zeitpunkt,
        GRUND: meldung.grund,
        SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? '',
      },
    }),
  })
  if (!antwort.ok) throw new Error(`Brevo lehnt ab: ${antwort.status}`)
  return 'gesendet'
}
