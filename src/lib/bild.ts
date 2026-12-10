// Prepares uploaded images on the server (profile photo PROJ-4 AC-11, AC-14; post images PROJ-9; group
// images PROJ-7): checks that it really is an image, turns it upright, crops, re-encodes it as WebP and
// drops all metadata (GPS, camera).
import 'server-only'
import sharp from 'sharp'

export const PROFILBILD_GROESSE = 512
const ERLAUBTE_FORMATE = new Set(['jpeg', 'png', 'webp'])

export class KeinBild extends Error {}

/** The square the member chose (PROJ-4 AC-19), in pixels of the upright original. */
export type Ausschnitt = { x: number; y: number; breite: number; hoehe: number }

export async function profilbildAufbereiten(eingabe: ArrayBuffer, ausschnitt?: Ausschnitt): Promise<Buffer> {
  // sharp writes no metadata unless asked to (no withMetadata()), so EXIF and GPS are gone.
  return (await aufrechtAusgeschnitten(eingabe, ausschnitt))
    .resize(PROFILBILD_GROESSE, PROFILBILD_GROESSE, { fit: 'cover', position: ausschnitt ? 'centre' : 'attention' })
    .webp({ quality: 82 })
    .toBuffer()
}

export const GRUPPENBILD_BREITE = 960
export const GRUPPENBILD_HOEHE = 540

/** A group image (PROJ-7 AC-27, AC-28): the chosen 16:9 cut-out, 960 × 540, WebP without metadata. */
export async function gruppenbildAufbereiten(eingabe: ArrayBuffer, ausschnitt?: Ausschnitt): Promise<Buffer> {
  return (await aufrechtAusgeschnitten(eingabe, ausschnitt))
    .resize(GRUPPENBILD_BREITE, GRUPPENBILD_HOEHE, { fit: 'cover', position: ausschnitt ? 'centre' : 'attention' })
    .webp({ quality: 80 })
    .toBuffer()
}

async function formatPruefen(eingabe: ArrayBuffer) {
  let format: string | undefined
  try {
    // The format is read from the content, not from the file name or the browser's claim.
    format = (await sharp(Buffer.from(eingabe)).metadata()).format
  } catch {
    throw new KeinBild('Die Datei ist kein lesbares Bild.')
  }
  if (!format || !ERLAUBTE_FORMATE.has(format)) throw new KeinBild(`Format ${format ?? 'unbekannt'} ist nicht erlaubt.`)
}

async function aufrechtAusgeschnitten(eingabe: ArrayBuffer, ausschnitt?: Ausschnitt) {
  await formatPruefen(eingabe)
  // Upright first: the browser shows the photo turned by its EXIF orientation, so the cut-out refers to that.
  const { data: aufrecht, info } = await sharp(Buffer.from(eingabe), { failOn: 'error' }).rotate().toBuffer({ resolveWithObject: true })
  const bild = sharp(aufrecht)
  if (!ausschnitt) return bild
  const left = Math.min(Math.max(0, Math.round(ausschnitt.x)), info.width - 1)
  const top = Math.min(Math.max(0, Math.round(ausschnitt.y)), info.height - 1)
  const width = Math.max(1, Math.min(Math.round(ausschnitt.breite), info.width - left))
  const height = Math.max(1, Math.min(Math.round(ausschnitt.hoehe), info.height - top))
  return bild.extract({ left, top, width, height })
}

export const BEITRAGSBILD_BREITE = 1600

/**
 * An image for a post (PROJ-9 AC-14, AC-16, AC-18): the same checks as the profile photo, upright, cut to
 * the chosen part if there is one, at most 1600 px wide (never enlarged), WebP without metadata.
 */
export async function beitragsbildAufbereiten(eingabe: ArrayBuffer, ausschnitt?: Ausschnitt): Promise<Buffer> {
  return (await aufrechtAusgeschnitten(eingabe, ausschnitt))
    .resize({ width: BEITRAGSBILD_BREITE, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer()
}
