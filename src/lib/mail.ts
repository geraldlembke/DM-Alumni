// Sends plain-text mails through the Brevo API (EU). Server only: the key never reaches the browser.
// Without BREVO_API_KEY (until go-live) nothing is sent and the mail is only logged (PROJ-7 AC-23).
import 'server-only'

const BREVO_ADRESSE = 'https://api.brevo.com/v3/smtp/email'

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
      sender: { email: absender, name: 'digital.connect' },
      to: [{ email: mail.an }],
      subject: mail.betreff,
      textContent: mail.text,
    }),
  })
  if (!antwort.ok) throw new Error(`Brevo lehnt ab: ${antwort.status}`)
  return 'gesendet'
}
