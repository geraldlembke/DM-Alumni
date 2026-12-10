import { z } from "zod"
import { hoechstesAnfangsjahr, interessenBereinigen, MAX_INTERESSEN } from "./profil.rules"

export { hoechstesAnfangsjahr }

// Validation for the profile form. The same schema checks while typing (client) and in the
// Server Action (server, AC-3). Form values are strings and booleans; the output is ready to store.

export const MELDUNGEN_PROFIL = {
  vorname: "Bitte gib deinen Vornamen ein.",
  nachname: "Bitte gib deinen Nachnamen ein.",
  studiengang: "Bitte wähl deinen Studiengang.",
  anfangsjahr: "Bitte gib das Jahr deines Studienbeginns ein (1990 bis {max}), z. B. 2024.",
  stadt: "Bitte nur den Ort angeben, ohne Straße oder Hausnummer.",
  linkedin: "Bitte gib einen LinkedIn-Link ein, der mit https://www.linkedin.com/ beginnt.",
  instagram: "Bitte gib einen Instagram-Link ein, der mit https://www.instagram.com/ beginnt.",
  interesse: "Ein Schlagwort braucht 2 bis 30 Zeichen.",
  foto: "Bitte wähl ein Bild (JPG, PNG oder WebP) bis 5 MB.",
} as const

const LEER_ZU_NULL = (wert: string) => (wert === "" ? null : wert)

function freiwillig(max: number, meldung?: string) {
  return z
    .string()
    .trim()
    .max(max, { error: meldung ?? `Bitte höchstens ${max} Zeichen.` })
    .transform(LEER_ZU_NULL)
}

export const profilEingabe = z.object({
  vorname: z.string().trim().min(1, { error: MELDUNGEN_PROFIL.vorname }).max(50, { error: "Bitte höchstens 50 Zeichen." }),
  nachname: z.string().trim().min(1, { error: MELDUNGEN_PROFIL.nachname }).max(50, { error: "Bitte höchstens 50 Zeichen." }),
  studiengang: z.enum(["MMK", "MPG"], { error: MELDUNGEN_PROFIL.studiengang }),
  // AC-22: the form offers a dropdown starting at 2009, but validation keeps the wider 1990 floor –
  // EC-11's pre-2009 values (from the abschlussjahr migration) must still save unchanged.
  anfangsjahr: z
    .string()
    .trim()
    .regex(/^\d{4}$/, { error: MELDUNGEN_PROFIL.anfangsjahr.replace("{max}", String(hoechstesAnfangsjahr())) })
    .transform(Number)
    .refine((jahr) => jahr >= 1990 && jahr <= hoechstesAnfangsjahr(), {
      error: MELDUNGEN_PROFIL.anfangsjahr.replace("{max}", String(hoechstesAnfangsjahr())),
    }),
  beruf: freiwillig(100),
  // City level only (AC-6): no digits, so no street numbers or postcodes.
  stadt: freiwillig(60).refine((wert) => wert === null || !/\d/.test(wert), { error: MELDUNGEN_PROFIL.stadt }),
  // EC-3: the form shows a counter and blocks saving above 500.
  kurzvorstellung: freiwillig(500, "Bitte kürz deine Kurzvorstellung auf 500 Zeichen."),
  interessen: z
    .array(z.string())
    .transform(interessenBereinigen)
    .pipe(z.array(z.string().min(2, { error: MELDUNGEN_PROFIL.interesse }).max(30, { error: MELDUNGEN_PROFIL.interesse })).max(MAX_INTERESSEN)),
  linkedin: z
    .string()
    .trim()
    .refine((wert) => wert === "" || /^https:\/\/(www\.)?linkedin\.com\/\S+$/.test(wert), { error: MELDUNGEN_PROFIL.linkedin })
    .transform(LEER_ZU_NULL),
  instagram: z
    .string()
    .trim()
    .refine((wert) => wert === "" || /^https:\/\/(www\.)?instagram\.com\/\S+$/.test(wert), { error: MELDUNGEN_PROFIL.instagram })
    .transform(LEER_ZU_NULL),
  stadtSichtbar: z.boolean(),
  berufSichtbar: z.boolean(),
  linkedinSichtbar: z.boolean(),
  instagramSichtbar: z.boolean(),
})

export type ProfilFormularWerte = z.input<typeof profilEingabe>
export type ProfilDaten = z.output<typeof profilEingabe>

export const ERLAUBTE_BILDTYPEN = ["image/jpeg", "image/png", "image/webp"] as const
export const MAX_FOTO_BYTES = 5 * 1024 * 1024

/** AC-19: the square the member chose, in pixels of the original photo. Missing means "whole photo". */
const pixel = z.coerce.number().int().min(0).max(20000)
export const ausschnitt = z
  .object({ x: pixel, y: pixel, breite: pixel.min(1), hoehe: pixel.min(1) })
  .optional()

/** What happens with the photo when the profile is saved (AC-12). */
export const fotoAktion = z.enum(["behalten", "neu", "entfernen"]).catch("behalten")

/** EC-6, first check on the declared type and size; the image itself is checked again on the server. */
export const fotoDatei = z
  .instanceof(Blob, { error: MELDUNGEN_PROFIL.foto })
  .refine((d) => d.size > 0 && d.size <= MAX_FOTO_BYTES, { error: MELDUNGEN_PROFIL.foto })
  .refine((d) => (ERLAUBTE_BILDTYPEN as readonly string[]).includes(d.type), { error: MELDUNGEN_PROFIL.foto })
