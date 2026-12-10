// Server-only data access for the account: current member and deletion (AC-13).
import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { BEITRAGSBILD_BUCKET, FOTO_BUCKET } from '@/lib/supabase/profilfoto'
import { createClient } from '@/lib/supabase/server'

/** Page size for listing a storage folder. */
const SEITE = 100

export async function aktuellerNutzer() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  return data.user ?? null
}

/**
 * Deletes the account at once; the profile goes with it (on delete cascade). Files are not covered
 * by the cascade, so the member's photos are removed first (PROJ-4 AC-16, EC-7).
 */
export async function kontoLoeschen(nutzerId: string) {
  const admin = createAdminClient()
  // Profile photos (PROJ-4) and images in posts (PROJ-9 EC-7): one folder per member in each bucket.
  for (const bucket of [FOTO_BUCKET, BEITRAGSBILD_BUCKET]) {
    const ordner = admin.storage.from(bucket)
    // list() returns at most `limit` entries (default 100), so page through the folder before
    // deleting anything – deleting first would shift the offsets (BUG-8).
    const pfade: string[] = []
    for (let offset = 0; ; offset += SEITE) {
      const { data: dateien, error: listeFehler } = await ordner.list(nutzerId, { limit: SEITE, offset })
      if (listeFehler) throw new Error(`Fotos nicht lesbar: ${listeFehler.message}`)
      pfade.push(...(dateien ?? []).map((d) => `${nutzerId}/${d.name}`))
      if (!dateien || dateien.length < SEITE) break
    }
    if (pfade.length) {
      const { error: fotoFehler } = await ordner.remove(pfade)
      if (fotoFehler) throw new Error(`Fotos nicht löschbar: ${fotoFehler.message}`)
    }
  }

  const { error } = await admin.auth.admin.deleteUser(nutzerId)
  if (error) throw new Error(`Konto nicht löschbar: ${error.message}`)
}
