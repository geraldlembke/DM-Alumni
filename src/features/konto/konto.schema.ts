import { z } from "zod"

// Validation for every account form. The field schemas drive the check while typing (client),
// the *Anfrage schemas are what the Server Actions accept (server, AC-3, AC-16).

export const MELDUNG_EMAIL = "Bitte gib eine gültige E-Mail-Adresse ein."
export const MELDUNG_PASSWORT_KURZ = "Dein Passwort braucht mindestens 8 Zeichen."
export const MELDUNG_PASSWORT_LANG = "Dein Passwort darf höchstens 72 Zeichen haben."
export const MELDUNG_BEDINGUNGEN = "Bitte akzeptiere die Nutzungsbedingungen."
export const MELDUNG_BOT = "Bitte warte kurz, bis der Bot-Schutz bestätigt ist."

export const emailFeld = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: MELDUNG_EMAIL }).max(254, { error: MELDUNG_EMAIL }))

// 72 is the limit of the bcrypt hash Supabase uses; longer input would be cut silently.
export const neuesPasswortFeld = z
  .string()
  .min(8, { error: MELDUNG_PASSWORT_KURZ })
  .max(72, { error: MELDUNG_PASSWORT_LANG })

const passwortEingabe = z
  .string()
  .min(1, { error: "Bitte gib dein Passwort ein." })
  .max(72, { error: MELDUNG_PASSWORT_LANG })

const botToken = z.string().min(1, { error: MELDUNG_BOT })

export const registrierungFelder = z.object({
  email: emailFeld,
  passwort: neuesPasswortFeld,
  nutzungsbedingungen: z.literal(true, { error: MELDUNG_BEDINGUNGEN }),
})
export const registrierungAnfrage = registrierungFelder.extend({ botToken })

export const anmeldungFelder = z.object({
  email: emailFeld,
  passwort: passwortEingabe,
})
export const anmeldungAnfrage = anmeldungFelder.extend({
  botToken,
  weiter: z.string().max(2000).optional(),
})

export const emailFelder = z.object({ email: emailFeld })
export const emailAnfrage = emailFelder.extend({ botToken })

export const neuesPasswortFelder = z.object({ passwort: neuesPasswortFeld })
export const neuesPasswortAnfrage = neuesPasswortFelder.extend({
  tokenHash: z.string().min(1).max(500),
})

export const bestaetigenAnfrage = z.object({
  tokenHash: z.string().min(1).max(500),
  weiter: z.string().max(2000).optional(),
})

export type RegistrierungFelder = z.infer<typeof registrierungFelder>
export type AnmeldungFelder = z.infer<typeof anmeldungFelder>
export type EmailFelder = z.infer<typeof emailFelder>
export type NeuesPasswortFelder = z.infer<typeof neuesPasswortFelder>
