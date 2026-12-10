// Privileged Supabase client (service role). Server only, never sent to the browser.
// Used for the throttle counters and for deleting accounts – nothing else.
import 'server-only'
import { createClient } from '@supabase/supabase-js'

/** The project URL must be the bare origin (https://<ref>.supabase.co); a pasted "/rest/v1/" breaks every call. */
export function pruefeProjektAdresse(adresse: string | undefined) {
  if (!adresse) throw new Error('NEXT_PUBLIC_SUPABASE_URL fehlt in .env.local')
  const url = new URL(adresse)
  if (url.pathname !== '/' && url.pathname !== '') {
    throw new Error(`NEXT_PUBLIC_SUPABASE_URL darf keinen Pfad enthalten (gefunden: "${url.pathname}"), nur https://<projekt>.supabase.co`)
  }
  return url.origin
}

export function createAdminClient() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('SUPABASE_SERVICE_ROLE_KEY fehlt in .env.local')
  return createClient(pruefeProjektAdresse(process.env.NEXT_PUBLIC_SUPABASE_URL), process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
