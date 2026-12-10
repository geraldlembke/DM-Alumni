// Throttle counters keyed per account and per IP (AC-8, AC-9), stored in the Supabase table
// anmelde_zaehler. Keys hold only a SHA-256 hash of the e-mail or IP, never the value itself.
import 'server-only'
import { createHash } from 'node:crypto'
import { createAdminClient } from '@/lib/supabase/admin'

export type Grenze = { art: string; grenze: number; fensterSekunden: number }

type Stand = { anzahl: number; laeuft_ab_am: string }

export function zaehlerSchluessel(art: string, wert: string) {
  const hash = createHash('sha256').update(wert.trim().toLowerCase()).digest('hex')
  return `${art}:${hash}`
}

/** Counts one attempt. `erlaubt` is false once the limit is exceeded within the window. */
export async function zaehle(grenze: Grenze, wert: string) {
  const { data, error } = await createAdminClient().rpc('anmelde_zaehler_erhoehen', {
    p_schluessel: zaehlerSchluessel(grenze.art, wert),
    p_fenster_sekunden: grenze.fensterSekunden,
  })
  if (error) throw new Error(`Zähler nicht erreichbar: ${error.message}`)
  const anzahl = (data as Stand[] | null)?.[0]?.anzahl ?? 1
  return { erlaubt: anzahl <= grenze.grenze, anzahl }
}

/** True while the limit is reached – checked before a login attempt, without counting. */
export async function istGesperrt(grenze: Grenze, wert: string) {
  const { data, error } = await createAdminClient().rpc('anmelde_zaehler_lesen', {
    p_schluessel: zaehlerSchluessel(grenze.art, wert),
  })
  if (error) throw new Error(`Zähler nicht erreichbar: ${error.message}`)
  const anzahl = (data as Stand[] | null)?.[0]?.anzahl ?? 0
  return anzahl >= grenze.grenze
}
